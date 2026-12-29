import {createHmac,randomUUID,timingSafeEqual} from "node:crypto";
import {programmes,divisions,pricing} from "../src/data/programmes.ts";
import {currentAccount,database,env,json} from "../server/career-account.ts";
import {sendProductManagerInvite as sendProductManagerEmail} from "../server/product-manager-email.ts";

export const config={maxDuration:20};
const secret=()=>process.env.PAYSTACK_SECRET_KEY||"";
const table="course_orders",offerTable="course_price_offers",installmentTable="course_installments";
const productManagerWhatsApp="https://chat.whatsapp.com/E4levX2Tzzk12LmYqzTGfz";
const isProductManagerOrder=(order:any)=>Array.isArray(order?.items)&&order.items.some((item:any)=>item?.id==="upskills-product-management");
const joinAfterPaidProductManager=(order:any)=>order?.payment_plan!=="installment"&&isProductManagerOrder(order)?productManagerWhatsApp:undefined;
async function emailProductManagerOrder(order:any){
  if(!isProductManagerOrder(order)||order?.status!=="paid"||typeof order?.reference!=="string"||typeof order?.email!=="string")return;
  try{await sendProductManagerEmail(order.reference,order.email)}
  catch(error){console.error("[paystack] Product Manager confirmation email failed",error)}
}
const commerceEnabled=()=>process.env.PROTECHY_COURSE_COMMERCE_ENABLED==="true";
const referenceOk=(value:unknown):value is string=>typeof value==="string"&&/^pt_[a-f0-9]{32}$/.test(value);
const uuidOk=(value:unknown):value is string=>typeof value==="string"&&/^[0-9a-f-]{36}$/i.test(value);
const originOk=(request:Request)=>request.headers.get("origin")===env().origin;
async function readOrder(reference:string,userId?:string){
  const select=commerceEnabled()?"reference,user_id,email,items,amount_kobo,currency,status,payment_plan,price_offer_id,paid_at,created_at":"reference,user_id,email,items,amount_kobo,currency,status,paid_at,created_at";
  const params=new URLSearchParams({select,reference:"eq."+reference,limit:"1"});
  if(userId)params.set("user_id","eq."+userId);
  const rows=await database(table+"?"+params);
  if(Array.isArray(rows)&&rows[0])return rows[0];
  if(!commerceEnabled())return null;
  const linked=new URLSearchParams({select:"order_reference,user_id",balance_reference:"eq."+reference,limit:"1"});
  if(userId)linked.set("user_id","eq."+userId);
  const installments=await database(installmentTable+"?"+linked);
  if(!Array.isArray(installments)||!installments[0])return null;
  const orderParams=new URLSearchParams({select,reference:"eq."+installments[0].order_reference,limit:"1"});
  if(userId)orderParams.set("user_id","eq."+userId);
  const orders=await database(table+"?"+orderParams);
  return Array.isArray(orders)?orders[0]||null:null;
}
async function readInstallment(orderReference:string){
  const rows=await database(installmentTable+"?"+new URLSearchParams({select:"order_reference,user_id,email,items,total_amount_kobo,deposit_amount_kobo,balance_amount_kobo,balance_reference,deposit_paid,balance_paid,deposit_paid_at,balance_due_at,balance_paid_at",order_reference:"eq."+orderReference,limit:"1"}));
  return Array.isArray(rows)?rows[0]||null:null;
}
async function markPaid(reference:string,amount:number,currency:string,transactionId:number){
  const order=await readOrder(reference);
  if(!order||order.currency!==currency)return {kind:"invalid" as const};
  if(order.status==="paid")return {kind:"paid" as const,order};
  if(order.status!=="pending")return {kind:"invalid" as const};
  if(order.payment_plan==="installment"){
    const installment=await readInstallment(order.reference);
    if(!installment)return {kind:"invalid" as const};
    if(reference===order.reference){
      if(amount!==installment.deposit_amount_kobo)return {kind:"invalid" as const};
      const dueAt=installment.balance_due_at||new Date(Date.now()+30*86400000).toISOString();
      if(!installment.deposit_paid)await database(installmentTable+"?order_reference=eq."+encodeURIComponent(order.reference)+"&deposit_paid=eq.false","PATCH",{deposit_paid:true,deposit_transaction_id:transactionId,deposit_paid_at:new Date().toISOString(),balance_due_at:dueAt});
      const current=await readInstallment(order.reference);
      return current?.deposit_paid?{kind:"deposit" as const,order,installment:current}:{kind:"invalid" as const};
    }
    if(reference!==installment.balance_reference||!installment.deposit_paid||amount!==installment.balance_amount_kobo)return {kind:"invalid" as const};
    if(!installment.balance_paid)await database("rpc/settle_course_installment","POST",{p_order_reference:order.reference,p_transaction_id:transactionId});
    const current=await readOrder(order.reference);
    return current?.status==="paid"?{kind:"paid" as const,order:current}:{kind:"invalid" as const};
  }
  if(reference!==order.reference||order.amount_kobo!==amount)return {kind:"invalid" as const};
  await database(table+"?reference=eq."+encodeURIComponent(reference)+"&status=eq.pending","PATCH",{status:"paid",paystack_transaction_id:transactionId,paid_at:new Date().toISOString()});
  const updated=await readOrder(reference);
  return updated?.status==="paid"?{kind:"paid" as const,order:updated}:{kind:"invalid" as const};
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
    for(const part of modern.split(",")){const [key,...rest]=part.trim().split("=");if(key==="t")timestamp=rest.join("=");if(key==="v1")signatures.push(rest.join("="));}
    const stamp=Number(timestamp),now=Math.floor(Date.now()/1000);
    if(!Number.isSafeInteger(stamp)||Math.abs(now-stamp)>300)return false;
    const expected=createHmac("sha512",webhookSecret).update(timestamp+".").update(raw).digest();
    return signatures.some(value=>{const [keyId,...parts]=value.split(":");return /^whk_[a-zA-Z0-9]+$/.test(keyId)&&validHex(expected,parts.join(":"));});
  }
  const legacy=request.headers.get("x-paystack-signature")||"",apiKey=secret();
  return !!(legacy&&apiKey&&validHex(createHmac("sha512",apiKey).update(raw).digest(),legacy));
}
function canonicalItems(input:unknown){
  if(!Array.isArray(input)||input.length<1||input.length>20)return null;
  const normalized:any[]=[];
  for(const entry of input){
    if(!entry||typeof entry.id!=="string"||typeof entry.individual!=="boolean")return null;
    const product=programmes.find(p=>p.id===entry.id);if(!product)return null;
    normalized.push({id:product.id,individual:entry.individual,title:product.title,division:divisions.find(d=>d.slug===product.slug)?.name||product.slug,mode:entry.individual?"One-on-one mentorship":"Group class",price:Math.round(product.price*(entry.individual?pricing.privateMultiplier:1))});
  }
  return normalized;
}
const sameSelection=(stored:any[],wanted:any[])=>Array.isArray(stored)&&stored.length===wanted.length&&stored.every((item,index)=>item?.id===wanted[index].id&&item?.individual===wanted[index].individual);
function applyTotal(items:any[],amount:number){
  const base=items.reduce((sum,item)=>sum+item.price,0),amountNaira=Math.round(amount/100);let used=0;
  return items.map((item,index)=>{const line=index===items.length-1?amountNaira-used:Math.floor(amountNaira*item.price/base);used+=line;return {...item,list_price:item.price,price:line}});
}
async function initialize(reference:string,email:string,amount:number,metadata:Record<string,unknown>){
  const response=await fetch("https://api.paystack.co/transaction/initialize",{method:"POST",headers:{Authorization:"Bearer "+secret(),"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({email,amount,currency:"NGN",reference,callback_url:env().origin+"/checkout?reference="+encodeURIComponent(reference),metadata}),signal:AbortSignal.timeout(12000),cache:"no-store"});
  const result=await response.json();
  if(!response.ok||result?.status!==true||typeof result?.data?.authorization_url!=="string")throw Error("Paystack did not create a checkout session.");
  return result.data.authorization_url as string;
}

export async function GET(request:Request){
  const requestOrigin=request.headers.get("origin");
  if(requestOrigin&&requestOrigin!==env().origin)return json({error:"Origin is not permitted."},403);
  if(!secret())return json({error:"Online payment is not configured yet."},503);
  const user=await currentAccount(request);if(!user)return json({error:"Sign in with Google before checkout."},401);
  const reference=new URL(request.url).searchParams.get("reference");if(!referenceOk(reference))return json({error:"Invalid payment reference."},400);
  let order:any;try{order=await readOrder(reference,user.id)}catch{return json({error:"Your order could not be checked."},502)}
  if(!order)return json({error:"Order not found for this account."},404);
  if(order.status==="paid"){await emailProductManagerOrder(order);return json({paid:true,redirectUrl:joinAfterPaidProductManager(order),order:{reference:order.reference,items:order.items,amount_kobo:order.amount_kobo,paid_at:order.paid_at}})}
  try{
    const response=await fetch("https://api.paystack.co/transaction/verify/"+encodeURIComponent(reference),{headers:{Authorization:"Bearer "+secret(),Accept:"application/json"},signal:AbortSignal.timeout(10000),cache:"no-store"});
    if(!response.ok)return json({error:"Paystack could not verify this payment yet."},502);
    const result=await response.json(),transaction=result?.data;
    const installment=order.payment_plan==="installment"?await readInstallment(order.reference):null;
    const expected=installment?(reference===order.reference?installment.deposit_amount_kobo:installment.balance_amount_kobo):order.amount_kobo;
    const matches=result?.status===true&&transaction?.status==="success"&&transaction?.reference===reference&&transaction?.amount===expected&&transaction?.currency===order.currency&&String(transaction?.customer?.email||"").toLowerCase()===String(order.email).toLowerCase();
    if(!matches)return json({paid:false,message:"Payment is not confirmed yet. Your courses will appear in your account after the full payment is confirmed."});
    const marked=await markPaid(reference,transaction.amount,transaction.currency,transaction.id);
    if(marked.kind==="deposit"&&marked.installment)return json({paid:false,depositPaid:true,orderReference:order.reference,balanceAmountKobo:marked.installment.balance_amount_kobo,balanceDueAt:marked.installment.balance_due_at,message:"Your 50% deposit is confirmed. Pay the remaining balance within 30 days to unlock your courses."});
    if(marked.kind!=="paid")return json({error:"The payment amount did not match this order."},409);
    await emailProductManagerOrder(marked.order);
    return json({paid:true,redirectUrl:joinAfterPaidProductManager(order),order:{reference:order.reference,items:order.items,amount_kobo:order.amount_kobo,paid_at:new Date().toISOString()}});
  }catch{return json({error:"Payment verification is temporarily unavailable. Check your account again shortly."},502)}
}

export async function POST(request:Request){
  const action=new URL(request.url).searchParams.get("action");
  if(action==="webhook"){
    const raw=Buffer.from(await request.arrayBuffer());if(raw.length>65536)return json({error:"Payload too large."},413);
    if(!verifyWebhook(raw,request))return json({error:"Invalid Paystack signature."},401);
    let event:any;try{event=JSON.parse(raw.toString("utf8"))}catch{return json({error:"Invalid JSON."},400)}
    if(event?.event==="charge.success"){
      const d=event.data;if(referenceOk(d?.reference)&&Number.isSafeInteger(d?.amount)&&typeof d?.currency==="string"&&Number.isSafeInteger(d?.id))try{const marked=await markPaid(d.reference,d.amount,d.currency,d.id);if(marked.kind==="paid")await emailProductManagerOrder(marked.order)}catch{return json({error:"Payment event could not be saved."},503)}
    }
    return json({received:true});
  }
  if(!originOk(request))return json({error:"Origin is not permitted."},403);
  const key=secret();if(!key)return json({error:"Online payment is not configured yet."},503);
  if(key.startsWith("sk_live_")&&process.env.PAYSTACK_LIVE_ENABLED!=="true")return json({error:"Live checkout is paused until ProTechy confirms the course catalogue and prices."},503);
  const user=await currentAccount(request);if(!user)return json({error:"Sign in with Google before checkout."},401);
  if(!request.headers.get("content-type")?.startsWith("application/json"))return json({error:"Use JSON."},415);
  if(Number(request.headers.get("content-length")||"0")>12000)return json({error:"Order is too large."},413);
  let input:any;try{const raw=await request.text();if(raw.length>12000)return json({error:"Order is too large."},413);input=JSON.parse(raw)}catch{return json({error:"Invalid order."},400)}
  if(action==="initialize-balance"){
    if(!commerceEnabled()||!referenceOk(input?.orderReference))return json({error:"This payment plan is not available."},400);
    try{
      const order=await readOrder(input.orderReference,user.id),installment=await readInstallment(input.orderReference);
      if(!order||!installment||order.payment_plan!=="installment"||!installment.deposit_paid||installment.balance_paid)return json({error:"There is no balance payment due for this order."},409);
      const authorizationUrl=await initialize(installment.balance_reference,user.email,installment.balance_amount_kobo,{order_reference:order.reference,payment_stage:"balance"});
      return json({authorization_url:authorizationUrl,reference:installment.balance_reference});
    }catch(error){console.error("[paystack] balance checkout failed",error);return json({error:"Could not open the balance checkout. Please try again or contact ProTechy."},502)}
  }
  if(action!=="initialize")return json({error:"Unknown payment action."},404);
  const items=canonicalItems(input?.items);if(!items)return json({error:"Choose between 1 and 20 courses."},400);
  if(items.some(item=>item.id==="upskills-product-management")){
    const e=env();
    if(!e.resend||!e.from)return json({error:"Product Manager email confirmation is not configured yet. Please contact ProTechy before paying."},503);
    try{
      const rows=await database("event_registrations?"+new URLSearchParams({select:"id",event_id:"eq.product-manager-intensive-2027",email:"eq."+user.email,limit:"1"}));
      if(!Array.isArray(rows)||!rows.length)return json({error:"Please complete the Product Manager registration form using the same email as your Google sign-in before checkout."},409);
    }catch{return json({error:"Your Product Manager registration could not be checked. Please try again."},503)}
  }
  const listAmount=items.reduce((sum,item)=>sum+item.price,0)*100;
  if(!Number.isSafeInteger(listAmount)||listAmount<100)return json({error:"The order amount is invalid."},400);
  let totalAmount=listAmount,offerId:string|null=null;
  if(commerceEnabled()){
    try{
      const offers=await database(offerTable+"?"+new URLSearchParams({select:"id,items,status,approved_amount_kobo,expires_at",user_id:"eq."+user.id,status:"in.(pending,approved)",order:"created_at.desc",limit:"100"}));
      const matching=Array.isArray(offers)?offers.filter((offer:any)=>sameSelection(offer.items,items)):[];
      if(matching.some((offer:any)=>offer.status==="pending"))return json({error:"Your price offer is still waiting for ProTechy approval. Payment is locked until it is approved."},409);
      const approved=matching.find((offer:any)=>offer.status==="approved"&&offer.expires_at&&new Date(offer.expires_at).getTime()>Date.now());
      if(approved){
        if(!uuidOk(input?.offerId)||input.offerId!==approved.id)return json({error:"ProTechy approved a negotiated price for this cart. Continue with that approved offer to pay."},409);
        if(!Number.isSafeInteger(approved.approved_amount_kobo)||approved.approved_amount_kobo<1000)return json({error:"The approved offer amount is invalid."},409);
        offerId=approved.id;totalAmount=approved.approved_amount_kobo;
      }else if(input?.offerId)return json({error:"This negotiated offer is not approved or has expired. Request a new review or use the listed price."},409);
    }catch{return json({error:"Course negotiation is temporarily unavailable. Please try again later."},503)}
  }else if(input?.offerId||input?.paymentPlan==="installment")return json({error:"Course negotiation and installments are not enabled yet."},503);
  const paymentPlan=input?.paymentPlan==="installment"?"installment":"full";
  if(paymentPlan==="installment"&&(!commerceEnabled()||totalAmount<5000000))return json({error:"The 50/50 installment option is available on orders of ₦50,000 and above."},400);
  const orderedItems=applyTotal(items,totalAmount);
  try{
    const recent=new Date(Date.now()-30*60*1000).toISOString();
    const pendingParams=new URLSearchParams({select:"reference",user_id:"eq."+user.id,status:"eq.pending",created_at:"gte."+recent,limit:"5"});
    const pending=await database(table+"?"+pendingParams);
    if(Array.isArray(pending)&&pending.length>=5)return json({error:"You have several pending checkouts. Complete one or wait before starting another."},429);
  }catch{return json({error:"Your pending orders could not be checked."},502)}
  const reference="pt_"+randomUUID().replaceAll("-","");
  const amountKobo=paymentPlan==="installment"?Math.ceil(totalAmount/2):totalAmount;
  try{
    if(offerId){
      const previous=await database(table+"?"+new URLSearchParams({select:"reference,status",price_offer_id:"eq."+offerId,limit:"1"}));
      if(Array.isArray(previous)&&previous.length)return json({error:"This approved offer has already been used to start an order."},409);
    }
    const orderPayload:any={reference,user_id:user.id,email:user.email,items:orderedItems,amount_kobo:totalAmount,currency:"NGN",status:"pending"};
    if(commerceEnabled())Object.assign(orderPayload,{payment_plan:paymentPlan,price_offer_id:offerId});
    await database(table,"POST",orderPayload,{Prefer:"return=minimal"});
    if(paymentPlan==="installment"){
      const balanceReference="pt_"+randomUUID().replaceAll("-","");
      try{await database(installmentTable,"POST",{order_reference:reference,user_id:user.id,email:user.email,items:orderedItems,total_amount_kobo:totalAmount,deposit_amount_kobo:amountKobo,balance_amount_kobo:totalAmount-amountKobo,balance_reference:balanceReference},{Prefer:"return=minimal"})}
      catch(error){try{await database(table+"?reference=eq."+reference,"PATCH",{status:"failed"})}catch{}console.error("[paystack] installment record insert failed",error);throw Error("Installment plan could not be saved.")}
    }
    const authorizationUrl=await initialize(reference,user.email,amountKobo,{order_reference:reference,payment_plan:paymentPlan,price_offer_id:offerId});
    return json({authorization_url:authorizationUrl,reference,paymentPlan,amountKobo,totalAmountKobo:totalAmount});
  }catch(error){
    console.error("[paystack] course order insert or initialization failed",error);
    return json({error:error instanceof Error&&error.message==="Installment plan could not be saved."?error.message:"Could not start checkout. Please try again or contact ProTechy."},502);
  }
}
