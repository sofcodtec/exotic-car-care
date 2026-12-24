import React, { useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import "./alerts.css";
let audio;
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };
// Browsers allow sound only after the first tap or key press on the page.
const unlock = () => { try { audio ??= new AudioContext(); if (audio.state === "suspended") audio.resume(); } catch { /* no audio device */ } };
if (typeof window !== "undefined") for (const type of ["pointerdown", "keydown"]) window.addEventListener(type, unlock, { passive: true });
export const soundOn = () => store.get("ecc-sound") !== "off";
export function chime() {
  if (!audio || audio.state !== "running") return;
  // Two soft bell notes.
  [[880, 0], [1318.5, 0.16]].forEach(([pitch, wait]) => {
    const at = audio.currentTime + wait, tone = audio.createOscillator(), level = audio.createGain();
    tone.frequency.value = pitch;
    level.gain.setValueAtTime(0.0001, at);
    level.gain.exponentialRampToValueAtTime(0.35, at + 0.015);
    level.gain.exponentialRampToValueAtTime(0.0001, at + 0.75);
    tone.connect(level).connect(audio.destination);
    tone.start(at);
    tone.stop(at + 0.8);
  });
}
async function systemAlert({ id, title, detail, href }) {
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  const options = { body: detail, icon: "/exotic.png", tag: id, data: { url: location.pathname + href } };
  try { const worker = await navigator.serviceWorker.register("/sw.js"); await navigator.serviceWorker.ready; await worker.showNotification(title, options); }
  catch { try { new Notification(title, options); } catch { /* not supported */ } }
}
// Shows a pop-up and plays a sound for each item that this account has not been alerted about before.
export default function Alerts({ account, items, count, quiet }) {
  const [shown, setShown] = useState([]), key = "ecc-alerted:" + account;
  const timers = useRef(new Set());
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const ids = items?.map((i) => i.id).join("|");
  useEffect(() => {
    if (!items) return;
    // Read again each time, so two open tabs do not repeat an alert.
    const saved = store.get(key), known = new Set(JSON.parse(saved || "[]"));
    const fresh = items.filter((i) => !known.has(i.id));
    if (!fresh.length) { if (saved === null) store.set(key, "[]"); return; }
    store.set(key, JSON.stringify([...fresh.map((i) => i.id), ...known].slice(0, 600)));
    if (saved === null) return; // the first visit on this device only records what exists
    const loud = fresh.filter((i) => !quiet?.(i));
    if (!loud.length) return;
    if (soundOn()) chime();
    if (document.hidden) loud.slice(0, 3).forEach(systemAlert);
    setShown((list) => [...loud.slice(0, 3), ...list].slice(0, 4));
    const timer = setTimeout(() => { timers.current.delete(timer); setShown((list) => list.filter((i) => !loud.some((l) => l.id === i.id))); }, 9000);
    timers.current.add(timer);
  }, [ids, key]);
  useEffect(() => {
    const plain = document.title.replace(/^\(\d+\) /, "");
    document.title = count ? "(" + count + ") " + plain : plain;
  });
  return <div className="ecc-toasts" aria-live="polite">{shown.map((i) => <div className="ecc-toast" key={i.id}><a href={i.href} onClick={() => setShown(shown.filter((x) => x.id !== i.id))}><span className="ecc-toast-icon"><Icon name={i.icon || "notifications"} /></span><span><strong>{i.title}</strong><small>{i.detail}</small></span></a><button aria-label="Close alert" onClick={() => setShown(shown.filter((x) => x.id !== i.id))}><Icon name="close" /></button></div>)}</div>;
}
export function AlertSettings() {
  const [on, setOn] = useState(soundOn()), supported = typeof Notification !== "undefined", [allowed, setAllowed] = useState(supported ? Notification.permission : "none");
  return <div className="ecc-alert-settings">
    <button type="button" aria-pressed={on} onClick={() => { store.set("ecc-sound", on ? "off" : "on"); setOn(!on); if (!on) { unlock(); setTimeout(chime, 80); } }}><Icon name={on ? "volume_up" : "volume_off"} />Sound {on ? "on" : "off"}</button>
    {allowed === "default" && <button type="button" onClick={async () => setAllowed(await Notification.requestPermission())}><Icon name="notifications" />Show on this device</button>}
    {allowed === "granted" && <span>Device alerts on</span>}
    {allowed === "denied" && <span>Device alerts are blocked in the browser settings</span>}
  </div>;
}
