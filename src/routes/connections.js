const express = require("express");
const mongoose = require("mongoose");
const User = require("../models/user");
const ConnectionRequest = require("../models/connectionRequest");
const AppError = require("../utils/AppError");
const { userAuthentication } = require("../middlewares/auth");

const router = express.Router();

function checkId(id) {
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw new AppError(400, "The id is not valid");
  }
}

// Show interest in a developer, or ignore them.
router.post("/requests/:userId", userAuthentication, async (req, res) => {
  const { userId } = req.params;
  const { status } = req.body || {};
  checkId(userId);
  if (!["interested", "ignored"].includes(status)) {
    throw new AppError(400, "Status must be interested or ignored");
  }
  if (userId === req.user.id) {
    throw new AppError(400, "You can't send a request to yourself");
  }
  if (!(await User.exists({ _id: userId }))) {
    throw new AppError(404, "User not found");
  }

  try {
    const request = await ConnectionRequest.create({
      fromUser: req.user.id,
      toUser: userId,
      status,
      pairKey: ConnectionRequest.makePairKey(req.user.id, userId),
    });
    res.status(201).json({ request: { id: request.id, status: request.status } });
  } catch (error) {
    if (error.code === 11000) {
      throw new AppError(409, "There is already a request between you two");
    }
    throw error;
  }
});

// Accept or reject a request that someone sent me.
router.patch("/requests/:requestId", userAuthentication, async (req, res) => {
  const { requestId } = req.params;
  const { status } = req.body || {};
  checkId(requestId);
  if (!["accepted", "rejected"].includes(status)) {
    throw new AppError(400, "Status must be accepted or rejected");
  }

  // Find and update in one step. Only the receiver matches, and only while the
  // request is open, so nobody can accept their own request or answer twice.
  const request = await ConnectionRequest.findOneAndUpdate(
    { _id: requestId, toUser: req.user.id, status: "interested" },
    { status },
    { returnDocument: "after" },
  );
  if (!request) {
    throw new AppError(404, "Request not found");
  }
  res.json({ request: { id: request.id, status: request.status } });
});

// Requests waiting for my answer.
router.get("/requests/received", userAuthentication, async (req, res) => {
  const requests = await ConnectionRequest.find({ toUser: req.user.id, status: "interested" })
    .sort({ _id: -1 })
    .populate("fromUser");

  res.json({
    requests: requests
      .filter((request) => request.fromUser) // the sender may have been deleted
      .map((request) => ({ id: request.id, from: request.fromUser.toPublicProfile() })),
  });
});

// People I'm connected with. Either of us may have sent the request.
router.get("/connections", userAuthentication, async (req, res) => {
  const requests = await ConnectionRequest.find({
    status: "accepted",
    $or: [{ fromUser: req.user.id }, { toUser: req.user.id }],
  })
    .sort({ _id: -1 })
    .populate("fromUser")
    .populate("toUser");

  const connections = requests
    .filter((request) => request.fromUser && request.toUser)
    .map((request) =>
      request.fromUser.id === req.user.id ? request.toUser : request.fromUser,
    );
  res.json({ connections: connections.map((user) => user.toPublicProfile()) });
});

module.exports = router;
