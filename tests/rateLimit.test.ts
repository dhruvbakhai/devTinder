import { test, before, after } from "node:test";
import request from "supertest";
import { startDatabase, clearDatabase, stopDatabase } from "./setup.ts";
import app from "../src/app.ts";

const email = "asha@example.com";
const password = "Strong#123";

before(async () => {
  await startDatabase();
  await clearDatabase();
});
after(stopDatabase);

test("login stops after 10 wrong passwords, even for the right one", async () => {
  await request(app).post("/signup").send({ firstName: "Asha", email, password }).expect(201);
  for (let i = 0; i < 10; i++) {
    await request(app).post("/login").send({ email, password: "Wrong#123" }).expect(401);
  }
  await request(app).post("/login").send({ email, password }).expect(429);
});
