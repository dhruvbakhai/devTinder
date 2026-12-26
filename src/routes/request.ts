import express from "express";
import mongoose from "mongoose";
import { userAuthentication } from "../middlewares/auth.ts";
import ConnectionRequest from "../models/connectionRequest.ts";
import User from "../models/user.ts";
import AppError from "../utils/AppError.ts";
import { isDuplicateKeyError } from "../utils/isDuplicateKeyError.ts";

const router = express.Router();

// POST /request/send/interested/:toUserId or /request/send/ignored/:toUserId
router.post<{ status: string; toUserId: string }>("/send/:status/:toUserId", userAuthentication, async (req, res) => {
  const { status, toUserId } = req.params;
  const fromUserId = req.user._id;

  if (status !== "interested" && status !== "ignored") {
    throw new AppError(400, "Status must be interested or ignored");
  }
  if (!mongoose.isValidObjectId(toUserId)) {
    throw new AppError(404, "User not found");
  }
  if (fromUserId.equals(toUserId)) {
    throw new AppError(400, "You can't send a request to yourself");
  }
  if (!(await User.exists({ _id: toUserId }))) {
    throw new AppError(404, "User not found");
  }

  // Stop a second request in either direction between the same two people.
  const existing = await ConnectionRequest.exists({
    $or: [
      { fromUserId, toUserId },
      { fromUserId: toUserId, toUserId: fromUserId },
    ],
  });
  if (existing) {
    throw new AppError(409, "A request between you two already exists");
  }

  let connectionRequest;
  try {
    connectionRequest = await ConnectionRequest.create({ fromUserId, toUserId, status });
  } catch (error) {
    // Two clicks at the same moment: the unique index refuses the second one.
    if (isDuplicateKeyError(error)) {
      throw new AppError(409, "A request between you two already exists");
    }
    throw error;
  }

  res.status(201).json({ request: connectionRequest });
});

// POST /request/review/accepted/:requestId or /request/review/rejected/:requestId
router.post<{ status: string; requestId: string }>("/review/:status/:requestId", userAuthentication, async (req, res) => {
  const { status, requestId } = req.params;

  if (status !== "accepted" && status !== "rejected") {
    throw new AppError(400, "Status must be accepted or rejected");
  }
  if (!mongoose.isValidObjectId(requestId)) {
    throw new AppError(404, "Request not found");
  }

  // Only the person who received an "interested" request can answer it, and only once.
  const connectionRequest = await ConnectionRequest.findOneAndUpdate(
    { _id: requestId, toUserId: req.user._id, status: "interested" },
    { status },
    { returnDocument: "after" },
  );
  if (!connectionRequest) {
    throw new AppError(404, "Request not found");
  }

  res.json({ request: connectionRequest });
});

export default router;
