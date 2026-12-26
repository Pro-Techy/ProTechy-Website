import {createHash} from "node:crypto";
import {analyse,validateAnswers} from "../src/data/careers.ts";
import {POST as generateAI} from "./career-dna.ts";
import {json,configured,emailEnabled,startAuth,callback,currentAccount,logout,requestJson,database,env,googleClientId,googleNonce,googleIdTokenSignIn,adminPasswordSignIn} from "../server/career-account.ts";
import {buildReport,sendReport,type AiReport} from "../server/career-report.ts";
export const config={maxDuration:60};
const table="career_dna_responses";
const select="id,email,name,stage,report,ai_requested,email_status,followup_allowed,created_at";
const recordId=(id:string)=>/^[a-f0-9]{64}$/.test(id);
const status=()=>process.env.CAREER_DNA_AI_ENABLED==="true"&&!!process.env.OPENAI_API_KEY;
function scope(userId:string,id:string){return table+"?id=eq."+id+"&user_id=eq."+encodeURIComponent(userId)}
export async function GET(request:Request){
  const u=new URL(request.url),action=u.searchParams.get("action")||"session",enabled=configured(request);
  if(action==="session"){
    const paystack=process.env.PAYSTACK_SECRET_KEY||"";
    const paymentsEnabled=!!paystack&&(!paystack.startsWith("sk_live_")||process.env.PAYSTACK_LIVE_ENABLED==="true");
    return json({
      enabled,
      emailEnabled:enabled&&emailEnabled(),
      aiEnabled:enabled&&status(),
      paymentsEnabled:enabled&&paymentsEnabled,
      courseCommerceEnabled:enabled&&process.env.PROTECHY_COURSE_COMMERCE_ENABLED==="true",
      account:enabled?await currentAccount(request):null,
      ...(enabled&&googleClientId()?{googleButton:true}:{})
    });
  }
  if(!enabled)return json({error:"Career DNA accounts are not configured for this website."},503);
  if(action==="login")return startAuth(request);
  if(action==="google-nonce")return googleClientId()?googleNonce():json({error:"Google sign-in button is not configured."},503);
  if(action==="callback")return callback(request);
  const user=await currentAccount(request);
  if(!user)return json({error:"Sign in with Google to continue."},401);
  if(action==="purchases"){
    try{
      const params=new URLSearchParams({select:"reference,items,amount_kobo,currency,status,paid_at,created_at",user_id:"eq."+user.id,status:"eq.paid",order:"paid_at.desc",limit:"100"});
      return json({purchases:await database("course_orders?"+params)});
    }catch{return json({error:"Your purchased courses could not be loaded."},502)}
  }
  if(action==="installments"){
    if(process.env.PROTECHY_COURSE_COMMERCE_ENABLED!=="true")return json({installments:[]});
    try{
      const params=new URLSearchParams({select:"order_reference,items,total_amount_kobo,deposit_amount_kobo,balance_amount_kobo,balance_reference,deposit_paid,balance_paid,balance_due_at,created_at",user_id:"eq."+user.id,deposit_paid:"eq.true",balance_paid:"eq.false",order:"created_at.desc",limit:"50"});
      return json({installments:await database("course_installments?"+params)});
    }catch{return json({error:"Your payment plans could not be loaded."},502)}
  }
  if(action!=="mine"&&action!=="admin")return json({error:"Unknown action."},404);
  if(action==="admin"&&!user.admin)return json({error:"Admin access required."},403);
  const offset=Number(u.searchParams.get("offset")||0);
  if(!Number.isSafeInteger(offset)||offset<0||offset>100000)return json({error:"Invalid page."},400);
  const query=new URLSearchParams({select,order:"created_at.desc,id.desc",limit:"26",offset:String(offset)});
  if(action==="mine")query.set("user_id","eq."+user.id);
  try{const rows=await database(table+"?"+query);return json({records:rows.slice(0,25),more:rows.length>25})}
  catch{return json({error:"Reports could not be loaded. Try again later."},502)}
}
export async function POST(request:Request){
  if(!configured(request))return json({error:"Career DNA accounts are not configured."},503);
  if(request.headers.get("origin")!==env().origin)return json({error:"Origin is not permitted."},403);
  const action=new URL(request.url).searchParams.get("action");
  if(action==="logout")return logout(request);
  if(action==="admin-login")return adminPasswordSignIn(request);
  if(action==="google")return googleClientId()?googleIdTokenSignIn(request):json({error:"Google sign-in button is not configured."},503);
  const user=await currentAccount(request);
  if(!user)return json({error:"Sign in with Google to continue."},401);
  let input:any;try{input=await requestJson(request)}catch{return json({error:"Invalid request."},400)}
  if(action==="delete"){
    if(typeof input?.id!=="string"||!recordId(input.id))return json({error:"Invalid report."},400);
    try{await database(scope(user.id,input.id),"DELETE");return json({ok:true})}catch{return json({error:"Report could not be deleted."},502)}
  }
  if(action!=="save")return json({error:"Unknown action."},404);
  if(input?.adult!==true||input?.saveConsent!==true)return json({error:"Adult status and storage consent are required."},400);
  const answers=validateAnswers(input.answers);
  if(!answers)return json({error:"Invalid or incomplete assessment."},400);
  const result=analyse(answers);if(result.stage==="school")return json({error:"School learner results stay on this device."},403);
  const emailRequested=input.emailConsent===true;
  if(emailRequested&&!emailEnabled())return json({error:"Report email is not configured. Save without email instead."},503);
  const aiRequested=input.aiConsent===true&&status();
  // A repeat of the same completed assessment should not create duplicate leads or emails.
  const id=createHash("sha256").update(user.id+"\n"+JSON.stringify(answers.map(a=>({...a,choices:[...a.choices].sort()})))).digest("hex");
  let initial=buildReport(answers),record:any,created=false;
  try{
    const saved=await database("rpc/submit_career_dna","POST",{payload:{id,user_id:user.id,email:user.email,name:user.name,stage:result.stage,answers,report:initial,ai_requested:aiRequested,email_status:emailRequested?"pending":"not_requested",followup_allowed:input.followupConsent===true,consent_version:"career-dna-2026-12-23"}});
    if(saved?.limited)return json({error:"You have saved several assessments today. Please try again tomorrow."},429);
    if(!saved?.record)return json({error:"Report could not be saved."},502);
    record=saved.record;created=saved.created===true;
  }catch{return json({error:"Your report could not be saved. Please try again."},502)}
  const publicRecord=(r:any)=>({id:r.id,email:r.email,name:r.name,stage:r.stage,report:r.report,ai_requested:r.ai_requested,email_status:r.email_status,followup_allowed:r.followup_allowed,created_at:r.created_at});
  if(!created)return json({record:publicRecord(record),duplicate:true});
  // No name or email enters the AI request. If the AI service fails, the answer-based report remains useful.
  if(aiRequested){
    try{
      const r=await generateAI(new Request(env().origin+"/api/career-dna",{method:"POST",headers:{origin:env().origin,"Content-Type":"application/json","x-vercel-forwarded-for":request.headers.get("x-vercel-forwarded-for")||"unknown"},body:JSON.stringify({answers,consent:true})}));
      if(r.ok){const data=await r.json();const enhanced=buildReport(answers,data.analysis as AiReport);await database(scope(user.id,id),"PATCH",{report:enhanced});initial=enhanced;record.report=enhanced}
    }catch{/* preserve the saved base report */}
  }
  if(emailRequested){
    let emailId:string|null=null;
    try{emailId=await sendReport(id,user.email,initial)}catch{/* saved, email needs attention */}
    try{
      await database(scope(user.id,id),"PATCH",{email_status:emailId?"accepted":"failed",email_provider_id:emailId});
      record.email_status=emailId?"accepted":"failed";
    }catch{/* leave pending if provider outcome cannot be persisted */}
  }
  return json({record:publicRecord(record),duplicate:false},201);
}
