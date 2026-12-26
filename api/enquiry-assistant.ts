import {divisions,programmes} from "../src/data/programmes.ts";
import {past,upcoming} from "../src/data/events.ts";

export const config={maxDuration:20};
const supportEmail="protechyx@gmail.com";
const json=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
function faqAnswer(question:string){
  const q=question.toLowerCase().replace(/[^a-z0-9₦]+/g," ").trim();
  const has=(...terms:string[])=>terms.some(term=>q.includes(term));
  const money=has("price","cost","fee","fees","tuition","how much","pay");
  const course=programmes.find(p=>q.includes(p.title.toLowerCase())||q.includes(p.slug.toLowerCase()));
  const listPrograms=()=>{
    const items=programmes.map(p=>p.title+" — ₦"+p.price.toLocaleString("en-NG")).join("; ");
    return "Here are the current ProTechy programmes and listed fees: "+items+" You can browse details and enrol at /programmes.";
  };
  if(has("password","otp","one time code","card number","pin"))return "For your safety, please don’t share passwords, one-time codes, card numbers or Paystack PINs here. For account or payment help, email "+supportEmail+".";
  if(has("installment","instalment","pay in parts","split payment","payment plan"))return "For cart totals of ₦50,000 or more, you can pay 50% at checkout and the balance within 30 days. Courses unlock after the full balance is confirmed. Add eligible courses to your cart to see the option.";
  if(has("negotiate","offer a price","lower price","custom price","counter offer"))return "You can send a lower price offer from an eligible programme. ProTechy must approve it, or you must accept a counter-offer, before you can pay. An approved offer is valid for seven days.";
  if(has("career dna","career test","tech career","career path","career paths"))return "Career DNA is a free adaptive assessment that explores 59 technology roles across 13 career areas and suggests a direction based on your answers. No sign-in is needed to start: /find.";
  if(has("career quest","quest","tech game","career game"))return "Career Quest lets you try practical role-based challenges and explore a path suggested by Career DNA. Start here: /quest.";
  if(has("event","summit","webinar","workshop"))return upcoming.length?"Upcoming ProTechy events: "+upcoming.map(e=>e.title+" — "+e.summary+" ("+e.href+")").join("; ")+" See /events for event details.":"There are no upcoming events listed right now. Check /events or email "+supportEmail+".";
  if(has("tutor","teach","vacancy","vacancies","job opening","career opening","work with protechy"))return "You can view current opportunities or apply to teach through ProTechy Careers: /careers.";
  if(has("sign in","sign-in","login","log in","account","profile","my report","my purchase","my order"))return "Sign in with Google at /account to view your saved Career DNA reports and completed course purchases. I can’t access personal account details here.";
  if(has("paystack","payment failed","payment issue","charged","transaction"))return "Course payments are completed through Paystack at checkout after signing in. Your account only shows a purchase after the payment is confirmed. For a payment-specific issue, email "+supportEmail+".";
  if(has("contact","support","email","speak to a person","human"))return "You can reach the ProTechy team at "+supportEmail+".";
  if(course){
    const division=divisions.find(d=>d.slug===course.slug)?.name||course.slug;
    const compare="compareAtPrice" in course&&Number(course.compareAtPrice)>course.price?" Previous listed price: ₦"+Number(course.compareAtPrice).toLocaleString("en-NG")+".":"";
    return course.title+" ("+division+") is listed at ₦"+course.price.toLocaleString("en-NG")+" for "+course.duration+". "+course.description+compare+" View it at /programmes.";
  }
  if(money)return listPrograms();
  if(has("programme","programmes","program","programs","course","courses","enrol","enroll","register","learn"))return listPrograms();
  return "I can help with ProTechy programmes and fees, instalments, price offers, Career DNA, Career Quest, events, accounts and tutor opportunities. Ask me about one of those, or email "+supportEmail+" for another question.";
}
const windows=new Map<string,{count:number;until:number}>();
function allow(key:string,now=Date.now()){
  for(const [k,v] of windows)if(v.until<=now)windows.delete(k);
  if(windows.size>=5000&&!windows.has(key))return false;
  const current=windows.get(key)??{count:0,until:now+15*60*1000};
  if(current.count>=12)return false;
  current.count++;windows.set(key,current);return true;
}
export async function POST(request:Request){
  if(request.headers.get("origin")!==new URL(request.url).origin)return json({error:"Origin is not permitted."},403);
  if(!request.headers.get("content-type")?.startsWith("application/json"))return json({error:"Use JSON."},415);
  const length=Number(request.headers.get("content-length")||"0");
  if(length>12000||!request.body)return json({error:"Request too large."},413);
  const reader=request.body.getReader(),chunks:Uint8Array[]=[];let size=0;
  try{
    while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>12000){await reader.cancel();return json({error:"Request too large."},413)}chunks.push(value)}
  }catch{return json({error:"Invalid request."},400)}
  let input:any;try{const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length}input=JSON.parse(new TextDecoder().decode(bytes))}catch{return json({error:"Invalid request."},400)}
  const message=input?.message;
  if(typeof message!=="string"||!message.trim()||message.length>700)return json({error:"Please enter a question under 700 characters."},400);
  const ip=request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim()||request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()||"unknown";
  if(!allow(ip))return json({error:"Please wait a little before sending another question. You can also email "+supportEmail+"."},429);
  return json({answer:faqAnswer(message)});
}
