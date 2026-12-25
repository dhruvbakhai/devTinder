require("dotenv").config();
const app = require("./app");
const { connectDB } = require("./config/database");
const User = require("./models/user");
const ConnectionRequest = require("./models/connectionRequest");

const PORT = process.env.PORT || 7777;

async function startServer() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error("Set JWT_SECRET in .env to a random value of at least 32 characters.");
  }

  await connectDB();
  // Waits for the unique indexes, because they stop duplicate accounts and requests.
  await User.init();
  await ConnectionRequest.init();

  app.listen(PORT, () => {
    console.log(`Server is listening on port ${PORT}...`);
  });
}

startServer().catch((error) => {
  console.error("The server could not start:", error.message);
  process.exit(1);
});
