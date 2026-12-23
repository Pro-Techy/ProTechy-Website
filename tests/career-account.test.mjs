import test from "node:test";
import assert from "node:assert/strict";
import {GET,POST} from "../api/career-account.ts";
import {buildReport,emailContent} from "../server/career-report.ts";
const origin="https://protechy.test";
const sb="https://test.supabase.co";
const uid="00000000-0000-4000-8000-000000000001";
const learner="learner@example.test";
const admin="admin@example.test";
const a=(id,...choices)=>({id,choices});
const answers=[a("stage","student"),a("experience","new"),a("goal","job"),a("time","light"),a("interests","data"),a("outcomes","data"),a("task:data","data-analyst"),a("deliver:data","data-analyst")];
const fakeUser=(email=learner,verified=true)=>({id:uid,email,email_confirmed_at:"2026-12-23T00:00:00Z",identities:[{provider:"google",identity_data:{email,email_verified:verified,full_name:"Ada Example"}}]});
const cookie="__Host-pt-session=test.token";
function req(action,body,headers={},token=cookie){return new Request(origin+"/api/career-account?action="+action,{method:body===undefined?"GET":"POST",headers:{cookie:token,origin,"content-type":"application/json",...headers},...(body===undefined?{}:{body:JSON.stringify(body)})})}
const result=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json"}});
const setEnv=()=>Object.assign(process.env,{CAREER_DNA_SITE_ORIGIN:origin,SUPABASE_URL:sb,SUPABASE_ANON_KEY:"dummy-publishable",SUPABASE_SERVICE_ROLE_KEY:"dummy-service",RESEND_API_KEY:"dummy-resend",CAREER_DNA_FROM_EMAIL:"ProTechy <career@example.test>",CAREER_DNA_ADMIN_EMAILS:admin});
const cleanup=()=>["CAREER_DNA_SITE_ORIGIN","SUPABASE_URL","SUPABASE_ANON_KEY","SUPABASE_SERVICE_ROLE_KEY","RESEND_API_KEY","CAREER_DNA_FROM_EMAIL","CAREER_DNA_ADMIN_EMAILS","CAREER_DNA_AI_ENABLED","OPENAI_API_KEY"].forEach(k=>delete process.env[k]);
const basePayload={answers,adult:true,saveConsent:true,emailConsent:true,followupConsent:false};
test("unconfigured account is safe by default",async()=>{cleanup();assert.deepEqual(await GET(req("session")).then(r=>r.json()),{enabled:false,emailEnabled:false,aiEnabled:false,account:null});assert.equal((await POST(req("save",basePayload))).status,503)});
test("Google PKCE start uses secured verifier cookie and allowlisted callback; exchange verifies Google identity",async()=>{
  setEnv();const original=globalThis.fetch;
  try{
    const start=await GET(req("login&next=https://evil.test"));assert.equal(start.status,303);
    const redirect=new URL(start.headers.get("location"));assert.equal(redirect.origin,sb);assert.equal(redirect.searchParams.get("provider"),"google");assert.equal(redirect.searchParams.get("redirect_to"),origin+"/api/career-account?action=callback");assert.equal(redirect.searchParams.get("code_challenge_method"),"s256");
    const cookies=start.headers.getSetCookie();assert.ok(cookies.every(v=>v.includes("Secure")&&v.includes("HttpOnly")&&v.includes("SameSite=Lax")));assert.ok(cookies[1].includes("%2Faccount"));
    const verifier=cookies[0].split(";")[0];const returnCookie=cookies[1].split(";")[0];
    globalThis.fetch=async(url,opts)=>{if(url.includes("/token?")){assert.equal(JSON.parse(opts.body).auth_code,"abc");assert.equal(JSON.parse(opts.body).code_verifier,verifier.split("=")[1]);return result({access_token:"test.token",expires_in:3600})}assert.equal(url,sb+"/auth/v1/user");return result(fakeUser())};
    const callback=await GET(req("callback&code=abc",undefined,{},verifier+"; "+returnCookie));assert.equal(callback.status,303);assert.equal(callback.headers.get("location"),"/account?auth=success");assert.ok(callback.headers.getSetCookie().some(v=>v.includes("__Host-pt-session=test.token")&&v.includes("HttpOnly")));
    const missing=await GET(req("callback&code=abc",undefined,{},""));assert.equal(missing.headers.get("location"),"/account?auth=failed");
  }finally{globalThis.fetch=original;cleanup()}
});
test("save validates identity, consent, answers and origin, sends only to verified email, deduplicates, and records provider status",async()=>{
  setEnv();const original=globalThis.fetch;let user=fakeUser(),stored=null,sent=0,providerFail=false;
  try{
    globalThis.fetch=async(url,opts)=>{
      const u=new URL(url);
      if(u.pathname==="/auth/v1/user"){assert.equal(opts.headers.Authorization,"Bearer test.token");return result(user)}
      if(u.pathname.endsWith("/rpc/submit_career_dna")){assert.equal(opts.headers.Authorization,"Bearer dummy-service");const p=JSON.parse(opts.body).payload;assert.equal(p.email,learner);assert.equal(p.user_id,uid);assert.equal(p.name,"Ada Example");assert.equal(p.followup_allowed,false);assert.equal(p.report.matches[0].name,"Data Analyst");assert.equal(p.report.transcript.length,8);if(stored?.id===p.id)return result({created:false,record:stored});stored={...p,created_at:"2026-12-23T10:00:00Z"};return result({created:true,record:stored})}
      if(u.hostname==="api.resend.com"){sent++;const p=JSON.parse(opts.body);assert.deepEqual(p.to,[learner]);assert.ok(p.text.includes("Data Analyst")&&p.text.includes("Your assessment responses"));assert.ok(opts.headers["Idempotency-Key"].startsWith("career-dna/"));return providerFail?result({},500):result({id:"email_123"})}
      if(u.pathname.endsWith("/career_dna_responses")&&opts.method==="PATCH"){assert.equal(u.searchParams.get("user_id"),"eq."+uid);Object.assign(stored,JSON.parse(opts.body));return new Response(null,{status:204})}
      throw Error("Unexpected fetch "+url)
    };
    assert.equal((await POST(req("save",basePayload,{origin:"https://bad.test"}))).status,403);
    assert.equal((await POST(req("save",basePayload,{},""))).status,401);
    user=fakeUser(learner,false);assert.equal((await POST(req("save",basePayload))).status,401);user=fakeUser();
    assert.equal((await POST(req("save",{...basePayload,saveConsent:false}))).status,400);
    assert.equal((await POST(req("save",{...basePayload,answers:answers.slice(0,-1)}))).status,400);
    const school=answers.map((v,i)=>i===0?a("stage","school"):i===2?a("goal","explore"):v);
    assert.equal((await POST(req("save",{...basePayload,answers:school}))).status,403);
    const good=await POST(req("save",{...basePayload,email:"attacker@evil.test",user_id:"attacker"}));assert.equal(good.status,201);assert.equal((await good.json()).record.email_status,"accepted");assert.equal(sent,1);
    const dup=await POST(req("save",basePayload));assert.equal(dup.status,200);assert.equal((await dup.json()).duplicate,true);assert.equal(sent,1);
    providerFail=true;const altered=answers.map((v,i)=>i===3?a("time","steady"):v);const failed=await POST(req("save",{...basePayload,answers:altered}));assert.equal(failed.status,201);assert.equal((await failed.json()).record.email_status,"failed");assert.equal(sent,2);
  }finally{globalThis.fetch=original;cleanup()}
});
test("own records are scoped server-side; admin listing requires verified allowlisted account; deletion is scoped",async()=>{
  setEnv();const original=globalThis.fetch;let user=fakeUser(),queries=[];
  try{
    globalThis.fetch=async(url,opts)=>{const u=new URL(url);if(u.pathname==="/auth/v1/user")return result(user);queries.push({url:u,method:opts.method});assert.equal(opts.headers.Authorization,"Bearer dummy-service");return opts.method==="DELETE"?new Response(null,{status:204}):result([])};
    assert.equal((await GET(req("admin"))).status,403);assert.equal(queries.length,0);
    assert.equal((await GET(req("mine&offset=0"))).status,200);assert.equal(queries[0].url.searchParams.get("user_id"),"eq."+uid);
    assert.equal((await POST(req("delete",{id:"a".repeat(64),user_id:"other"}))).status,200);assert.equal(queries[1].url.searchParams.get("user_id"),"eq."+uid);
    user=fakeUser(admin);const allowed=await GET(req("admin"));assert.equal(allowed.status,200);assert.equal(queries[2].url.searchParams.has("user_id"),false);
    user=fakeUser(admin,false);assert.equal((await GET(req("admin"))).status,401);
  }finally{globalThis.fetch=original;cleanup()}
});
test("email includes questionnaire and escapes generated text",()=>{
  const report=buildReport(answers,{summary:"<script>alert(1)</script>",strengths:["An interest"],roleInsights:[],roadmap:[{title:"Try",action:"Practice"}],reflection:"Which tasks did you enjoy?"});
  const message=emailContent(report,origin);assert.ok(message.text.includes("Data Analyst"));assert.ok(message.html.includes("&lt;script&gt;"));assert.ok(!message.html.includes("<script>"));
});
test("consented AI guidance is included in the saved and emailed report; identity is not sent to AI",async()=>{
  setEnv();process.env.CAREER_DNA_AI_ENABLED="true";process.env.OPENAI_API_KEY="dummy-ai";
  const original=globalThis.fetch;let stored=null,aiCalls=0,emailCalls=0;
  try{
    globalThis.fetch=async(url,opts)=>{
      const u=new URL(url);
      if(u.pathname==="/auth/v1/user")return result(fakeUser());
      if(u.pathname.endsWith("/rpc/submit_career_dna")){stored={...JSON.parse(opts.body).payload,created_at:"2026-12-23T10:00:00Z"};return result({created:true,record:stored})}
      if(u.hostname==="api.openai.com"){aiCalls++;assert.ok(!opts.body.includes(learner)&&!opts.body.includes(uid)&&!opts.body.includes("Ada Example"));const report={summary:"Your selected data projects suggest an interest in investigating patterns.",strengths:["You chose practical analysis."],roleInsights:[{roleId:"data-analyst",reason:"You chose analysis.",nextStep:"Practise SQL."}],roadmap:[{title:"First",action:"Explore SQL."},{title:"Next",action:"Analyse a dataset."}],reflection:"Which part did you enjoy?"};return result({status:"completed",output:[{type:"message",content:[{type:"output_text",text:JSON.stringify(report)}]}]})}
      if(u.pathname.endsWith("/career_dna_responses")&&opts.method==="PATCH"){Object.assign(stored,JSON.parse(opts.body));return new Response(null,{status:204})}
      if(u.hostname==="api.resend.com"){emailCalls++;assert.ok(JSON.parse(opts.body).text.includes("Your selected data projects suggest an interest"));return result({id:"email-ai"})}
      throw Error("Unexpected request");
    };
    const response=await POST(req("save",{...basePayload,aiConsent:true}));assert.equal(response.status,201);const data=await response.json();assert.ok(data.record.report.ai.summary.includes("data projects"));assert.equal(data.record.email_status,"accepted");assert.equal(aiCalls,1);assert.equal(emailCalls,1);
  }finally{globalThis.fetch=original;cleanup()}
});
test("Google button flow binds a hashed nonce and exchanges the ID token with Supabase",async()=>{
  setEnv();process.env.GOOGLE_CLIENT_ID="123-abc.apps.googleusercontent.com";const original=globalThis.fetch;
  try{
    assert.equal((await GET(req("session")).then(r=>r.json())).googleButton,true);
    const start=await GET(req("google-nonce"));const data=await start.json();assert.equal(data.clientId,"123-abc.apps.googleusercontent.com");
    const raw=start.headers.getSetCookie()[0].split(";")[0].split("=")[1];
    const {createHash}=await import("node:crypto");assert.equal(data.nonce,createHash("sha256").update(raw).digest("hex"));
    globalThis.fetch=async(url,opts)=>{if(url.includes("grant_type=id_token")){const b=JSON.parse(opts.body);assert.equal(b.provider,"google");assert.equal(b.nonce,raw);assert.equal(b.id_token,"a.b.c");return result({access_token:"test.token",expires_in:3600})}return result(fakeUser())};
    const ok=await POST(req("google",{credential:"a.b.c"},{cookie:"__Host-pt-nonce="+raw}));assert.equal(ok.status,200);
    assert.ok(ok.headers.getSetCookie().some(c=>c.startsWith("__Host-pt-session=test.token")));
    assert.equal((await POST(req("google",{credential:"a.b.c"},{cookie:""}))).status,400);
    assert.equal((await POST(req("google",{credential:"a.b.c"},{cookie:"__Host-pt-nonce="+raw,origin:"https://evil.test"}))).status,403);
  }finally{globalThis.fetch=original;delete process.env.GOOGLE_CLIENT_ID;cleanup()}
});
