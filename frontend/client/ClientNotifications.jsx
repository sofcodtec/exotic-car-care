import React,{useCallback,useEffect,useRef,useState} from "react";
import {api} from "../shared/api";
import {AlertSettings} from "../shared/Alerts";
const linkFor=n=>/^(Vehicle (transferred|added|request)|Someone claims)/.test(n.title)?"#client/vehicles":/^(Invoice|Payment|Earlier)/.test(n.title)?"#client/payments":"#client/bookings";
export default function ClientNotifications({authenticate,onItems}){
 const [items,setItems]=useState([]),[open,setOpen]=useState(false),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 const last=useRef(null),panel=useRef(null),alive=useRef(true),auth=useRef(authenticate),running=useRef(false);
 auth.current=authenticate;
 const refresh=useCallback(async()=>{
  if(running.current)return;running.current=true;
  try{const next=await api("client-notifications");if(!alive.current)return;setItems(next);onItems?.(next.map(n=>({...n,href:linkFor(n)})));setError("");
   const newest=next[0]?.id||"";if(last.current!==newest){last.current=newest;if(newest){const session=await api("session");if(alive.current&&session.data)auth.current(session)}}
  }catch(e){if(alive.current)setError(e.message)}finally{running.current=false}
 },[]);
 useEffect(()=>{alive.current=true;refresh();const timer=setInterval(refresh,12000);const storage=e=>{if(e.key==="af-refresh")refresh()};const dismiss=e=>{if(!panel.current?.contains(e.target))setOpen(false)};window.addEventListener("focus",refresh);window.addEventListener("storage",storage);document.addEventListener("pointerdown",dismiss);return()=>{alive.current=false;clearInterval(timer);window.removeEventListener("focus",refresh);window.removeEventListener("storage",storage);document.removeEventListener("pointerdown",dismiss)}},[refresh]);
 const unread=items.filter(n=>n.unread);
 async function read(){setBusy(true);try{let next;for(let i=0;i<unread.length;i+=500)next=await api("client-notifications",{ids:unread.slice(i,i+500).map(n=>n.id)});if(next){setItems(next);onItems?.(next.map(n=>({...n,href:linkFor(n)})))}setError("")}catch(e){setError(e.message)}finally{setBusy(false)}}
 return <div className="cl-notifications" ref={panel}><button key={unread[0]?.id||"none"} className={unread.length?"ecc-ringing":""} aria-label="Client notifications" aria-expanded={open} onClick={()=>{setOpen(!open);if(!open&&unread.length&&!busy)read()}}><span className="material-symbols-outlined" aria-hidden="true">notifications</span>{unread.length>0&&<span className="ecc-bell-count" aria-label="Unread client notifications">{unread.length>9?"9+":unread.length}</span>}</button>
 {open&&<div className="cl-notifications-menu"><div className="cl-notifications-heading"><strong>Notifications</strong><small>{unread.length} unread</small></div><AlertSettings/>{error&&<p role="alert">{error}</p>}{!items.length&&!error&&<p>No updates yet.</p>}{items.map(n=><a key={n.id} href={linkFor(n)} onClick={()=>setOpen(false)}><strong>{n.title}</strong><small>{n.detail}</small><small>{new Date(n.created).toLocaleString()}</small></a>)}</div>}</div>
}
