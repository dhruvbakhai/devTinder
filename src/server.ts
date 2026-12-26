import "dotenv/config";
import app from "./app.ts";
import { connectDB } from "./config/database.ts";
import User from "./models/user.ts";
import ConnectionRequest from "./models/connectionRequest.ts";
import { getJwtSecret } from "./utils/jwtSecret.ts";

const PORT = process.env.PORT || 7777;

async function startServer() {
  getJwtSecret(); // Stops here if the secret is missing or too short.
  await connectDB();
  // Waits for the unique indexes, so two accounts can't share an email
  // and one person can't send two requests to the same user.
  await User.init();
  await ConnectionRequest.init();

  app.listen(PORT, (error) => {
    // Express 5 passes problems here, like a port that is already in use.
    if (error) {
      console.error("The server could not start:", error.message);
      process.exit(1);
    }
    console.log(`Server is listening on port ${PORT}...`);
  });
}

startServer().catch((error) => {
  console.error("The server could not start:", error.message);
  process.exit(1);
});
