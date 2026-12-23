import {analyse, questionPlan, learningPlan, stages, goals, experience, timeOptions, type Answer} from "../src/data/careers.ts";
import {env} from "./career-account.ts";
export type AiReport={summary:string;strengths:string[];roleInsights:{roleId:string;reason:string;nextStep:string}[];roadmap:{title:string;action:string}[];reflection:string};
export function buildReport(answers:Answer[],ai:AiReport|null=null){
  const result=analyse(answers),plan=questionPlan(answers);
  const first=result.recommendations[0]?.role;
  return {
    profile:{stage:stages.find(s=>s.id===result.stage)?.label||result.stage,experience:experience.find(e=>e.id===result.exp)?.label||"",goal:goals.find(g=>g.id===result.goal)?.label||"",time:timeOptions.find(t=>t.id===result.time)?.label||""},
    interests:result.families.map(f=>f.name),
    matches:result.recommendations.map(m=>({id:m.role.id,name:m.role.name,description:m.role.description,skills:m.role.skills,project:m.role.project,reason:[m.task?"Selected this role's day-to-day activity":"",m.project?"Selected this role's practical project":""].filter(Boolean).join("; ")})),
    roadmap:first?learningPlan(result.stage,result.exp,result.goal,result.time,first):{pace:"Explore at your own pace",steps:["Browse the career directory.","Try a small project from two different fields.","Reflect on which tasks you enjoyed."]},
    transcript:answers.map(a=>{const q=plan.find(q=>q.id===a.id)!;return {question:q.title,answers:a.choices.map(id=>q.options.find(o=>o.id===id)!.label)}}),
    ai
  };
}
export type CareerReport=ReturnType<typeof buildReport>;
const html=(str:string)=>str.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));
export function emailContent(report:CareerReport,origin:string){
  const lines=["Your personalised Career DNA","Your career exploration profile: "+Object.values(report.profile).join(" · "),"Areas of interest: "+(report.interests.join(", ")||"Still exploring"),"Career paths worth exploring",...(report.matches.length?report.matches.flatMap(m=>[m.name+" — "+m.description,m.reason,"Skills: "+m.skills.join(", "),"Project: "+m.project]):["Try a few different fields before deciding."]),"Your starter plan",report.roadmap.pace,...report.roadmap.steps];
  if(report.ai)lines.push("AI career coach",report.ai.summary,...report.ai.strengths,...report.ai.roleInsights.flatMap(r=>[(report.matches.find(m=>m.id===r.roleId)?.name||"Career guidance")+": "+r.reason,"Next step: "+r.nextStep]),...report.ai.roadmap.map(s=>s.title+": "+s.action),report.ai.reflection);
  lines.push("Your assessment responses",...report.transcript.flatMap(q=>[q.question,q.answers.join("; ")]),"These suggestions are guidance, not an aptitude diagnosis or employment guarantee.","View your saved reports: "+origin+"/account");
  return {text:lines.join("\n\n"),html:'<div style="max-width:640px;margin:auto;font-family:Arial,sans-serif;color:#252039;line-height:1.6"><div style="background:#5929c6;padding:24px;color:white;border-radius:12px"><strong>PROTECHY TECHNOLOGY</strong><h1 style="margin:8px 0">Your Career DNA</h1></div>'+lines.slice(1,-1).map(line=>"<p>"+html(line)+"</p>").join("")+'<p><a style="display:inline-block;background:#5929c6;color:white;padding:12px 18px;border-radius:8px;text-decoration:none" href="'+html(origin+"/account")+'">View my saved reports</a></p></div>'};
}
export async function sendReport(id:string,email:string,report:CareerReport){
  const e=env();if(!e.resend||!e.from)return null;
  const contents=emailContent(report,e.origin);
  const r=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+e.resend,"Content-Type":"application/json","Idempotency-Key":"career-dna/"+id},body:JSON.stringify({from:e.from,to:[email],subject:"Your personalised ProTechy Career DNA report",...contents}),signal:AbortSignal.timeout(10000)});
  if(!r.ok)throw Error("Email provider rejected request");
  const data=await r.json();if(typeof data.id!=="string")throw Error("Email response was invalid");return data.id as string;
}
