import {createHmac,randomUUID,timingSafeEqual} from "node:crypto";
import {programmes,divisions,pricing} from "../src/data/programmes.ts";
import {currentAccount,database,env,json} from "../server/career-account.ts";

export const config={maxDuration:20};
const secret=()=>process.env.PAYSTACK_SECRET_KEY||"";
const table="course_orders";
const referenceOk=(value:unknown):value is string=>typeof value==="string"&&/^pt_[a-f0-9]{32}$/.test(value);
const originOk=(request:Request)=>request.headers.get("origin")===env().origin;
async function readOrder(reference:string,userId?:string){
  const params=new URLSearchParams({select:"reference,user_id,email,items,amount_kobo,currency,status,paid_at,created_at",reference:"eq."+reference,limit:"1"});
  if(userId)params.set("user_id","eq."+userId);
  const rows=await database(table+"?"+params);
  return Array.isArray(rows)?rows[0]||null:null;
}
async function markPaid(reference:string,amount:number,currency:string,transactionId:number){
  const order=await readOrder(reference);
  if(!order||order.amount_kobo!==amount||order.currency!==currency)return false;
  if(order.status==="paid")return true;
  if(order.status!=="pending")return false;
  await database(table+"?reference=eq."+encodeURIComponent(reference)+"&status=eq.pending","PATCH",{
    status:"paid",paystack_transaction_id:transactionId,paid_at:new Date().toISOString()
  });
  const updated=await readOrder(reference);
  return updated?.status==="paid";
}
function validHex(expected:Buffer,supplied:string){
  if(!/^[0-9a-f]{128}$/i.test(supplied))return false;
  const actual=Buffer.from(supplied,"hex");
  return actual.length===expected.length&&timingSafeEqual(expected,actual);
}
function verifyWebhook(raw:Buffer,request:Request){
  const modern=request.headers.get("paystack-signature")||"";
  const webhookSecret=process.env.PAYSTACK_WEBHOOK_SECRET||"";
  if(modern&&webhookSecret){
    let timestamp="",signatures:string[]=[];
    for(const part of modern.split(",")){
      const [key,...rest]=part.trim().split("=");
      if(key==="t")timestamp=rest.join("=");
      if(key==="v1")signatures.push(rest.join("="));
    }
    const stamp=Number(timestamp),now=Math.floor(Date.now()/1000);
    if(!Number.isSafeInteger(stamp)||Math.abs(now-stamp)>300)return false;
    const expected=createHmac("sha512",webhookSecret).update(timestamp+".").update(raw).digest();
    return signatures.some(value=>{
      const [keyId,...parts]=value.split(":");
      return /^whk_[a-zA-Z0-9]+$/.test(keyId)&&validHex(expected,parts.join(":"));
    });
  }
  const legacy=request.headers.get("x-paystack-signature")||"",apiKey=secret();
  return !!(legacy&&apiKey&&validHex(createHmac("sha512",apiKey).update(raw).digest(),legacy));
}
export async function GET(request:Request){
  const requestOrigin=request.headers.get("origin");
  if(requestOrigin&&requestOrigin!==env().origin)return json({error:"Origin is not permitted."},403);
  if(!secret())return json({error:"Online payment is not configured yet."},503);
  const user=await currentAccount(request);
  if(!user)return json({error:"Sign in with Google before checkout."},401);
  const reference=new URL(request.url).searchParams.get("reference");
  if(!referenceOk(reference))return json({error:"Invalid payment reference."},400);
  let order:any;try{order=await readOrder(reference,user.id)}catch{return json({error:"Your order could not be checked."},502)}
  if(!order)return json({error:"Order not found for this account."},404);
  if(order.status==="paid")return json({paid:true,order:{reference,items:order.items,amount_kobo:order.amount_kobo,paid_at:order.paid_at}});
  try{
    const response=await fetch("https://api.paystack.co/transaction/verify/"+encodeURIComponent(reference),{
      headers:{Authorization:"Bearer "+secret(),Accept:"application/json"},signal:AbortSignal.timeout(10000),cache:"no-store"
    });
    if(!response.ok)return json({error:"Paystack could not verify this payment yet."},502);
    const result=await response.json(),transaction=result?.data;
    const matches=result?.status===true&&transaction?.status==="success"&&transaction?.reference===reference&&transaction?.amount===order.amount_kobo&&transaction?.currency===order.currency&&String(transaction?.customer?.email||"").toLowerCase()===String(order.email).toLowerCase();
    if(!matches)return json({paid:false,message:"Payment is not confirmed yet. Your courses will appear here after Paystack confirms payment."});
    const paid=await markPaid(reference,transaction.amount,transaction.currency,transaction.id);
    if(!paid)return json({error:"The payment amount did not match this order."},409);
    return json({paid:true,order:{reference,items:order.items,amount_kobo:order.amount_kobo,paid_at:new Date().toISOString()}});
  }catch{return json({error:"Payment verification is temporarily unavailable. Check your account again shortly."},502)}
}
export async function POST(request:Request){
  if(new URL(request.url).searchParams.get("action")==="webhook"){
    const raw=Buffer.from(await request.arrayBuffer());
    if(raw.length>65536)return json({error:"Payload too large."},413);
    if(!verifyWebhook(raw,request))return json({error:"Invalid Paystack signature."},401);
    let event:any;try{event=JSON.parse(raw.toString("utf8"))}catch{return json({error:"Invalid JSON."},400)}
    if(event?.event==="charge.success"){
      const d=event.data;
      if(referenceOk(d?.reference)&&Number.isSafeInteger(d?.amount)&&typeof d?.currency==="string"&&Number.isSafeInteger(d?.id)){
        try{await markPaid(d.reference,d.amount,d.currency,d.id)}catch{return json({error:"Payment event could not be saved."},503)}
      }
    }
    return json({received:true});
  }
  if(!originOk(request))return json({error:"Origin is not permitted."},403);
  const key=secret();
  if(!key)return json({error:"Online payment is not configured yet."},503);
  if(key.startsWith("sk_live_")&&process.env.PAYSTACK_LIVE_ENABLED!=="true")return json({error:"Live checkout is paused until ProTechy confirms the course catalogue and prices."},503);
  const user=await currentAccount(request);
  if(!user)return json({error:"Sign in with Google before checkout."},401);
  if(!request.headers.get("content-type")?.startsWith("application/json"))return json({error:"Use JSON."},415);
  if(Number(request.headers.get("content-length")||"0")>12000)return json({error:"Order is too large."},413);
  let input:any;try{const raw=await request.text();if(raw.length>12000)return json({error:"Order is too large."},413);input=JSON.parse(raw)}catch{return json({error:"Invalid order."},400)}
  if(!Array.isArray(input?.items)||input.items.length<1||input.items.length>20)return json({error:"Choose between 1 and 20 courses."},400);
  const normalized:any[]=[];
  for(const entry of input.items){
    if(!entry||typeof entry.id!=="string"||typeof entry.individual!=="boolean")return json({error:"Invalid course selection."},400);
    const product=programmes.find(p=>p.id===entry.id);
    if(!product)return json({error:"A selected course is no longer available."},400);
    const price=Math.round(product.price*(entry.individual?pricing.privateMultiplier:1));
    normalized.push({id:product.id,title:product.title,division:divisions.find(d=>d.slug===product.slug)?.name||product.slug,mode:entry.individual?"One-on-one mentorship":"Group class",price});
  }
  const amountKobo=normalized.reduce((sum,item)=>sum+item.price*100,0);
  if(!Number.isSafeInteger(amountKobo)||amountKobo<100)return json({error:"The order amount is invalid."},400);
  try{
    const recent=new Date(Date.now()-30*60*1000).toISOString();
    const pendingParams=new URLSearchParams({select:"reference",user_id:"eq."+user.id,status:"eq.pending",created_at:"gte."+recent,limit:"5"});
    const pending=await database(table+"?"+pendingParams);
    if(Array.isArray(pending)&&pending.length>=5)return json({error:"You have several pending checkouts. Complete one or wait before starting another."},429);
  }catch{return json({error:"Your pending orders could not be checked."},502)}
  const reference="pt_"+randomUUID().replaceAll("-","");
  try{
    await database(table,"POST",{reference,user_id:user.id,email:user.email,items:normalized,amount_kobo:amountKobo,currency:"NGN",status:"pending"},{Prefer:"return=minimal"});
  }catch(error){
    console.error("[paystack] Supabase order insert failed",error instanceof Error?error.message:"Unknown error");
    return json({error:"Supabase could not save this order. Check the course_orders table and server key in the Production Supabase settings."},502);
  }
  try{
    const response=await fetch("https://api.paystack.co/transaction/initialize",{
      method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json",Accept:"application/json"},
      body:JSON.stringify({email:user.email,amount:amountKobo,currency:"NGN",reference,callback_url:env().origin+"/checkout?reference="+encodeURIComponent(reference),metadata:{order_reference:reference}}),signal:AbortSignal.timeout(12000),cache:"no-store"
    });
    const result=await response.json();
    if(!response.ok||result?.status!==true||typeof result?.data?.authorization_url!=="string"){
      console.error("[paystack] Paystack initialization rejected",{httpStatus:response.status,providerMessage:typeof result?.message==="string"?result.message:"No provider message"});
      return json({error:"Paystack rejected checkout. Check the Production PAYSTACK_SECRET_KEY and its test/live mode."},502);
    }
    return json({authorization_url:result.data.authorization_url,reference});
  }catch(error){
    console.error("[paystack] Paystack initialization request failed",error instanceof Error?error.message:"Unknown error");
    return json({error:"The site could not reach Paystack. Check the latest Vercel Runtime Logs."},502);
  }
}
