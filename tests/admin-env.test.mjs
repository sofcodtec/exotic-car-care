import test from "node:test";
import assert from "node:assert/strict";
import { connect,derive } from "../backend/src/db.mjs";
import { databaseName,dropTestDatabase,root } from "./helpers.mjs";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
const exec=promisify(execFile);
test("explicit env admin password reset preserves data and does not run at startup",async()=>{
  const name=databaseName(), email="env-admin@example.test";
  const initial="initial-test-admin-password", changed="updated-test-admin-password";
  Object.assign(process.env,{DB_NAME:name,ADMIN_EMAIL:email,ADMIN_PASSWORD:initial});
  let db=await connect();
  const check=async(expected,emailAddress=email)=>{
    const user=await db.one("SELECT salt,hash FROM users WHERE email=$1",emailAddress);
    assert.deepEqual(user.hash,await derive(expected,user.salt,64));
  };
  const run=env=>exec(process.execPath,["--env-file-if-exists=.env","backend/src/reset-admin.mjs","--from-env"],{cwd:root,env:{...process.env,...env}});
  try{
    await check(initial);
    await db.seed("customer@example.test","customer-test-password",false);
    await db.all("INSERT INTO sessions(id,email,expires) VALUES($1,$2,$3)","test-admin-session",email,Date.now()+100000);
    await db.all("INSERT INTO sessions(id,email,expires) VALUES($1,$2,$3)","test-client-session","customer@example.test",Date.now()+100000);
    await db.all("INSERT INTO messages(body,store_id) VALUES($1,$2)",JSON.stringify({message:"Keep this record"}),"main");
    process.env.ADMIN_PASSWORD=changed;
    // Mere restart must NOT change an existing password.
    await db.close();
    db=await connect();
    await check(initial);
    await assert.rejects(run({ADMIN_PASSWORD:"too-short"}),/14–128/);
    await assert.rejects(run({ADMIN_EMAIL:"customer@example.test"}),/No active Super Admin/);
    await check(initial);
    const output=await run({});
    assert.match(output.stdout,/Password reset successfully/);
    assert.ok(!output.stdout.includes(changed),"do not print .env secret");
    await check(changed);
    await check("customer-test-password","customer@example.test");
    assert.equal(await db.one("SELECT 1 FROM sessions WHERE id=$1","test-admin-session"),undefined);
    assert.ok(await db.one("SELECT 1 FROM sessions WHERE id=$1","test-client-session"));
    assert.ok(await db.one("SELECT 1 FROM messages WHERE body->>'message'=$1","Keep this record"));
  }finally{
    await db.close();
    await dropTestDatabase(name);
  }
});
