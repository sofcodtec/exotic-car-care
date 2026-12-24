import { rateLimit, emailValue } from "./access.mjs";

const clientColumns = "id,sender,body,created";
const adminColumns = clientColumns + ",staff_name";
const messages = async (db, email, columns) => (await db.all(
  "SELECT " + columns + " FROM chat_messages WHERE email=$1 ORDER BY id DESC LIMIT 300", email)).reverse();
const unreadFor = async (db, email, sender) => Number((await db.one(
  "SELECT count(*) AS n FROM chat_messages WHERE email=$1 AND sender=$2 AND NOT seen", email, sender)).n);
const lastId = (v) => Number.isSafeInteger(v) && v > 0 && v < 2147483648;

// Unread customer messages for one store. Used by the admin sidebar.
export const chatUnread = async (db, store) => Number((await db.one(
  "SELECT count(*) AS n FROM chat_messages c JOIN users u USING(email) WHERE u.store_id=$1 AND NOT u.admin AND c.sender='client' AND NOT c.seen",
  store)).n);

// The newest unread customer message, for the alert in the admin panel.
export const chatLatest = async (db, store) => (await db.one(
  "SELECT c.id,c.body,u.name FROM chat_messages c JOIN users u USING(email) WHERE u.store_id=$1 AND NOT u.admin AND c.sender='client' AND NOT c.seen ORDER BY c.id DESC LIMIT 1",
  store)) || null;

// Private conversation between one customer and the staff of that customer's store.
export async function handleChat({ db, req, res, fail, path, post, admin, body, user, scope }) {
  if (!["/chat", "/chat/read", "/chat/thread"].includes(path)) return false;
  const text = typeof body.message === "string" ? body.message.trim() : "";
  const sending = post && path === "/chat";
  if (sending) {
    if (!text || text.length > 2000) return fail("Write a message of up to 2000 characters.");
    if (!(await rateLimit(db, req, "chat", user.email, 30))) return fail("Too many messages. Try again in one minute.", 429);
  }

  if (!admin) {
    // The customer is always taken from the session, never from the request.
    if (sending)
      await db.all("INSERT INTO chat_messages(email,sender,body) VALUES($1,'client',$2)", user.email, text);
    else if (post && path === "/chat/read") {
      if (!lastId(body.upTo)) return fail("Invalid message.");
      await db.all("UPDATE chat_messages SET seen=true WHERE email=$1 AND sender='staff' AND NOT seen AND id<=$2", user.email, body.upTo);
    } else if (post || path !== "/chat") return fail("Access denied", 403);
    return res.json({ messages: await messages(db, user.email, clientColumns), unread: await unreadFor(db, user.email, "staff") });
  }

  if (!post && path === "/chat")
    return res.json(await db.all(`SELECT u.email,u.name,last.body,last.sender,last.created,
        (SELECT count(*)::int FROM chat_messages c WHERE c.email=u.email AND c.sender='client' AND NOT c.seen) AS unread
      FROM users u JOIN LATERAL (SELECT body,sender,created,id FROM chat_messages c WHERE c.email=u.email ORDER BY id DESC LIMIT 1) last ON true
      WHERE u.store_id=$1 AND NOT u.admin ORDER BY last.id DESC LIMIT 300`, scope));
  if (!post) return fail("Access denied", 403);
  const email = emailValue(body.email);
  if (!(await db.one("SELECT email FROM users WHERE email=$1 AND store_id=$2 AND NOT admin", email, scope)))
    return fail("Customer not found in this workshop.", 404);
  if (sending)
    await db.all("INSERT INTO chat_messages(email,sender,staff_name,body) VALUES($1,'staff',$2,$3)", email, user.name, text);
  else if (path === "/chat/read") {
    if (!lastId(body.upTo)) return fail("Invalid message.");
    await db.all("UPDATE chat_messages SET seen=true WHERE email=$1 AND sender='client' AND NOT seen AND id<=$2", email, body.upTo);
  }
  return res.json({ messages: await messages(db, email, adminColumns), unread: await unreadFor(db, email, "client") });
}
