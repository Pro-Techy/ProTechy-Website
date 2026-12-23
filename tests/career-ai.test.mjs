import test from "node:test";
import assert from "node:assert/strict";
import {GET,POST} from "../api/career-dna.ts";
const a=(id,...choices)=>({id,choices});
const answers=[a("stage","student"),a("experience","new"),a("goal","job"),a("time","light"),a("interests","data"),a("outcomes","data"),a("task:data","data-analyst"),a("deliver:data","data-analyst")];
const req=(data,origin="https://example.test")=>new Request("https://example.test/api/career-dna",{method:"POST",headers:{"content-type":"application/json",origin,"x-vercel-forwarded-for":Math.random().toString()},body:JSON.stringify(data)});
test("AI stays disabled without server credentials",async()=>{
  delete process.env.CAREER_DNA_AI_ENABLED;delete process.env.OPENAI_API_KEY;
  assert.deepEqual(await GET().json(),{enabled:false});assert.equal((await POST(req({answers,consent:true}))).status,503);
});
test("AI validates consent, adult profile, origin and completed answers, and accepts only approved role IDs",async()=>{
  process.env.CAREER_DNA_AI_ENABLED="true";process.env.OPENAI_API_KEY="test-not-a-real-key";
  const original=globalThis.fetch;
  try{
    assert.deepEqual(await GET().json(),{enabled:true});
    assert.equal((await POST(req({answers,consent:false}))).status,400);
    assert.equal((await POST(req({answers:answers.slice(0,-1),consent:true}))).status,400);
    assert.equal((await POST(req({answers,consent:true},"https://other.test"))).status,403);
    const school=answers.map((v,i)=>i===0?a("stage","school"):i===2?a("goal","explore"):v);
    assert.equal((await POST(req({answers:school,consent:true}))).status,403);
    let roleId="data-analyst";
    globalThis.fetch=async (url,options)=>{
      assert.equal(url,"https://api.openai.com/v1/responses");
      const payload=JSON.parse(options.body);assert.equal(payload.store,false);
      assert.equal(payload.text.format.strict,true);assert.equal(payload.max_output_tokens,3000);
      const input=JSON.parse(payload.input);assert.equal(input.approvedRoles[0].id,"data-analyst");assert.equal(input.transcript.length,8);
      return new Response(JSON.stringify({status:"completed",output:[{type:"message",content:[{type:"output_text",text:JSON.stringify({summary:"You picked data analysis.",strengths:["Interest in data."],roleInsights:[{roleId,reason:"You selected analysing datasets.",nextStep:"Try SQL."}],roadmap:[{title:"Start",action:"Learn basics."},{title:"Practise",action:"Analyse sample data."}],reflection:"Did you enjoy explaining the results?"})}]}]}),{status:200});
    };
    const good=await POST(req({answers,consent:true}));assert.equal(good.status,200);assert.equal((await good.json()).analysis.roleInsights[0].roleId,"data-analyst");
    roleId="backend";assert.equal((await POST(req({answers,consent:true}))).status,502);
  }finally{globalThis.fetch=original;delete process.env.CAREER_DNA_AI_ENABLED;delete process.env.OPENAI_API_KEY;}
});
