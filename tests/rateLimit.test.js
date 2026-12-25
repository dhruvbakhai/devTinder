const { test, before, after } = require("node:test");
const request = require("supertest");
const { PASSWORD, createUser, startDatabase, clearDatabase, stopDatabase } = require("./setup");
const app = require("../src/app");

before(async () => {
  await startDatabase();
  await clearDatabase();
});
after(stopDatabase);

test("login stops after 10 wrong passwords", async () => {
  const asha = await createUser("Asha");
  for (let i = 0; i < 10; i++) {
    await request(app).post("/login").send({ email: asha.email, password: "Wrong#123" }).expect(401);
  }
  await request(app).post("/login").send({ email: asha.email, password: PASSWORD }).expect(429);
});
