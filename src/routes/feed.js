const express = require("express");
const mongoose = require("mongoose");
const User = require("../models/user");
const ConnectionRequest = require("../models/connectionRequest");
const AppError = require("../utils/AppError");
const { userAuthentication } = require("../middlewares/auth");

const router = express.Router();

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

// Developers I haven't dealt with yet, newest first.
//
// Pages continue after the last user seen, not from a page number. People leave
// the feed when you act on them, so page numbers would skip someone.
router.get("/", userAuthentication, async (req, res) => {
  const limit = req.query.limit === undefined ? DEFAULT_LIMIT : Number(req.query.limit);
  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) {
    throw new AppError(400, `Limit must be a number from 1 to ${MAX_LIMIT}`);
  }
  const { after } = req.query;
  if (after !== undefined && !mongoose.isObjectIdOrHexString(after)) {
    throw new AppError(400, "The after value is not valid");
  }

  const requests = await ConnectionRequest.find({
    $or: [{ fromUser: req.user.id }, { toUser: req.user.id }],
  }).select("fromUser toUser");

  const hiddenIds = [req.user.id];
  for (const request of requests) {
    hiddenIds.push(request.fromUser, request.toUser);
  }

  const filter = { _id: { $nin: hiddenIds } };
  if (after) filter._id.$lt = after;

  // Ask for one extra user, to know if there is a next page.
  const users = await User.find(filter)
    .sort({ _id: -1 })
    .limit(limit + 1);
  const page = users.slice(0, limit);

  res.json({
    users: page.map((user) => user.toPublicProfile()),
    nextAfter: users.length > limit ? page[page.length - 1].id : null,
  });
});

module.exports = router;
