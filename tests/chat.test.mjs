import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { connect } from "../backend/src/db.mjs";
import { createApp } from "../backend/src/app.mjs";
import { databaseName, dropTestDatabase } from "./helpers.mjs";

test("portal chat: private per customer, limited to the store, unread counts", async () => {
  const name = databaseName();
  Object.assign(process.env, { DB_NAME: name, ADMIN_EMAIL: "boss@example.test", ADMIN_PASSWORD: "long-test-password" });
  const db = await connect();
  const server = createApp(db).listen(0, "127.0.0.1");
  await once(server, "listening");
  const base = "http://127.0.0.1:" + server.address().port + "/api/";
  const call = async (path, body, cookie = "") => {
    const r = await fetch(base + path, {
      method: body ? "POST" : "GET",
      headers: { Origin: "http://127.0.0.1:5173", Cookie: cookie, ...(body ? { "Content-Type": "application/json" } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    return { status: r.status, data: await r.json(), cookie: r.headers.get("set-cookie")?.split(";")[0] || "" };
  };
  try {
    const boss = (await call("admin/login", { email: "boss@example.test", password: "long-test-password" })).cookie;
    const store = (await call("admin/stores/create", { name: "Second" }, boss)).data;
    await call("admin/users/create", { email: "other@example.test", name: "Other", role: "staff", storeId: store.id, password: "long-test-password" }, boss);
    const other = (await call("admin/login", { email: "other@example.test", password: "long-test-password" })).cookie;
    const ali = (await call("register", { name: "Ali", email: "ali@example.test", password: "test-password" })).cookie;
    const sara = (await call("register", { name: "Sara", email: "sara@example.test", password: "test-password" })).cookie;

    assert.equal((await call("chat")).status, 401);
    assert.equal((await call("admin/chat", null, ali)).status, 401);
    assert.equal((await call("chat", { message: "  " }, ali)).status, 400);
    assert.equal((await call("chat", { message: "x".repeat(2001) }, ali)).status, 400);
    // A customer cannot choose the conversation or the sender.
    const sent = await call("chat", { message: "Salam <b>", email: "sara@example.test", sender: "staff" }, ali);
    assert.equal(sent.data.messages[0].sender, "client");
    assert.deepEqual((await call("chat", null, sara)).data, { messages: [], unread: 0 });
    assert.equal((await call("chat/thread", { email: "ali@example.test" }, sara)).status, 403);

    const inbox = (await call("admin/inbox", null, boss)).data;
    assert.equal(inbox.chatUnread, 1);
    assert.equal(inbox.chatLatest.name, "Ali");
    assert.equal((await call("admin/inbox", null, other)).data.chatLatest, null);
    assert.equal((await call("admin/chat", null, boss)).data[0].unread, 1);
    assert.deepEqual((await call("admin/chat", null, other)).data, []);
    for (const path of ["admin/chat/thread", "admin/chat", "admin/chat/read"])
      assert.equal((await call(path, { email: "ali@example.test", message: "hi", upTo: 1 }, other)).status, 404);

    const thread = (await call("admin/chat/thread", { email: "ali@example.test" }, boss)).data;
    assert.equal(thread.unread, 1);
    assert.equal((await call("admin/chat/read", { email: "ali@example.test", upTo: thread.messages[0].id }, boss)).data.unread, 0);
    assert.equal((await call("admin/chat", { email: "ali@example.test", message: "Walaikum salam" }, boss)).status, 200);
    const mine = (await call("chat", null, ali)).data;
    assert.equal(mine.unread, 1);
    assert.equal("staff_name" in mine.messages[1], false);
    assert.equal((await call("chat/read", { upTo: mine.messages[1].id }, ali)).data.unread, 0);
    assert.equal((await call("admin/chat/thread", { email: "boss@example.test" }, boss)).status, 404);
  } finally {
    server.close();
    await db.close();
    await dropTestDatabase(name);
  }
});
