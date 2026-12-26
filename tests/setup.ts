// Starts a throwaway database for the tests. It never touches your real one.
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import User from "../src/models/user.ts";
import ConnectionRequest from "../src/models/connectionRequest.ts";

process.env.JWT_SECRET = "only-for-tests-only-for-tests-only-for-tests";

let memoryServer: MongoMemoryServer | undefined;

async function startDatabase() {
  let uri = process.env.TEST_MONGODB_URI;
  if (!uri) {
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
  }
  // Always use our own database name, because clearDatabase deletes everything in it.
  await mongoose.connect(uri, { dbName: "devtinder-tests" });
  await User.init();
  await ConnectionRequest.init();
}

async function clearDatabase() {
  for (const model of Object.values(mongoose.models)) {
    await model.deleteMany({});
  }
}

async function stopDatabase() {
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop();
}

export { startDatabase, clearDatabase, stopDatabase };
