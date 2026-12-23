import test from "node:test";
import assert from "node:assert/strict";
import {analyse,experience,families,goals,learningPlan,nextQuestion,questionPlan,roles,stages,validAnswer,validateAnswers} from "../src/data/careers.ts";
import {programmes} from "../src/data/programmes.ts";

const answer=(id,...choices)=>({id,choices});
function complete(stage,exp,family,role,goal="explore",time="light"){
  return [answer("stage",stage),answer("experience",exp),answer("goal",goal),answer("time",time),answer("interests",family),answer("outcomes",family),answer("task:"+family,role),answer("deliver:"+family,role)];
}
test("59 distinct careers cover 13 fields, with real programme links",()=>{
  assert.equal(families.length,13);assert.equal(roles.length,59);
  assert.equal(new Set(roles.map(r=>r.id)).size,roles.length);
  for (const f of families)assert.ok(roles.filter(r=>r.family===f.id).length>=4);
  for(const r of roles){assert.ok(r.skills.length>=3 && r.project && r.challenge);if(r.course)assert.ok(programmes.some(p=>p.id===r.course));}
});
test("All stages have distinct contextual questions, and everyone sees all career fields",()=>{
  const prompts=stages.map(s=>questionPlan([answer("stage",s.id)]));
  assert.equal(new Set(prompts.map(p=>p[1].title)).size,stages.length);
  assert.equal(new Set(prompts.map(p=>p.find(q=>q.id==="interests").title)).size,stages.length);
  prompts.forEach(p=>assert.equal(p.find(q=>q.id==="interests").options.length,14));
});
test("All 59 role journeys can produce their specific role rather than a generic trait",()=>{
  for(const role of roles){
    const a=complete("student","new",role.family,role.id);
    assert.ok(validateAnswers(a));assert.equal(analyse(a).recommendations[0].role.id,role.id);
  }
});
test("Practical and novice profiles get distinct follow-up activities; school avoids advanced wording",()=>{
  const beginner=complete("student","new","cloud","sre").slice(0,6);
  const advanced=complete("tech","practical","cloud","sre").slice(0,6);
  const child=complete("school","practical","cloud","sre").slice(0,6);
  const a=nextQuestion(beginner),b=nextQuestion(advanced),c=nextQuestion(child);
  assert.notEqual(a.title,b.title);assert.notEqual(a.options[0].label,b.options[0].label);
  assert.equal(c.options[0].label,a.options[0].label);
});
test("Multiple interests branch into three separate families and can surface roles across fields",()=>{
  const a=[answer("stage","switcher"),answer("experience","tried"),answer("goal","switch"),answer("time","steady"),answer("interests","data","security","quality"),answer("outcomes","security","data")];
  const plan=questionPlan(a);
  assert.equal(plan.length,12);
  assert.deepEqual(plan.slice(6).map(q=>q.id),["task:data","deliver:data","task:security","deliver:security","task:quality","deliver:quality"]);
  while(nextQuestion(a)){const q=nextQuestion(a);a.push(answer(q.id,q.options[0].id))}
  const r=analyse(a);assert.ok(validateAnswers(a));assert.equal(new Set(r.recommendations.map(x=>x.role.family)).size,3);
});
test("Uncertain learners receive exploration guidance, not fabricated specific career matches",()=>{
  const a=[answer("stage","school"),answer("experience","new"),answer("goal","explore"),answer("time","light"),answer("interests","unsure"),answer("outcomes","unsure")];
  assert.ok(validateAnswers(a));assert.equal(analyse(a).recommendations.length,0);assert.equal(analyse(a).families.length,0);
  a[4]=answer("interests","data");
  assert.equal(nextQuestion(a).id,"task:data");
  a.push(answer("task:data","unsure"),answer("deliver:data","unsure"));
  assert.ok(validateAnswers(a));assert.equal(analyse(a).recommendations.length,0);assert.equal(analyse(a).alternatives.length,5);
});
test("Server validation rejects unknown choices, malformed ordering, duplicate IDs and incomplete submissions",()=>{
  const good=complete("tech","practical","ai","mlops");
  assert.ok(validateAnswers(good));assert.equal(validateAnswers(good.slice(0,-1)),null);
  for(const bad of [
    [...good,answer("extra","fake")],good.map((a,i)=>i===4?answer("interests","ai","ai"):a),
    good.map((a,i)=>i===4?answer("interests","ai","unsure"):a),
    good.map((a,i)=>i===6?answer("task:ai","backend"):a),
    good.map((a,i)=>i===0?answer("stage","fake"):a),
    [good[1],good[0],...good.slice(2)],
  ])assert.equal(validateAnswers(bad),null);
});
test("Learning plans change for stage, goal, available time and experience without changing fit",()=>{
  const role=roles.find(r=>r.id==="data-analyst");
  const a=learningPlan("school","new","explore","light",role),b=learningPlan("tech","practical","grow","intensive",role);
  assert.notEqual(a.pace,b.pace);assert.notEqual(a.steps[0],b.steps[0]);assert.notEqual(a.steps[2],b.steps[2]);
  const x=analyse(complete("student","new","data","data-analyst","job","light"));
  const y=analyse(complete("student","new","data","data-analyst","job","intensive"));
  assert.equal(x.recommendations[0].role.id,y.recommendations[0].role.id);assert.equal(x.recommendations[0].score,y.recommendations[0].score);
});
