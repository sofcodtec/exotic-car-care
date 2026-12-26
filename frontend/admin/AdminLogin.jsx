import React, { useState } from "react";
import { PasswordRecovery } from "../shared/Passwords";
import { api } from "../shared/api";
export default function AdminLogin({ authenticate, serviceError }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const session = await api("login", Object.fromEntries(new FormData(e.currentTarget)));
      if(location.hash.startsWith("#reset-password?"))location.hash="dashboard";
      authenticate(session);
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }
  return (
    <div className="af">
      <div className="ecc-admin-head">
        <a className="ecc-logo" href="/"><img src="/exotic-transparent.png" alt="Exotic Car Care" /></a>
      </div>
      <section className="af-wrap af-auth">
        <div>
          <sup>Exotic Car Care · Workshop</sup>
          <h1>Admin sign in</h1>
          <form onSubmit={submit}>
            <input type="email" required name="email" placeholder="Email address" aria-label="Email address" autoComplete="username" />
            <input required name="password" type="password" minLength="8" maxLength="128" placeholder="Password (8+ characters)" aria-label="Password" autoComplete="current-password" />
            <p role="alert">{error || serviceError}</p>
            <button className="af-btn" disabled={busy}>{busy ? "Signing in…" : "Sign in ↗"}</button>
          </form>
          <PasswordRecovery />
        </div>
        <div className="af-photo branded-photo branded-mechanic">
          <img alt="Technician working on a Honda City" src="/images/workshop/mechanic.webp" />
        </div>
      </section>
    </div>
  );
}
