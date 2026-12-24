import React,{createContext,useContext,useEffect,useRef,useState,useCallback} from "react";
import {api} from "../shared/api";
const Data=createContext(null);
export const useAdminData=()=>useContext(Data);
export function AdminDataProvider({children}) {
  const [data,setData]=useState(null),[error,setError]=useState(""),[busy,setBusy]=useState(true);
  const seq=useRef(0),mounted=useRef(true);
  const refresh=useCallback(async()=>{
    const id=++seq.current;setBusy(true);
    try{const next=await api("inbox");if(mounted.current&&seq.current===id){setData(next);setError("");}}
    catch(e){if(mounted.current&&seq.current===id)setError(e.message);}
    finally{if(mounted.current&&seq.current===id)setBusy(false);}
  },[]);
  useEffect(()=>{
    mounted.current=true;refresh();
    const interval=setInterval(refresh,15000);
    const storage=e=>{if(e.key==="af-refresh")refresh()};
    window.addEventListener("storage",storage);window.addEventListener("focus",refresh);
    return()=>{mounted.current=false;++seq.current;clearInterval(interval);window.removeEventListener("storage",storage);window.removeEventListener("focus",refresh)};
  },[refresh]);
  const update=async()=>{localStorage.setItem("af-refresh",String(Date.now()));await refresh()};
  const markRead=async(ids)=>{
    if(!ids.length)return;
    // Only mark the snapshot that the administrator actually opened.
    for(let i=0;i<ids.length;i+=500)await api("notifications/read",{ids:ids.slice(i,i+500)});
    await refresh();
    localStorage.setItem("af-refresh",String(Date.now()));
  };
  return <Data.Provider value={{data,error,busy,refresh,update,markRead}}>{children}</Data.Provider>
}
export const money=n=>"PKR "+Number(n||0).toLocaleString("en-PK");
export const visitsOf=data=>(data?.customers||[]).flatMap(c=>(c.visits||[]).map(v=>({c,v,car:c.cars.find(x=>x.id===v.car)}))).sort((a,b)=>(b.v.date+" "+b.v.time).localeCompare(a.v.date+" "+a.v.time));
export const invoicesOf=data=>(data?.customers||[]).flatMap(c=>(c.history||[]).map(r=>({c,r}))).sort((a,b)=>b.r.date.localeCompare(a.r.date));
export const lowStock=data=>(data?.records?.inventory||[]).filter(r=>r.body.Quantity!==""&&Number.isFinite(+r.body.Quantity)&&+r.body.Quantity<=3);

// Customers without an account have an internal key in place of an email.
export const contactOf=c=>({name:c?.profile.name||"Customer",phone:c?.profile.phone||"",email:c?.guest?c.guest.email:c?.profile.email||""});
export const technicians=data=>[...new Set((data?.records?.employees||[]).filter(r=>r.body.demo!=="true").map(r=>r.body.name))];
