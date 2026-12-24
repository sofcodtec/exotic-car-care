import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { SMTPServer } from "smtp-server";
import { connect } from "../backend/src/db.mjs";
import { createApp } from "../backend/src/app.mjs";
import { databaseName,dropTestDatabase } from "./helpers.mjs";

test("store isolation, staff roles, account management, SMTP recovery and session revocation",async()=>{
  const name=databaseName(), p1="First-staff-password-123", p2="New-staff-password-456";
  process.env.DB_NAME=name;
  process.env.ADMIN_EMAIL="main@example.test";
  process.env.ADMIN_PASSWORD=p1;
  const received=[];
  const smtp=new SMTPServer({secure:false,authOptional:true,disabledCommands:["STARTTLS","AUTH"],onData(stream,session,done){
    const chunks=[];stream.on("data",v=>chunks.push(v));stream.on("end",()=>{received.push(Buffer.concat(chunks).toString());done();});
  }});
  await new Promise(resolve=>smtp.listen(0,"127.0.0.1",resolve));
  Object.assign(process.env,{SMTP_HOST:"127.0.0.1",SMTP_PORT:String(smtp.server.address().port),SMTP_SECURE:"false",SMTP_FROM:"support@example.test",SMTP_ALLOW_INSECURE:"true",SMTP_USER:"",SMTP_PASSWORD:"",APP_BASE_URL:"http://localhost:5173"});
  const db=await connect();
  const server=createApp(db).listen(0,"127.0.0.1");
  await once(server,"listening");
  const base="http://127.0.0.1:"+server.address().port+"/api/";
  const call=async(path,body,cookie="",extra={})=>{
    const r=await fetch(base+path,{method:body===undefined?"GET":"POST",headers:{Origin:"http://127.0.0.1:5173",Cookie:cookie,...extra,...(body===undefined?{}:{"Content-Type":"application/json"})},...(body===undefined?{}:{body:JSON.stringify(body)})});
    return {status:r.status,data:await r.json(),cookie:r.headers.get("set-cookie")?.split(";")[0]||""};
  };
  const ok=async(...args)=>{const r=await call(...args);assert.equal(r.status,200,JSON.stringify(r.data));return r;};
  const login=async(email,password=p1)=>ok("admin/login",{email,password});
  const codeFromLastEmail=(admin)=>{
    const raw=received.at(-1).replace(/=\r?\n/g,"").replace(/=([A-F0-9]{2})/g,(_,hex)=>String.fromCharCode(parseInt(hex,16)));
    const link=raw.match(/http:\/\/localhost:5173\/(?:admin)?#reset-password\?[^\r\n\s]+/)?.[0];
    assert.ok(link,raw);
    assert.equal(new URL(link).pathname,admin?"/admin":"/");
    return new URLSearchParams(new URL(link).hash.split("?")[1]).get("code");
  };
  try{
    const main=await login("main@example.test");assert.equal(main.data.role,"super_admin");
    const a=(await ok("admin/stores/create",{name:"DHA Branch",address:"DHA"},main.cookie)).data.id;
    const b=(await ok("admin/stores/create",{name:"Gulshan Branch",address:"Gulshan"},main.cookie)).data.id;
    for(const [storeId,email] of [[a,"a@example.test"],[b,"b@example.test"]]) await ok("admin/users/create",{name:email,email,role:"store_admin",storeId,password:p1},main.cookie);
    const aa=await login("a@example.test"),bb=await login("b@example.test");
    assert.equal(aa.data.storeId,a);assert.equal(bb.data.storeId,b);
    assert.equal((await call("admin/switch-store",{storeId:b},aa.cookie)).status,403);
    assert.equal((await call("admin/stores/create",{name:"Illegal"},aa.cookie)).status,403);
    assert.equal((await call("admin/users/create",{name:"Illegal",email:"illegal@example.test",role:"store_admin",storeId:b,password:p1},aa.cookie)).status,400);
    const staffCreated=await ok("admin/users/create",{name:"Staff A",email:"staff-a@example.test",role:"staff",storeId:b,password:p1},aa.cookie);
    assert.equal(staffCreated.data.store_id,a);const staff=await login("staff-a@example.test");
    assert.equal((await call("admin/access",undefined,staff.cookie)).status,403);
    assert.equal((await call("admin/theme",{brand:"#002200",ink:"#000000",surface:"#ffffff"},aa.cookie)).status,403);
    const clientA=await ok("register",{name:"Alice",email:"alice@example.test",password:p1,storeId:a});
    const clientB=await ok("register",{name:"Bob",email:"bob@example.test",password:p1,storeId:b});
    for(const [client,id] of [[clientA,"a"],[clientB,"b"]]){
      const data=client.data.data;
      await ok("portal",{...data,cars:[{id:"car-"+id,plate:"ABC"+id,model:"Honda",year:"2026",miles:"100"}],
        visits:[{id:"job-"+id,car:"car-"+id,service:"Oil change",time:"10:00",date:"2030-01-01",mode:"Workshop",status:"Requested"}]},client.cookie);
    }
    await ok("contact",{name:"Alice",email:"alice@example.test",phone:"123",service:"Oil change",message:"A message",storeId:a});
    await ok("contact",{name:"Bob",email:"bob@example.test",phone:"123",service:"Oil change",message:"B message",storeId:b});
    let inbox=(await ok("admin/inbox",undefined,aa.cookie)).data;
    assert.deepEqual(inbox.customers.map(c=>c.profile.email),["alice@example.test"]);assert.deepEqual(inbox.messages.map(m=>m.message),["A message"]);
    const aIds=inbox.notifications.map(n=>n.id);
    assert.equal(aIds.length,2);
    await ok("admin/notifications/read",{ids:aIds},aa.cookie);
    assert.ok((await ok("admin/inbox",undefined,aa.cookie)).data.notifications.every(n=>!n.unread));
    assert.ok((await ok("admin/inbox",undefined,staff.cookie)).data.notifications.every(n=>n.unread));
    await ok("admin/notifications/read",{ids:aIds},bb.cookie);
    inbox=(await ok("admin/inbox",undefined,bb.cookie)).data;
    assert.ok(inbox.notifications.every(n=>n.unread));
    assert.deepEqual(inbox.customers.map(c=>c.profile.email),["bob@example.test"]);assert.deepEqual(inbox.messages.map(m=>m.message),["B message"]);
    assert.equal((await call("admin/booking",{email:"bob@example.test",id:"job-b",status:"Confirmed",version:1},aa.cookie)).status,409);
    await ok("admin/booking",{email:"alice@example.test",id:"job-a",status:"Confirmed",version:1},aa.cookie);
    const record=(await ok("admin/records/inventory",{record:{name:"Private stock A"}},aa.cookie)).data;
    assert.equal((await ok("admin/records/inventory",undefined,bb.cookie)).data.length,0);
    assert.equal((await call("admin/records/inventory",{id:record.id,revision:record.revision,remove:true},bb.cookie)).status,409);
    await ok("admin/switch-store",{storeId:b},main.cookie);
    assert.equal((await ok("admin/inbox",undefined,main.cookie)).data.customers[0].profile.email,"bob@example.test");
    assert.equal((await call("admin/inbox",undefined,main.cookie,{"X-Store-ID":a})).status,409);
    await ok("admin/switch-store",{storeId:a},main.cookie);
    await ok("admin/users/status",{email:"staff-a@example.test",active:false},aa.cookie);
    assert.equal((await call("admin/inbox",undefined,staff.cookie)).status,401);
    assert.equal((await call("admin/login",{email:"staff-a@example.test",password:p1})).status,401);
    await ok("admin/users/status",{email:"staff-a@example.test",active:true},aa.cookie);
    assert.equal((await login("staff-a@example.test")).data.role,"staff");
    // Real SMTP server accepts the reset email. The code itself is never returned by the public API.
    const unknown=await ok("forgot-password",{email:"unknown@example.test"});
    const asked=await ok("forgot-password",{email:"alice@example.test"});
    assert.deepEqual(asked.data,unknown.data);assert.equal(received.length,1);assert.equal(asked.data.code,undefined);
    const code=codeFromLastEmail(false);
    assert.notEqual((await db.one("SELECT token_hash FROM password_resets WHERE email=$1","alice@example.test")).token_hash,code);
    assert.equal((await call("admin/reset-password",{email:"alice@example.test",code,password:p2})).status,400);
    await ok("reset-password",{email:"alice@example.test",code,password:p2});
    assert.equal((await call("reset-password",{email:"alice@example.test",code,password:p1})).status,400);
    assert.equal((await ok("session",undefined,clientA.cookie)).data.email,undefined);
    await ok("login",{email:"alice@example.test",password:p2});
    await ok("admin/forgot-password",{email:"b@example.test"});
    const adminCode=codeFromLastEmail(true);assert.ok(adminCode);
    await ok("admin/reset-password",{email:"b@example.test",code:adminCode,password:p2});
    assert.equal((await call("admin/inbox",undefined,bb.cookie)).status,401);
    await login("b@example.test",p2);
    // No email configured: manual verified recovery is still scoped to the correct store.
    process.env.SMTP_HOST="";
    await ok("forgot-password",{email:"bob@example.test"});
    assert.equal((await call("admin/password-resets/issue",{email:"bob@example.test",verified:true},aa.cookie)).status,403);
    await ok("admin/switch-store",{storeId:b},main.cookie);
    assert.equal((await call("admin/password-resets/issue",{email:"bob@example.test",verified:false},main.cookie)).status,400);
    const manual=await ok("admin/password-resets/issue",{email:"bob@example.test",verified:true},main.cookie);
    await ok("reset-password",{email:"bob@example.test",code:manual.data.code,password:p2});
    await ok("admin/change-password",{currentPassword:p1,password:p2},aa.cookie);
    assert.equal((await call("admin/inbox",undefined,aa.cookie)).status,401);
    await login("a@example.test",p2);
  }finally{
    await new Promise(resolve=>server.close(resolve));await db.close();await dropTestDatabase(name);await new Promise(resolve=>smtp.close(resolve));
  }
});
