import {useEffect, useState} from "react";
import {quests, scoreChallenge} from "../data/quests";
import {families, roles, type Role} from "../data/careers";

const recommendationKey="protechy-career-dna-recommendations";
function questLink(role:Role){
  return "/quest?role="+encodeURIComponent(role.quest||"")+"&career="+encodeURIComponent(role.id)+"&source=dna";
}
export default function Quest() {
  const [role, choose]=useState("");
  const [careerId, setCareerId]=useState("");
  const [step, setStep]=useState(0);
  const [xp, setXp]=useState(0);
  const [selected, select]=useState<number[]>([]);
  const [earned, setEarned]=useState<number|null>(null);
  const [feeling, setFeeling]=useState("");
  const [family, setFamily]=useState("all");
  const [recommendationIds,setRecommendationIds]=useState<string[]>([]);
  useEffect(()=>{
    try{
      const saved=JSON.parse(sessionStorage.getItem(recommendationKey)||"[]");
      if(Array.isArray(saved))setRecommendationIds(saved.filter((id):id is string=>typeof id==="string"));
    }catch{}
    const params=new URLSearchParams(location.search);
    const requested=params.get("role")||"";
    if(requested&&Object.hasOwn(quests,requested)){
      choose(requested);
      setCareerId(params.get("career")||"");
      setStep(params.get("source")==="dna"?-1:0);
    }
  },[]);
  const quest=role?quests[role]:undefined;
  const career=roles.find(item=>item.id===careerId);
  const recommendedRoles=recommendationIds.map(id=>roles.find(item=>item.id===id)).filter((item):item is Role=>!!item?.quest&&!!quests[item.quest]);
  function start(id:string,career?:Role){
    choose(id);setCareerId(career?.id||"");setStep(career?-1:0);setXp(0);select([]);setEarned(null);setFeeling("");
  }
  function begin(){
    setStep(0);setXp(0);select([]);setEarned(null);setFeeling("");
  }
  if(!quest) {
    const legacy=Object.entries(quests).filter(([,q])=>!q.family);
    const groups=[...families.map(f=>({id:f.id,name:f.name,icon:f.icon,paths:Object.entries(quests).filter(([,q])=>q.family===f.id)})), ...(legacy.length?[{id:"starter",name:"Starter quests",icon:"✨",paths:legacy}]:[])];
    const visible=family==="all"?groups:groups.filter(group=>group.id===family);
    return <>
      <p className="muted">Career Quest turns your Career DNA suggestions into short, hands-on missions. Try the work, reflect on how it felt, and use that experience to explore your next step. A quest is an exploration tool, not a pass or fail test.</p>
      {recommendedRoles.length>0?<section className="quest-dna-paths">
        <div><p className="eyebrow">Your Career DNA suggestions</p><h2>Try the paths your answers surfaced</h2><p className="muted">These paths are starting points based on the activities and projects you selected.</p></div>
        <div className="tiles">{recommendedRoles.map(path=><article className="panel quest-path-card" key={path.id}>
          <span className="quest-icon" aria-hidden="true">{families.find(f=>f.id===path.family)?.icon||"✨"}</span><p className="eyebrow">{families.find(f=>f.id===path.family)?.name}</p><h3>{path.name}</h3>
          <p>{path.description}</p><p><strong>Try:</strong> {path.project}</p>
          <a className="pill" href={questLink(path)}>Explore this path</a>
        </article>)}</div>
      </section>:<section className="quest-dna-prompt">
        <div><p className="eyebrow">Make it personal</p><h2>Get Career DNA suggestions first</h2><p>Answer a few questions about what you enjoy. Your suggested paths will appear here so you can try them out.</p></div>
        <a className="pill" href="/find">Explore your Career DNA →</a>
      </section>}
      <section className="quest-library">
        <h2>Explore more tech missions</h2>
        <p className="muted">You can try any path. Your Career DNA results are suggestions, and they never rule out another career.</p>
        <div className="actions quest-filters" aria-label="Filter career paths">
          <button className={family==="all"?"pill":"outline small"} onClick={()=>setFamily("all")}>All paths</button>
          {groups.map(group=><button key={group.id} className={family===group.id?"pill":"outline small"} onClick={()=>setFamily(group.id)}>{group.icon} {group.name}</button>)}
        </div>
        {visible.map(group=><section className="quest-group" key={group.id}>
          <h3>{group.icon} {group.name} <span className="muted">· {group.paths.length} paths</span></h3>
          <div className="tiles">{group.paths.map(([id,q])=><article className="panel" key={id}>
            <span className="quest-icon" aria-hidden="true">{q.ic}</span><h4>{q.n}</h4>
            <p>Try three short challenges based on real tasks in this area.</p>
            <button className="pill" onClick={()=>start(id)}>Start mission</button>
          </article>)}</div>
        </section>)}
      </section>
    </>;
  }
  if(step===-1){
    const careerName=career?.name||quest.n;
    return <article className="panel quest-panel quest-intro">
      <p className="eyebrow">Career DNA path to explore</p>
      <h2>{career?.name||quest.ic+" "+quest.n}</h2>
      <p>{career?.description||"Try a few practical activities from this tech career area."}</p>
      {career&&<><div className="dna-skill-list">{career.skills.map(skill=><span key={skill}>{skill}</span>)}</div><p><strong>Example project:</strong> {career.project}</p></>}
      <h3>Your mission</h3><p>Complete three small challenges inspired by the work. Notice which parts you enjoy and which you would like to learn more about.</p>
      <p className="muted">This is a way to explore your suggestion, not a score of your ability or a guarantee about your future.</p>
      <div className="actions"><button className="pill" onClick={begin}>Start the mission →</button><a className="outline" href="/find">Review Career DNA</a></div>
      <button className="outline small" onClick={()=>start("")}>Choose another path</button>
    </article>;
  }
  if(step===quest.steps.length)return <article className="panel quest-panel">
    <p className="success-text">Mission complete!</p>
    <h2>{quest.ic} {career?.name||quest.n} · {xp} XP</h2>
    <p>Badge unlocked: <strong>{quest.badge}</strong></p>
    <p>{career?"You tried a path suggested by your Career DNA. Use what you noticed to decide what to explore next.":"You tried a short set of activities from this tech path."}</p>
    {feeling?<p>{feeling==="Loved it"?"Great—compare this experience with the skills and projects in your Career DNA report.":"That is useful information. Enjoyment can change with practice, so you can compare another path too."}</p>:<>
      <p>How did this kind of work feel?</p><div className="actions">{["Loved it","It was okay","Not for me"].map(f=><button className="outline small" key={f} onClick={()=>setFeeling(f)}>{f}</button>)}</div></>}
    <div className="actions"><a className="gold" href="/programmes">Explore programmes</a><button className="outline" onClick={()=>start("")}>Try another path</button></div>
  </article>;
  const task=quest.steps[step];
  const required=task.k==="order"?task.o.length:task.k==="multi"?task.n!:1;
  function submit(answer:number[]) {
    const points=scoreChallenge(task,answer);setEarned(points);setXp(old=>old+points);
  }
  function pick(i:number){
    if(earned!==null)return;
    if(task.k==="one"){select([i]);submit([i]);return}
    if(selected.includes(i))select(old=>old.filter(j=>j!==i));
    else if(selected.length<required)select(old=>[...old,i]);
  }
  return <article className="panel quest-panel">
    <progress max={quest.steps.length} value={step} aria-label="Quest progress"/>
    <p className="muted">{quest.ic} {career?.name||quest.n} · Challenge {step+1} of {quest.steps.length} · {xp} XP</p>
    <h2>{task.t}</h2><p>{task.q}</p>
    <div className="quest-options">{task.o.map((option,i)=><button key={option} disabled={earned!==null} className={"outline quest-option "+(task.code?"code-option":"")} aria-pressed={selected.includes(i)} onClick={()=>pick(i)}>
      {task.k==="order"&&selected.includes(i)&&<span className="sequence">{selected.indexOf(i)+1}</span>}
      {!!task.sw&&<span className="swatch" style={{background:option}}/>}{option}
    </button>)}</div>
    {!!task.sw&&selected.length>0&&<div className="sample-button" style={{background:task.o[selected[0]]}}><span>Apply now</span></div>}
    {earned!==null?<><div className="quest-feedback" role="status"><strong>{earned===30?"Spot on!":earned>0?"Close!":"Not quite."} · +{earned} XP</strong><p>{task.fb}</p></div>
      <button className="pill" onClick={()=>{setStep(step+1);select([]);setEarned(null)}}>{step+1===quest.steps.length?"Finish mission":"Next challenge"}</button></>:task.k!=="one"&&<button disabled={selected.length!==required} className="pill" onClick={()=>submit(selected)}>Check my answer</button>}
    <button className="outline small" onClick={()=>start("")}>Choose another path</button>
  </article>;
}
