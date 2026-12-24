import React,{useState} from "react";
import {api} from "../shared/api";
import {useAdminData} from "./AdminData";
import {Icon} from "./AdminShell";
import PickOrType from "./PickOrType";
export const groups={
 inventory:["Part","SKU","Quantity","Unit price (PKR)","Supplier","Cost price (PKR)"],
 employees:["Employee","Role","Phone","Shift"],
 jobs:["Job","Vehicle plate","Technician","Status","Due date"],
 expenses:["Expense","Amount (PKR)","Date","Category"],
 suppliers:["Supplier","Contact","Phone","Address"],
 settings:["Setting","Value"]
};
const demo={
 inventory:[["Oil filter","DEMO-OF","12","850","Demo supplier"],["Brake pads","DEMO-BP","3","4200","Demo supplier"],["Engine oil","DEMO-EO","8","3500","Demo supplier"]],
 employees:[["Demo technician","Technician","Not assigned","Morning"],["Demo service advisor","Advisor","Not assigned","Morning"],["Demo supervisor","Supervisor","Not assigned","Evening"]],
 jobs:[["Oil change","DEMO-01","Demo technician","Queued"],["Brake inspection","DEMO-02","Demo technician","In progress"],["Vehicle inspection","DEMO-03","Demo technician","Completed"]],
 suppliers:[["Demo parts supplier","Demo contact","Not assigned","Demo address"],["Demo tyre supplier","Demo contact","Not assigned","Demo address"],["Demo oil supplier","Demo contact","Not assigned","Demo address"]],
};
const today=()=>new Date(Date.now()+5*36e5).toISOString().slice(0,10);
const categories=["Rent","Electricity","Gas","Water","Internet & phone","Lunch & tea","Fuel","Tools","Repairs","Transport"];
export function Status({value}){return <span className={"ecc-ad-status "+String(value).toLowerCase().replace(/[^a-z]+/g,"-")}>{value||"—"}</span>}
export default function Records({initial="inventory",fixed=false}){
 const {data,error:updateError,update}=useAdminData();
 const [kind,choose]=useState(initial),[edit,setEdit]=useState(null),[formKey,setFormKey]=useState(0),[showForm,setShowForm]=useState(false),[error,setError]=useState(""),[busy,setBusy]=useState(false),[query,setQuery]=useState("");
 const fields=groups[kind],rows=data?.records?.[kind]||[],path="records/"+kind;
 const visible=rows.filter(r=>Object.values(r.body).join(" ").toLowerCase().includes(query.toLowerCase()));
 function chooseKind(k){choose(k);setEdit(null);setQuery("");setError("");setShowForm(false);setFormKey(x=>x+1)}
 async function save(row,record){
  setBusy(true);setError("");try{await api(path,{id:row?.id,revision:row?.revision,record:record?{...record,...(row?.body.demo?{demo:"true"}:{})}:undefined,remove:!record});setEdit(null);setFormKey(x=>x+1);setShowForm(false);await update()}catch(e){setError(e.message)}finally{setBusy(false)}
 }
 async function addDemo(){
  if(!confirm("Add three clearly labelled demo records to this workshop? Remove them before using real data."))return;
  setBusy(true);setError("");try{for(const row of demo[kind]){const record=Object.fromEntries(fields.map((f,i)=>[i?f:"name",row[i]??today()]));await api(path,{record:{...record,demo:"true"}})}}catch(e){setError(e.message)}finally{await update();setBusy(false)}
 }
 async function clearDemo(){
  if(!confirm("Remove only the demo records in this section?"))return;
  setBusy(true);setError("");try{for(const r of rows.filter(r=>r.body.demo==="true"))await api(path,{id:r.id,revision:r.revision,remove:true})}catch(e){setError(e.message)}finally{await update();setBusy(false)}
 }
 return <section className="ecc-ad-panel">
 {!fixed&&<div className="ecc-ad-tabs">{Object.keys(groups).map(k=><button key={k} className={kind===k?"selected":""} onClick={()=>chooseKind(k)}>{k}</button>)}</div>}
 <div className="ecc-ad-panel-head"><div><h2>{fields[0]} records <span className="ecc-ad-total">{data?rows.length:"—"}</span></h2><p>Manage records for the active workshop.</p></div><div className="ecc-ad-actions">{demo[kind]&&data&&!rows.some(r=>r.body.demo==="true")&&<button className="ecc-ad-btn" disabled={busy} onClick={addDemo}>Add 3 demo records</button>}{rows.some(r=>r.body.demo==="true")&&<button className="ecc-ad-btn" disabled={busy} onClick={clearDemo}>Clear demo records</button>}<button className="ecc-ad-btn primary" onClick={()=>{setEdit(null);setFormKey(x=>x+1);setShowForm(!showForm)}}><Icon name="add"/> Add {fields[0]}</button></div></div>
 {error&&<div className="ecc-ad-alert" role="alert">{error}</div>}
 {(showForm||edit)&&<form key={kind+(edit?.id||"new")+formKey} className="ecc-ad-form" onSubmit={e=>{e.preventDefault();save(edit,Object.fromEntries(new FormData(e.currentTarget)))}}>
 {fields.map((f,i)=><label key={f}>{f}{f==="Category"?<PickOrType name="Category" label="Category" required options={categories} value={edit?.body.Category}/>:<input required={f!=="Cost price (PKR)"} type={/Quantity|PKR/.test(f)?"number":/date/i.test(f)?"date":"text"} min="0" step={/Quantity/.test(f)?"1":"any"} maxLength={250} name={i?f:"name"} defaultValue={edit?.body[i?f:"name"]??(f==="Date"?today():"")}/>}</label>)}
 <div className="ecc-ad-actions"><button className="ecc-ad-btn primary" disabled={busy}>{edit?"Save changes":"Save "+fields[0]}</button><button className="ecc-ad-btn" type="button" onClick={()=>{setEdit(null);setShowForm(false)}}>Cancel</button></div></form>}
 <div className="ecc-ad-toolbar"><input type="search" placeholder="Search records" value={query} onChange={e=>setQuery(e.target.value)}/><span>{visible.length} of {rows.length} records</span></div>
 {!data?<div className="ecc-ad-empty">{updateError||"Loading records…"}</div>:visible.length?<div className="ecc-ad-table-wrap"><table className="ecc-ad-table"><thead><tr>{fields.map(f=><th key={f}>{f}</th>)}<th>Actions</th></tr></thead><tbody>{visible.map(r=><tr key={r.id}>{fields.map((f,i)=><td key={f}>{!i?<><strong>{r.body.name}</strong>{r.body.demo==="true"&&<small className="ecc-ad-demo">Demo record</small>}</>:f==="Status"?<Status value={r.body[f]}/>:r.body[f]||"—"}</td>)}<td><div className="ecc-ad-actions"><button className="ecc-ad-btn small" onClick={()=>{setEdit(r);setShowForm(true)}}>Edit</button><button className="ecc-ad-btn small danger" disabled={busy} onClick={()=>{if(confirm("Remove "+r.body.name+"?"))save(r,null)}}>Remove</button></div></td></tr>)}</tbody></table></div>:<div className="ecc-ad-empty"><Icon name="inventory_2"/><strong>{query?"No matching records":"No records yet"}</strong><p>{query?"Try a different search.":"Add a record to get started."}</p></div>}
 </section>
}
export function BookingActions({customer,visit}){
 const {update}=useAdminData();const [busy,setBusy]=useState(false),[error,setError]=useState("");
 const bill=customer.history.find(r=>r.booking===visit.id);
 async function change(status,fields={}){setBusy(true);setError("");try{await api("booking",{email:customer.profile.email,version:customer.version,id:visit.id,status,...fields});await update()}catch(e){setError(e.message)}finally{setBusy(false)}}
 if(["Cancelled","Completed"].includes(visit.status))return null;
 return <div className="ecc-ad-booking-actions">
 {visit.status==="Requested"&&<button className="ecc-ad-btn primary" disabled={busy} onClick={()=>change("Confirmed")}><Icon name="check_circle"/> Confirm booking</button>}
 {!bill&&<button className="ecc-ad-btn danger" disabled={busy} onClick={()=>{if(confirm("Cancel this booking? The client will be notified."))change("Cancelled")}}>Cancel booking</button>}
 {error&&<p className="ecc-ad-alert" role="alert">{error}</p>}</div>
}
