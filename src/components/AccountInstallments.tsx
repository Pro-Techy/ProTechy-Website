import {useEffect,useState} from "react";
import {money} from "../data/programmes";
type Plan={order_reference:string;items:Array<{title:string}>;total_amount_kobo:number;deposit_amount_kobo:number;balance_amount_kobo:number;balance_due_at:string};
export default function AccountInstallments(){
  const [plans,setPlans]=useState<Plan[]>([]),[loading,setLoading]=useState(true),[busy,setBusy]=useState(""),[error,setError]=useState("");
  useEffect(()=>{let active=true;fetch("/api/career-account?action=installments",{credentials:"same-origin",cache:"no-store",headers:{Accept:"application/json"}}).then(async response=>{const data=await response.json();if(!response.ok)throw Error(data.error||"Payment plans could not be loaded.");return data}).then(data=>{if(active)setPlans(Array.isArray(data.installments)?data.installments:[])}).catch(e=>{if(active)setError(e instanceof Error?e.message:"Payment plans could not be loaded.")}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
  async function pay(reference:string){
    setBusy(reference);setError("");
    try{const response=await fetch("/api/paystack?action=initialize-balance",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({orderReference:reference})});const data=await response.json();if(!response.ok||typeof data.authorization_url!=="string")throw Error(data.error||"Could not open the balance checkout.");location.assign(data.authorization_url)}
    catch(e){setError(e instanceof Error?e.message:"Could not open the balance checkout.");setBusy("")}
  }
  return <section className="account-installments"><h3>Payment plans</h3>{error&&<p className="career-error" role="alert">{error}</p>}{loading?<p className="muted">Checking payment plans…</p>:!plans.length?<p className="muted">No open installment balances.</p>:plans.map(plan=><article className="installment-account-card" key={plan.order_reference}><strong>{plan.items.map(item=>item.title).join(", ")}</strong><span>Paid so far: {money(plan.deposit_amount_kobo/100)} of {money(plan.total_amount_kobo/100)}</span><span>Remaining: {money(plan.balance_amount_kobo/100)} · due {new Date(plan.balance_due_at).toLocaleDateString("en-NG")}</span><button className="pill small" disabled={!!busy} onClick={()=>pay(plan.order_reference)}>{busy===plan.order_reference?"Opening checkout…":"Pay remaining balance"}</button></article>)}</section>;
}
