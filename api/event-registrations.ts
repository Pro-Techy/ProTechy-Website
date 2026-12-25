import { configured, currentAccount, database, env, json, requestJson } from "../server/career-account.ts";

export const config={maxDuration:15};
const allowedEvents=new Set(["product-manager-intensive-2027"]);
const emailOk=(value:unknown):value is string=>typeof value==="string"&&value.length<=254&&/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(value.trim());

export async function GET(request:Request){
  if(!configured(request))return json({error:"Event registration services are not configured."},503);
  const user=await currentAccount(request);
  if(!user)return json({error:"Sign in to continue."},401);
  if(!user.admin)return json({error:"Admin access required."},403);
  const params=new URLSearchParams({select:"id,event_id,name,email,phone,created_at",order:"created_at.desc",limit:"500"});
  try{return json({registrations:await database("event_registrations?"+params)})}
  catch{return json({error:"Event registrations are unavailable because the registration table is missing or inaccessible. Run supabase/new-features.sql in the ProTechy Supabase SQL Editor, then refresh."},502)}
}

export async function POST(request:Request){
  if(!configured(request))return json({error:"Event registration is not available yet."},503);
  if(request.headers.get("origin")!==env().origin)return json({error:"Origin is not permitted."},403);
  let input:any;try{input=await requestJson(request)}catch{return json({error:"Please check the form and try again."},400)}
  if(typeof input?.eventId!=="string"||!allowedEvents.has(input.eventId))return json({error:"This event is not open for registration."},400);
  if(typeof input?.name!=="string"||input.name.trim().length<2||input.name.trim().length>120||!emailOk(input.email)||input.consent!==true)return json({error:"Enter your name and a valid email, and agree to the event registration notice."},400);
  const name=input.name.trim(),email=input.email.trim().toLowerCase();
  const phone=typeof input.phone==="string"?input.phone.trim().slice(0,32):"";
  try{
    const existing=await database("event_registrations?"+new URLSearchParams({select:"id",event_id:"eq."+input.eventId,email:"eq."+email,limit:"1"}));
    if(Array.isArray(existing)&&existing.length)return json({ok:true,duplicate:true});
    await database("event_registrations","POST",{event_id:input.eventId,name,email,phone:phone||null,consent:true},{Prefer:"return=minimal"});
    return json({ok:true},201);
  }catch{return json({error:"Registration could not be saved. Run supabase/new-features.sql in the ProTechy Supabase SQL Editor, then try again. If the table is already set up, contact protechyx@gmail.com."},502)}
}
