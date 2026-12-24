import React, { useState,useEffect } from "react";
import { api } from "../shared/api";

import { roleLabel } from "./AccessContext";
import { ChangePassword } from "../shared/Passwords";
const card="rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-white dark:bg-neutral-900 p-5";
const input="block w-full border rounded-lg bg-transparent px-3 py-2 mt-1 dark:bg-neutral-900";
const primary="rounded-lg bg-light-primary text-light-on-primary px-4 py-2 font-semibold";
const secondary="rounded-lg border px-3 py-1.5 text-sm";
function Field({label,children,...p}){return <label className="block text-sm font-medium">{label}{children||<input {...p} className={input}/>}</label>}
export default function Access({route,session,authenticate}){
  const [data,setData]=useState(null),[status,setStatus]=useState(""),[busy,setBusy]=useState(false),[code,setCode]=useState(null),[verify,setVerify]=useState(null);
  const superAdmin=session.role==="super_admin";
  const store=session.stores?.find(s=>s.id===session.storeId);
  async function load(){try{setData(await api("access"));}catch(e){setStatus(e.message)}}
  useEffect(()=>{if(route==="access")load()},[route,session.storeId]);
  const permitted=user=>user.role!=="super_admin"&&user.store_id===session.storeId&&(superAdmin||["staff","client"].includes(user.role));
  async function action(endpoint,body,message){
    setBusy(true);setStatus("");
    try {const result=await api(endpoint,body);setStatus(message);await load();return result;}
    catch(e){setStatus(e.message);return null;}finally{setBusy(false)}
  }
  async function createStore(e){e.preventDefault();const form=e.currentTarget;const result=await action("stores/create",Object.fromEntries(new FormData(form)),"Workshop created. Select it from Active workshop.");
    if(result){form.reset();try{authenticate(await api("session"));}catch(e){setStatus(e.message);}}}
  async function createUser(e){e.preventDefault();const form=e.currentTarget;const vals=Object.fromEntries(new FormData(form));if(vals.password!==vals.confirm){setStatus("Passwords do not match.");return;}
    if(await action("users/create",{...vals,storeId:session.storeId},"User created. They can sign in with their email and chosen password."))form.reset();}
  async function issue(){if(!verify?.confirmed)return;
    const result=await action("password-resets/issue",{email:verify.email,verified:true},"One-time reset code generated.");
    if(result){setCode(result);setVerify(null)}}
  return <div className="min-w-0 space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1"><h1 className="text-3xl font-bold">{route==="account"?"My account":"Users & workshops"}</h1><p className="text-neutral-500 mt-1">{store?.name} · {roleLabel(session.role)}</p></div>
        {route==="access"&&<button className={secondary} onClick={load}>Refresh</button>}</div>
      {route==="account"?<div className="max-w-xl space-y-4"><div className={card}><strong>{session.name||session.email}</strong><p>{session.email}</p><p className="text-neutral-500">{roleLabel(session.role)}</p></div><ChangePassword onChanged={()=>location.replace("/admin")}/></div>:<>
        <p role="status" className="text-sm">{status}</p>
        <div className="grid xl:grid-cols-2 gap-5">
          {superAdmin&&<section className={card}>
            <h2 className="text-lg font-bold mb-3">Create workshop</h2>
            <form onSubmit={createStore} className="space-y-3">
              <Field label="Workshop name" name="name" placeholder="e.g. DHA Branch" required maxLength={100}/>
              <Field label="Workshop address" name="address" placeholder="Optional address" maxLength={300}/>
              <button className={primary} disabled={busy}>Create workshop</button>
            </form>
          </section>}
          <section className={card}>
            <h2 className="text-lg font-bold mb-3">Create admin user</h2>
            <p className="text-sm text-neutral-500 mb-3">Assigning user to <strong>{store?.name||"Active workshop"}</strong>.</p>
            <form className="space-y-3" onSubmit={createUser}>
              <Field label="Full name" name="name" required maxLength={100}/>
              <Field label="Email address" name="email" type="email" required/>
              <Field label="Role"><select name="role" aria-label="Role" className={input}>{superAdmin&&<option value="store_admin">Workshop Admin</option>}<option value="staff">Staff</option></select></Field>
              <Field label="Initial password" name="password" type="password" required minLength={14} maxLength={128} autoComplete="new-password"/>
              <Field label="Confirm password" name="confirm" type="password" required minLength={14} maxLength={128} autoComplete="new-password"/>
              <button className={primary} disabled={busy}>Create user</button>
            </form>
          </section>
        </div>
        {superAdmin&&<section className={card}><h2 className="text-lg font-bold mb-3">Workshops</h2><div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">
          {(data?.stores||[]).map(s=><div key={s.id} className="border rounded-lg p-3"><p className="font-semibold">{s.name}</p><p className="text-xs text-neutral-500">{s.address||"No address"}</p>{s.id===session.storeId?<span className="inline-block mt-2 text-sm text-emerald-700 dark:text-emerald-400">Active workshop</span>:<button className={secondary+" mt-2"} disabled={busy} onClick={async()=>{try{authenticate(await api("switch-store",{storeId:s.id}))}catch(e){setStatus(e.message)}}}>Open store</button>}</div>)}
        </div></section>}
        <section className={card}>
          <h2 className="text-lg font-bold mb-3">Admin users</h2>
          <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left border-b"><th className="py-2">Name / email</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead><tbody>
          {(data?.users||[]).map(u=><tr key={u.email} className="border-b"><td className="py-3"><p className="font-semibold">{u.name}</p><p className="text-neutral-500">{u.email}</p></td><td>{roleLabel(u.role)}</td><td>{u.active?"Active":"Disabled"}</td><td><div className="flex flex-wrap gap-2">
            {permitted(u)&&u.email!==session.email&&<><button className={secondary} disabled={busy} onClick={()=>action("users/status",{email:u.email,active:!u.active},u.active?"User disabled and sessions revoked.":"User enabled.")}>{u.active?"Disable":"Enable"}</button>{u.active&&<button className={secondary} onClick={()=>{setCode(null);setVerify({email:u.email,confirmed:false})}}>Reset password</button>}</>}
            {u.email===session.email&&<a href="#account" className="underline">My account</a>}
          </div></td></tr>)}</tbody></table></div>
          {data&&!data.users.length&&<p className="text-neutral-500 mt-3">No staff users in this workshop.</p>}
        </section>
        <section className={card}>
          <h2 className="text-lg font-bold mb-2">Password reset requests</h2>
          <p className="text-sm text-neutral-500 mb-4">Verify the account holder in person or through your trusted contact process. Only then issue a one-time code.</p>
          {(data?.resets||[]).map(u=><div key={u.email} className="border-b py-3 flex items-center flex-wrap gap-3"><div className="flex-1"><strong>{u.name}</strong><p className="text-sm text-neutral-500">{u.email} · {roleLabel(u.role)}</p></div><span className="text-xs">{u.expires&&Date.parse(u.expires)>Date.now()?"Code issued":"Pending"}</span><button className={secondary} disabled={busy} onClick={()=>{setCode(null);setVerify({email:u.email,confirmed:false})}}>Issue reset code</button></div>)}
          {data&&!data.resets.length&&<p className="text-neutral-500 text-sm">No pending requests for this workshop.</p>}
        </section>
        {verify&&<section className={card+" space-y-3"} role="dialog" aria-label="Verify reset request">
          <h2 className="text-lg font-bold">Verify account holder</h2><p>{verify.email}</p>
          <label className="flex items-center gap-2"><input type="checkbox" checked={verify.confirmed} onChange={e=>setVerify({...verify,confirmed:e.target.checked})}/>I have verified this person's identity.</label>
          <button className={primary} disabled={!verify.confirmed||busy} onClick={issue}>Generate one-time code</button> <button className={secondary} onClick={()=>setVerify(null)}>Cancel</button>
        </section>}
        {code&&<section className={card+" space-y-3"} aria-label="Generated reset code">
          <h2 className="text-lg font-bold">One-time reset code</h2><p className="text-sm">Share privately with {code.email}. Valid for 15 minutes. This code is displayed only once.</p>
          <div className="rounded bg-neutral-100 dark:bg-neutral-800 p-3 font-mono break-all">{code.code}</div>
          <button className={secondary} onClick={async()=>{try{await navigator.clipboard.writeText(code.code);setStatus("Code copied.")}catch{setStatus("Select and copy the displayed code.")}}}>Copy code</button> <button className={secondary} onClick={()=>setCode(null)}>Hide code</button>
        </section>}
      </>}
  </div>;
}
