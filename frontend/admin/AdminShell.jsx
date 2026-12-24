import React,{useEffect,useState,useRef} from "react";
import {StoreControl,roleLabel} from "./AccessContext";
import {useAdminData,visitsOf,lowStock} from "./AdminData";
import "./admin-ui.css";
import SharedIcon from "../shared/Icon";
import Alerts,{AlertSettings} from "../shared/Alerts";
export const Icon=({name})=><SharedIcon name={name} className="ecc-ad-icon"/>;
const sections=[
 ["Operations",[["dashboard","Dashboard","dashboard"],["bookings","Bookings","calendar_month"],["chat","Customer chat","forum"],["workshop-jobs","Workshop Jobs","build"],["home-services","Home Services","home_repair_service"],["pickup-delivery","Pickup & Delivery","local_shipping"]]],
 ["Garage & fleet",[["customers","Customers","group"],["vehicles","Vehicles","directions_car"],["inventory","Inventory","inventory_2"],["employees","Employees","badge"]]],
 ["Business",[["finance","Finance","account_balance_wallet"],["expenses","Expenses","receipt"],["reports","Profit & reports","bar_chart"],["settings","Settings","settings"]]],
 ["Management",[["work","Portfolio","photo_library"],["customize","Customize","palette"],["inbox","Client inbox","inbox"],["records","Workshop records","database"],["access","Users & workshops","manage_accounts"],["account","My account","person"]]]
];
export const routeTitle=route=>route==="dashboard"?"Workshop Dashboard":sections.flatMap(s=>s[1]).find(s=>s[0]===route)?.[1]||route;
export default function AdminShell({session,route,dark,toggleTheme,logout,children}){
  const {data,busy,error,refresh,markRead}=useAdminData();
  const [drawer,setDrawer]=useState(false),[open,setOpen]=useState(false),[query,setQuery]=useState(""),[notice,setNotice]=useState(""),[readBusy,setReadBusy]=useState(false);
  const bell=useRef(null),searchRef=useRef(null);
  const unread=(data?.notifications||[]).filter(n=>n.unread);
  const counts=data?{bookings:visitsOf(data).length,"workshop-jobs":visitsOf(data).filter(({c,v})=>v.status==="Confirmed"&&data.cards.some(x=>x.email===c.profile.email&&x.visit_id===v.id)).length,inventory:lowStock(data).length,inbox:data.messages.length,...(data.chatUnread?{chat:data.chatUnread}:{})}:{};
  const store=session.stores?.find(s=>s.id===session.storeId);
  useEffect(()=>{setDrawer(false);setOpen(false);setQuery("");setNotice("")},[route]);
  useEffect(()=>{const close=e=>{if(!bell.current?.contains(e.target))setOpen(false);if(!searchRef.current?.contains(e.target))setQuery("")};const escape=e=>{if(e.key==="Escape"){setOpen(false);setDrawer(false);setQuery("")}};document.addEventListener("pointerdown",close);document.addEventListener("keydown",escape);return()=>{document.removeEventListener("pointerdown",close);document.removeEventListener("keydown",escape)}},[]);
  async function read(ids){setReadBusy(true);setNotice("");try{await markRead(ids)}catch(e){setNotice(e.message)}finally{setReadBusy(false)}}
  function toggleNotifications(){if(open){setOpen(false);return}setOpen(true);if(unread.length)read(unread.map(n=>n.id))}
  const searchItems=data?[
    ...visitsOf(data).map(({c,v,car})=>({title:v.service,detail:[c.profile.name,car?.plate,v.date,v.status].filter(Boolean).join(" · "),route:"bookings"})),
    ...data.customers.flatMap(c=>[{title:c.profile.name,detail:c.guest?c.profile.phone:c.profile.email,route:"customers"},...c.cars.filter(car=>!car.transferred).map(car=>({title:car.model,detail:car.plate,route:"vehicles"}))]),
    ...["jobs","inventory"].flatMap(k=>data.records[k].map(r=>({title:r.body.name,detail:Object.values(r.body).slice(1).join(" · "),route:k==="jobs"?"workshop-jobs":"inventory"})))
  ]:[];
  const matches=query.trim()?searchItems.filter(x=>(x.title+" "+x.detail).toLowerCase().includes(query.trim().toLowerCase())).slice(0,8):[];
  const permitted=key=>!["work","customize","reports"].includes(key)||session.role==="super_admin";
  const name=session.name||session.email;
  const initials=name.split(/\s+/).map(s=>s[0]).slice(0,2).join("").toUpperCase();
  // Work that the staff started themselves needs no alert.
  const alerts=data&&[...(data.chatLatest?[{id:"chat:"+data.chatLatest.id,title:"Message from "+data.chatLatest.name,detail:data.chatLatest.body.slice(0,120),href:"#chat",icon:"forum"}]:[]),
    ...data.notifications.filter(n=>!n.id.startsWith("booking:")||n.title==="Booking · Requested").map(n=>({...n,title:n.title==="Booking · Requested"?"New booking request":n.title,href:"#"+n.route,icon:n.route==="inbox"?"mail":n.route==="vehicles"?"directions_car":"calendar_month"}))];
  return <div className="ecc-admin-shell">
    <Alerts account={"admin:"+session.email+":"+session.storeId} items={alerts} count={unread.length+(data?.chatUnread||0)} quiet={i=>route==="chat"&&!document.hidden&&i.id.startsWith("chat:")}/>
    {drawer&&<button className="ecc-ad-overlay" aria-label="Close navigation" onClick={()=>setDrawer(false)}/>}
    <aside className={"ecc-ad-sidebar "+(drawer?"is-open":"")}>
      <a className="ecc-ad-logo" href="#dashboard"><img src="/exotic-transparent.png" alt="Exotic Car Care"/></a>
      <div className="ecc-ad-nav-scroll"><div className="ecc-ad-store"><StoreControl/></div>
      <nav aria-label="Admin navigation">{sections.map(([label,links])=><div key={label} className="ecc-ad-nav-group"><div className="ecc-ad-nav-heading">{label}</div>
      {links.filter(([k])=>permitted(k)&&(k!=="access"||["super_admin","store_admin"].includes(session.role))).map(([k,title,icon])=><a key={k} href={"#"+k} aria-current={route===k?"page":undefined} className={"ecc-ad-nav-link "+(route===k?"active":"")}><Icon name={icon}/><span>{title}</span>{counts[k]!==undefined&&<span data-count={k} title={k==="inventory"?"Items with 3 or fewer in stock":undefined} className={"ecc-ad-count "+((k==="inventory"||k==="chat")&&counts[k]>0?"warning":"")}>{counts[k]}</span>}</a>)}</div>)}</nav></div>
      <footer className="ecc-ad-sidebar-footer"><a href="/" target="_blank" rel="noreferrer"><Icon name="language"/> Website <Icon name="open_in_new"/></a><button onClick={logout}><Icon name="logout"/> Sign out</button></footer>
    </aside>
    <div className="ecc-ad-main">
      <header className="ecc-ad-header">
        <button className="ecc-ad-icon-btn ecc-ad-mobile-menu" aria-label="Open navigation" onClick={()=>setDrawer(true)}><Icon name="menu"/></button>
        <div className="ecc-ad-search" ref={searchRef}><Icon name="search"/><input aria-label="Search admin records" placeholder="Search bookings, customers, vehicles..." value={query} onChange={e=>setQuery(e.target.value)}/>
          {query.trim()&&<div className="ecc-ad-pop ecc-ad-search-results">{matches.length?matches.map((m,i)=><a key={i} href={"#"+m.route} onClick={()=>setQuery("")}><strong>{m.title}</strong><small>{m.detail} · {routeTitle(m.route)}</small></a>):<p>{data?"No matching records.":"Loading records…"}</p>}</div>}
        </div>
        <div className="ecc-ad-header-right">
          <button className="ecc-ad-icon-btn" onClick={toggleTheme} aria-label={dark?"Light mode":"Dark mode"}><Icon name={dark?"light_mode":"dark_mode"}/></button>
          <div className="ecc-ad-bell" ref={bell}><button key={unread[0]?.id||"none"} className={"ecc-ad-icon-btn "+(unread.length?"ecc-ringing":"")} onClick={toggleNotifications} aria-expanded={open} aria-label="Notifications"><Icon name="notifications"/>{unread.length>0&&<span className="ecc-bell-count" aria-label="Unread notifications">{unread.length>9?"9+":unread.length}</span>}</button>
          {open&&<div className="ecc-ad-pop ecc-ad-notifications"><div className="ecc-ad-pop-head"><div><strong>Notifications</strong><small>{unread.length} unread · {store?.name||"Active workshop"}</small></div>{unread.length>0&&<button className="ecc-ad-btn small" disabled={readBusy} onClick={()=>read(unread.map(n=>n.id))}>Mark all read</button>}</div>
            <AlertSettings/>
            {notice&&<p role="alert">{notice}</p>}
            {!data?<p>Loading notifications…</p>:!data.notifications.length?<p>No booking or contact activity yet.</p>:<div className="ecc-ad-notification-list">{data.notifications.map(n=><a key={n.id} href={"#"+n.route} onClick={()=>setOpen(false)}><span className={"ecc-ad-notif-icon "+(n.unread?"unread":"")}><Icon name={n.route==="inbox"?"mail":"calendar_month"}/></span><div><strong>{n.title}</strong><small>{n.detail}</small><small>{String(n.date).slice(0,16).replace("T"," ")}</small></div>{n.unread&&<span className="ecc-ad-new">New</span>}</a>)}</div>}</div>}
          </div>
          <a href="#account" className="ecc-ad-profile"><span className="ecc-ad-avatar">{initials}</span><span><strong>{name}</strong><small>{roleLabel(session.role)}</small></span></a>
        </div>
      </header>
      <main className="ecc-ad-content">
        <div className="ecc-ad-context"><span><span className="ecc-ad-live-dot"/> {store?.name||"Active workshop"}</span><button className="ecc-ad-btn small" disabled={busy} onClick={refresh}><Icon name="refresh"/>{busy?"Syncing…":"Refresh"}</button></div>
        {error&&<div className="ecc-ad-alert" role="alert">{error} {data?"Showing last successfully loaded data.":""} <button onClick={refresh}>Retry</button></div>}
        {children}
      </main>
    </div>
  </div>
}
