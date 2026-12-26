// Runs the backend on a throwaway in-memory database, filled with sample developers.
// Good for trying the app or a demo without MongoDB Atlas. Everything is gone when it stops.
//
//   npm run dev:demo      (backend + frontend)
//   Log in as demo@devtinder.dev / Demo#1234
import "dotenv/config";
import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import ConnectionRequest from "../src/models/connectionRequest.ts";
import User from "../src/models/user.ts";

const DEMO_PASSWORD = "Demo#1234";

// Sample people. They are made up.
const people = [
  { firstName: "Demo", lastName: "User", email: "demo@devtinder.dev", age: 26, gender: "other", about: "Full-stack dev who loves clean APIs and good coffee.", skills: ["react", "node", "mongodb"] },
  { firstName: "Ada", lastName: "Moreno", age: 28, gender: "female", about: "Writing compilers for fun. Looking for a Rust buddy.", skills: ["rust", "wasm", "c++"] },
  { firstName: "Linus", lastName: "Park", age: 31, gender: "male", about: "Kubernetes by day, keyboards by night.", skills: ["go", "kubernetes", "linux"] },
  { firstName: "Grace", lastName: "Kim", age: 24, gender: "female", about: "Frontend nerd. I animate everything.", skills: ["react", "typescript", "css"] },
  { firstName: "Alan", lastName: "Turner", age: 35, gender: "male", about: "ML engineer. Ask me about transformers.", skills: ["python", "pytorch", "cuda"] },
  { firstName: "Margaret", lastName: "Ho", age: 29, gender: "female", about: "Built the backend for 3 startups. Let's build a 4th.", skills: ["java", "spring", "postgres"] },
  { firstName: "Dennis", lastName: "Rao", age: 27, gender: "male", about: "Systems programmer, open source maintainer.", skills: ["c", "zig", "linux"] },
  { firstName: "Bianca", lastName: "Stone", age: 33, gender: "female", about: "Distributed systems and good abstractions.", skills: ["elixir", "erlang", "kafka"] },
  { firstName: "Ken", lastName: "Shah", age: 30, gender: "male", about: "Mobile dev shipping apps people love.", skills: ["swift", "kotlin", "flutter"] },
  { firstName: "Rhea", lastName: "Patel", age: 26, gender: "female", about: "Networking geek, CTF player.", skills: ["networking", "security", "go"] },
  { firstName: "Tim", lastName: "Berg", age: 38, gender: "male", about: "Web standards fan. HTML is a programming language.", skills: ["html", "javascript", "a11y"] },
  { firstName: "Hana", lastName: "Sato", age: 25, gender: "female", about: "Wireless + embedded. I make things blink.", skills: ["embedded", "rust", "iot"] },
];

async function seed() {
  const password = await bcrypt.hash(DEMO_PASSWORD, 10);
  const users = await User.insertMany(
    people.map((person) => ({
      ...person,
      email: person.email ?? `${person.firstName.toLowerCase()}@devtinder.dev`,
      password,
    })),
  );
  const [demo, ada, linus, grace, alan, margaret] = users;

  await ConnectionRequest.insertMany([
    // Waiting for Demo to answer: they show up on the Requests page.
    { fromUserId: ada._id, toUserId: demo._id, status: "interested" },
    { fromUserId: linus._id, toUserId: demo._id, status: "interested" },
    { fromUserId: grace._id, toUserId: demo._id, status: "interested" },
    // Already matched with Demo: they show up on the Connections page.
    { fromUserId: demo._id, toUserId: alan._id, status: "accepted" },
    { fromUserId: margaret._id, toUserId: demo._id, status: "accepted" },
  ]);
}

async function main() {
  const memoryServer = await MongoMemoryServer.create();
  process.env.MONGODB_URI = memoryServer.getUri("devtinder-demo");
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    process.env.JWT_SECRET = randomBytes(32).toString("hex");
  }

  // server.js connects to MONGODB_URI and starts listening. Seed once it is connected.
  await import("../src/server.ts");
  if (mongoose.connection.readyState !== 1) {
    await new Promise<void>((resolve) => mongoose.connection.once("connected", () => resolve()));
  }
  await seed();
  console.log(`Demo data ready. Log in as demo@devtinder.dev / ${DEMO_PASSWORD}`);

  const stop = async () => {
    await mongoose.disconnect();
    await memoryServer.stop();
    process.exit(0);
  };
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
}

main().catch((error) => {
  console.error("The demo could not start:", error.message);
  process.exit(1);
});
