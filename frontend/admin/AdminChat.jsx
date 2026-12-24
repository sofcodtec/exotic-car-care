import React, { useRef, useState } from "react";
import { api } from "../shared/api";
import { ChatWindow, usePolling } from "../shared/Chat";
import { useAdminData } from "./AdminData";
import { Icon } from "./AdminShell";
export default function AdminChat() {
  const { data, refresh: refreshData } = useAdminData();
  const [threads, setThreads] = useState(null), [email, setEmail] = useState(""), [messages, setMessages] = useState(null);
  const [query, setQuery] = useState(""), [error, setError] = useState("");
  const current = useRef("");
  // Ignore replies that arrive after another customer was opened.
  const show = (who, result) => { if (current.current === who) setMessages(result.messages); };
  async function loadThread(who) {
    const result = await api("chat/thread", { email: who });
    show(who, result);
    const newest = result.messages.filter((m) => m.sender === "client").at(-1);
    if (result.unread && newest && current.current === who && !document.hidden) {
      await api("chat/read", { email: who, upTo: newest.id });
      refreshData();
    }
  }
  async function refresh() {
    try {
      if (current.current) await loadThread(current.current);
      setThreads(await api("chat"));
      setError("");
    } catch (err) { setError(err.message); }
  }
  usePolling(refresh, 5000);
  function open(who) {
    current.current = who;
    setEmail(who);
    setMessages(null);
    if (who) refresh();
  }
  async function send(message) {
    const who = email;
    show(who, await api("chat", { email: who, message }));
    refresh();
  }
  const started = new Set((threads || []).map((t) => t.email));
  const people = [...(threads || []), ...(data?.customers || []).filter((c) => !c.guest && !started.has(c.profile.email)).map((c) => ({ email: c.profile.email, name: c.profile.name, unread: 0 }))]
    .filter((p) => (p.name + " " + p.email).toLowerCase().includes(query.trim().toLowerCase()));
  const person = people.find((p) => p.email === email) || (threads || []).find((t) => t.email === email);
  return (
    <>
      <div className="ecc-ad-page-head"><div><h1>Customer chat</h1><p>Messages from the client portal for the active workshop.</p></div></div>
      <section className={"ecc-ad-panel ecc-inbox " + (email ? "has-open" : "")}>
        <div className="ecc-inbox-people">
          <input type="search" aria-label="Search customers" placeholder="Search customers" value={query} onChange={(e) => setQuery(e.target.value)} />
          {!threads && <p>{error || "Loading chats…"}</p>}
          {threads && !people.length && <p>No customers found.</p>}
          {threads && people.map((p) => (
            <button key={p.email} aria-current={p.email === email || undefined} onClick={() => open(p.email)}>
              <span className="ecc-ad-avatar">{p.name.slice(0, 2).toUpperCase()}</span>
              <div><strong>{p.name}</strong><small>{p.body ? (p.sender === "staff" ? "You: " : "") + p.body : "No messages yet"}</small></div>
              {p.unread > 0 && p.email !== email && <span className="ecc-chat-badge" aria-label={p.unread + " unread"}>{p.unread}</span>}
            </button>
          ))}
        </div>
        <div className="ecc-inbox-thread">
          {email ? (
            <>
              <div className="ecc-inbox-head">
                <button className="ecc-ad-icon-btn ecc-inbox-back" aria-label="Back to customers" onClick={() => open("")}><Icon name="arrow_back" /></button>
                <div><strong>{person?.name || email}</strong><small>{email}</small></div>
              </div>
              <ChatWindow key={email} messages={messages} mine="staff" send={send} error={error} empty="No messages yet. Write the first one." />
            </>
          ) : <div className="ecc-ad-empty"><Icon name="forum" /><strong>Select a customer to open the chat.</strong></div>}
        </div>
      </section>
    </>
  );
}
