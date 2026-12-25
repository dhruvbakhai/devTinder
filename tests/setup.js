// Starts a throwaway database for the tests. It never touches your real one.
const mongoose = require("mongoose");
const request = require("supertest");
const app = require("../src/app");
const User = require("../src/models/user");
const ConnectionRequest = require("../src/models/connectionRequest");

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

const PASSWORD = "Strong#123";

// Signs up and logs in a user. The agent keeps the login cookie.
async function createUser(firstName) {
  const email = `${firstName.toLowerCase()}@example.com`;
  const agent = request.agent(app);
  const res = await agent
    .post("/signup")
    .send({ firstName, email, password: PASSWORD })
    .expect(201);
  await agent.post("/login").send({ email, password: PASSWORD }).expect(200);
  return { agent, email, id: res.body.user.id };
}

module.exports = {
  PASSWORD,
  createUser,
  startDatabase,
  clearDatabase,
  stopDatabase,
};
