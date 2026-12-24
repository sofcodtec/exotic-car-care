import { connect } from "./db.mjs";
import { changePassword,emailValue,validEmail } from "./access.mjs";
import { randomBytes } from "node:crypto";
import { readFileSync,writeFileSync,existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
let db;
try {
  const args=process.argv.slice(2), fromEnv=args[0]==="--from-env";
  if (args.length>1 || (args[0]?.startsWith("--") && !fromEnv))
    throw Error("Usage: npm run admin:reset [-- staff@example.com] or npm run admin:reset:env");
  const specified=emailValue(fromEnv ? (process.env.ADMIN_EMAIL || "admin@exotic.local") : args[0]);
  const password=fromEnv ? process.env.ADMIN_PASSWORD : randomBytes(18).toString("base64url");
  if (specified && !validEmail(specified)) throw Error("Invalid admin email.");
  if (typeof password!=="string" || password.length<14 || password.length>128)
    throw Error("Set ADMIN_PASSWORD to a unique password of 14–128 characters in .env.");
  db=await connect();
  const target=fromEnv
    ? await db.one("SELECT email,role FROM users WHERE email=$1 AND admin AND active AND role='super_admin'",specified)
    : specified
      ? await db.one("SELECT email,role FROM users WHERE email=$1 AND admin AND active",specified)
      : await db.one("SELECT email,role FROM users WHERE role='super_admin' AND active ORDER BY email LIMIT 1");
  if (!target) throw Error(fromEnv ? "No active Super Admin matches ADMIN_EMAIL in .env." : "Active staff account not found.");
  if (!await changePassword(db,target.email,password)) throw Error("Password was not changed.");
  const file=fileURLToPath(new URL("../../.local/admin.txt",import.meta.url));
  if (existsSync(file) && readFileSync(file,"utf8").includes("Email: "+target.email+"\n"))
    writeFileSync(file,"Email: "+target.email+"\nPassword: "+password+"\n",{mode:0o600});
  console.log("Password reset successfully. All existing sessions were revoked.");
  console.log("Email:",target.email);
  if (fromEnv) console.log("New password: the ADMIN_PASSWORD value in your local .env.");
  else console.log("New password (keep it private):",password);
} catch (e) {console.error("Reset failed:",e.message);process.exitCode=1;}
finally {await db?.close();}
