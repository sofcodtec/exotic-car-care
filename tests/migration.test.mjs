import test from "node:test";
import assert from "node:assert/strict";
import pg from "pg";
import { readFileSync } from "node:fs";
import { localConfig,connect,derive,token } from "../backend/src/db.mjs";
import { databaseName,dropTestDatabase } from "./helpers.mjs";
test("previous local schema upgrades without changing old credentials or deleting records",async()=>{
  const name=databaseName();process.env.DB_NAME=name;
  const c=new pg.Client({...localConfig(),database:"postgres"});await c.connect();
  await c.query('CREATE DATABASE "'+name+'"');await c.end();
  let legacy,db;
  try{
    legacy=new pg.Client(localConfig());await legacy.connect();
    const oldSchema=readFileSync(new URL("../backend/db/schema.sql",import.meta.url),"utf8").split("-- Multi-store access migration")[0];
    await legacy.query(oldSchema);
    const salt=token(),hash=await derive("legacy-admin-password",salt,64);
    await legacy.query("INSERT INTO users VALUES($1,$2,$3,true,NULL)",["old@example.test",salt,hash]);
    const data={profile:{name:"Legacy Customer",email:"customer@example.test",phone:"",address:""},cars:[],visits:[],history:[],version:0};
    await legacy.query("INSERT INTO users VALUES($1,$2,$3,false,$4)",["customer@example.test",salt,hash,JSON.stringify(data)]);
    await legacy.query("INSERT INTO messages(body) VALUES($1)",[JSON.stringify({message:"Legacy enquiry"})]);
    await legacy.query("INSERT INTO records(kind,id,body) VALUES('inventory','00000000-0000-4000-8000-000000000000',$1)",[JSON.stringify({name:"Existing part"})]);
    await legacy.end();legacy=null;
    db=await connect();
    const a=await db.one("SELECT role,store_id,salt,hash FROM users WHERE email=$1","old@example.test");
    assert.equal(a.role,"super_admin");assert.equal(a.store_id,null);assert.deepEqual(a.hash,hash);
    assert.equal((await db.one("SELECT role,store_id FROM users WHERE email=$1","customer@example.test")).store_id,"main");
    assert.equal((await db.one("SELECT store_id,body FROM messages")).body.message,"Legacy enquiry");
    assert.equal((await db.one("SELECT store_id,body FROM records")).body.name,"Existing part");
    assert.equal((await db.one("SELECT store_id FROM records")).store_id,"main");
    await db.close();db=null;
    db=await connect();
    assert.equal((await db.one("SELECT count(*)::int AS n FROM users")).n,2);
  }finally{await legacy?.end().catch(()=>{});await db?.close();await dropTestDatabase(name);}
});
