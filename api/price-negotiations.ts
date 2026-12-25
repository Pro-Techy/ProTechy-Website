import { randomUUID } from "node:crypto";
import { programmes, divisions, pricing } from "../src/data/programmes.ts";
import { configured, currentAccount, database, env, json, requestJson } from "../server/career-account.ts";

export const config={maxDuration:15};
const table="course_price_offers";
const enabled=()=>process.env.PROTECHY_COURSE_COMMERCE_ENABLED==="true";
const uuid=(value:unknown):value is string=>typeof value==="string"&&/^[0-9a-f-]{36}$/i.test(value);
function quoteItems(input:unknown){
  if(!Array.isArray(input)||input.length<1||input.length>20)return null;
  const result=[];
  for(const entry of input){
    if(!entry||typeof entry.id!=="string"||typeof entry.individual!=="boolean")return null;
    const product=programmes.find(p=>p.id===entry.id);if(!product)return null;
    result.push({id:product.id,individual:entry.individual,title:product.title,division:divisions.find(d=>d.slug===product.slug)?.name||product.slug,mode:entry.individual?"One-on-one mentorship":"Group class",list_price:Math.round(product.price*(entry.individual?pricing.privateMultiplier:1))});
  }
  return result;
}
function sameSelection(a:any,b:any){
  if(!Array.isArray(a)||a.length!==b.length)return false;
  return a.every((item:any,index:number)=>item?.id===b[index].id&&item?.individual===b[index].individual);
}
const offerFields="id,user_id,email,items,list_amount_kobo,offered_amount_kobo,counter_amount_kobo,approved_amount_kobo,status,reason,admin_note,created_at,reviewed_at,expires_at";

export async function GET(request:Request){
  if(!configured(request)||!enabled())return json({error:"Course negotiation is not enabled yet."},503);
  const user=await currentAccount(request);if(!user)return json({error:"Sign in to manage course offers."},401);
  const admin=new URL(request.url).searchParams.get("scope")==="admin";
  if(admin&&!user.admin)return json({error:"Admin access required."},403);
  const query=new URLSearchParams({select:offerFields,order:"created_at.desc",limit:admin?"100":"20"});
  if(!admin)query.set("user_id","eq."+user.id);
  try{return json({offers:await database(table+"?"+query)})}
  catch{return json({error:"Offers could not be loaded. Apply the course commerce SQL setup first."},502)}
}

export async function POST(request:Request){
  if(!configured(request)||!enabled())return json({error:"Course negotiation is not enabled yet."},503);
  if(request.headers.get("origin")!==env().origin)return json({error:"Origin is not permitted."},403);
  const user=await currentAccount(request);if(!user)return json({error:"Sign in with Google before making an offer."},401);
  let input:any;try{input=await requestJson(request)}catch{return json({error:"Invalid request."},400)}
  const action=new URL(request.url).searchParams.get("action");
  if(action==="review"){
    if(!user.admin)return json({error:"Admin access required."},403);
    if(!uuid(input?.id)||!["approve","counter","reject"].includes(input?.decision))return json({error:"Invalid review."},400);
    let rows:any[];try{rows=await database(table+"?"+new URLSearchParams({select:offerFields,id:"eq."+input.id,limit:"1"}))}catch{return json({error:"Offer could not be loaded."},502)}
    const offer=rows?.[0];if(!offer||offer.status!=="pending")return json({error:"This offer has already been reviewed."},409);
    const patch:any={reviewed_at:new Date().toISOString(),reviewed_by:user.id,admin_note:typeof input.note==="string"?input.note.trim().slice(0,1000):null};
    if(input.decision==="approve")Object.assign(patch,{status:"approved",approved_amount_kobo:offer.offered_amount_kobo,expires_at:new Date(Date.now()+7*86400000).toISOString()});
    if(input.decision==="counter"){
      const counter=Number(input.counterAmount);
      if(!Number.isSafeInteger(counter)||counter<1000||counter*100>offer.list_amount_kobo)return json({error:"Enter a counter-offer between ₦1,000 and the listed total."},400);
      Object.assign(patch,{status:"countered",counter_amount_kobo:counter*100});
    }
    if(input.decision==="reject")patch.status="rejected";
    try{await database(table+"?id=eq."+input.id+"&status=eq.pending","PATCH",patch);const updated=await database(table+"?"+new URLSearchParams({select:offerFields,id:"eq."+input.id,limit:"1"}));return json({offer:updated?.[0]||null})}
    catch{return json({error:"Offer review could not be saved."},502)}
  }
  if(action==="accept-counter"){
    if(!uuid(input?.id))return json({error:"Invalid offer."},400);
    try{
      const rows=await database(table+"?"+new URLSearchParams({select:"id,counter_amount_kobo,status,user_id",id:"eq."+input.id,user_id:"eq."+user.id,limit:"1"}));
      const offer=rows?.[0];if(!offer||offer.status!=="countered"||!Number.isSafeInteger(offer.counter_amount_kobo))return json({error:"There is no open counter-offer to accept."},409);
      await database(table+"?id=eq."+input.id+"&user_id=eq."+user.id+"&status=eq.countered","PATCH",{status:"approved",approved_amount_kobo:offer.counter_amount_kobo,reviewed_at:new Date().toISOString(),expires_at:new Date(Date.now()+7*86400000).toISOString()});
      const updated=await database(table+"?"+new URLSearchParams({select:offerFields,id:"eq."+input.id,user_id:"eq."+user.id,limit:"1"}));return json({offer:updated?.[0]||null});
    }catch{return json({error:"Counter-offer could not be accepted."},502)}
  }
  if(action!=="offer")return json({error:"Unknown action."},404);
  const items=quoteItems(input?.items);
  const offered=Number(input?.offeredAmount);
  const reason=typeof input?.reason==="string"?input.reason.trim().slice(0,800):"";
  if(!items||!Number.isSafeInteger(offered)||offered<1000||!reason)return json({error:"Choose courses, enter an offer of at least ₦1,000 and explain your offer."},400);
  const listAmount=items.reduce((sum,item)=>sum+item.list_price,0)*100;
  if(offered*100>=listAmount)return json({error:"Your offer must be lower than the listed total. You can use regular checkout for the listed price."},400);
  try{
    const existing=await database(table+"?"+new URLSearchParams({select:offerFields,user_id:"eq."+user.id,status:"in.(pending,countered,approved)",order:"created_at.desc",limit:"30"}));
    const match=Array.isArray(existing)?existing.find((row:any)=>sameSelection(row.items,items)&&(row.status!=="approved"||!row.expires_at||new Date(row.expires_at).getTime()>Date.now())):null;
    if(match&&match.status!=="rejected")return json({offer:match,duplicate:true});
    const saved=await database(table,"POST",{id:randomUUID(),user_id:user.id,email:user.email,items,list_amount_kobo:listAmount,offered_amount_kobo:offered*100,status:"pending",reason},{Prefer:"return=representation"});
    return json({offer:Array.isArray(saved)?saved[0]:saved,duplicate:false},201);
  }catch{return json({error:"Your offer could not be sent. The course commerce database may not be set up yet."},502)}
}
