import {randomBytes,createHash} from "node:crypto";
export const noCache={"Cache-Control":"no-store, private","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer"};
export function json(data:unknown,status=200,headers:HeadersInit={}){return new Response(JSON.stringify(data),{status,headers:{...noCache,"Content-Type":"application/json; charset=utf-8",...headers}})}
export const env=()=>({
  origin:process.env.CAREER_DNA_SITE_ORIGIN?.replace(/\/$/,"")||"",
  base:process.env.SUPABASE_URL?.replace(/\/$/,"")||"",
  anon:process.env.SUPABASE_PUBLISHABLE_KEY||process.env.SUPABASE_ANON_KEY||"",
  service:process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY||"",
  resend:process.env.RESEND_API_KEY||"",
  from:process.env.CAREER_DNA_FROM_EMAIL||""
});
export function configured(request:Request){
  const e=env();
  try{return !!(e.anon&&e.service&&new URL(e.base).protocol==="https:"&&new URL(e.origin).protocol==="https:"&&e.origin===new URL(request.url).origin)}catch{return false}
}
export const emailEnabled=()=>!!(env().resend&&env().from);
export const adminEmails=()=>new Set((process.env.CAREER_DNA_ADMIN_EMAILS||"").split(",").map(s=>s.trim().toLowerCase()).filter(Boolean));
export const sessionCookie="__Host-pt-session", verifierCookie="__Host-pt-verifier", returnCookie="__Host-pt-return";
export function cookie(request:Request,name:string){return request.headers.get("cookie")?.split(";").map(x=>x.trim()).find(x=>x.startsWith(name+"="))?.slice(name.length+1)||""}
function setCookie(name:string,value:string,maxAge:number){return name+"="+value+"; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age="+maxAge}
function destination(value:string|null){return value==="/find"?"/find":value==="/admin"?"/admin":value==="/career-admin"?"/career-admin":value==="/event-admin"?"/event-admin":value==="/course-admin"?"/course-admin":value==="/hiring-admin"?"/hiring-admin":value==="/checkout"?"/checkout":"/account"}
function redirect(location:string,cookies:string[]=[]){const headers=new Headers({...noCache,Location:location});for(const c of cookies)headers.append("Set-Cookie",c);return new Response(null,{status:303,headers})}
export function startAuth(request:Request){
  const e=env(),returnTo=destination(new URL(request.url).searchParams.get("next"));
  const verifier=randomBytes(48).toString("base64url"), challenge=createHash("sha256").update(verifier).digest("base64url");
  const url=new URL(e.base+"/auth/v1/authorize");
  url.search=new URLSearchParams({provider:"google",redirect_to:e.origin+"/api/career-account?action=callback",code_challenge:challenge,code_challenge_method:"s256",scopes:"openid email profile",prompt:"select_account"}).toString();
  return redirect(url.toString(),[setCookie(verifierCookie,verifier,600),setCookie(returnCookie,encodeURIComponent(returnTo),600)]);
}
export type Account={id:string;email:string;name:string;admin:boolean};
function identity(user:any,allowEmailAdmin=false):Account|null {
  if(typeof user?.id!=="string"||!/^[0-9a-f-]{36}$/i.test(user.id)||typeof user.email!=="string"||!user.email_confirmed_at)return null;
  const email=user.email.trim().toLowerCase();
  if(email.length>254||!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email))return null;
  // Trust the provider identity checked by the auth server, not a client-submitted address.
  const google=user.identities?.find((i:any)=>i.provider==="google"&&i.identity_data?.email_verified===true&&String(i.identity_data?.email).toLowerCase()===email);
  const admin=adminEmails().has(email);
  if(!google&&!(allowEmailAdmin&&admin))return null;
  const data=google?.identity_data||{};
  const name=typeof data.full_name==="string"?data.full_name.slice(0,120):typeof data.name==="string"?data.name.slice(0,120):"";
  return {id:user.id,email,name,admin};
}
export async function authenticate(token:string,allowEmailAdmin=false):Promise<Account|null>{
  if(!token||token.length>3800)return null;
  const e=env();
  try{const r=await fetch(e.base+"/auth/v1/user",{headers:{apikey:e.anon,Authorization:"Bearer "+token},signal:AbortSignal.timeout(8000),cache:"no-store"});return r.ok?identity(await r.json(),allowEmailAdmin):null}catch{return null}
}
export function currentAccount(request:Request){return authenticate(cookie(request,sessionCookie),true)}
export async function adminPasswordSignIn(request:Request){
  let input:any;try{input=await requestJson(request)}catch{return json({error:"Enter your admin email and password."},400)}
  const email=typeof input?.email==="string"?input.email.trim().toLowerCase():"";
  const password=typeof input?.password==="string"?input.password:"";
  const fail=(status=401)=>{const headers=new Headers();headers.append("Set-Cookie",setCookie(sessionCookie,"",0));return json({error:"We could not sign in with those admin details. Check your email and password."},status,headers)};
  if(email.length>254||!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email)||password.length<1||password.length>512)return fail();
  if(!adminEmails().has(email))return fail();
  try{
    const e=env();
    const response=await fetch(e.base+"/auth/v1/token?grant_type=password",{method:"POST",headers:{apikey:e.anon,"Content-Type":"application/json"},body:JSON.stringify({email,password}),signal:AbortSignal.timeout(12000),cache:"no-store"});
    if(!response.ok)return fail();
    const tokens=await response.json(),token=tokens.access_token;
    if(typeof token!=="string"||!/^[A-Za-z0-9._-]+$/.test(token)||token.length>3800)return fail();
    const account=await authenticate(token,true);
    if(!account?.admin)return fail();
    const expiry=Math.min(3600,Number(tokens.expires_in)||3600),headers=new Headers();
    headers.append("Set-Cookie",setCookie(sessionCookie,token,Math.max(0,expiry)));
    return json({account},200,headers);
  }catch{return fail(502)}
}
export async function callback(request:Request){
  let target="/account";try{target=destination(decodeURIComponent(cookie(request,returnCookie)))}catch{}
  const clear=[setCookie(verifierCookie,"",0),setCookie(returnCookie,"",0)];
  const verifier=cookie(request,verifierCookie),code=new URL(request.url).searchParams.get("code");
  if(!/^[A-Za-z0-9_-]{64}$/.test(verifier)||!code||code.length>200)return redirect(target+"?auth=failed",clear);
  try{
    const e=env();
    const r=await fetch(e.base+"/auth/v1/token?grant_type=pkce",{method:"POST",headers:{apikey:e.anon,"Content-Type":"application/json"},body:JSON.stringify({auth_code:code,code_verifier:verifier}),signal:AbortSignal.timeout(12000)});
    if(!r.ok)return redirect(target+"?auth=failed",clear);
    const tokens=await r.json(),token=tokens.access_token;
    if(typeof token!=="string"||! /^[A-Za-z0-9._-]+$/.test(token)||token.length>3800||!await authenticate(token))return redirect(target+"?auth=failed",clear);
    const expiry=Math.min(3600,Number(tokens.expires_in)||3600);
    return redirect(target+"?auth=success",[...clear,setCookie(sessionCookie,token,Math.max(0,expiry))]);
  }catch{return redirect(target+"?auth=failed",clear)}
}
export const nonceCookie="__Host-pt-nonce";
export const googleClientId=()=>{const id=process.env.GOOGLE_CLIENT_ID?.trim()||"";return /^[0-9]+-[a-z0-9]+\.apps\.googleusercontent\.com$/.test(id)?id:""};
// Google receives the SHA-256 of the nonce; Supabase receives the raw value and checks it against the ID token.
export function googleNonce(){
  const raw=randomBytes(32).toString("base64url"),hashed=createHash("sha256").update(raw).digest("hex");
  const headers=new Headers({...noCache,"Content-Type":"application/json; charset=utf-8"});
  headers.append("Set-Cookie",setCookie(nonceCookie,raw,600));
  return new Response(JSON.stringify({clientId:googleClientId(),nonce:hashed}),{headers});
}
export async function googleIdTokenSignIn(request:Request){
  const fail=(status=401)=>{const headers=new Headers({...noCache,"Content-Type":"application/json; charset=utf-8"});headers.append("Set-Cookie",setCookie(nonceCookie,"",0));return new Response(JSON.stringify({error:"Google sign-in could not be completed. Please try again."}),{status,headers})};
  const nonce=cookie(request,nonceCookie);
  let input:any;try{input=await requestJson(request)}catch{return fail(400)}
  const credential=input?.credential;
  if(!/^[A-Za-z0-9_-]{43}$/.test(nonce)||typeof credential!=="string"||credential.length>4096||!/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(credential))return fail(400);
  try{
    const e=env();
    const r=await fetch(e.base+"/auth/v1/token?grant_type=id_token",{method:"POST",headers:{apikey:e.anon,"Content-Type":"application/json"},body:JSON.stringify({provider:"google",id_token:credential,nonce}),signal:AbortSignal.timeout(12000)});
    if(!r.ok)return fail();
    const tokens=await r.json(),token=tokens.access_token;
    if(typeof token!=="string"||!/^[A-Za-z0-9._-]+$/.test(token)||token.length>3800||!await authenticate(token))return fail();
    const expiry=Math.min(3600,Number(tokens.expires_in)||3600);
    const headers=new Headers({...noCache,"Content-Type":"application/json; charset=utf-8"});
    headers.append("Set-Cookie",setCookie(nonceCookie,"",0));headers.append("Set-Cookie",setCookie(sessionCookie,token,Math.max(0,expiry)));
    return new Response(JSON.stringify({ok:true}),{headers});
  }catch{return fail(502)}
}
export async function logout(request:Request){
  const token=cookie(request,sessionCookie),e=env();
  if(token)try{await fetch(e.base+"/auth/v1/logout?scope=local",{method:"POST",headers:{apikey:e.anon,Authorization:"Bearer "+token},signal:AbortSignal.timeout(4000)})}catch{}
  const headers=new Headers({...noCache,"Content-Type":"application/json"});headers.append("Set-Cookie",setCookie(sessionCookie,"",0));return new Response(JSON.stringify({ok:true}),{headers})
}
export async function requestJson(request:Request){
  if(!request.headers.get("content-type")?.startsWith("application/json")||Number(request.headers.get("content-length")||0)>12000||!request.body)throw Error("invalid request");
  const reader=request.body.getReader();let length=0;const chunks:Uint8Array[]=[];
  while(true){const {done,value}=await reader.read();if(done)break;length+=value.length;if(length>12000){await reader.cancel();throw Error("request too large")}chunks.push(value)}
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}
export async function database(path:string,method="GET",body?:unknown,extra:Record<string,string>={}){
  const e=env();
  const headers:Record<string,string>={apikey:e.service,"Content-Type":"application/json",...extra};
  // New sb_secret keys are API keys, not JWTs: Supabase requires them only in apikey.
  if(!e.service.startsWith("sb_secret_"))headers.Authorization="Bearer "+e.service;
  const r=await fetch(e.base+"/rest/v1/"+path,{method,headers,...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(8000),cache:"no-store"});
  if(!r.ok)throw Error("Database request failed (HTTP "+r.status+")");
  if(r.status===204)return null;
  const responseText=await r.text();
  if(!responseText.trim())return null;
  try{return JSON.parse(responseText)}catch{throw Error("Database returned an invalid response (HTTP "+r.status+")")}
}
