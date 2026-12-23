import {analyse, questionPlan, validateAnswers, learningPlan, stages, goals, experience, timeOptions} from "../src/data/careers.ts";

export const config = {maxDuration:30};
const enabled=()=>process.env.CAREER_DNA_AI_ENABLED==="true" && !!process.env.OPENAI_API_KEY;
const response=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
export function GET(){return response({enabled:enabled()})}

// An instance-local throttle is a backstop, not a substitute for a deployed
// distributed rate limit. See README: configure Vercel Firewall before enabling.
const windows=new Map<string,{count:number;until:number}>();
function allow(key:string,now=Date.now()){
  for(const [k,v] of windows)if(v.until<=now)windows.delete(k);
  if(windows.size>=5000&&!windows.has(key))return false;
  const current=windows.get(key)??{count:0,until:now+15*60*1000};
  if(current.count>=3)return false;
  current.count++;windows.set(key,current);return true;
}
const safeText=(value:unknown,max:number):value is string=>typeof value==="string"&&value.trim().length>0&&value.length<=max;
function validAnalysis(value:unknown,allowed:Set<string>):boolean{
  if(!value||typeof value!=="object")return false;
  const x=value as Record<string,unknown>;
  if(!safeText(x.summary,1600)||!safeText(x.reflection,500))return false;
  if(!Array.isArray(x.strengths)||x.strengths.length<1||x.strengths.length>5||!x.strengths.every(s=>safeText(s,350)))return false;
  if(!Array.isArray(x.roleInsights)||x.roleInsights.length>Math.min(3,allowed.size))return false;
  if(!x.roleInsights.every(r=>r&&typeof r==="object"&&allowed.has(r.roleId)&&safeText(r.reason,700)&&safeText(r.nextStep,700)))return false;
  if(new Set(x.roleInsights.map(r=>r.roleId)).size!==x.roleInsights.length)return false;
  if(!Array.isArray(x.roadmap)||x.roadmap.length<2||x.roadmap.length>5||!x.roadmap.every(r=>r&&typeof r==="object"&&safeText(r.title,100)&&safeText(r.action,800)))return false;
  return true;
}
const schema={
  type:"object",additionalProperties:false,required:["summary","strengths","roleInsights","roadmap","reflection"],
  properties:{
    summary:{type:"string"},strengths:{type:"array",items:{type:"string"}},
    roleInsights:{type:"array",items:{type:"object",additionalProperties:false,required:["roleId","reason","nextStep"],properties:{roleId:{type:"string"},reason:{type:"string"},nextStep:{type:"string"}}}},
    roadmap:{type:"array",items:{type:"object",additionalProperties:false,required:["title","action"],properties:{title:{type:"string"},action:{type:"string"}}}},
    reflection:{type:"string"}
  }
};
export async function POST(request:Request){
  if(!enabled())return response({error:"AI analysis is not configured."},503);
  const origin=request.headers.get("origin");
  if(!origin||origin!==new URL(request.url).origin)return response({error:"Origin is not permitted."},403);
  if(!request.headers.get("content-type")?.startsWith("application/json"))return response({error:"Use JSON."},415);
  // Read a limited body. Answer IDs are the only client data used.
  if(Number(request.headers.get("content-length")||"0")>8192)return response({error:"Request too large."},413);
  if(!request.body)return response({error:"Missing answers."},400);
  const reader=request.body.getReader();const chunks:Uint8Array[]=[];let size=0;
  try{
    while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>8192){await reader.cancel();return response({error:"Request too large."},413)}chunks.push(value)}
  }catch{return response({error:"Unable to read request."},400)}
  let input:unknown;
  try{const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length}input=JSON.parse(new TextDecoder().decode(bytes))}
  catch{return response({error:"Invalid JSON."},400)}
  if(!input||typeof input!=="object"||!("consent" in input)||input.consent!==true||!("answers" in input))return response({error:"Adult consent and assessment answers are required."},400);
  const answers=validateAnswers(input.answers);
  if(!answers)return response({error:"Invalid or incomplete assessment."},400);
  const result=analyse(answers);
  if(result.stage==="school")return response({error:"External AI analysis is available to adult profiles only."},403);
  const ip=request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim()||"unknown";
  if(!allow(ip))return response({error:"Please wait before requesting another analysis."},429);
  const plan=questionPlan(answers);
  const transcript=answers.map(a=>{const q=plan.find(q=>q.id===a.id)!;return {question:q.title,answers:a.choices.map(id=>q.options.find(o=>o.id===id)!.label)}});
  const approved=result.recommendations.slice(0,3).map(m=>({id:m.role.id,name:m.role.name,description:m.role.description,skills:m.role.skills,project:m.role.project,taskSelected:m.task,projectSelected:m.project,plan:learningPlan(result.stage,result.exp,result.goal,result.time,m.role)}));
  try{
    const ai=await fetch("https://api.openai.com/v1/responses",{
      method:"POST",headers:{"Authorization":"Bearer "+process.env.OPENAI_API_KEY,"Content-Type":"application/json"},
      signal:AbortSignal.timeout(24000),
      body:JSON.stringify({
        model:process.env.CAREER_DNA_AI_MODEL||"gpt-5-mini",
        store:false,
        max_output_tokens:3000,
        reasoning:{effort:"low"},
        instructions:"You are ProTechy Career DNA's supportive career exploration coach. Use only the structured answers and supplied recommended roles as evidence. Do not treat interests as proven abilities, predict employment or salary, guess personal details, or make a psychological diagnosis. Address the learner directly and explain specific choices, their experience, goal and time budget. Provide 2–5 concise preference observations and a concrete, achievable 3-step starter roadmap, and one reflection question. Only discuss approved role IDs in roleInsights, at most 3, and use an empty array if no role-specific choices were made. If uncertain, help the learner compare small activities; do not force a ranking. For role recommendations never fabricate courses or claim ProTechy offers a particular programme. All content is guidance, not a guarantee. Keep it short and practical.",
        input:JSON.stringify({profile:{stage:stages.find(s=>s.id===result.stage)?.label,experience:experience.find(e=>e.id===result.exp)?.label,goal:goals.find(g=>g.id===result.goal)?.label,time:timeOptions.find(t=>t.id===result.time)?.label},transcript,selectedFields:result.families.map(f=>f.name),approvedRoles:approved}),
        text:{format:{type:"json_schema",name:"career_dna_analysis",strict:true,schema}}
      })
    });
    if(!ai.ok)return response({error:"AI analysis is temporarily unavailable."},502);
    const data=await ai.json();
    if(data.status!=="completed")return response({error:"AI analysis was incomplete."},502);
    const output=(data.output??[]).flatMap((message:any)=>message.type==="message"?message.content??[]:[]).filter((c:any)=>c.type==="output_text").map((c:any)=>c.text).join("");
    const report=JSON.parse(output);
    if(!validAnalysis(report,new Set(approved.map(r=>r.id))))return response({error:"AI analysis could not be verified."},502);
    return response({analysis:report});
  }catch{return response({error:"AI analysis could not be completed. Your local recommendations are still available."},502)}
}
