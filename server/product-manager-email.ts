import {env} from "./career-account.ts";

const inviteUrl="https://chat.whatsapp.com/E4levX2Tzzk12LmYqzTGfz";
const escapeHtml=(value:string)=>value.replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]||char));

export async function sendProductManagerInvite(reference:string,email:string){
  const e=env();
  if(!e.resend||!e.from)return null;
  if(!/^pt_[a-f0-9]{32}$/.test(reference)||email.length>254)return null;
  const safeEmail=escapeHtml(email);
  const html=`<div style="font-family:Arial,sans-serif;line-height:1.6;color:#252033"><h1 style="color:#5929c6">Your Product Manager enrolment is confirmed</h1><p>We’ve confirmed your payment for ProTechy’s Be a Product Manager intensive (15 February–15 March 2027).</p><p>Use the button below to join the learner WhatsApp group. Please keep this link private and use it for your enrolment only.</p><p><a href="${inviteUrl}" style="display:inline-block;padding:12px 20px;background:#5929c6;color:#fff;text-decoration:none;border-radius:8px">Join the WhatsApp group</a></p><p>If the button does not open, copy this link: <a href="${inviteUrl}">${inviteUrl}</a></p><p>Registered email: ${safeEmail}</p><p>ProTechy Technology</p></div>`;
  const response=await fetch("https://api.resend.com/emails",{
    method:"POST",
    headers:{Authorization:"Bearer "+e.resend,"Content-Type":"application/json","Idempotency-Key":"product-manager-whatsapp/"+reference},
    body:JSON.stringify({from:e.from,to:[email],subject:"Your ProTechy Product Manager enrolment and WhatsApp link",html,text:"Your payment for ProTechy’s Be a Product Manager intensive (15 February–15 March 2027) is confirmed. Join the learner WhatsApp group: "+inviteUrl+"\n\nPlease keep this invite private."}),
    signal:AbortSignal.timeout(10000),
    cache:"no-store"
  });
  if(!response.ok)throw Error("Product Manager email delivery failed (HTTP "+response.status+").");
  const result=await response.json();
  return typeof result?.id==="string"?result.id:null;
}
