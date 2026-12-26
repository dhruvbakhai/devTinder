import { test, before, beforeEach, after } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import jwt from "jsonwebtoken";
import { startDatabase, clearDatabase, stopDatabase } from "./setup.ts";
import app from "../src/app.ts";
import User from "../src/models/user.ts";
import { getJwtSecret } from "../src/utils/jwtSecret.ts";

const asha = { firstName: "Asha", email: "asha@example.com", password: "Strong#123", age: 25 };

before(startDatabase);
beforeEach(clearDatabase);
after(stopDatabase);

test("signup saves a hashed password and never returns it", async () => {
  const res = await request(app).post("/signup").send(asha).expect(201);
  assert.equal(res.body.user.firstName, "Asha");
  assert.equal(res.body.user.password, undefined);

  const saved = await User.findOne({ email: asha.email }).select("+password");
  assert.ok(saved);
  assert.notEqual(saved.password, asha.password);
  assert.equal(await saved.validatePassword(asha.password), true);
});

test("signup refuses wrong values", async () => {
  const wrong = [
    {},
    { ...asha, email: "not-an-email" },
    { ...asha, email: { $ne: null } },
    { ...asha, password: "weak" },
    { ...asha, password: `Aa1#${"x".repeat(80)}` },
    { ...asha, age: 12 },
    { ...asha, age: "abc" },
    { ...asha, gender: "abc" },
    { ...asha, firstName: "" },
  ];
  for (const body of wrong) {
    const res = await request(app).post("/signup").send(body);
    assert.equal(res.status, 400, JSON.stringify(body));
  }
  assert.equal(await User.countDocuments(), 0);
});

test("one email can have only one account, even in different letter case", async () => {
  await request(app).post("/signup").send(asha).expect(201);
  await request(app).post("/signup").send({ ...asha, email: "ASHA@example.com" }).expect(409);
});

test("two signups at the same moment create one account", async () => {
  const results = await Promise.all([
    request(app).post("/signup").send(asha),
    request(app).post("/signup").send(asha),
  ]);
  assert.deepEqual(results.map((res) => res.status).sort(), [201, 409]);
});

test("login sets a safe cookie that opens the profile", async () => {
  await request(app).post("/signup").send(asha);
  const agent = request.agent(app);
  const res = await agent
    .post("/login")
    .send({ email: " Asha@Example.com ", password: asha.password })
    .expect(200);
  assert.equal(res.body.user.password, undefined);
  assert.match(res.headers["set-cookie"][0], /HttpOnly/);
  assert.match(res.headers["set-cookie"][0], /Max-Age=604800/);

  const profile = await agent.get("/profile").expect(200);
  assert.equal(profile.body.user.email, asha.email);
  assert.equal(profile.body.user.password, undefined);
});

test("login gives the same answer for a wrong email and a wrong password", async () => {
  await request(app).post("/signup").send(asha);
  const wrongPassword = await request(app)
    .post("/login")
    .send({ email: asha.email, password: "Wrong#123" })
    .expect(401);
  const wrongEmail = await request(app)
    .post("/login")
    .send({ email: "ben@example.com", password: "Wrong#123" })
    .expect(401);
  assert.deepEqual(wrongPassword.body, wrongEmail.body);
});

test("login refuses a MongoDB query in place of text", async () => {
  await request(app).post("/signup").send(asha);
  await request(app)
    .post("/login")
    .send({ email: { $ne: null }, password: asha.password })
    .expect(400);
});

test("profile refuses a missing, fake or expired token", async () => {
  const { body } = await request(app).post("/signup").send(asha);
  const fake = jwt.sign({ _id: body.user.id, version: 0 }, "DevTinder");
  const expired = jwt.sign({ _id: body.user.id, version: 0 }, getJwtSecret(), { expiresIn: -1 });

  await request(app).get("/profile").expect(401);
  await request(app).get("/profile").set("Cookie", `token=${fake}`).expect(401);
  await request(app).get("/profile").set("Cookie", `token=${expired}`).expect(401);
});

test("broken JSON and unknown routes give clear errors", async () => {
  await request(app).post("/login").set("Content-Type", "application/json").send("{").expect(400);
  await request(app).get("/nothing").expect(404);
});
