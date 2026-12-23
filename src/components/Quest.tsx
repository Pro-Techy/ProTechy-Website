import {useEffect, useState} from "react";
import {quests, scoreChallenge} from "../data/quests";
import {families} from "../data/careers";

export default function Quest() {
  const [role, choose]=useState("");
  const [step, setStep]=useState(0);
  const [xp, setXp]=useState(0);
  const [selected, select]=useState<number[]>([]);
  const [earned, setEarned]=useState<number|null>(null);
  const [feeling, setFeeling]=useState("");
  const [family, setFamily]=useState("all");
  function start(id:string){
    choose(id); setStep(0); setXp(0); select([]); setEarned(null); setFeeling("");
  }
  useEffect(()=>{
    const requested=new URLSearchParams(location.search).get("role");
    if(requested && Object.hasOwn(quests,requested))start(requested);
  },[]);
  const quest=quests[role];
  if(!quest) {
    const legacy=Object.entries(quests).filter(([,q])=>!q.family);
    const groups=[...families.map(f=>({id:f.id,name:f.name,icon:f.icon,paths:Object.entries(quests).filter(([,q])=>q.family===f.id)})), ...(legacy.length?[{id:"starter",name:"Starter quests",icon:"✨",paths:legacy}]:[])];
    const visible=family==="all"?groups:groups.filter(group=>group.id===family);
    return <>
      <p className="muted">Choose from {Object.keys(quests).length} hands-on paths across {families.length} areas of tech. Each path has three short, role-specific challenges.</p>
      <div className="actions quest-filters" aria-label="Filter career paths">
        <button className={family==="all"?"pill":"outline small"} onClick={()=>setFamily("all")}>All paths</button>
        {groups.map(group=><button key={group.id} className={family===group.id?"pill":"outline small"} onClick={()=>setFamily(group.id)}>{group.icon} {group.name}</button>)}
      </div>
      {visible.map(group=><section className="quest-group" key={group.id}>
        <h2>{group.icon} {group.name} <span className="muted">· {group.paths.length} paths</span></h2>
        <div className="tiles">{group.paths.map(([id,q])=><article className="panel" key={id}>
          <span className="quest-icon" aria-hidden="true">{q.ic}</span><h3>{q.n}</h3>
          <p>Three practical challenges. Earn XP and unlock a badge.</p>
          <button className="pill" onClick={()=>start(id)}>Start quest</button>
        </article>)}</div>
      </section>)}
    </>;
  }
  if(step===quest.steps.length)return <article className="panel quest-panel">
    <p className="success-text">Quest complete!</p>
    <h2>{quest.ic} {quest.n} · {xp} XP</h2>
    <p>Badge unlocked: <strong>{quest.badge}</strong></p>
    {feeling?<p>{feeling==="Loved it"?"Great! Explore related programmes.":"Try another quest to compare."}</p>:<>
      <p>How did it feel?</p><div className="actions">{["Loved it","It was okay","Not for me"].map(f=><button className="outline small" key={f} onClick={()=>setFeeling(f)}>{f}</button>)}</div></>}
    <div className="actions"><a className="gold" href="/upgrade">See programmes</a><button className="outline" onClick={()=>start("")}>Try another quest</button></div>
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
    <p className="muted">{quest.ic} {quest.n} · Challenge {step+1} of {quest.steps.length} · {xp} XP</p>
    <h2>{task.t}</h2><p>{task.q}</p>
    <div className="quest-options">{task.o.map((option,i)=><button key={option} disabled={earned!==null} className={"outline quest-option "+(task.code?"code-option":"")} aria-pressed={selected.includes(i)} onClick={()=>pick(i)}>
      {task.k==="order"&&selected.includes(i)&&<span className="sequence">{selected.indexOf(i)+1}</span>}
      {!!task.sw&&<span className="swatch" style={{background:option}}/>}{option}
    </button>)}</div>
    {!!task.sw&&selected.length>0&&<div className="sample-button" style={{background:task.o[selected[0]]}}><span>Apply now</span></div>}
    {earned!==null?<><div className="quest-feedback" role="status"><strong>{earned===30?"Spot on!":earned>0?"Close!":"Not quite."} · +{earned} XP</strong><p>{task.fb}</p></div>
      <button className="pill" onClick={()=>{setStep(step+1);select([]);setEarned(null)}}>{step+1===quest.steps.length?"Finish":"Next challenge"}</button></>:task.k!=="one"&&<button disabled={selected.length!==required} className="pill" onClick={()=>submit(selected)}>Check my answer</button>}
    <button className="outline small" onClick={()=>start("")}>Choose another quest</button>
  </article>;
}
