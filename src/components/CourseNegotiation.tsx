import {useEffect,useRef,useState} from "react";
import {money} from "../data/programmes";
export type PriceOffer={id:string;items:Array<{id:string;individual:boolean}>;list_amount_kobo:number;offered_amount_kobo:number;counter_amount_kobo:number|null;approved_amount_kobo:number|null;status:"pending"|"countered"|"approved"|"rejected";reason:string;admin_note:string|null;created_at:string;expires_at:string|null};
type Item={id:string;individual:boolean};
async function send(action:string,payload:unknown){
  const response=await fetch("/api/price-negotiations?action="+action,{method:"POST",credentials:"same-origin",cache:"no-store",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(payload)});
  const data=await response.json().catch(()=>({}));if(!response.ok)throw Error(data.error||"The request could not be completed.");return data;
}
export default function CourseNegotiation({items,total,enabled,account,offer,onChange}:{items:Item[];total:number;enabled:boolean;account:boolean;offer:PriceOffer|null;onChange:(offer:PriceOffer)=>void}){
  const [amount,setAmount]=useState(Math.max(1000,total-1000)),[reason,setReason]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState(""),[open,setOpen]=useState(false);
  const closeRef=useRef<HTMLButtonElement>(null);
  const minimum=1000,maximum=Math.max(minimum,total-1);
  useEffect(()=>setAmount(Math.min(maximum,Math.max(minimum,total-1000))),[total]);
  useEffect(()=>{
    let resumeOffer=false;
    try{resumeOffer=sessionStorage.getItem("protechy-open-offer")==="yes";if(resumeOffer)sessionStorage.removeItem("protechy-open-offer")}catch{}
    if(location.hash==="#offer-heading"||resumeOffer){
      setOpen(true);
      if(location.hash==="#offer-heading")history.replaceState(null,"",location.pathname+location.search);
    }
  },[]);
  const selectionKey=JSON.stringify(items);
  useEffect(()=>{
    try{
      const raw=sessionStorage.getItem("protechy-price-offer-draft");
      if(!raw)return;
      const draft=JSON.parse(raw);
      if(JSON.stringify(draft?.items)!==selectionKey)return;
      setAmount(Math.min(maximum,Math.max(minimum,Number(draft.amount)||minimum)));
      setReason(typeof draft.reason==="string"?draft.reason.slice(0,800):"");
      sessionStorage.removeItem("protechy-price-offer-draft");
    }catch{}
  },[selectionKey,total,maximum]);
  function saveDraft(){
    try{
      sessionStorage.setItem("protechy-price-offer-draft",JSON.stringify({items,amount:Number(amount),reason}));
      sessionStorage.setItem("protechy-open-offer","yes");
    }catch{}
  }
  useEffect(()=>{
    if(!open)return;
    const previousOverflow=document.body.style.overflow;
    const onKeyDown=(event:KeyboardEvent)=>{if(event.key==="Escape")setOpen(false)};
    document.body.style.overflow="hidden";
    window.addEventListener("keydown",onKeyDown);
    closeRef.current?.focus();
    return()=>{document.body.style.overflow=previousOverflow;window.removeEventListener("keydown",onKeyDown)};
  },[open]);
  const locked=offer?.status==="pending"||offer?.status==="countered";
  const expired=offer?.status==="approved"&&offer.expires_at!==null&&new Date(offer.expires_at).getTime()<=Date.now();
  async function submit(event:React.FormEvent){
    event.preventDefault();if(busy||locked)return;
    if(!account){saveDraft();setError("Sign in with Google to submit your offer. Your amount and reason are saved for after sign-in.");return}
    setBusy(true);setError("");
    try{const data=await send("offer",{items,offeredAmount:Number(amount),reason});onChange(data.offer);setAmount(minimum);setReason("")}
    catch(e){setError(e instanceof Error?e.message:"Your offer could not be sent.")}
    finally{setBusy(false)}
  }
  async function acceptCounter(){
    if(!offer||busy)return;setBusy(true);setError("");
    try{const data=await send("accept-counter",{id:offer.id});onChange(data.offer)}catch(e){setError(e instanceof Error?e.message:"Counter-offer could not be accepted.")}finally{setBusy(false)}
  }
  function adjustAmount(delta:number){setAmount(current=>Math.min(maximum,Math.max(minimum,current+delta)))}
  if(!enabled)return null;
  const hasActiveOffer=!!offer&&!expired;
  const triggerLabel=hasActiveOffer?(offer.status==="pending"?"View offer status":offer.status==="countered"?"Review counter-offer":offer.status==="approved"?"View approved offer":"Negotiate price"):"Negotiate price";
  return <>
    <button className="outline negotiate-launch" type="button" onClick={()=>setOpen(true)} aria-haspopup="dialog">{triggerLabel}</button>
    {open&&<div className="negotiate-backdrop" onMouseDown={event=>{if(event.target===event.currentTarget)setOpen(false)}}>
      <section className="course-negotiation negotiate-dialog" role="dialog" aria-modal="true" aria-labelledby="offer-heading" aria-describedby="offer-description">
        <button ref={closeRef} className="outline small negotiate-close" type="button" onClick={()=>setOpen(false)} aria-label="Close price negotiation">Close ×</button>
        <div><p className="eyebrow align-left">Your price, reviewed by ProTechy</p><h3 id="offer-heading">Make an offer</h3><p id="offer-description">Suggest a total for the courses in your cart. ProTechy can approve it, counter, or decline. You cannot pay a negotiated price until it is approved.</p></div>
        {offer&&!expired&&offer.status==="pending"&&<div className="offer-state" role="status"><strong>Offer sent · payment locked</strong><span>Your offer of {money(offer.offered_amount_kobo/100)} is waiting for ProTechy to review it.</span></div>}
        {offer&&!expired&&offer.status==="countered"&&<div className="offer-state" role="status"><strong>ProTechy made a counter-offer</strong><span>{money((offer.counter_amount_kobo||0)/100)}{offer.admin_note?" · "+offer.admin_note:""}</span><button className="pill small" type="button" disabled={busy} onClick={acceptCounter}>{busy?"Saving…":"Accept counter-offer"}</button><span>Checkout stays locked until you accept.</span></div>}
        {offer&&!expired&&offer.status==="approved"&&<div className="offer-state offer-approved" role="status"><strong>Offer approved · {money((offer.approved_amount_kobo||0)/100)}</strong><span>Continue to checkout to pay the approved price. Approval expires in 7 days.</span>{offer.admin_note&&<span>ProTechy: {offer.admin_note}</span>}</div>}
        {offer?.status==="rejected"&&<div className="offer-state" role="status"><strong>Offer declined</strong><span>{offer.admin_note||"You may make another offer or continue at the listed price."}</span></div>}
        {!locked&&(!offer||offer.status==="rejected"||expired)&&<form className="offer-form" onSubmit={submit}>
          <label>Your offer for this cart (NGN)
            <span className="offer-price-stepper"><button type="button" className="offer-step" aria-label="Reduce offer by 1,000 naira" disabled={busy||amount<=minimum} onClick={()=>adjustAmount(-1000)}>−</button><input type="number" min={minimum} max={maximum} step="1" required value={amount} onChange={e=>setAmount(Math.min(maximum,Math.max(minimum,Number(e.target.value)||minimum)))}/><button type="button" className="offer-step" aria-label="Increase offer by 1,000 naira" disabled={busy||amount+1000>maximum} onClick={()=>adjustAmount(1000)}>+</button></span>
            <small>Use + or − to adjust by ₦1,000. Listed cart total: ₦{total.toLocaleString("en-NG")}.</small>
          </label>
          <label>Why are you making this offer?<textarea required maxLength={800} rows={3} value={reason} onChange={e=>setReason(e.target.value)} placeholder="Share a little context for your offer."/></label>
          <button className="outline" type="submit" disabled={busy||items.length===0}>{busy?"Sending offer…":"Send offer for review"}</button>
          {!account&&<div className="offer-signin-note"><p className="muted">You can set your offer now. Sign in with Google to submit it and receive ProTechy’s response.</p><a className="google-signin" href="/api/career-account?action=login&amp;next=%2Fcheckout" onClick={saveDraft}><span className="google-g" aria-hidden="true">G</span>Sign in to submit your offer</a></div>}
        </form>}
        {error&&<p className="career-error" role="alert">{error}</p>}
      </section>
    </div>}
    <style>{`
      .negotiate-launch{margin:10px 0 4px;min-height:44px}
      .negotiate-backdrop{position:fixed;inset:0;z-index:10000;display:grid;place-items:center;padding:16px;background:rgba(19,12,33,.68);backdrop-filter:blur(5px)}
      .negotiate-dialog{position:relative;box-sizing:border-box;width:min(100%,620px);max-height:min(88vh,760px);overflow:auto;padding:clamp(20px,4vw,32px);border:1px solid #ded2f1;border-radius:20px;background:var(--surface,#fff);color:var(--ink,#211b2c);box-shadow:0 24px 90px rgba(17,9,32,.35);overscroll-behavior:contain}
      .negotiate-close{display:block;margin:0 0 16px auto}
      .negotiate-dialog .offer-form{margin-top:18px}
      .negotiate-dialog .offer-form>button{min-height:46px}
      @media(max-width:560px){.negotiate-backdrop{align-items:end;padding:8px}.negotiate-dialog{width:100%;max-height:90dvh;padding:20px 16px 24px;border-radius:20px 20px 12px 12px}.negotiate-dialog h3{font-size:23px}}
    `}</style>
  </>;
}
