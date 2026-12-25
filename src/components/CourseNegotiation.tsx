import {useEffect,useState} from "react";
import {money} from "../data/programmes";
export type PriceOffer={id:string;items:Array<{id:string;individual:boolean}>;list_amount_kobo:number;offered_amount_kobo:number;counter_amount_kobo:number|null;approved_amount_kobo:number|null;status:"pending"|"countered"|"approved"|"rejected";reason:string;admin_note:string|null;created_at:string;expires_at:string|null};
type Item={id:string;individual:boolean};
async function send(action:string,payload:unknown){
  const response=await fetch("/api/price-negotiations?action="+action,{method:"POST",credentials:"same-origin",cache:"no-store",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(payload)});
  const data=await response.json().catch(()=>({}));if(!response.ok)throw Error(data.error||"The request could not be completed.");return data;
}
export default function CourseNegotiation({items,total,enabled,account,offer,onChange}:{items:Item[];total:number;enabled:boolean;account:boolean;offer:PriceOffer|null;onChange:(offer:PriceOffer)=>void}){
  const [amount,setAmount]=useState(Math.max(1000,total-1000)),[reason,setReason]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState("");
  const minimum=1000,maximum=Math.max(minimum,total-1);
  useEffect(()=>setAmount(Math.min(maximum,Math.max(minimum,total-1000))),[total]);
  const locked=offer?.status==="pending"||offer?.status==="countered";
  const expired=offer?.status==="approved"&&offer.expires_at!==null&&new Date(offer.expires_at).getTime()<=Date.now();
  async function submit(event:React.FormEvent){
    event.preventDefault();if(busy||locked)return;
    setBusy(true);setError("");
    try{const data=await send("offer",{items,offeredAmount:Number(amount),reason});onChange(data.offer);setAmount("");setReason("")}
    catch(e){setError(e instanceof Error?e.message:"Your offer could not be sent.")}
    finally{setBusy(false)}
  }
  async function acceptCounter(){
    if(!offer||busy)return;setBusy(true);setError("");
    try{const data=await send("accept-counter",{id:offer.id});onChange(data.offer)}catch(e){setError(e instanceof Error?e.message:"Counter-offer could not be accepted.")}finally{setBusy(false)}
  }
  function adjustAmount(delta:number){setAmount(current=>Math.min(maximum,Math.max(minimum,current+delta)))}
  if(!enabled)return null;
  return <section className="course-negotiation" aria-labelledby="offer-heading">
    <div><p className="eyebrow align-left">Your price, reviewed by ProTechy</p><h3 id="offer-heading">Make an offer</h3><p>Suggest a total for the courses in your cart. ProTechy can approve it, counter, or decline. You cannot pay a negotiated price until it is approved.</p></div>
    {offer&&!expired&&offer.status==="pending"&&<div className="offer-state" role="status"><strong>Offer sent · payment locked</strong><span>Your offer of {money(offer.offered_amount_kobo/100)} is waiting for ProTechy to review it.</span></div>}
    {offer&&!expired&&offer.status==="countered"&&<div className="offer-state" role="status"><strong>ProTechy made a counter-offer</strong><span>{money((offer.counter_amount_kobo||0)/100)}{offer.admin_note?" · "+offer.admin_note:""}</span><button className="pill small" type="button" disabled={busy} onClick={acceptCounter}>{busy?"Saving…":"Accept counter-offer"}</button><span>Checkout stays locked until you accept.</span></div>}
    {offer&&!expired&&offer.status==="approved"&&<div className="offer-state offer-approved" role="status"><strong>Offer approved · {money((offer.approved_amount_kobo||0)/100)}</strong><span>Continue to checkout to pay the approved price. Approval expires in 7 days.</span>{offer.admin_note&&<span>ProTechy: {offer.admin_note}</span>}</div>}
    {offer?.status==="rejected"&&<div className="offer-state" role="status"><strong>Offer declined</strong><span>{offer.admin_note||"You may make another offer or continue at the listed price."}</span></div>}
    {!locked&&(!offer||offer.status==="rejected"||expired)&&<>{!account?<div><p className="muted">Sign in with Google to send an offer and see ProTechy’s response.</p><a className="google-signin" href="/api/career-account?action=login&amp;next=%2Fcheckout%23offer-heading"><span className="google-g" aria-hidden="true">G</span>Sign in to make an offer</a></div>:<form className="offer-form" onSubmit={submit}>
      <label>Your offer for this cart (NGN)
        <span className="offer-price-stepper"><button type="button" className="offer-step" aria-label="Reduce offer by 1,000 naira" disabled={busy||amount<=minimum} onClick={()=>adjustAmount(-1000)}>−</button><input type="number" min={minimum} max={maximum} step="1" required value={amount} onChange={e=>setAmount(Math.min(maximum,Math.max(minimum,Number(e.target.value)||minimum)))}/><button type="button" className="offer-step" aria-label="Increase offer by 1,000 naira" disabled={busy||amount+1000>maximum} onClick={()=>adjustAmount(1000)}>+</button></span>
        <small>Use + or − to adjust by ₦1,000. Listed cart total: ₦{total.toLocaleString("en-NG")}.</small>
      </label>
      <label>Why are you making this offer?<textarea required maxLength={800} rows={3} value={reason} onChange={e=>setReason(e.target.value)} placeholder="Share a little context for your offer."/></label>
      <button className="outline" type="submit" disabled={busy||items.length===0}>{busy?"Sending offer…":"Send offer for review"}</button>
    </form>}</>}
    {error&&<p className="career-error" role="alert">{error}</p>}
  </section>;
}
