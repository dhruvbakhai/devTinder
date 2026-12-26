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
    // The two user ids in sorted order: the same for A to B and for B to A.
    // The unique index then allows only one request between two people,
    // even if both swipe at the same moment.
    pairKey: {
      type: String,
      required: true,
      unique: true,
      default() {
        return [String(this.fromUserId), String(this.toUserId)].sort().join("_");
      },
    },
  },
  { timestamps: true },
);

// Makes "requests sent to me" and "my connections" fast.
connectionRequestSchema.index({ toUserId: 1, status: 1 });
connectionRequestSchema.index({ fromUserId: 1, status: 1 });

export default mongoose.model("ConnectionRequest", connectionRequestSchema);
