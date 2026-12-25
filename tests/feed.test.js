const { test, before, beforeEach, after } = require("node:test");
const assert = require("node:assert/strict");
const { createUser, startDatabase, clearDatabase, stopDatabase } = require("./setup");

before(startDatabase);
beforeEach(clearDatabase);
after(stopDatabase);

const names = (res) => res.body.users.map((user) => user.firstName);

test("the feed hides me and everyone I already dealt with", async () => {
  const asha = await createUser("Asha");
  const ben = await createUser("Ben");
  const chen = await createUser("Chen");
  await createUser("Dev");
  await asha.agent.post(`/requests/${ben.id}`).send({ status: "ignored" }).expect(201);
  await chen.agent.post(`/requests/${asha.id}`).send({ status: "interested" }).expect(201);

  const res = await asha.agent.get("/feed").expect(200);
  assert.deepEqual(names(res), ["Dev"]);
  assert.equal(res.body.users[0].email, undefined);
  assert.equal(res.body.nextAfter, null);
});

test("pages don't skip anyone, even when I act on a page before the next one", async () => {
  const asha = await createUser("Asha");
  for (const name of ["Ben", "Chen", "Dev", "Esha"]) await createUser(name);

  const first = await asha.agent.get("/feed?limit=2").expect(200);
  assert.deepEqual(names(first), ["Esha", "Dev"]);
  for (const user of first.body.users) {
    await asha.agent.post(`/requests/${user.id}`).send({ status: "ignored" }).expect(201);
  }

  const second = await asha.agent.get(`/feed?limit=2&after=${first.body.nextAfter}`).expect(200);
  assert.deepEqual(names(second), ["Chen", "Ben"]);
  assert.equal(second.body.nextAfter, null);
});

test("wrong page values are refused", async () => {
  const asha = await createUser("Asha");
  for (const query of ["limit=0", "limit=51", "limit=abc", "limit=", "after=abc"]) {
    const res = await asha.agent.get(`/feed?${query}`);
    assert.equal(res.status, 400, query);
  }
});
