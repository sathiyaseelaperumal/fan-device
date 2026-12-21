import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { requireSupabase } from "../lib/supabase.js";
import { dueDate, formatDate, isDue, today } from "../lib/data.js";
import { Empty, ErrorNotice, PageHeading, Status } from "../ui.jsx";

function fail(error) { if (error) throw new Error(error.message || "Request failed."); }

export function Dashboard() {
  const [fans, setFans] = useState([]); const [inspections, setInspections] = useState([]); const [error, setError] = useState(""); const [loading, setLoading] = useState(true);
  useEffect(() => { let active = true; (async () => { try { const sb = requireSupabase(); const [f, i] = await Promise.all([sb.from("fans").select("*").order("sno"), sb.from("fan_inspections").select("*").order("inspection_date", { ascending: false })]); fail(f.error); fail(i.error); if (active) { setFans(f.data ?? []); setInspections(i.data ?? []); } } catch (e) { if (active) setError(e.message); } finally { if (active) setLoading(false); } })(); return () => { active = false; }; }, []);
  const due = fans.filter((fan) => isDue(dueDate(fan, inspections))); const upcoming = fans.map((fan) => ({ fan, date: dueDate(fan, inspections) })).filter((item) => item.date > today()).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);
  const safe = fans.filter((fan) => fan.after_one_year_status === "SAFE").length; const pending = fans.filter((fan) => fan.after_one_year_status === "PENDING").length; const repair = fans.filter((fan) => fan.after_one_year_status === "NEEDS_REPAIR").length;
  return <main className="page"><PageHeading eyebrow="Safety overview" title="Fan inspection dashboard" text="Track installations, annual checks, and repair follow-ups." action={<Link className="btn btn-primary" to="/fans/new">＋ Add fan</Link>} /><ErrorNotice message={error} />{loading ? <div className="card empty">Loading fan data…</div> : <>
    <section className="stats"><Metric title="Registered fans" value={fans.length} icon="◫" note="All active records" /><Metric title="Safe Fans" value={safe} icon="✓" note="Latest status" /><Metric title="Pending " value={pending} icon="◷" note="Awaiting inspection" /><Metric title="Due for inspection" value={due.length} icon="!" note={`${repair} currently need repair`} /></section>
    <section className="grid-two"><div className="card"><div className="card-head"><h2 className="card-title">Recently registered fans</h2><Link className="text-link" to="/fans">All records →</Link></div>{fans.length ? <div className="table-wrap"><table><thead><tr><th>Serial</th><th>Room</th><th>Electrician</th><th>Status</th></tr></thead><tbody>{fans.slice(0, 7).map((fan) => <tr key={fan.sno}><td className="serial">{fan.sno}</td><td>{fan.room_no}</td><td>{fan.electrician_name}</td><td><Status value={fan.after_one_year_status} /></td></tr>)}</tbody></table></div> : <Empty title="No fans added yet" text="Register a fan to start tracking inspections." />}</div>
      <div className="card"><div className="card-head"><h2 className="card-title">Next inspections</h2><Link className="text-link" to="/due">View due →</Link></div><div className="card-body">{upcoming.length ? <div className="due-list">{upcoming.map(({ fan, date }) => <div className="due-item" key={fan.sno}><div className="due-main"><strong>{fan.sno} · Room {fan.room_no}</strong><span>{fan.electrician_name}</span></div><span className="badge">{formatDate(date)}</span></div>)}</div> : <div className="empty">No upcoming inspections.</div>}</div></div></section>
  </>}</main>;
}

function Metric({ title, value, icon, note }) { return <article className="stat"><div className="stat-top">{title}<span className="stat-icon">{icon}</span></div><div className="stat-value">{value}</div><div className="stat-note">{note}</div></article>; }
