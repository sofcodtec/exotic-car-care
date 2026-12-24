import { randomBytes, randomUUID, timingSafeEqual, createHash } from "node:crypto";
import { derive, token, hosted } from "./db.mjs";
import { mailSettings,sendResetEmail } from "./mail.mjs";
export const digest = s => createHash("sha256").update(s).digest("hex");
export const emailValue = v => typeof v === "string" ? v.trim().toLowerCase() : "";
export const validEmail = v => /^\S+@\S+\.\S+$/.test(v) && v.length <= 254;
const validPassword = (v, admin) => typeof v === "string" && v.length >= (admin ? 14 : 8) && v.length <= 128;
const nameValue = v => typeof v === "string" ? v.trim().slice(0,100) : "";
const adminRole = role => ["super_admin","store_admin","staff"].includes(role);
export const canManage = u => ["super_admin","store_admin"].includes(u?.role);
const manageTarget = (actor, target) => !!target && target.role !== "super_admin" &&
  (actor?.role === "super_admin" || (actor?.role === "store_admin" &&
    target.store_id === actor.store_id && ["staff","client"].includes(target.role)));
const resetMessage = "If the account exists, a password reset has been requested. Check your email for a reset link or contact your workshop administrator if it does not arrive.";
export async function rateLimit(db, req, category, email, max = 12) {
  // Vercel sets x-real-ip itself; the socket address there is only its proxy.
  const address = (hosted() && req.headers["x-real-ip"]) || req.socket.remoteAddress || "unknown";
  const ip = digest(category + "|" + address + "|" + email);
  const result = await db.one(
    "INSERT INTO limits VALUES($1,1,now()+interval '1 minute') ON CONFLICT(ip) DO UPDATE SET hits=CASE WHEN limits.until_at<=now() THEN 1 ELSE limits.hits+1 END,until_at=CASE WHEN limits.until_at<=now() THEN now()+interval '1 minute' ELSE limits.until_at END RETURNING hits",
    ip
  );
  return result.hits <= max;
}
export async function changePassword(db, email, password) {
  const salt = token(), hash = await derive(password, salt, 64);
  // Update and revoke all current sessions/reset codes in one statement.
  return db.one(`WITH updated AS (UPDATE users SET salt=$2,hash=$3 WHERE email=$1 AND active RETURNING email),
    revoked AS (DELETE FROM sessions WHERE email IN (SELECT email FROM updated)),
    reset AS (DELETE FROM password_resets WHERE email IN (SELECT email FROM updated))
    SELECT email FROM updated`, email, salt, hash);
}
export async function handleAccess({db, req, res, fail, path, post, admin, body, user, sid, state, opts, key}) {
  const {one, all} = db;
  if (!post && path === "/stores") {
    return res.json({ stores: await all("SELECT id,name,address FROM stores ORDER BY CASE WHEN id='main' THEN 0 ELSE 1 END,name") });
  }
  if (post && ["/forgot-password","/reset-password"].includes(path)) {
    const email=emailValue(body.email);
    if (!validEmail(email)) return fail("Enter a valid email.");
    if (!(await rateLimit(db,req,path,email,6)) || !(await rateLimit(db,req,path+"-ip","",50))) return fail("Too many attempts. Try again in one minute.",429);
    if (path === "/forgot-password") {
      const u = await one("SELECT email FROM users WHERE email=$1 AND admin=$2 AND active", email,admin);
      let configured=false;
      try {configured=!!mailSettings();}catch(e){console.warn("[Email] Invalid SMTP settings.");}
      if (u) {
        if(configured){
          const code=randomBytes(24).toString("base64url");
          await all(`INSERT INTO password_resets(email,token_hash,expires) VALUES($1,$2,now()+interval '15 minutes') ON CONFLICT(email) DO UPDATE SET token_hash=excluded.token_hash,expires=excluded.expires,requested=now()`,email,digest(code));
          try { await sendResetEmail({email,code,admin}); }
          catch(e) {
            // No plaintext reset tokens or credentials in output. Preserve the pending manual request.
            await all("UPDATE password_resets SET token_hash=NULL,expires=NULL WHERE email=$1 AND token_hash=$2",email,digest(code));
            console.warn("[Email] Password reset delivery failed:",e.code||"SMTP error");
          }
        } else await all("INSERT INTO password_resets(email) VALUES($1) ON CONFLICT(email) DO UPDATE SET requested=now()", email);
      }
      return res.json({ok:true,message:configured?resetMessage:"Email delivery is not configured. The request has been recorded if the account exists. Contact your workshop administrator for a verified one-time reset code."});
    }
    if (typeof body.code !== "string" || !/^[a-zA-Z0-9_-]{32}$/.test(body.code.trim()) || !validPassword(body.password, admin))
      return fail("Enter the one-time reset code and a new password ("+(admin?14:8)+"–128 characters).");
    const salt=token(), hash=await derive(body.password,salt,64);
    const updated=await one(`WITH consumed AS (
      DELETE FROM password_resets r USING users u WHERE r.email=$1 AND r.email=u.email AND u.active AND u.admin=$2
        AND r.token_hash=$3 AND r.expires>now() RETURNING r.email
    ), changed AS (
      UPDATE users SET salt=$4,hash=$5 WHERE email IN (SELECT email FROM consumed) RETURNING email
    ), revoked AS (DELETE FROM sessions WHERE email IN (SELECT email FROM changed))
      SELECT email FROM changed`,email,admin,digest(body.code.trim()),salt,hash);
    if (!updated) return fail("Reset code is invalid or expired. Request a new one.",400);
    res.clearCookie(key,opts);
    return res.json({ok:true,message:"Password changed. Sign in using your new password."});
  }
  if (post && path === "/change-password") {
    if (!user) return fail("Sign in again to continue.",401);
    if (!(await rateLimit(db,req,path,user.email,8))) return fail("Too many attempts.",429);
    if (typeof body.currentPassword !== "string" || body.currentPassword.length>128 || !validPassword(body.password,admin)) return fail("Enter your current password and a valid new password.");
    if (!timingSafeEqual(user.hash,await derive(body.currentPassword,user.salt,64))) return fail("Incorrect current password.",401);
    await changePassword(db,user.email,body.password);
    res.clearCookie(key,opts);
    return res.json({ok:true,message:"Password changed. Sign in again."});
  }
  if (!admin) return false;
  if (post && path === "/switch-store") {
    if (user?.role !== "super_admin") return fail("Access denied",403);
    if (!(await one("SELECT id FROM stores WHERE id=$1",body.storeId))) return fail("Choose a valid workshop.");
    await all("UPDATE sessions SET store_id=$1 WHERE id=$2 AND email=$3",body.storeId,sid,user.email);
    return state({...user, selected_store:body.storeId});
  }
  if (!["/access","/stores/create","/users/create","/users/status","/password-resets/issue"].includes(path)) return false;
  if (!canManage(user)) return fail("Access denied",403);
  const superAdmin=user.role==="super_admin", scope=user.selected_store||"main";
  if (!post && path==="/access") {
    const stores=await all("SELECT id,name,address FROM stores ORDER BY CASE WHEN id='main' THEN 0 ELSE 1 END,name");
    const users=await all(`SELECT email,name,role,store_id,active FROM users
      WHERE admin AND (role='super_admin' AND $2 OR store_id=$1 AND role<>'super_admin') ORDER BY role,name`,scope,superAdmin);
    const resets=await all(`SELECT u.email,u.name,u.role,u.store_id,r.requested,r.expires
      FROM password_resets r JOIN users u USING(email) WHERE u.active AND u.store_id=$1
        AND (u.role IN ('client','staff') OR $2 AND u.role='store_admin') ORDER BY r.requested DESC`,scope,superAdmin);
    return res.json({stores:superAdmin?stores:stores.filter(s=>s.id===scope),users,resets,scope});
  }
  if (!post) return fail("Access denied",403);
  if (path==="/stores/create") {
    if (!superAdmin) return fail("Access denied",403);
    const name=nameValue(body.name),address=typeof body.address==="string"?body.address.trim().slice(0,300):"";
    if (!name) return fail("Enter a workshop name.");
    const row=await one("INSERT INTO stores(id,name,address) VALUES($1,$2,$3) ON CONFLICT DO NOTHING RETURNING id,name,address",randomUUID(),name,address);
    return row?res.json(row):fail("A workshop with that name already exists.",409);
  }
  if (path==="/users/create") {
    const email=emailValue(body.email),name=nameValue(body.name);
    const role=body.role,storeId=superAdmin?body.storeId:scope;
    if (!name || !validEmail(email) || !validPassword(body.password,true) || !(superAdmin ? ["store_admin","staff"] : ["staff"]).includes(role)) return fail("Enter a name, email, permitted role and a password of 14–128 characters.");
    if (!(await one("SELECT id FROM stores WHERE id=$1",storeId))) return fail("Choose a valid workshop.");
    const salt=token(),hash=await derive(body.password,salt,64);
    const row=await one(`INSERT INTO users(email,salt,hash,admin,data,role,store_id,name) VALUES($1,$2,$3,true,NULL,$4,$5,$6)
      ON CONFLICT DO NOTHING RETURNING email,name,role,store_id,active`,email,salt,hash,role,storeId,name);
    return row?res.json(row):fail("That email is already registered.",409);
  }
  const email=emailValue(body.email);
  const target=await one("SELECT email,role,store_id,active,admin FROM users WHERE email=$1",email);
  if (!manageTarget(user,target) || target.store_id!==scope) return fail("Access denied",403);
  if (path==="/users/status") {
    if (!adminRole(target.role) || typeof body.active!=="boolean" || email===user.email) return fail("Cannot modify this account.");
    await all(`WITH changed AS (UPDATE users SET active=$2 WHERE email=$1 RETURNING email),
      revoked AS (DELETE FROM sessions WHERE email IN (SELECT email FROM changed)),
      reset AS (DELETE FROM password_resets WHERE email IN (SELECT email FROM changed))
      SELECT email FROM changed`,email,body.active);
    return res.json({ok:true});
  }
  if (path==="/password-resets/issue") {
    if (!target.active) return fail("This account is disabled.");
    // Manual identity verification happens in the store before issuing a code.
    if (body.verified!==true) return fail("Verify the user's identity before issuing a reset code.");
    const code=randomBytes(24).toString("base64url");
    await all(`INSERT INTO password_resets(email,token_hash,expires) VALUES($1,$2,now()+interval '15 minutes')
      ON CONFLICT(email) DO UPDATE SET token_hash=excluded.token_hash,expires=excluded.expires,requested=now()`,email,digest(code));
    return res.json({email,code,expiresInMinutes:15});
  }
  return false;
}
