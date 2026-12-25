import {useEffect,useRef,useState} from "react";
import {SaveCareerReport, draftKey} from "./CareerAccount";
import {analyse, validateAnswers, families, goals, learningPlan, nextQuestion, questionPlan, roleCount, roles, stages, experience, timeOptions, validAnswer, type Answer, type Role} from "../data/careers";

type AiResult = {summary:string; strengths:string[]; roleInsights:{roleId:string;reason:string;nextStep:string}[]; roadmap:{title:string;action:string}[]; reflection:string};
function programmeLink(role:Role,school:boolean){
  if(school)return {href:"/techkids",label:"Explore age-appropriate Tech Kids programmes"};
  if(role.course)return {href:"/"+role.course.split("-")[0],label:"Explore related ProTechy programmes"};
  return {href:"/build",label:"Explore general career mentorship"};
}
function RoleCard({role,school,task,project,rank}:{role:Role;school:boolean;task?:string;project?:boolean;rank?:number}) {
  const family=families.find(f=>f.id===role.family)!;
  const link=programmeLink(role,school);
  return <article className="dna-result-card">
    <div className="dna-role-top"><span aria-hidden="true" className="dna-role-icon">{family.icon}</span><div><p className="dna-kicker">{family.name}</p><h3>{rank?rank+". ":""}{role.name}</h3></div></div>
    <p>{role.description}</p>
    {(task||project)&&<div className="dna-evidence"><strong>Why this appeared</strong>{task&&<p>You chose this role's day-to-day work: {task.charAt(0).toLowerCase()+task.slice(1)}.</p>}{project&&<p>You chose this role's project: {role.project}.</p>}</div>}
    <div className="dna-skill-list">{role.skills.map(skill=><span key={skill}>{skill}</span>)}</div>
    <div><strong>Try it out</strong><p>{role.project}.</p></div>
    <div className="actions">
      <a className="outline small" href={link.href}>{link.label} →</a>
      {role.quest&&<a className="pill small" href={"/quest?role="+role.quest+"&career="+role.id+"&source=dna"}>Explore this path in Career Quest</a>}
    </div>
  </article>;
}
function Directory({school}:{school:boolean}) {
  const [search,setSearch]=useState("");
  const [family,setFamily]=useState("all");
  const all=roles.filter(r=>(family==="all"||r.family===family)&&
    (r.name+" "+r.description+" "+r.skills.join(" ")+" "+families.find(f=>f.id===r.family)?.name).toLowerCase().includes(search.trim().toLowerCase()));
  return <div className="dna-directory">
    <h3>Explore the full career directory</h3>
    <p className="muted">Browse {roleCount} roles beyond your assessment results. Your answers never rule a career out.</p>
    <div className="dna-search">
      <label>Search roles<input value={search} onChange={e=>setSearch(e.target.value)} placeholder="e.g. cloud, design, robotics" type="search"/></label>
      <label>Career field<select value={family} onChange={e=>setFamily(e.target.value)}><option value="all">All career fields</option>{families.map(f=><option key={f.id} value={f.id}>{f.name}</option>)}</select></label>
    </div>
    <p className="muted" role="status">{all.length} roles</p>
    <div className="dna-directory-list">{all.map(r=><details className="dna-directory-item" key={r.id}><summary>{r.name}<span>{families.find(f=>f.id===r.family)?.name}</span></summary><RoleCard role={r} school={school}/></details>)}</div>
  </div>;
}
function AIAnalysis({answers,school}:{answers:Answer[];school:boolean}) {
  const [availability,setAvailability]=useState<"checking"|"available"|"unavailable">("checking");
  const [running,setRunning]=useState(false);
  const [report,setReport]=useState<AiResult|null>(null);
  const [error,setError]=useState("");
  const [consent,setConsent]=useState(false);
  const abort=useRef<AbortController|null>(null);
  useEffect(()=>{
    if(school)return;
    const controller=new AbortController();
    fetch("/api/career-dna",{headers:{accept:"application/json"},signal:controller.signal}).then(async r=>{
      if(!r.ok || !(r.headers.get("content-type")||"").includes("application/json"))throw Error();
      const data=await r.json();
      setAvailability(data.enabled===true?"available":"unavailable");
    }).catch(()=>{if(!controller.signal.aborted)setAvailability("unavailable")});
    return ()=>{controller.abort();abort.current?.abort()};
  },[school]);
  async function generate(){
    if(!consent||running)return;
    setError("");setRunning(true);
    const controller=new AbortController();abort.current=controller;
    try{
      const res=await fetch("/api/career-dna",{method:"POST",headers:{"content-type":"application/json","accept":"application/json"},body:JSON.stringify({answers,consent:true}),signal:controller.signal});
      if(!res.ok)throw Error("AI analysis is temporarily unavailable. Your assessment results are still available below.");
      const data=await res.json();
      if(!data.analysis || typeof data.analysis.summary!=="string")throw Error("AI analysis couldn't be completed. Try again later.");
      setReport(data.analysis);
    }catch(e){if(!controller.signal.aborted)setError(e instanceof Error?e.message:"AI analysis couldn't be completed.")}
    finally{if(!controller.signal.aborted)setRunning(false)}
  }
  return <section className="dna-ai">
    <div className="dna-ai-heading"><span aria-hidden="true">✦</span><div><h3>AI career coach</h3><p>Go deeper into what your choices mean for your next step.</p></div></div>
    {school?<p className="muted">Your personal assessment is available below. For privacy, the optional external AI analysis is reserved for users who select an adult profile.</p>:
    availability==="checking"?<p className="muted">Checking AI availability…</p>:
    availability==="unavailable"?<p className="muted">Live AI analysis is not enabled for this preview. Your personalised, answer-based recommendations below work without AI.</p>:
    report?<div className="dna-ai-report">
      <p className="dna-kicker">AI-generated guidance</p><p>{report.summary}</p>
      <h4>Strengths and preferences you expressed</h4><ul>{report.strengths.map((text,i)=><li key={i}>{text}</li>)}</ul>
      <h4>Why these roles may suit you</h4>{report.roleInsights.map((item,i)=><div className="dna-ai-insight" key={i}><strong>{roles.find(r=>r.id===item.roleId)?.name||"Career exploration"}</strong><p>{item.reason}</p><p><strong>Next step:</strong> {item.nextStep}</p></div>)}
      <h4>Your next steps</h4><ol>{report.roadmap.map((item,i)=><li key={i}><strong>{item.title}</strong><p>{item.action}</p></li>)}</ol><p>{report.reflection}</p>
      <p className="muted">AI guidance can be imperfect. Use it to explore, not as a prediction of aptitude or employment.</p>
    </div>:<>
      <p className="muted">If you choose to continue, your selected answers (not your name, account or contact details) will be sent to an AI service for analysis.</p>
      <label className="dna-consent"><input type="checkbox" checked={consent} disabled={running} onChange={e=>setConsent(e.target.checked)}/><span>I am 18 or older and agree to this use of my answers.</span></label>
      <button className="pill" type="button" onClick={generate} disabled={!consent||running}>{running?"Analysing your answers…":"Generate my AI career analysis"}</button>
      {running&&<p role="status" className="muted">Creating a personalised explanation and learning plan.</p>}
      {error&&<p role="alert" className="muted">{error}</p>}
    </>}
  </section>;
}

export default function CareerAssessment(){
  const [answers,setAnswers]=useState<Answer[]>([]);
  const [selection,setSelection]=useState<string[]>([]);
  const [showDirectory,setShowDirectory]=useState(false);
  const heading=useRef<HTMLHeadingElement>(null);
  const previousLength=useRef(0);
  useEffect(()=>{
    // Only restore the draft created for the Google sign-in round trip, then clear it.
    const params=new URLSearchParams(window.location.search);
    if(!params.has("auth"))return;
    try{const draft=sessionStorage.getItem(draftKey);sessionStorage.removeItem(draftKey);const valid=draft&&validateAnswers(JSON.parse(draft));if(valid&&analyse(valid).stage!=="school")setAnswers(valid)}catch{}
    if(params.get("auth")==="failed")setAuthError(true);
    params.delete("auth");
    window.history.replaceState(null,"",window.location.pathname+(params.size?"?"+params.toString():"")+window.location.hash);
  },[]);
  const [authError,setAuthError]=useState(false);
  const q=nextQuestion(answers);
  const total=questionPlan(answers).length;
  const stage=answers[0]?.choices[0];
  useEffect(()=>{if(previousLength.current!==answers.length){heading.current?.focus({preventScroll:true});heading.current?.scrollIntoView({block:"start",behavior:"instant"});previousLength.current=answers.length}},[answers.length]);
  useEffect(()=>{
    if(!answers.length||nextQuestion(answers))return;
    try{
      const recommendations=analyse(answers).recommendations.map(item=>item.role).filter(role=>role.quest).map(role=>role.id);
      sessionStorage.setItem("protechy-career-dna-recommendations",JSON.stringify(recommendations));
    }catch{}
  },[answers]);
  function toggle(id:string){
    if(!q)return;
    if(q.max===1||id==="unsure"){setSelection([id]);return}
    setSelection(old=>old.includes(id)?old.filter(x=>x!==id):old.filter(x=>x!=="unsure").length<q.max?[...old.filter(x=>x!=="unsure"),id]:old);
  }
  function advance(){
    if(!q)return;
    const entry={id:q.id,choices:selection};
    if(validAnswer(q,entry)){setAnswers(old=>[...old,entry]);setSelection([]);setShowDirectory(false)}
  }
  function back(){
    if(!answers.length)return;
    setSelection(answers[answers.length-1].choices);
    setAnswers(old=>old.slice(0,-1));setShowDirectory(false);
  }
  function restart(){setAuthError(false);setAnswers([]);setSelection([]);setShowDirectory(false);try{sessionStorage.removeItem("protechy-career-dna-recommendations")}catch{}}
  if(q){
    const isDiscovery=q.id==="interests"||q.id==="outcomes";
    // The denominator becomes exact after broad discovery determines which follow-ups appear.
    const progress=answers.length<6?answers.length/12:answers.length/Math.max(total,1);
    return <div className="dna-assessment">
      <div className="dna-progress-line"><span>{q.phase}</span><span>{answers.length<6?`Question ${answers.length+1} · Adaptive assessment`:`Question ${answers.length+1} of ${total}`}</span></div>
      <progress max={100} value={Math.round(progress*100)} aria-label="Career DNA assessment progress"/>
      {stage&&<div className="dna-profile-pill">{stages.find(s=>s.id===stage)?.label}</div>}
      <h2 ref={heading} tabIndex={-1} className="dna-question">{q.title}</h2>
      {q.detail&&<p className="muted">{q.detail}</p>}
      <div className={`dna-options ${isDiscovery?"dna-options-grid":""}`} role="group" aria-label={q.title}>
        {q.options.map(option=>{
          const selected=selection.includes(option.id);
          const family=families.find(f=>f.id===option.id);
          const limited=q.max>1&&!selected&&option.id!=="unsure"&&!selection.includes("unsure")&&selection.length>=q.max;
          return <button type="button" key={option.id} className="dna-option" aria-pressed={selected} disabled={limited} onClick={()=>toggle(option.id)}>
            {family&&<span className="dna-option-icon" aria-hidden="true">{family.icon}</span>}
            <span className="dna-option-copy"><strong>{option.label}</strong>{option.detail&&<small>{option.detail}</small>}</span>
            <span className="dna-check" aria-hidden="true">{selected?"✓":""}</span>
          </button>;
        })}
      </div>
      <div className="dna-navigation">
        {answers.length>0?<button className="outline small" type="button" onClick={back}>← Back</button>:<button className="outline small" type="button" onClick={()=>setShowDirectory(!showDirectory)}>{showDirectory?"Hide careers":"Browse all careers"}</button>}
        <span className="muted">{q.max>1?`${selection.length}/${q.max} selected`:""}</span>
        <button className="pill" type="button" disabled={!selection.length} onClick={advance}>{q.id==="stage"?"Start assessment":"Continue →"}</button>
      </div>
      {showDirectory&&<Directory school={stage==="school"}/>}
      {q.id==="stage"&&<p className="dna-reassurance">Free · {roleCount} specific roles across {families.length} career areas · No sign-in needed</p>}
    </div>;
  }
  const result=analyse(answers);
  const school=result.stage==="school";
  const first=result.recommendations[0]?.role;
  const plan=first?learningPlan(result.stage,result.exp,result.goal,result.time,first):null;
  return <div className="dna-assessment dna-results">
    <div className="dna-progress-line"><span>Assessment complete</span><span>{answers.length} questions answered</span></div>
    <progress max={100} value={100} aria-label="Assessment complete"/>
    <h2 ref={heading} tabIndex={-1} className="dna-question">Your personalised Career DNA</h2>
    <div className="dna-profile-summary"><span>{stages.find(s=>s.id===result.stage)?.label}</span><span>{experience.find(e=>e.id===result.exp)?.label}</span><span>{goals.find(g=>g.id===result.goal)?.label}</span><span>{timeOptions.find(t=>t.id===result.time)?.label}</span></div>
    <p>{first?`Your answers suggest that ${first.name} is an interesting path to investigate. These recommendations reflect activities and projects you selected, not fixed traits or a professional aptitude test.`:result.families.length?"You identified some areas of interest, but haven't selected enough role-specific activities to rank individual careers yet. Explore the fields below before deciding.":"You are still exploring, which is perfectly fine. Browse the career directory and try a few small activities before choosing a path."}</p>
    {!!result.families.length&&<div className="dna-interest-summary">
      <h3>Your areas of interest</h3>{result.families.map(f=><div key={f.id} className="dna-family-row"><span>{f.icon} {f.name}</span><span>{f.score===5?"Selected twice":"Selected once"}</span></div>)}
    </div>}
    {authError&&<p className="career-error" role="alert">Google sign-in could not be completed. Your answers are restored; you can try again.</p>}
    <SaveCareerReport key={JSON.stringify(answers)} answers={answers} school={school}/>
    <AIAnalysis answers={answers} school={school}/>
    {!!result.recommendations.length&&<><h3>Specific careers worth exploring</h3>
    <div className="dna-role-rail" aria-label="Recommended career paths">{result.recommendations.map((m,i)=><RoleCard key={m.role.id} role={m.role} school={school} task={m.task?questionPlan(answers).find(q=>q.id==="task:"+m.role.family)?.options.find(o=>o.id===m.role.id)?.label:undefined} project={m.project} rank={i+1}/>)}</div></>}
    {plan&&first&&<section className="dna-roadmap"><h3>Your starter plan: {first.name}</h3><p>{plan.pace}</p><ol>{plan.steps.map((step,i)=><li key={i}>{step}</li>)}</ol></section>}
    {!!result.alternatives.length&&<section className="dna-alternatives"><h3>Related roles in the areas you selected</h3><p className="muted">These are options to compare, not ranked matches.</p>
    <div className="dna-directory-list">{result.alternatives.map(r=><details key={r.id} className="dna-directory-item"><summary>{r.name}</summary><RoleCard role={r} school={school}/></details>)}</div></section>}
    <div className="dna-navigation"><button className="outline small" onClick={back}>← Change last answer</button><button className="outline small" onClick={restart}>Retake assessment</button><button className="pill" onClick={()=>setShowDirectory(!showDirectory)}>{showDirectory?"Hide directory":`Browse all ${roleCount} careers →`}</button></div>
    {(showDirectory||!result.recommendations.length)&&<Directory school={school}/>}
  </div>;
}
