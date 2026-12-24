import nodemailer from "nodemailer";
let cached;
export function mailSettings(env=process.env) {
  const host=(env.SMTP_HOST||"").trim();
  if(!host || !env.SMTP_FROM) return null;
  const port=Number(env.SMTP_PORT||587), secure=env.SMTP_SECURE==="true" || (!env.SMTP_SECURE&&port===465);
  if(!Number.isInteger(port)||port<1||port>65535) throw Error("Invalid SMTP_PORT.");
  const from=env.SMTP_FROM.trim();
  if(!from || /[\r\n]/.test(from)) throw Error("Invalid SMTP_FROM.");
  if(!!env.SMTP_USER !== !!env.SMTP_PASSWORD) throw Error("Set both SMTP_USER and SMTP_PASSWORD, or neither for a local relay.");
  const base=new URL(env.APP_BASE_URL||"http://localhost:5173");
  if(!["http:","https:"].includes(base.protocol)||base.username||base.password||base.pathname!=="/"||base.search||base.hash)
    throw Error("APP_BASE_URL must be the application origin.");
  const insecure=env.SMTP_ALLOW_INSECURE==="true" && ["127.0.0.1","localhost","::1"].includes(host);
  return {host,port,secure,from,base:base.origin,user:env.SMTP_USER,password:env.SMTP_PASSWORD,insecure};
}
export async function sendResetEmail({email,code,admin}) {
  const config=mailSettings();
  if(!config) return false;
  const {host,port,secure,from,base,user,password,insecure}=config;
  const fingerprint=JSON.stringify({host,port,secure,user,password,insecure});
  if(cached?.fingerprint!==fingerprint) cached={fingerprint,transport:nodemailer.createTransport({
    host,port,secure,
    ...(user?{auth:{user,pass:password}}:{}),
    requireTLS:!secure&&!insecure,
    ignoreTLS:insecure,
    connectionTimeout:5000,greetingTimeout:5000,socketTimeout:8000,
  })};
  // Put the token in the URL fragment, so it is not sent in HTTP request logs or referrers.
  const resetLink=base+(admin?"/admin":"/")+"#reset-password?"+new URLSearchParams({email,code});
  await cached.transport.sendMail({
    from,to:email,subject:"Exotic Car Care — Reset your password",
    text:"You requested a password reset for Exotic Car Care.\n\nOpen this one-time link within 15 minutes:\n"+resetLink+"\n\nIf you did not request a reset, ignore this message. Your current password remains unchanged until a reset is completed.",
  });
  return true;
}
