import {useEffect,useState} from "react";
import {money,pricing,programmes,divisions} from "../data/programmes";
import CourseNegotiation,{type PriceOffer} from "./CourseNegotiation";

type Item={id:string;title:string;price:number;individual:boolean;division:string};
type Session={enabled:boolean;paymentsEnabled:boolean;courseCommerceEnabled:boolean;account:{email:string;name:string}|null};
type InstallmentInfo={orderReference:string;balanceAmountKobo:number;balanceDueAt:string};
const cartKey="protechy-course-cart";
const productItem=(id:string,individual:boolean):Item|null=>{
  const product=programmes.find(p=>p.id===id);if(!product)return null;
  return {id,title:product.title,price:Math.round(product.price*(individual?pricing.privateMultiplier:1)),individual,division:divisions.find(d=>d.slug===product.slug)?.name||product.slug};
};
function readCart():Item[]{
  try{const raw=JSON.parse(localStorage.getItem(cartKey)||"[]");return Array.isArray(raw)?raw.map(v=>productItem(v?.id, v?.individual===true)).filter((v):v is Item=>!!v).slice(0,20):[]}catch{return []}
}
async function api(path:string,body?:unknown){
  const response=await fetch(path,{credentials:"same-origin",cache:"no-store",headers:{Accept:"application/json",...(body?{"Content-Type":"application/json"}:{})},...(body?{method:"POST",body:JSON.stringify(body)}:{})});
  const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||"The request could not be completed.");return data;
}
function signIn(){window.location.assign("/api/career-account?action=login&next=%2Fcheckout%23offer-heading")}
export default function Shop({page}:{page:string}){
  const [cart,setCart]=useState<Item[]>([]),[status,setStatus]=useState(""),[session,setSession]=useState<Session|null>(null),[busy,setBusy]=useState(false),[adult,setAdult]=useState(false),[offers,setOffers]=useState<PriceOffer[]>([]),[paymentPlan,setPaymentPlan]=useState<"full"|"installment">("full"),[installmentInfo,setInstallmentInfo]=useState<InstallmentInfo|null>(null);
  const total=cart.reduce((sum,item)=>sum+item.price,0);
  const selection=cart.map(({id,individual})=>({id,individual}));
  const activeOffer=offers.find(offer=>Array.isArray(offer.items)&&offer.items.length===selection.length&&offer.items.every((item,index)=>item.id===selection[index]?.id&&item.individual===selection[index]?.individual))||null;
  const offerExpired=activeOffer?.status==="approved"&&!!activeOffer.expires_at&&new Date(activeOffer.expires_at).getTime()<=Date.now();
  const offerLocked=!!activeOffer&&!offerExpired&&(activeOffer.status==="pending"||activeOffer.status==="countered");
  const approvedTotal=activeOffer?.status==="approved"&&!offerExpired?Math.round((activeOffer.approved_amount_kobo||0)/100):total;
  function save(items:Item[]){setCart(items);localStorage.setItem(cartKey,JSON.stringify(items.map(({id,individual})=>({id,individual}))));window.dispatchEvent(new Event("protechy:cart"))}
  useEffect(()=>{
    const refresh=()=>setCart(readCart());refresh();window.addEventListener("pageshow",refresh);window.addEventListener("storage",refresh);return()=>{window.removeEventListener("pageshow",refresh);window.removeEventListener("storage",refresh)};
  },[]);
  useEffect(()=>{
    if(page==="division")return;
    api("/api/career-account?action=session").then(data=>setSession(data)).catch(()=>setSession({enabled:false,paymentsEnabled:false,courseCommerceEnabled:false,account:null}));
  },[page]);
  useEffect(()=>{
    if(!session?.account||!session.courseCommerceEnabled)return;
    let active=true;api("/api/price-negotiations").then(data=>{if(active)setOffers(Array.isArray(data.offers)?data.offers:[])}).catch(()=>{});
    return()=>{active=false};
  },[session?.account?.email,session?.courseCommerceEnabled]);
  useEffect(()=>{
    function select(event:MouseEvent){
      const button=(event.target as Element).closest<HTMLElement>("[data-add]");if(!button)return;
      const individual=button.closest("article")?.querySelector<HTMLSelectElement>("[data-learning-mode]")?.selectedIndex===1;
      const item=productItem(button.dataset.add||"",individual);if(!item)return;
      const current=readCart();if(current.length>=20){setStatus("Your cart can hold up to 20 courses.");return}
      save([...current,item]);setStatus(item.title+" added to your cart.");
    }
    document.addEventListener("click",select);return()=>document.removeEventListener("click",select);
  },[]);
  useEffect(()=>{
    if(page!=="checkout")return;
    const reference=new URLSearchParams(location.search).get("reference");if(!reference)return;
    let active=true;setBusy(true);setStatus("Checking your payment with Paystack…");
    api("/api/paystack?action=verify&reference="+encodeURIComponent(reference)).then(data=>{
      if(!active)return;
      if(data.paid){save([]);setInstallmentInfo(null);setStatus("Payment confirmed. Your courses are now in your account.");if(data.redirectUrl==="https://chat.whatsapp.com/E4levX2Tzzk12LmYqzTGfz")window.location.assign(data.redirectUrl)}
      else if(data.depositPaid){setInstallmentInfo({orderReference:data.orderReference,balanceAmountKobo:data.balanceAmountKobo,balanceDueAt:data.balanceDueAt});setStatus(data.message||"Deposit confirmed. Your remaining balance is due within 30 days.")}
      else setStatus(data.message||"Payment is not confirmed yet. Your account will update when Paystack confirms it.");
    }).catch(error=>{if(active)setStatus(error.message||"Payment verification is temporarily unavailable. Check your account again shortly.")}).finally(()=>{if(active)setBusy(false)});
    return()=>{active=false};
  },[page]);
  async function checkout(){
    if(!adult){setStatus("Confirm that you are an adult learner or an authorised parent or guardian before continuing.");return}
    if(!session?.enabled){setStatus("Account sign-in is not configured for this website yet.");return}
    if(!session.account){signIn();return}
    if(!cart.length||busy)return;
    if(offerLocked){setStatus("Payment is locked while ProTechy reviews or you respond to your offer.");return}
    setBusy(true);setStatus("");
    try{const data=await api("/api/paystack?action=initialize",{items:selection,...(activeOffer?.status==="approved"&&!offerExpired?{offerId:activeOffer.id}:{}),paymentPlan:paymentPlan==="installment"&&approvedTotal>=50000?"installment":"full"});if(typeof data.authorization_url!=="string")throw new Error("Paystack checkout could not be opened.");window.location.assign(data.authorization_url)}
    catch(error){setStatus(error instanceof Error?error.message:"Checkout could not be started. Please try again.");setBusy(false)}
  }
  async function payBalance(orderReference:string){
    if(busy)return;setBusy(true);setStatus("");
    try{const data=await api("/api/paystack?action=initialize-balance",{orderReference});if(typeof data.authorization_url!=="string")throw new Error("The balance checkout could not be opened.");window.location.assign(data.authorization_url)}
    catch(error){setStatus(error instanceof Error?error.message:"The balance checkout could not be opened.");setBusy(false)}
  }
  function removeItem(index:number){
    const item=cart[index];save(cart.filter((_,i)=>i!==index));
    if(item){const message=item.title+" removed from your cart.";setStatus(message);window.dispatchEvent(new CustomEvent("protechy:feedback",{detail:{message}}))}
  }
  function choosePaymentPlan(plan:"full"|"installment"){
    setPaymentPlan(plan);
    setStatus(plan==="installment"?"Split payment selected: 50% now and the remaining balance within 30 days.":"Full payment selected.");
  }
  if(page==="division")return <p className="muted" role="status">{status}{status&&<> · <a href="/cart">View cart ({cart.length})</a></>}</p>;
  return <article className="panel shop-panel">
    {page==="checkout"&&<><h2>Secure checkout</h2><p className="muted">Payments are processed securely by Paystack. Your purchase is added to your account after payment is verified.</p></>}
    {page==="cart"&&<h2>Your course cart</h2>}
    {cart.length? <>
      {cart.map((item,index)=><div className="row line" key={item.id+"-"+index}><span><strong>{item.title}</strong><br/><small>{item.division} · {item.individual?"One-on-one mentorship":"Group class"}</small></span><strong>{money(item.price)}</strong><button className="outline small" onClick={()=>removeItem(index)}>Remove</button></div>)}
      <h2>Total {money(approvedTotal)}{activeOffer?.status==="approved"&&!offerExpired&&<span className="tag">Approved offer</span>}</h2>
      {installmentInfo&&<div className="installment-confirmed" role="status"><strong>Your 50% deposit is confirmed.</strong><span>Balance {money(installmentInfo.balanceAmountKobo/100)} due by {new Date(installmentInfo.balanceDueAt).toLocaleDateString("en-NG")}.</span><button className="pill" type="button" disabled={busy} onClick={()=>payBalance(installmentInfo.orderReference)}>{busy?"Opening checkout…":"Pay remaining balance"}</button><small>Your courses will appear in your account after the balance is confirmed.</small></div>}
      <CourseNegotiation items={selection} total={total} enabled={!!session?.courseCommerceEnabled} account={!!session?.account} offer={activeOffer} onChange={offer=>setOffers(old=>[offer,...old.filter(item=>item.id!==offer.id)])}/>
      {session?.enabled&&!session.courseCommerceEnabled&&<section className="course-negotiation" id="offer-heading" aria-labelledby="offer-disabled-heading"><p className="eyebrow align-left">Your price, reviewed by ProTechy</p><h3 id="offer-disabled-heading">Price offers are not available yet</h3><p>ProTechy is finishing the offer service setup. You can keep this course in your cart and try again later.</p></section>}
      {page==="cart"?<a className="pill" href="/checkout">Continue to checkout</a>:<>
        {session?.account&&<p>Paying as <strong>{session.account.email}</strong></p>}
        <label className="dna-consent"><input type="checkbox" checked={adult} onChange={event=>setAdult(event.target.checked)}/><span>I am an adult learner or the parent/guardian authorised to pay for this enrolment.</span></label>
        {!session?<p role="status">Checking account availability…</p>:!session.enabled?<p role="alert">Account setup is incomplete. Online checkout is unavailable until Google sign-in and Supabase are configured.</p>:!session.account?<button className="google-signin" onClick={signIn} type="button"><span className="google-g" aria-hidden="true">G</span>Sign in with Google to continue</button>:!session.paymentsEnabled?<p role="alert">Paystack checkout is not configured for this site yet.</p>:null}
        {session?.courseCommerceEnabled&&approvedTotal>=50000?<fieldset className="payment-plan-picker"><legend>Choose how to pay</legend><label><input type="radio" name="payment-plan" checked={paymentPlan==="full"} onChange={()=>choosePaymentPlan("full")}/>Pay in full · {money(approvedTotal)}</label><label><input type="radio" name="payment-plan" checked={paymentPlan==="installment"} onChange={()=>choosePaymentPlan("installment")}/>Two payments · {money(Math.ceil(approvedTotal/2))} now, balance in 30 days</label><p className="muted">Courses are added to your account after the full balance is paid. No extra charge is added by ProTechy for this schedule.</p></fieldset>:session?.courseCommerceEnabled?<section className="course-negotiation installment-plan-note" role="status"><p className="eyebrow align-left">Payment plan</p><h3>Two payments at checkout</h3><p>Split payment is available when your cart reaches ₦50,000. Your current cart is {money(approvedTotal)}. Add another course or use an approved offer to reach the minimum. You can still pay in full with Paystack.</p></section>:null}
        <button className="pill" disabled={!session?.account||!session.paymentsEnabled||!adult||busy||offerLocked} onClick={checkout}>{busy?"Opening secure checkout…":offerLocked?"Payment locked until offer approval":"Pay securely with Paystack"}</button>
      </>}
    </>:<p>Your cart is empty. <a href="/programmes">Browse courses and programmes →</a></p>}
    {status&&<p role="status" className="career-error">{status}</p>}
    {page==="checkout"&&<p className="muted">Payment is confirmed by the server before a purchase appears in your account. Returning from checkout alone does not count as payment.</p>}
    {page==="cart"&&status&&<p role="status">{status}</p>}
  </article>;
}
