const { test, before, beforeEach, after } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const { PASSWORD, createUser, startDatabase, clearDatabase, stopDatabase } = require("./setup");
const app = require("../src/app");

before(startDatabase);
beforeEach(clearDatabase);
after(stopDatabase);

test("a user can edit their profile", async () => {
  const asha = await createUser("Asha");
  await asha.agent
    .patch("/profile")
    .send({ about: "I like Node", skills: ["Node", "React"], photoUrl: "https://example.com/a.png" })
    .expect(200);
  const { body } = await asha.agent.get("/profile");
  assert.equal(body.user.about, "I like Node");
  assert.deepEqual(body.user.skills, ["Node", "React"]);
  assert.equal(body.user.firstName, "Asha");
});

test("edit profile refuses protected fields and wrong values", async () => {
  const asha = await createUser("Asha");
  const wrong = [
    {},
    { email: "new@example.com" },
    { password: "Other#123" },
    { tokenVersion: 5 },
    { about: "ok", email: "new@example.com" },
    { age: 10 },
    { firstName: null },
    { about: { a: 1 } },
    { photoUrl: "javascript:alert(1)" },
    { skills: Array(21).fill("x") },
    { skills: [{ a: 1 }] },
  ];
  for (const body of wrong) {
    const res = await asha.agent.patch("/profile").send(body);
    assert.equal(res.status, 400, JSON.stringify(body));
  }
  const { body } = await asha.agent.get("/profile");
  assert.equal(body.user.email, asha.email);
  assert.equal(body.user.about, undefined);
});

test("changing the password logs out other devices", async () => {
  const asha = await createUser("Asha");
  const phone = request.agent(app);
  await phone.post("/login").send({ email: asha.email, password: PASSWORD }).expect(200);

  await asha.agent
    .patch("/profile/password")
    .send({ currentPassword: "Wrong#123", newPassword: "Newer#456" })
    .expect(400);
  await asha.agent
    .patch("/profile/password")
    .send({ currentPassword: PASSWORD, newPassword: "Newer#456" })
    .expect(200);

  await asha.agent.get("/profile").expect(200);
  await phone.get("/profile").expect(401);
  await phone.post("/login").send({ email: asha.email, password: PASSWORD }).expect(401);
  await phone.post("/login").send({ email: asha.email, password: "Newer#456" }).expect(200);
});

test("logout removes the login cookie", async () => {
  const asha = await createUser("Asha");
  await asha.agent.post("/logout").expect(200);
  await asha.agent.get("/profile").expect(401);
});
