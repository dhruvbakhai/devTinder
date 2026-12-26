import mongoose from "mongoose";

// MongoDB error 11000: a unique index refused a second copy of the same value.
export function isDuplicateKeyError(error: unknown): boolean {
  return error instanceof mongoose.mongo.MongoServerError && error.code === 11000;
}
