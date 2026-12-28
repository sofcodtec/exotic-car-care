import React, { useState } from "react";
import { api, adminArea } from "./api";
export function PasswordRecovery() {
  const link=location.hash.startsWith("#reset-password?") ? new URLSearchParams(location.hash.slice("#reset-password?".length)) : null;
  const [mode,setMode]=useState(link?"reset":""), [status,setStatus]=useState(""), [busy,setBusy]=useState(false);
  function open(next){
    if(next==="" && (mode==="done"||location.hash.startsWith("#reset-password?"))){
      history.replaceState(null,"",adminArea?"/admin":"/#login");
      location.reload();return;
    }
    setMode(next);setStatus("");
  }
  async function submit(e){
    e.preventDefault();setBusy(true);setStatus("");
    const data=Object.fromEntries(new FormData(e.currentTarget));
    try {
      if(mode==="reset" && data.password!==data.confirm) throw Error("Passwords do not match.");
      const result=await api(mode==="forgot"?"forgot-password":"reset-password",data);
      setStatus(result.message);
      if(mode==="reset"){setMode("done");history.replaceState(null,"",adminArea?"/admin":"/#login");}
    } catch(e){setStatus(e.message);}finally{setBusy(false);}
  }
  if(!mode) return <button type="button" className="underline mt-4 text-sm block" onClick={()=>open("forgot")}>Forgot password?</button>;
  if(mode==="done") return <div className="mt-4 border rounded-lg p-3"><p role="status">{status}</p><button type="button" className="underline mt-2" onClick={()=>open("")}>Back to sign in</button></div>;
  return <section aria-label="Password recovery" className="mt-5 border border-neutral-300 rounded-lg p-4">
    <h2 className="text-xl font-bold mb-2">{mode==="forgot"?"Forgot password":"Reset password"}</h2>
    <p className="text-sm mb-3">{mode==="forgot"?"Enter your account email to receive a password reset link. If email is unavailable, contact your workshop administrator for a verified code.":"Choose a new password using your email reset link or a one-time code from your workshop administrator. It expires after 15 minutes."}</p>
    <form onSubmit={submit}>
      <input name="email" type="email" aria-label="Recovery email" placeholder="Account email" required autoComplete="email" defaultValue={link?.get("email")||""}/>
      {mode==="reset"&&<>
        <input name="code" aria-label="Reset code" placeholder="One-time reset code" required autoComplete="one-time-code" defaultValue={link?.get("code")||""}/>
        <input type="password" name="password" aria-label="New password" placeholder="New password" required minLength={adminArea?14:8} maxLength={128} autoComplete="new-password"/>
        <input type="password" name="confirm" aria-label="Confirm new password" placeholder="Confirm new password" required minLength={adminArea?14:8} maxLength={128} autoComplete="new-password"/>
      </>}
      <p role="status">{status}</p>
      <button className="af-btn" disabled={busy}>{busy?"Please wait…":mode==="forgot"?"Request password reset":"Reset password"}</button>
    </form>
    <div className="flex flex-wrap gap-3 mt-3 text-sm">
      <button type="button" className="underline" onClick={()=>open(mode==="forgot"?"reset":"forgot")}>{mode==="forgot"?"I have a reset code":"Request a code"}</button>
      <button type="button" className="underline" onClick={()=>open("")}>Back to sign in</button>
    </div>
    {adminArea&&<p className="text-xs mt-3 text-neutral-500">Super Admin recovery: run npm run admin:reset in the local project terminal.</p>}
  </section>;
}
export function ChangePassword({onChanged}){
  const [status,setStatus]=useState(""),[busy,setBusy]=useState(false);
  async function submit(e){e.preventDefault();setStatus("");setBusy(true);
    const data=Object.fromEntries(new FormData(e.currentTarget));
    try {if(data.password!==data.confirm)throw Error("Passwords do not match.");
      const r=await api("change-password",data);setStatus(r.message);onChanged?.();
    }catch(e){setStatus(e.message);}finally{setBusy(false);}
  }
  return <section className="rounded-xl border p-5 space-y-3 bg-white dark:bg-neutral-900">
    <h2 className="text-xl font-bold">Change password</h2>
    <p className="text-sm text-neutral-500">Changing your password signs out all existing sessions.</p>
    <form onSubmit={submit} className="space-y-3">
      {[[ "currentPassword","Current password",1],["password","New password",adminArea?14:8],["confirm","Confirm new password",adminArea?14:8]].map(([name,label,min])=><label key={name} className="block text-sm font-medium">{label}<input name={name} type="password" minLength={min} maxLength={128} required className="block mt-1 w-full rounded-lg border bg-transparent py-2 px-3" autoComplete={name==="currentPassword"?"current-password":"new-password"}/></label>)}
      <p role="status" className="text-sm">{status}</p>
      <button className="cl-btn rounded-lg bg-light-primary text-light-on-primary px-4 py-2 font-semibold" disabled={busy}>{busy?"Saving…":"Change password"}</button>
    </form>
  </section>;
}
