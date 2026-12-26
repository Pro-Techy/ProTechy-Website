import {useEffect,useRef,useState} from "react";
import type {Answer} from "../data/careers";
import type {CareerReport} from "../../server/career-report";
import AccountInstallments from "./AccountInstallments";
const api="/api/career-account";
type Account={id:string;email:string;name:string;admin:boolean};
type Session={enabled:boolean;emailEnabled:boolean;aiEnabled:boolean;account:Account|null;googleButton?:boolean};
type Record={id:string;email:string;name:string;stage:string;report:CareerReport;ai_requested:boolean;email_status:"not_requested"|"pending"|"accepted"|"failed";followup_allowed:boolean;created_at:string};
const unavailable:Session={enabled:false,emailEnabled:false,aiEnabled:false,account:null};
export const draftKey="protechy-career-dna-oauth-draft";
async function call(query:string,body?:unknown){
  const r=await fetch(api+"?"+query,{credentials:"same-origin",cache:"no-store",headers:{"Accept":"application/json",...(body===undefined?{}:{"Content-Type":"application/json"})},...(body===undefined?{}:{method:"POST",body:JSON.stringify(body)})});
  if(!r.headers.get("content-type")?.includes("application/json"))throw Error("Account service did not return a valid response.");
  const data=await r.json();
  if(!r.ok)throw Error(data.error||"Request failed. Please try again.");
  return data;
}
function useAccount(){
  const [session,setSession]=useState<Session|null>(null);
  useEffect(()=>{let active=true;call("action=session").then(data=>{if(active)setSession(data)}).catch(()=>{if(active)setSession(unavailable)});return()=>{active=false}},[]);
  return session;
}
const date=(s:string)=>new Date(s).toLocaleDateString(undefined,{year:"numeric",month:"short",day:"numeric"});
const delivery=(s:Record["email_status"])=>({accepted:"Submitted to email provider",pending:"Email processing or status unknown",failed:"Email could not be sent",not_requested:"Email not requested"}[s]||"Unknown");
function GoogleButton({onClick}:{onClick:()=>void}){
  return <button className="google-signin" onClick={onClick} type="button"><span className="google-g" aria-hidden="true">G</span>Continue with Google</button>
}
function signIn(next:string){window.location.assign(api+"?action=login&next="+encodeURIComponent(next))}
let gsiScript:Promise<void>|null=null;
function loadGoogleScript(){
  gsiScript??=new Promise<void>((resolve,reject)=>{const s=document.createElement("script");s.src="https://accounts.google.com/gsi/client";s.async=true;s.onload=()=>resolve();s.onerror=()=>{gsiScript=null;reject(Error("Google sign-in could not load."))};document.head.appendChild(s)});
  return gsiScript;
}
// Google's own button runs on this page, so the account chooser names ProTechy's site instead of the Supabase project.
function GoogleSignIn({session,next,onBeforeSignIn}:{session:Session;next:"/find"|"/account"|"/career-admin";onBeforeSignIn?:()=>boolean}){
  const container=useRef<HTMLDivElement>(null),[error,setError]=useState(""),[fallback,setFallback]=useState(!session.googleButton);
  const before=useRef(onBeforeSignIn);before.current=onBeforeSignIn;
  useEffect(()=>{
    if(!session.googleButton)return;
    let active=true;
    Promise.all([call("action=google-nonce"),loadGoogleScript()]).then(([{clientId,nonce}])=>{
      const google=(window as any).google;
      if(!active||!container.current||!google?.accounts?.id)return;
      google.accounts.id.initialize({client_id:clientId,nonce,ux_mode:"popup",context:"signin",use_fedcm_for_button:true,callback:async({credential}:{credential:string})=>{
        setError("");
        if(before.current&&!before.current())return;
        try{await call("action=google",{credential});window.location.assign(next+"?auth=success")}
        catch(e){setError(e instanceof Error?e.message:"Google sign-in could not be completed. Please try again.")}
      }});
      google.accounts.id.renderButton(container.current,{type:"standard",theme:"outline",size:"large",shape:"pill",text:"continue_with",logo_alignment:"left",width:260});
    }).catch(()=>{if(active)setFallback(true)});
    return()=>{active=false};
  },[session.googleButton,next]);
  if(fallback)return <GoogleButton onClick={()=>{if(!before.current||before.current())signIn(next)}}/>;
  return <><div ref={container} className="google-gsi" aria-label="Continue with Google"/><ErrorMessage error={error}/></>;
}
function ErrorMessage({error}:{error:string}){return error?<p className="career-error" role="alert">{error}</p>:null}
function ReportContent({report,transcript=false}:{report:CareerReport;transcript?:boolean}){
  return <div className="saved-report">
    <p>{Object.values(report.profile).join(" · ")}</p>
    <h4>Areas of interest</h4><p>{report.interests.join(", ")||"Still exploring"}</p>
    <h4>Career paths worth exploring</h4>
    {report.matches.length?report.matches.map(m=><div className="dna-evidence" key={m.id}><strong>{m.name}</strong><p>{m.description}</p><p>{m.reason}</p><p>Skills: {m.skills.join(", ")}</p><p>Try: {m.project}</p></div>):<p>Try several small projects before deciding.</p>}
    <h4>Your starter plan</h4><p>{report.roadmap.pace}</p><ol>{report.roadmap.steps.map((s,i)=><li key={i}>{s}</li>)}</ol>
    {report.ai&&<><h4>AI career coach</h4><p>{report.ai.summary}</p><ul>{report.ai.strengths.map((s,i)=><li key={i}>{s}</li>)}</ul>{report.ai.roleInsights.map(item=><div className="dna-evidence" key={item.roleId}><strong>{report.matches.find(m=>m.id===item.roleId)?.name}</strong><p>{item.reason}</p><p>{item.nextStep}</p></div>)}<ol>{report.ai.roadmap.map((s,i)=><li key={i}><strong>{s.title}: </strong>{s.action}</li>)}</ol><p>{report.ai.reflection}</p></>}
    {transcript&&<><h4>Assessment responses</h4><dl>{report.transcript.map((q,i)=><div key={i}><dt>{q.question}</dt><dd>{q.answers.join("; ")}</dd></div>)}</dl></>}
    <p className="muted">These recommendations are exploratory career guidance, not a prediction of aptitude or employment.</p>
  </div>
}
export function SaveCareerReport({answers,school}:{answers:Answer[];school:boolean}){
  const session=useAccount();
  const [saveConsent,setSaveConsent]=useState(false),[emailConsent,setEmailConsent]=useState(true),[aiConsent,setAIConsent]=useState(false),[followupConsent,setFollowupConsent]=useState(false);
  const [record,setRecord]=useState<Record|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(""),[duplicate,setDuplicate]=useState(false);
  function keepDraft(){try{sessionStorage.setItem(draftKey,JSON.stringify(answers));return true}catch{setError("This browser cannot preserve your assessment during sign-in. Enable session storage and try again.");return false}}
  async function save(){
    if(!session?.account||!saveConsent||busy)return;
    setBusy(true);setError("");
    try{const data=await call("action=save",{answers,adult:true,saveConsent:true,emailConsent:session.emailEnabled&&emailConsent,aiConsent:session.aiEnabled&&aiConsent,followupConsent});setRecord(data.record);setDuplicate(data.duplicate)}
    catch(e){setError(e instanceof Error?e.message:"Unable to save your report.")}
    finally{setBusy(false)}
  }
  return <section className="career-save">
    <div className="dna-ai-heading"><span aria-hidden="true">✉</span><div><h3>Keep your Career DNA report</h3><p>Save your answers, return to your results and receive a personalised email.</p></div></div>
    {school?<p className="muted">School learner assessment results stay in this browser. You can read your recommendations below without signing in.</p>:
     session===null?<p role="status">Checking account availability…</p>:
     !session.enabled?<p className="muted">Account services are not configured for this website yet. You can still complete Career DNA and view your results here.</p>:
     record?<><div className="career-success" role="status"><strong>{duplicate?"This assessment is already saved":"Your report is saved"}</strong><p>{delivery(record.email_status)}{record.email_status==="accepted"?" to "+record.email:"."}</p>{record.ai_requested&&!record.report.ai&&<p>AI was unavailable; your answer-based report was saved instead.</p>}{duplicate&&<p>The original report and delivery choice are retained to avoid duplicate submissions.</p>}</div>{record.email_status==="failed"&&<p className="muted">Visit your account to read the report online. Contact ProTechy support if you need help with delivery.</p>}<a className="outline" href="/account">View my saved reports →</a>{record.report.ai&&<details className="dna-directory-item"><summary>Read your saved personalised AI report</summary><ReportContent report={record.report}/></details>}</>:
      !session.account?<><p>Use your verified Google email. Your answers remain on this device until you explicitly choose to save them.</p><GoogleSignIn session={session} next="/find" onBeforeSignIn={keepDraft}/></>:
      <><div className="career-signed"><strong>{session.account.name||"Google account"}</strong><span>{session.account.email}</span><a href="/account">Manage account</a></div>
        <label className="dna-consent"><input type="checkbox" checked={saveConsent} onChange={e=>setSaveConsent(e.target.checked)} disabled={busy}/><span>I am 18 or older and agree to let ProTechy store this assessment and report with my Google account. <a href="/privacy" target="_blank" rel="noreferrer">Privacy notice</a></span></label>
        {session.emailEnabled?<label className="dna-consent"><input type="checkbox" checked={emailConsent} onChange={e=>setEmailConsent(e.target.checked)} disabled={busy}/><span>Email the report and my answers to my verified Google address.</span></label>:<p className="muted">Email is not configured yet; you can still save and access your report online.</p>}
        {session.aiEnabled&&<label className="dna-consent"><input type="checkbox" checked={aiConsent} onChange={e=>setAIConsent(e.target.checked)} disabled={busy}/><span>Include personalised AI guidance in my saved report. Only my selected answers and career suggestions are sent to OpenAI.</span></label>}
        <label className="dna-consent"><input type="checkbox" checked={followupConsent} onChange={e=>setFollowupConsent(e.target.checked)} disabled={busy}/><span>Optional: ProTechy may contact me about training programmes related to my assessment.</span></label>
        <button type="button" className="pill" disabled={!saveConsent||busy} onClick={save}>{busy?"Preparing your report…":emailConsent&&session.emailEnabled?"Save & email my report":"Save my report"}</button>
        {busy&&<p role="status">Your report may take a moment to prepare. Please keep this page open.</p>}
      </>}
    <ErrorMessage error={error}/>
  </section>
}
function AccountHeader({session,admin=false}:{session:Session|null;admin?:boolean}){
  const [adult,setAdult]=useState(false),[error,setError]=useState("");
  useEffect(()=>{if(new URLSearchParams(location.search).get("auth")==="failed")setError("Google sign-in could not be completed. Please try again.")},[]);
  async function logout(){try{await call("action=logout",{});sessionStorage.removeItem(draftKey);window.location.assign("/account")}catch(e){setError(e instanceof Error?e.message:"Sign out failed.")}}
  const firstName=session?.account?.name?.trim().split(/\s+/)[0];
  return <article className="panel career-account-panel">
    <h2>{admin?"Team access":"Your ProTechy account"}</h2>
    {!session?<p role="status">Checking account…</p>:!session.enabled?<p>Account services are not configured for this website yet. Please try again later.</p>:!session.account?(admin?<><p>Admin sign-in is managed from the ProTechy admin portal.</p><a className="pill" href="/admin">Open admin portal</a></>:<><p>Sign in with Google to access your profile and saved Career DNA reports.</p><label className="dna-consent"><input type="checkbox" checked={adult} onChange={e=>setAdult(e.target.checked)}/><span>I am 18 or older.</span></label>{adult?<GoogleSignIn session={session} next="/account"/>:<div className="career-google-disabled"><button className="google-signin" disabled><span className="google-g" aria-hidden="true">G</span>Continue with Google</button></div>}</>):<>
      {!admin&&<div className="account-welcome"><span aria-hidden="true">👋</span><div><p className="eyebrow">Welcome back</p><h2>Hi {firstName||"there"}, welcome to ProTechy</h2><p>Your learning journey and saved reports are ready here.</p></div></div>}
      <div className="career-signed"><strong>{session.account.name||"Google account"}</strong><span>{session.account.email}</span></div><div className="actions">{session.account.admin&&!admin&&<><a className="pill" href="/admin">Admin portal</a><a className="outline" href="/career-admin">Career DNA responses</a><a className="outline" href="/course-admin">Course price offers</a></>}<button className="outline" onClick={logout}>Sign out</button></div>
    </>}
    <ErrorMessage error={error}/>
  </article>
}
function recordsCsv(records:Record[]){
  const cell=(v:unknown)=>{let s=String(v??"");if(/^\s*[=+\-@\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
  return [["Submitted","Name","Email","Stage","Experience","Goal","Time","Career fields","Recommended roles","Email status","Follow-up permission","Answers","Report"],...records.map(r=>[r.created_at,r.name,r.email,r.report.profile.stage,r.report.profile.experience,r.report.profile.goal,r.report.profile.time,r.report.interests.join("; "),r.report.matches.map(m=>m.name).join("; "),r.email_status,r.followup_allowed?"Yes":"No",JSON.stringify(r.report.transcript),JSON.stringify(r.report)])].map(row=>row.map(cell).join(",")).join("\r\n");
}
function RecordList({admin}:{admin:boolean}){
  const [rows,setRows]=useState<Record[]>([]),[offset,setOffset]=useState(0),[more,setMore]=useState(false),[loading,setLoading]=useState(true),[error,setError]=useState(""),[search,setSearch]=useState(""),[followupOnly,setFollowupOnly]=useState(false),[emailStatus,setEmailStatus]=useState(""),[stageFilter,setStageFilter]=useState(""),[from,setFrom]=useState(""),[to,setTo]=useState(""),[reload,setReload]=useState(0);
  useEffect(()=>{let active=true;setLoading(true);setError("");setRows([]);call("action="+(admin?"admin":"mine")+"&offset="+offset).then(data=>{if(active){setRows(data.records);setMore(data.more)}}).catch(e=>{if(active)setError(e.message)}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[admin,offset,reload]);
  const filtered=rows.filter(r=>{
    const term=search.trim().toLowerCase(),submitted=r.created_at.slice(0,10);
    return (!followupOnly||r.followup_allowed)&&(!emailStatus||r.email_status===emailStatus)&&(!stageFilter||r.stage===stageFilter)&&(!from||submitted>=from)&&(!to||submitted<=to)&&[r.name,r.email,r.stage,r.report.interests.join(" "),r.report.matches.map(m=>m.name).join(" ")].join(" ").toLowerCase().includes(term);
  });
  const stages=Array.from(new Set(rows.map(r=>r.stage))).sort();
  async function remove(id:string){if(!window.confirm("Delete this saved assessment? Emails already sent cannot be recalled."))return;try{await call("action=delete",{id});setOffset(0);setReload(v=>v+1)}catch(e){setError(e instanceof Error?e.message:"Could not delete report.")}}
  function exportPage(){const blob=new Blob(["\ufeff"+recordsCsv(filtered)],{type:"text/csv;charset=utf-8"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="protechy-career-dna-page-"+(Math.floor(offset/25)+1)+".csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
  return <section className="career-record-list">
    <div className="career-list-heading"><div><h2>{admin?"Completed assessments":"My Career DNA reports"}</h2><p className="muted">{admin?"Browse the consenting learners’ saved responses. Only follow up where permission is recorded.":"Access your previous assessments and their learning plans."}</p></div><button className="outline small" onClick={()=>setReload(v=>v+1)}>Refresh</button></div>
    {admin&&<><div className="career-admin-stats"><div><strong>{rows.length}</strong><span>Responses on page</span></div><div><strong>{rows.filter(r=>r.followup_allowed).length}</strong><span>Follow-up permitted</span></div><div><strong>{rows.filter(r=>r.email_status==="accepted").length}</strong><span>Submitted for email</span></div></div><div className="career-admin-tools admin-filter-bar"><label>Search this page<input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Name, email or career"/></label><label>Stage<select value={stageFilter} onChange={e=>setStageFilter(e.target.value)}><option value="">All stages</option>{stages.map(stage=><option key={stage} value={stage}>{stage}</option>)}</select></label><label>Email status<select value={emailStatus} onChange={e=>setEmailStatus(e.target.value)}><option value="">All email statuses</option><option value="accepted">Sent</option><option value="pending">Pending</option><option value="failed">Failed</option><option value="not_requested">Not requested</option></select></label><label>From<input type="date" value={from} onChange={e=>setFrom(e.target.value)}/></label><label>To<input type="date" value={to} onChange={e=>setTo(e.target.value)}/></label><label className="dna-consent"><input type="checkbox" checked={followupOnly} onChange={e=>setFollowupOnly(e.target.checked)}/>Follow-up permitted only</label><button className="outline small" disabled={!filtered.length||loading} onClick={exportPage}>Export filtered CSV</button></div></>}
    <ErrorMessage error={error}/>
    {loading?<p role="status">Loading reports…</p>:!filtered.length?<p>{admin?"No matching assessments on this page.":"No saved reports yet."} {!admin&&<a href="/find">Take Career DNA →</a>}</p>:filtered.map(r=><details key={r.id} className="career-record"><summary><div><strong>{admin?(r.name||r.email):(r.report.matches[0]?.name||"Career exploration")}</strong><span>{admin?r.email+" · "+r.report.profile.stage:r.report.profile.stage}</span><span>{date(r.created_at)} · {r.report.matches.slice(0,2).map(m=>m.name).join(", ")||"Still exploring"}</span></div><span className="career-tag">{delivery(r.email_status)}</span></summary><div className="career-record-body">{admin&&<p><strong>Permission to contact:</strong> {r.followup_allowed?"Yes":"No"}</p>}<ReportContent report={r.report} transcript/>{!admin&&<button className="outline small" onClick={()=>remove(r.id)}>Delete saved report</button>}</div></details>)}
    {(offset>0||more)&&<div className="dna-navigation"><button className="outline small" disabled={offset===0||loading} onClick={()=>setOffset(o=>Math.max(0,o-25))}>Previous page</button><span>Page {Math.floor(offset/25)+1}</span><button className="outline small" disabled={!more||loading} onClick={()=>setOffset(o=>o+25)}>Next page</button></div>}
  </section>
}
type Purchase={reference:string;items:Array<{id:string;title:string;division:string;mode:string;price:number}>;amount_kobo:number;currency:string;paid_at:string;created_at:string};
function PurchaseList(){
  const [purchases,setPurchases]=useState<Purchase[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState("");
  useEffect(()=>{let active=true;fetch(api+"?action=purchases",{credentials:"same-origin",cache:"no-store",headers:{Accept:"application/json"}}).then(async r=>{const data=await r.json();if(!r.ok)throw Error(data.error||"Purchases could not be loaded.");return data}).then(data=>{if(active)setPurchases(Array.isArray(data.purchases)?data.purchases:[])}).catch(e=>{if(active)setError(e instanceof Error?e.message:"Purchases could not be loaded.")}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
  return <section className="career-record-list"><div className="career-list-heading"><div><h2>My purchased courses</h2><p className="muted">Verified Paystack payments linked to this Google account.</p></div></div>{error?<ErrorMessage error={error}/>:loading?<p role="status">Loading purchases…</p>:!purchases.length?<p>No purchased courses yet. <a href="/programmes">Browse courses and programmes →</a></p>:purchases.map(order=><details className="career-record" key={order.reference}><summary><div><strong>{order.items.map(item=>item.title).join(", ")}</strong><span>{date(order.paid_at||order.created_at)} · ₦{(order.amount_kobo/100).toLocaleString("en-NG")}</span></div><span className="career-tag">Paid</span></summary><div className="career-record-body">{order.items.map((item,index)=><p key={item.id+index}><strong>{item.title}</strong> · {item.division} · {item.mode} · ₦{item.price.toLocaleString("en-NG")}</p>)}<p className="muted">Payment reference: {order.reference}</p></div></details>)}</section>;
}
export default function CareerAccount({admin=false}:{admin?:boolean}){
  const session=useAccount();
  return <div className="career-account-layout"><AccountHeader session={session} admin={admin}/>{session?.account&&(admin&&!session.account.admin?<article className="panel"><h2>Access denied</h2><p>This Google account is not authorised to view ProTechy responses.</p><a className="outline" href="/account">Go to my account</a></article>:<>{!admin&&<><PurchaseList/><AccountInstallments/></>}<RecordList admin={admin}/></>)}</div>
}