import { createHmac } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

function fail(message:string,status:number) {
  return Response.json({message},{status});
}
export async function POST(request:Request) {
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret=process.env.SUPABASE_SERVICE_ROLE_KEY;
  const apiKey=process.env.RESEND_API_KEY;
  const from=process.env.CONTACT_FROM_EMAIL;
  if(!url || !secret || !apiKey || !from) return fail("Email delivery is not configured yet.",503);
  if(request.headers.get("origin") && request.headers.get("origin")!==new URL(request.url).origin) return fail("Invalid origin.",403);
  let payload;
  try {
    const raw=await request.text();
    if(raw.length>12000) return fail("Message is too long.",400);
    payload=JSON.parse(raw);
  } catch { return fail("Invalid message.",400); }
  if(!payload || typeof payload!=="object") return fail("Invalid message.",400);
  if(payload.website) return Response.json({ok:true});
  const {name,email,phone,topic,message,submission}=payload;
  const emailPattern=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if(![name,email,phone,topic,message,submission].every(v=>typeof v==="string" && v.trim()) ||
     !emailPattern.test(email) || email.length>254 || name.length>100 || phone.length>50 || topic.length>120 ||
     message.length>5000 || /[\r\n]/.test(topic) || !/^[a-f0-9-]{36}$/.test(submission)) return fail("Please check each field and try again.",400);
  const db=createClient(url,secret,{auth:{persistSession:false,autoRefreshToken:false}});
  try {
    const ip=request.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() || request.headers.get("x-real-ip") || "local";
    const token=createHmac("sha256",secret).update(ip).digest("hex");
    const allowed=await db.rpc("neo_allow_enquiry",{client_token:token});
    if(allowed.error) return fail("Contact service is temporarily unavailable.",503);
    if(!allowed.data) return fail("Too many messages. Please try again in 15 minutes.",429);
    const {data,error}=await db.from("neo_contact_settings").select("recipient").eq("id",1).single();
    if(error || !emailPattern.test(data?.recipient || "")) return fail("The contact inbox has not been configured yet.",503);
    const sent=await fetch("https://api.resend.com/emails",{
      method:"POST",headers:{Authorization:`Bearer ${apiKey}`,"Content-Type":"application/json","Idempotency-Key":"neo-contact-"+submission},
      body:JSON.stringify({from,to:[data.recipient],reply_to:email,subject:"Neo website enquiry — "+topic,
        text:[`Name: ${name}`,`Phone: ${phone}`,`Email: ${email}`,`Topic: ${topic}`,"",message].join("\n")}),
      signal:AbortSignal.timeout(12000),
    });
    if(!sent.ok) return fail("Email delivery failed. Your message is still in the form. Please retry.",502);
    return Response.json({ok:true});
  } catch { return fail("Delivery could not be confirmed. Please retry.",503); }
}
