import {randomUUID} from "node:crypto";
import {configured,currentAccount,database,env,json,requestJson} from "../server/career-account.ts";

export const config={maxDuration:15};
const vacancies="career_vacancies",applications="tutor_applications";
const uuid=(v:unknown):v is string=>typeof v==="string"&&/^[0-9a-f-]{36}$/i.test(v);
const emailOk=(v:unknown):v is string=>typeof v==="string"&&v.length<=254&&/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(v.trim());
const clean=(v:unknown,max:number)=>typeof v==="string"?v.trim().slice(0,max):"";
const fields="id,title,category,location,work_type,summary,description,is_open,created_at,updated_at";

export async function GET(request:Request){
  if(!configured(request))return json({error:"Career services are not configured yet."},503);
  const action=new URL(request.url).searchParams.get("action")||"open";
  if(action==="open")try{return json({vacancies:await database(vacancies+"?"+new URLSearchParams({select:fields,is_open:"eq.true",order:"created_at.desc",limit:"100"}))})}catch{return json({error:"Current opportunities could not be loaded. Run supabase/new-features.sql in the ProTechy Supabase SQL Editor, then refresh."},502)}
  if(action!=="admin")return json({error:"Unknown action."},404);
  const user=await currentAccount(request);if(!user)return json({error:"Sign in to manage hiring."},401);if(!user.admin)return json({error:"Admin access required."},403);
  try{
    const [jobs,apps]=await Promise.all([
      database(vacancies+"?"+new URLSearchParams({select:fields,order:"created_at.desc",limit:"200"})),
      database(applications+"?"+new URLSearchParams({select:"id,vacancy_id,name,email,phone,subject,experience,message,status,created_at",order:"created_at.desc",limit:"500"}))
    ]);
    return json({vacancies:jobs,applications:apps});
  }catch{return json({error:"Hiring records could not be loaded. Apply the hiring database setup in Supabase."},502)}
}

export async function POST(request:Request){
  if(!configured(request))return json({error:"Career services are not configured yet."},503);
  if(request.headers.get("origin")!==env().origin)return json({error:"Origin is not permitted."},403);
  let input:any;try{input=await requestJson(request)}catch{return json({error:"Please check the form and try again."},400)}
  const action=new URL(request.url).searchParams.get("action");
  if(action==="apply"){
    const name=clean(input?.name,120),email=clean(input?.email,254).toLowerCase(),phone=clean(input?.phone,32),subject=clean(input?.subject,160),experience=clean(input?.experience,2000),message=clean(input?.message,2400);
    if(name.length<2||!emailOk(email)||subject.length<2||experience.length<20||message.length<20||input?.consent!==true)return json({error:"Please add your contact details, teaching area, experience and consent."},400);
    let vacancyId:string|null=null;
    if(input?.vacancyId){if(!uuid(input.vacancyId))return json({error:"That vacancy is no longer available."},400);try{const rows=await database(vacancies+"?"+new URLSearchParams({select:"id",id:"eq."+input.vacancyId,is_open:"eq.true",limit:"1"}));if(!rows?.length)return json({error:"That vacancy is no longer open."},404);vacancyId=input.vacancyId}catch{return json({error:"The vacancy could not be checked."},502)}}
    try{await database(applications,"POST",{id:randomUUID(),vacancy_id:vacancyId,name,email,phone:phone||null,subject,experience,message,consent:true,status:"new"},{Prefer:"return=minimal"});return json({ok:true},201)}catch{return json({error:"Your application could not be saved. Run supabase/new-features.sql in the ProTechy Supabase SQL Editor, then try again. If the database is already set up, email protechyx@gmail.com."},502)}
  }
  const user=await currentAccount(request);if(!user)return json({error:"Sign in with Google to manage hiring."},401);if(!user.admin)return json({error:"Admin access required."},403);
  if(action==="save-vacancy"){
    const id=input?.id==null?null:input.id,title=clean(input?.title,140),category=clean(input?.category,32),location=clean(input?.location,120),workType=clean(input?.workType,80),summary=clean(input?.summary,360),description=clean(input?.description,5000);
    if(id!==null&&!uuid(id))return json({error:"Invalid vacancy."},400);
    if(title.length<3||!['Tutor','Full-time','Part-time','Contract','Volunteer'].includes(category)||location.length<2||workType.length<2||summary.length<10||description.length<30)return json({error:"Complete each vacancy field. Description must be at least 30 characters."},400);
    const body={title,category,location,work_type:workType,summary,description,is_open:input?.isOpen!==false,updated_at:new Date().toISOString()};
    try{
      if(id){await database(vacancies+"?id=eq."+id,"PATCH",body);const rows=await database(vacancies+"?"+new URLSearchParams({select:fields,id:"eq."+id,limit:"1"}));return json({vacancy:rows?.[0]||null})}
      const rows=await database(vacancies,"POST",{id:randomUUID(),created_by:user.id,...body},{Prefer:"return=representation"});return json({vacancy:Array.isArray(rows)?rows[0]:rows},201);
    }catch{return json({error:"The vacancy could not be saved. Apply the hiring database setup in Supabase."},502)}
  }
  if(action==="application-status"){
    if(!uuid(input?.id)||!['new','reviewing','accepted','declined'].includes(input?.status))return json({error:"Invalid application update."},400);
    try{await database(applications+"?id=eq."+input.id,"PATCH",{status:input.status});return json({ok:true})}catch{return json({error:"Application status could not be updated."},502)}
  }
  return json({error:"Unknown hiring action."},404);
}
