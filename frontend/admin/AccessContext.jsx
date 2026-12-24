import React, { createContext, useContext, useState } from "react";
import { api } from "../shared/api";
export const AdminContext=createContext(null);
export const useAdmin=()=>useContext(AdminContext);
export const roleLabel=role=>({super_admin:"Super Admin",store_admin:"Workshop Admin",staff:"Staff",client:"Customer"})[role]||role;
export function StoreControl(){
  const ctx=useAdmin(),[error,setError]=useState(""),[busy,setBusy]=useState(false);
  if(!ctx?.session?.admin)return null;
  const {session,authenticate}=ctx;
  const store=session.stores?.find(s=>s.id===session.storeId);
  async function change(e){
    setBusy(true);setError("");
    try {authenticate(await api("switch-store",{storeId:e.target.value}));}
    catch(e){setError(e.message);}finally{setBusy(false);}
  }
  return <div className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant p-3 space-y-2">
    <div className="text-xs text-neutral-500">{roleLabel(session.role)}</div>
    {session.role==="super_admin"?<label className="block text-xs font-semibold">Active workshop
      <select aria-label="Active workshop" className="mt-1 w-full border rounded-lg bg-transparent text-sm px-2 py-1.5 dark:bg-neutral-900" value={session.storeId||"main"} onChange={change} disabled={busy}>
        {(session.stores||[]).map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
      </select>
    </label>:<p className="text-sm font-semibold">{store?.name||"Assigned workshop"}</p>}
    {error&&<p role="alert" className="text-red-600 text-xs">{error}</p>}
  </div>;
}
