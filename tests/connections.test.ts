import { test, before, beforeEach, after } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { startDatabase, clearDatabase, stopDatabase } from "./setup.ts";
import app from "../src/app.ts";

before(startDatabase);
beforeEach(clearDatabase);
after(stopDatabase);

// Signs up and logs in a user. Returns an agent that keeps their cookie, and their id.
async function loggedInUser(firstName: string) {
  const email = `${firstName.toLowerCase()}@example.com`;
  const password = "Strong#123";
  const { body } = await request(app).post("/signup").send({ firstName, email, password, age: 25 });
  const agent = request.agent(app);
  await agent.post("/login").send({ email, password }).expect(200);
  return { agent, id: body.user.id };
}

test("logout clears the cookie, so the profile is closed again", async () => {
  const asha = await loggedInUser("Asha");
  const res = await asha.agent.post("/logout").expect(200);
  assert.match(res.headers["set-cookie"][0], /token=;/);
  await asha.agent.get("/profile").expect(401);
});

test("profile edit changes allowed fields and refuses the rest", async () => {
  const asha = await loggedInUser("Asha");
  const res = await asha.agent
    .patch("/profile/edit")
    .send({ about: "I like Node", skills: ["node", "react"], photoUrl: "https://example.com/a.png" })
    .expect(200);
  assert.equal(res.body.user.about, "I like Node");
  assert.deepEqual(res.body.user.skills, ["node", "react"]);

  await asha.agent.patch("/profile/edit").send({ email: "new@example.com" }).expect(400);
  await asha.agent.patch("/profile/edit").send({ password: "Strong#456" }).expect(400);
  await asha.agent.patch("/profile/edit").send({ age: 12 }).expect(400);
  await asha.agent.patch("/profile/edit").send({ photoUrl: "javascript:alert(1)" }).expect(400);
  await asha.agent.patch("/profile/edit").send({ skills: "node" }).expect(400);
  await asha.agent.patch("/profile/edit").send({}).expect(400);
  await request(app).patch("/profile/edit").send({ about: "hi" }).expect(401);
});

test("profile edit can clear the age and gender again", async () => {
  const asha = await loggedInUser("Asha");
  await asha.agent.patch("/profile/edit").send({ gender: "female", age: 30 }).expect(200);
  const res = await asha.agent.patch("/profile/edit").send({ gender: null, age: null }).expect(200);
  assert.equal(res.body.user.gender, null);
  assert.equal(res.body.user.age, null);
});

test("change password needs the current password, then the new one works", async () => {
  const asha = await loggedInUser("Asha");
  await asha.agent
    .patch("/profile/password")
    .send({ currentPassword: "Wrong#123", newPassword: "Newer#456" })
    .expect(400);
  await asha.agent
    .patch("/profile/password")
    .send({ currentPassword: "Strong#123", newPassword: "weak" })
    .expect(400);
  await asha.agent
    .patch("/profile/password")
    .send({ currentPassword: "Strong#123", newPassword: "Newer#456" })
    .expect(200);

  await request(app).post("/login").send({ email: "asha@example.com", password: "Strong#123" }).expect(401);
  await request(app).post("/login").send({ email: "asha@example.com", password: "Newer#456" }).expect(200);
});

test("changing the password logs out other devices, but not this one", async () => {
  const asha = await loggedInUser("Asha");
  const phone = request.agent(app);
  await phone.post("/login").send({ email: "asha@example.com", password: "Strong#123" }).expect(200);

  await asha.agent
    .patch("/profile/password")
    .send({ currentPassword: "Strong#123", newPassword: "Newer#456" })
    .expect(200);
  await asha.agent.get("/profile").expect(200);
  await phone.get("/profile").expect(401);
});

test("two people swiping on each other at the same moment make one request", async () => {
  const asha = await loggedInUser("Asha");
  const ben = await loggedInUser("Ben");
  const results = await Promise.all([
    asha.agent.post(`/request/send/interested/${ben.id}`),
    ben.agent.post(`/request/send/interested/${asha.id}`),
  ]);
  assert.deepEqual(results.map((res) => res.status).sort(), [201, 409]);
});

test("feed hides me, people I swiped on and people who swiped on me, and pages with a cursor", async () => {
  const asha = await loggedInUser("Asha");
  const ben = await loggedInUser("Ben");
  const chen = await loggedInUser("Chen");
  await loggedInUser("Dev");

  let res = await asha.agent.get("/user/feed").expect(200);
  assert.deepEqual(res.body.users.map((u: { firstName: string }) => u.firstName).sort(), ["Ben", "Chen", "Dev"]);
  assert.equal(res.body.users[0].email, undefined, "feed must not show emails");

  await asha.agent.post(`/request/send/ignored/${ben.id}`).expect(201);
  await chen.agent.post(`/request/send/interested/${asha.id}`).expect(201);

  res = await asha.agent.get("/user/feed").expect(200);
  assert.deepEqual(res.body.users.map((u: { firstName: string }) => u.firstName), ["Dev"]);

  // Ben sees Asha, Chen and Dev one at a time. Swiping in between must not skip anyone.
  const seen: string[] = [];
  let cursor: string | null = null;
  do {
    res = await ben.agent.get(`/user/feed?limit=1${cursor ? `&cursor=${cursor}` : ""}`).expect(200);
    assert.ok(res.body.users.length <= 1);
    for (const user of res.body.users) {
      seen.push(user.firstName);
      await ben.agent.post(`/request/send/ignored/${user.id}`).expect(201);
    }
    cursor = res.body.nextCursor;
  } while (cursor);
  // Asha ignored Ben, so she is hidden from him too.
  assert.deepEqual(seen.sort(), ["Chen", "Dev"]);

  await ben.agent.get("/user/feed?cursor=not-an-id").expect(400);
});

test("send request refuses a wrong status, myself, unknown users and repeats", async () => {
  const asha = await loggedInUser("Asha");
  const ben = await loggedInUser("Ben");

  await asha.agent.post(`/request/send/accepted/${ben.id}`).expect(400);
  await asha.agent.post(`/request/send/interested/${asha.id}`).expect(400);
  await asha.agent.post("/request/send/interested/not-an-id").expect(404);
  await asha.agent.post("/request/send/interested/000000000000000000000000").expect(404);

  await asha.agent.post(`/request/send/interested/${ben.id}`).expect(201);
  await asha.agent.post(`/request/send/interested/${ben.id}`).expect(409);
  await ben.agent.post(`/request/send/interested/${asha.id}`).expect(409);
});

test("accepting a request makes a connection for both people", async () => {
  const asha = await loggedInUser("Asha");
  const ben = await loggedInUser("Ben");
  await asha.agent.post(`/request/send/interested/${ben.id}`).expect(201);

  const received = await ben.agent.get("/user/requests/received").expect(200);
  assert.equal(received.body.requests.length, 1);
  assert.equal(received.body.requests[0].fromUser.firstName, "Asha");
  assert.equal(received.body.requests[0].fromUser.email, undefined);
  const requestId = received.body.requests[0].id;

  // Only Ben can answer it.
  await asha.agent.post(`/request/review/accepted/${requestId}`).expect(404);
  await ben.agent.post(`/request/review/maybe/${requestId}`).expect(400);
  await ben.agent.post(`/request/review/accepted/${requestId}`).expect(200);
  // And only once.
  await ben.agent.post(`/request/review/rejected/${requestId}`).expect(404);

  const empty = await ben.agent.get("/user/requests/received").expect(200);
  assert.equal(empty.body.requests.length, 0);

  const benConnections = await ben.agent.get("/user/connections").expect(200);
  const ashaConnections = await asha.agent.get("/user/connections").expect(200);
  assert.deepEqual(benConnections.body.connections.map((u: { firstName: string }) => u.firstName), ["Asha"]);
  assert.deepEqual(ashaConnections.body.connections.map((u: { firstName: string }) => u.firstName), ["Ben"]);
});

test("rejected and ignored requests don't show up as received or connected", async () => {
  const asha = await loggedInUser("Asha");
  const ben = await loggedInUser("Ben");
  const chen = await loggedInUser("Chen");
  await asha.agent.post(`/request/send/interested/${ben.id}`).expect(201);
  await chen.agent.post(`/request/send/ignored/${ben.id}`).expect(201);

  const received = await ben.agent.get("/user/requests/received").expect(200);
  assert.deepEqual(received.body.requests.map((r: { fromUser: { firstName: string } }) => r.fromUser.firstName), ["Asha"]);
  await ben.agent.post(`/request/review/rejected/${received.body.requests[0].id}`).expect(200);

  const connections = await ben.agent.get("/user/connections").expect(200);
  assert.equal(connections.body.connections.length, 0);
});

test("the new routes need a login", async () => {
  await request(app).post("/request/send/interested/000000000000000000000000").expect(401);
  await request(app).post("/request/review/accepted/000000000000000000000000").expect(401);
  await request(app).get("/user/requests/received").expect(401);
  await request(app).get("/user/connections").expect(401);
  await request(app).get("/user/feed").expect(401);
  await request(app).patch("/profile/password").expect(401);
});
