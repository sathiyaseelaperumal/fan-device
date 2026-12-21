import { useEffect, useState } from "react";
import { requireSupabase } from "../lib/supabase.js";
import { dueDate, formatDate, isDue } from "../lib/data.js";
import { Empty, ErrorNotice, PageHeading, Status } from "../ui.jsx";

function fail(error) { if (error) throw new Error(error.message || "Request failed."); }

export function DuePage() {
  const [fans, setFans] = useState([]); const [inspections, setInspections] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  async function load() { try { const sb = requireSupabase(); const [f, i] = await Promise.all([sb.from("fans").select("*"), sb.from("fan_inspections").select("*").order("inspection_date", { ascending: false })]); fail(f.error); fail(i.error); setFans(f.data ?? []); setInspections(i.data ?? []); } catch (e) { setError(e.message); } finally { setLoading(false); } }
  useEffect(() => { load(); }, []);
  const due = fans.map((fan) => ({ fan, date: dueDate(fan, inspections) })).filter((item) => isDue(item.date)).sort((a, b) => a.date.localeCompare(b.date));
  return <main className="page"><PageHeading eyebrow="Annual safety checks" title="Due inspections" text="Record an outcome to update status and save it to inspection history." action={<span className="badge badge-pending">{loading ? "…" : `${due.length} due`}</span>} /><ErrorNotice message={error} /><section className="card">{loading ? <div className="empty">Loading due inspections…</div> : due.length ? <div className="table-wrap"><table className="due-table"><colgroup><col /><col /><col /><col /><col /><col /></colgroup><thead><tr><th>Serial</th><th>Room</th><th>Electrician</th><th>Due since</th><th>Status</th><th>Record result</th></tr></thead><tbody>{due.map(({ fan, date }) => <InspectionRow key={fan.sno} fan={fan} date={date} onSaved={load} />)}</tbody></table></div> : <Empty title="You’re up to date" text="No fans are due for inspection today." />}</section></main>;
}

function InspectionRow({ fan, date, onSaved }) {
  const [status, setStatus] = useState("SAFE"); const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  async function submit(event) { event.preventDefault(); setBusy(true); setError(""); const { error: requestError } = await requireSupabase().rpc("record_fan_inspection", { p_fan_sno: fan.sno, p_inspection_status: status, p_electrician_name: fan.electrician_name, p_remarks: null }); if (requestError) setError(requestError.message); else await onSaved(); setBusy(false); }
  return <tr><td className="serial">{fan.sno}</td><td>{fan.room_no}</td><td>{fan.electrician_name}</td><td>{formatDate(date)}</td><td><Status value={fan.after_one_year_status} /></td><td><form className="inspect-form" onSubmit={submit}><select className="select" value={status} aria-label={`Result for ${fan.sno}`} onChange={(e) => setStatus(e.target.value)}><option value="SAFE">Safe</option><option value="NEEDS_REPAIR">Needs repair</option></select><button className="btn btn-primary" disabled={busy}>{busy ? "Saving…" : "Save"}</button>{error && <span className="error-text">{error}</span>}</form></td></tr>;
}

