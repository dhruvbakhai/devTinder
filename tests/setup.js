// Starts a throwaway database for the tests. It never touches your real one.
const mongoose = require("mongoose");
const User = require("../src/models/user");

process.env.JWT_SECRET = "only-for-tests-only-for-tests-only-for-tests";

let memoryServer;

async function startDatabase() {
  let uri = process.env.TEST_MONGODB_URI;
  if (!uri) {
    const { MongoMemoryServer } = require("mongodb-memory-server");
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
  }
  // Always use our own database name, because clearDatabase deletes everything in it.
  await mongoose.connect(uri, { dbName: "devtinder-tests" });
  await User.init();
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

module.exports = { startDatabase, clearDatabase, stopDatabase };
