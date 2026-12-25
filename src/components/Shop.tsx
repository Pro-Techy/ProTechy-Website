import {useEffect,useState} from "react";
import {money,pricing,programmes,divisions} from "../data/programmes";

type Item={id:string;title:string;price:number;individual:boolean;division:string};
type Session={enabled:boolean;paymentsEnabled:boolean;account:{email:string;name:string}|null};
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
function signIn(){window.location.assign("/api/career-account?action=login&next=%2Fcheckout")}
export default function Shop({page}:{page:string}){
  const [cart,setCart]=useState<Item[]>([]),[status,setStatus]=useState(""),[session,setSession]=useState<Session|null>(null),[busy,setBusy]=useState(false),[adult,setAdult]=useState(false);
  const total=cart.reduce((sum,item)=>sum+item.price,0);
  const installmentSubject=encodeURIComponent("Request 50/50 ProTechy course payment plan");
  const installmentBody=encodeURIComponent(`Hello ProTechy,\n\nI would like to request the 50/50 payment option for these courses:\n${cart.map(item=>`- ${item.title} (${item.individual?"one-on-one mentorship":"group class"}) — ${money(item.price)}`).join("\n")}\n\nTotal: ${money(total)}\nSuggested deposit (50%): ${money(Math.ceil(total/2))}\nSuggested balance: ${money(total-Math.ceil(total/2))}, due within 30 days.\n\nPlease confirm availability and send the secure payment instructions. I understand that my enrolment is not confirmed until ProTechy confirms the plan and payment.`);
  function save(items:Item[]){setCart(items);localStorage.setItem(cartKey,JSON.stringify(items.map(({id,individual})=>({id,individual}))));window.dispatchEvent(new Event("protechy:cart"))}
  useEffect(()=>{
    const refresh=()=>setCart(readCart());refresh();window.addEventListener("pageshow",refresh);window.addEventListener("storage",refresh);return()=>{window.removeEventListener("pageshow",refresh);window.removeEventListener("storage",refresh)};
  },[]);
  useEffect(()=>{
    if(page==="division")return;
    api("/api/career-account?action=session").then(data=>setSession(data)).catch(()=>setSession({enabled:false,paymentsEnabled:false,account:null}));
  },[page]);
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
      if(data.paid){save([]);setStatus("Payment confirmed. Your courses are now in your account.")}
      else setStatus(data.message||"Payment is not confirmed yet. Your account will update when Paystack confirms it.");
    }).catch(error=>{if(active)setStatus(error.message||"Payment verification is temporarily unavailable. Check your account again shortly.")}).finally(()=>{if(active)setBusy(false)});
    return()=>{active=false};
  },[page]);
  async function checkout(){
    if(!adult){setStatus("Confirm that you are an adult learner or an authorised parent or guardian before continuing.");return}
    if(!session?.enabled){setStatus("Account sign-in is not configured for this website yet.");return}
    if(!session.account){signIn();return}
    if(!cart.length||busy)return;
    setBusy(true);setStatus("");
    try{const data=await api("/api/paystack?action=initialize",{items:cart.map(item=>({id:item.id,individual:item.individual}))});if(typeof data.authorization_url!=="string")throw new Error("Paystack checkout could not be opened.");window.location.assign(data.authorization_url)}
    catch(error){setStatus(error instanceof Error?error.message:"Checkout could not be started. Please try again.");setBusy(false)}
  }
  if(page==="division")return <p className="muted" role="status">{status}{status&&<> · <a href="/cart">View cart ({cart.length})</a></>}</p>;
  return <article className="panel shop-panel">
    {page==="checkout"&&<><h2>Secure checkout</h2><p className="muted">Payments are processed securely by Paystack. Your purchase is added to your account after payment is verified.</p></>}
    {page==="cart"&&<h2>Your course cart</h2>}
    {cart.length? <>
      {cart.map((item,index)=><div className="row line" key={item.id+"-"+index}><span><strong>{item.title}</strong><br/><small>{item.division} · {item.individual?"One-on-one mentorship":"Group class"}</small></span><strong>{money(item.price)}</strong><button className="outline small" onClick={()=>save(cart.filter((_,i)=>i!==index))}>Remove</button></div>)}
      <h2>Total {money(total)}</h2>
      {page==="cart"?<a className="pill" href="/checkout">Continue to checkout</a>:<>
        {session?.account&&<p>Paying as <strong>{session.account.email}</strong></p>}
        <label className="dna-consent"><input type="checkbox" checked={adult} onChange={event=>setAdult(event.target.checked)}/><span>I am an adult learner or the parent/guardian authorised to pay for this enrolment.</span></label>
        {!session?<p role="status">Checking account availability…</p>:!session.enabled?<p role="alert">Account setup is incomplete. Online checkout is unavailable until Google sign-in and Supabase are configured.</p>:!session.account?<button className="google-signin" onClick={signIn} type="button"><span className="google-g" aria-hidden="true">G</span>Sign in with Google to continue</button>:!session.paymentsEnabled?<p role="alert">Paystack checkout is not configured for this site yet.</p>:null}
        <button className="pill" disabled={!session?.account||!session.paymentsEnabled||!adult||busy} onClick={checkout}>{busy?"Opening secure checkout…":"Pay securely with Paystack"}</button>
        <a className="outline installment-request" href={`mailto:protechyx@gmail.com?subject=${installmentSubject}&body=${installmentBody}`}>Request 50% deposit + 30-day balance</a>
        <p className="muted installment-note">ProTechy will confirm the installment plan and send secure payment instructions. A request alone does not reserve a place or mark a course as paid.</p>
      </>}
    </>:<p>Your cart is empty. <a href="/programmes">Browse courses and programmes →</a></p>}
    {status&&<p role="status" className="career-error">{status}</p>}
    {page==="checkout"&&<p className="muted">Payment is confirmed by the server before a purchase appears in your account. Returning from checkout alone does not count as payment.</p>}
    {page==="cart"&&status&&<p role="status">{status}</p>}
  </article>;
}
