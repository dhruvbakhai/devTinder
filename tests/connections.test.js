const { test, before, beforeEach, after } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const { createUser, startDatabase, clearDatabase, stopDatabase } = require("./setup");
const app = require("../src/app");

before(startDatabase);
beforeEach(clearDatabase);
after(stopDatabase);

function sendRequest(from, to, status = "interested") {
  return from.agent.post(`/requests/${to.id}`).send({ status });
}

test("a request can be sent, seen and accepted", async () => {
  const asha = await createUser("Asha");
  const ben = await createUser("Ben");
  await sendRequest(asha, ben).expect(201);

  const received = await ben.agent.get("/requests/received").expect(200);
  assert.equal(received.body.requests.length, 1);
  assert.equal(received.body.requests[0].from.firstName, "Asha");
  assert.equal(received.body.requests[0].from.email, undefined);

  const id = received.body.requests[0].id;
  await ben.agent.patch(`/requests/${id}`).send({ status: "accepted" }).expect(200);

  const ashaList = await asha.agent.get("/connections").expect(200);
  const benList = await ben.agent.get("/connections").expect(200);
  assert.deepEqual(ashaList.body.connections.map((user) => user.firstName), ["Ben"]);
  assert.deepEqual(benList.body.connections.map((user) => user.firstName), ["Asha"]);
  assert.equal(benList.body.connections[0].email, undefined);
});

test("only the receiver can answer, and only once", async () => {
  const asha = await createUser("Asha");
  const ben = await createUser("Ben");
  const chen = await createUser("Chen");
  const { body } = await sendRequest(asha, ben);
  const url = `/requests/${body.request.id}`;

  await asha.agent.patch(url).send({ status: "accepted" }).expect(404);
  await chen.agent.patch(url).send({ status: "accepted" }).expect(404);
  await ben.agent.patch(url).send({ status: "rejected" }).expect(200);
  await ben.agent.patch(url).send({ status: "accepted" }).expect(404);

  const list = await ben.agent.get("/connections");
  assert.equal(list.body.connections.length, 0);
});

test("two people requesting each other at the same moment make one request", async () => {
  const asha = await createUser("Asha");
  const ben = await createUser("Ben");
  const results = await Promise.all([sendRequest(asha, ben), sendRequest(ben, asha)]);
  assert.deepEqual(results.map((res) => res.status).sort(), [201, 409]);
});

test("an ignored developer is not told and gets no request", async () => {
  const asha = await createUser("Asha");
  const ben = await createUser("Ben");
  await sendRequest(asha, ben, "ignored").expect(201);
  const received = await ben.agent.get("/requests/received");
  assert.equal(received.body.requests.length, 0);
});

test("wrong requests are refused", async () => {
  const asha = await createUser("Asha");
  const ben = await createUser("Ben");
  await sendRequest(asha, asha).expect(400);
  await sendRequest(asha, ben, "accepted").expect(400);
  await sendRequest(asha, { id: "abc" }).expect(400);
  await sendRequest(asha, { id: "64b000000000000000000000" }).expect(404);
  await request(app).post(`/requests/${ben.id}`).send({ status: "interested" }).expect(401);
  await request(app).get("/connections").expect(401);
});
