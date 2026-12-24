import React, { useEffect, useRef, useState } from "react";
import "./chat.css";
const when = (value) => new Date(value).toLocaleString([], { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

// Runs a refresh repeatedly. A hidden tab pauses it unless "always" is set.
export function usePolling(refresh, delay, always = false) {
  const latest = useRef(refresh);
  latest.current = refresh;
  useEffect(() => {
    const run = () => { if (always || !document.hidden) latest.current(); };
    run();
    const timer = setInterval(run, delay);
    document.addEventListener("visibilitychange", run);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", run); };
  }, [delay, always]);
}
export function ChatWindow({ messages, mine, send, empty, error }) {
  const [text, setText] = useState(""), [busy, setBusy] = useState(false), [failed, setFailed] = useState("");
  const list = useRef(null), last = messages?.at(-1)?.id;
  useEffect(() => { if (list.current) list.current.scrollTop = list.current.scrollHeight; }, [last]);
  async function submit(e) {
    e?.preventDefault();
    if (!text.trim() || busy) return;
    setBusy(true);
    setFailed("");
    try { await send(text.trim()); setText(""); }
    catch (err) { setFailed(err.message); }
    finally { setBusy(false); }
  }
  return (
    <div className="ecc-chat">
      <div className="ecc-chat-list" ref={list} role="log" aria-label="Messages" tabIndex={0}>
        {!messages ? <p className="ecc-chat-empty">Loading messages…</p> : !messages.length ? <p className="ecc-chat-empty">{empty}</p> :
          messages.map((m) => (
            <div key={m.id} className={"ecc-chat-message " + (m.sender === mine ? "mine" : "")}>
              <div>{m.body}</div>
              <time dateTime={m.created}>{m.staff_name ? m.staff_name + " · " : ""}{when(m.created)}</time>
            </div>
          ))}
      </div>
      {(failed || error) && <p className="ecc-chat-error" role="alert">{failed || error}</p>}
      <form className="ecc-chat-form" onSubmit={submit}>
        <textarea rows={1} maxLength={2000} aria-label="Message" placeholder="Write a message…" value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            // Enter sends on a computer; on a phone it starts a new line.
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && matchMedia("(pointer: fine)").matches) submit(e);
          }} />
        <button aria-label="Send message" disabled={busy || !text.trim()}>
          <span className="material-symbols-outlined" aria-hidden="true">send</span>
        </button>
      </form>
    </div>
  );
}
