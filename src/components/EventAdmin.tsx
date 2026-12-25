import {useEffect,useState} from "react";
type Registration={id:string;event_id:string;name:string;email:string;phone:string|null;created_at:string};
type Session={enabled:boolean;account:{admin:boolean;name:string}|null};
const eventNames:Record<string,string>={"product-manager-intensive-2027":"Be a Product Manager · Jan–Feb 2027"};
export default function EventAdmin(){
  const [session,setSession]=useState<Session|null>(null),[rows,setRows]=useState<Registration[]>([]),[error,setError]=useState(""),[loading,setLoading]=useState(false);
  useEffect(()=>{fetch("/api/career-account?action=session",{credentials:"same-origin",cache:"no-store",headers:{Accept:"application/json"}}).then(r=>r.json()).then(setSession).catch(()=>setSession({enabled:false,account:null}))},[]);
  useEffect(()=>{if(!session?.account?.admin)return;setLoading(true);fetch("/api/event-registrations",{credentials:"same-origin",cache:"no-store",headers:{Accept:"application/json"}}).then(async r=>{const d=await r.json();if(!r.ok)throw Error(d.error||"Could not load registrations.");setRows(Array.isArray(d.registrations)?d.registrations:[])}).catch(e=>setError(e instanceof Error?e.message:"Could not load registrations.")).finally(()=>setLoading(false))},[session]);
  const signIn=()=>location.assign("/api/career-account?action=login&next=%2Fevent-admin");
  return <section className="panel event-admin">
    <div className="career-list-heading"><div><h2>Event registrations</h2><p className="muted">Registrations for upcoming ProTechy events.</p></div><button className="outline small" onClick={()=>location.reload()}>Refresh</button></div>
    {!session?<p role="status">Checking your account…</p>:!session.enabled?<p role="alert">Account services are not configured yet.</p>:!session.account?<><p>Sign in with an approved ProTechy admin Google account to view registrations.</p><button className="google-signin" onClick={signIn}><span className="google-g" aria-hidden="true">G</span>Sign in with Google</button></>:!session.account.admin?<p role="alert">This Google account is not authorised to view event registrations.</p>:loading?<p role="status">Loading registrations…</p>:error?<p className="career-error" role="alert">{error}</p>:!rows.length?<p>No event registrations yet.</p>:<div className="event-admin-list">{rows.map(row=><article className="event-admin-row" key={row.id}><strong>{row.name}</strong><span>{eventNames[row.event_id]||row.event_id}</span><a href={`mailto:${row.email}`}>{row.email}</a>{row.phone&&<a href={`tel:${row.phone}`}>{row.phone}</a>}<time dateTime={row.created_at}>{new Date(row.created_at).toLocaleString()}</time></article>)}</div>}
  </section>;
}
