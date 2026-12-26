import mongoose from "mongoose";

// One row each time a user swipes on another user.
// "ignored" and "interested" are sent by fromUser.
// "accepted" and "rejected" are toUser's answer to "interested".
const connectionRequestSchema = new mongoose.Schema(
  {
    fromUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    toUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    status: {
      type: String,
      required: true,
      enum: { values: ["ignored", "interested", "accepted", "rejected"], message: "Wrong status" },
    },
  },
  { timestamps: true },
);

// A user can send only one request to the same person.
connectionRequestSchema.index({ fromUserId: 1, toUserId: 1 }, { unique: true });
// Makes "requests sent to me" and "my connections" fast.
connectionRequestSchema.index({ toUserId: 1, status: 1 });

export default mongoose.model("ConnectionRequest", connectionRequestSchema);
