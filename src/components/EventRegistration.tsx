import { useState } from "react";

export default function EventRegistration({eventId,eventTitle}:{eventId:string;eventTitle:string}){
  const [busy,setBusy]=useState(false),[message,setMessage]=useState(""),[success,setSuccess]=useState(false);
  async function submit(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault();if(busy)return;
    const form=event.currentTarget,formData=new FormData(form);
    setBusy(true);setMessage("");setSuccess(false);
    try{
      const response=await fetch("/api/event-registrations",{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({eventId,name:formData.get("name"),email:formData.get("email"),phone:formData.get("phone"),consent:formData.get("consent")==="on"})});
      const data=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(data.error||"Your registration could not be saved.");
      form.reset();setSuccess(true);setMessage(data.duplicate?"You are already registered. ProTechy will follow up with the event details.":"Your registration has been received. ProTechy will follow up with the event details.");
    }catch(error){setMessage(error instanceof Error?error.message:"Your registration could not be saved. Please try again.")}
    finally{setBusy(false)}
  }
  return <form className="event-registration-form" onSubmit={submit} aria-label={`Register for ${eventTitle}`}>
    <label>Your name<input name="name" autoComplete="name" minLength={2} maxLength={120} required /></label>
    <label>Email address<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
    <label>Phone number <span>(optional)</span><input name="phone" type="tel" autoComplete="tel" maxLength={32} /></label>
    <label className="dna-consent"><input name="consent" type="checkbox" required /><span>I agree that ProTechy may use these details to manage my registration and send information about this event. <a href="/privacy">Privacy notice</a></span></label>
    <button className="pill" type="submit" disabled={busy}>{busy?"Submitting…":"Submit registration"}</button>
    {message&&<p className={success?"career-success":"career-error"} role={success?"status":"alert"}>{message}</p>}
  </form>;
}
