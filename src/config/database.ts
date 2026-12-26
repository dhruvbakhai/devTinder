import mongoose from "mongoose";

async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Set MONGODB_URI in .env.");
  }
  await mongoose.connect(uri);
}

export { connectDB };
