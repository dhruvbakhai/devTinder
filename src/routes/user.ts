import express from "express";
import mongoose from "mongoose";
import { userAuthentication } from "../middlewares/auth.ts";
import ConnectionRequest from "../models/connectionRequest.ts";
import User, { PUBLIC_FIELDS, type UserDocument } from "../models/user.ts";
import AppError from "../utils/AppError.ts";

const router = express.Router();

// GET /user/requests/received: people who said "interested" to me and are waiting for my answer.
router.get("/requests/received", userAuthentication, async (req, res) => {
  const requests = await ConnectionRequest.find({ toUserId: req.user._id, status: "interested" })
    .sort({ createdAt: -1 })
    .populate<{ fromUserId: UserDocument | null }>("fromUserId", PUBLIC_FIELDS);

  res.json({
    // Skip senders whose account was deleted: populate gives null for them.
    requests: requests.flatMap(({ id, createdAt, fromUserId }) =>
      fromUserId ? [{ id, createdAt, fromUser: fromUserId.toPublicProfile() }] : [],
    ),
  });
});

// GET /user/connections: everyone I'm matched with, whoever sent the request.
router.get("/connections", userAuthentication, async (req, res) => {
  const me = req.user._id;
  const requests = await ConnectionRequest.find({
    status: "accepted",
    $or: [{ fromUserId: me }, { toUserId: me }],
  })
    .sort({ updatedAt: -1 })
    .populate<{ fromUserId: UserDocument | null }>("fromUserId", PUBLIC_FIELDS)
    .populate<{ toUserId: UserDocument | null }>("toUserId", PUBLIC_FIELDS);

  const connections = requests
    .map((item) => (item.fromUserId?._id.equals(me) ? item.toUserId : item.fromUserId))
    .filter((user) => user !== null)
    .map((user) => user.toPublicProfile());

  res.json({ connections });
});

// GET /user/feed?limit=10&cursor=<id>: people I haven't swiped on yet, and who haven't swiped on me.
// A cursor ("users after this id") is used instead of page numbers: every swipe removes a user
// from the results, so page 2 would skip people, but "after this id" stays correct.
router.get("/feed", userAuthentication, async (req, res) => {
  const limit = Math.min(Math.max(Number.parseInt(String(req.query.limit), 10) || 10, 1), 50);
  const { cursor } = req.query;
  if (cursor !== undefined && (typeof cursor !== "string" || !mongoose.isValidObjectId(cursor))) {
    throw new AppError(400, "Wrong cursor");
  }
  const me = req.user._id;

  const requests = await ConnectionRequest.find({
    $or: [{ fromUserId: me }, { toUserId: me }],
  }).select("fromUserId toUserId");

  const hiddenIds = [me];
  for (const item of requests) {
    hiddenIds.push(item.fromUserId, item.toUserId);
  }

  const filter = { _id: { $nin: hiddenIds, ...(cursor && { $gt: cursor }) } };

  // Ask for one extra user, only to know if there is another page.
  const users = await User.find(filter)
    .select(PUBLIC_FIELDS)
    .sort({ _id: 1 })
    .limit(limit + 1);

  const pageUsers = users.slice(0, limit);
  const hasMore = users.length > limit;
  res.json({
    users: pageUsers.map((user) => user.toPublicProfile()),
    nextCursor: hasMore ? pageUsers[pageUsers.length - 1].id : null,
  });
});

export default router;
