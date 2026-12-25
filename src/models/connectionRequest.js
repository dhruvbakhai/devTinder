const mongoose = require("mongoose");

const connectionRequestSchema = new mongoose.Schema(
  {
    fromUser: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    toUser: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    status: {
      type: String,
      enum: ["interested", "ignored", "accepted", "rejected"],
      required: true,
    },
    // The two user ids in sorted order. It is the same for A to B and B to A,
    // so the unique index allows only one request between two people.
    pairKey: { type: String, required: true, unique: true },
  },
  { timestamps: true },
);

// These make "requests I got" and "requests I sent" fast to find.
connectionRequestSchema.index({ toUser: 1, status: 1 });
connectionRequestSchema.index({ fromUser: 1, status: 1 });

connectionRequestSchema.statics.makePairKey = (firstId, secondId) =>
  [String(firstId), String(secondId)].sort().join("_");

module.exports = mongoose.model("ConnectionRequest", connectionRequestSchema);
