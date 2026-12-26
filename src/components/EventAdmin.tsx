import {useEffect,useMemo,useState} from "react";
type Registration={id:string;event_id:string;name:string;email:string;phone:string|null;created_at:string};
type Session={enabled:boolean;account:{admin:boolean;name:string}|null};
const eventNames:Record<string,string>={"product-manager-intensive-2027":"Be a Product Manager · Jan–Feb 2027"};
export default function EventAdmin(){
  const [session,setSession]=useState<Session|null>(null),[rows,setRows]=useState<Registration[]>([]),[error,setError]=useState(""),[loading,setLoading]=useState(false);
  const [search,setSearch]=useState(""),[eventFilter,setEventFilter]=useState(""),[from,setFrom]=useState(""),[to,setTo]=useState("");
  useEffect(()=>{fetch("/api/career-account?action=session",{credentials:"same-origin",cache:"no-store",headers:{Accept:"application/json"}}).then(r=>r.json()).then(setSession).catch(()=>setSession({enabled:false,account:null}))},[]);
  useEffect(()=>{if(!session?.account?.admin)return;setLoading(true);fetch("/api/event-registrations",{credentials:"same-origin",cache:"no-store",headers:{Accept:"application/json"}}).then(async r=>{const d=await r.json();if(!r.ok)throw Error(d.error||"Could not load registrations.");setRows(Array.isArray(d.registrations)?d.registrations:[])}).catch(e=>setError(e instanceof Error?e.message:"Could not load registrations.")).finally(()=>setLoading(false))},[session]);
  const filtered=useMemo(()=>rows.filter(row=>{
    const term=search.trim().toLowerCase(),date=row.created_at.slice(0,10);
    return (!eventFilter||row.event_id===eventFilter)&&(!term||[row.name,row.email,row.phone||""].join(" ").toLowerCase().includes(term))&&(!from||date>=from)&&(!to||date<=to);
  }),[rows,search,eventFilter,from,to]);
  const eventIds=Array.from(new Set(rows.map(row=>row.event_id)));
  return <section className="panel event-admin">
    <div className="career-list-heading"><div><h2>Event registrations</h2><p className="muted">Registrations for upcoming ProTechy events.</p></div><button className="outline small" onClick={()=>location.reload()}>Refresh</button></div>
    {!session?<p role="status">Checking your account…</p>:!session.enabled?<p role="alert">Account services are not configured yet.</p>:!session.account?<><p>Sign in from the admin portal to continue.</p><a className="pill" href="/admin">Open admin portal</a></>:!session.account.admin?<p role="alert">This account is not authorised to view event registrations.</p>:loading?<p role="status">Loading registrations…</p>:error?<p className="career-error" role="alert">{error}</p>:!rows.length?<p>No event registrations yet.</p>:<>
      <div className="admin-filter-bar"><label>Search name or email<input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Name, email or phone"/></label><label>Event<select value={eventFilter} onChange={e=>setEventFilter(e.target.value)}><option value="">All events</option>{eventIds.map(id=><option key={id} value={id}>{eventNames[id]||id}</option>)}</select></label><label>From<input type="date" value={from} onChange={e=>setFrom(e.target.value)}/></label><label>To<input type="date" value={to} onChange={e=>setTo(e.target.value)}/></label></div>
      <p className="admin-filter-count" role="status">Showing {filtered.length} of {rows.length} registrations</p>
      {!filtered.length?<p>No registrations match these filters.</p>:<div className="event-admin-list">{filtered.map(row=><article className="event-admin-row" key={row.id}><strong>{row.name}</strong><span>{eventNames[row.event_id]||row.event_id}</span><a href={`mailto:${row.email}`}>{row.email}</a>{row.phone&&<a href={`tel:${row.phone}`}>{row.phone}</a>}<time dateTime={row.created_at}>{new Date(row.created_at).toLocaleString("en-NG")}</time></article>)}</div>}
    </>}
  </section>;
}
