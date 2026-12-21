import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { requireSupabase } from "../lib/supabase.js";
import { today } from "../lib/data.js";
import { ErrorNotice, PageHeading } from "../ui.jsx";

function fail(error) { if (error) throw new Error(error.message || "Request failed."); }

export function FanFormPage({ edit = false }) {
  const { sno: routeSno } = useParams(); const navigate = useNavigate(); const [fan, setFan] = useState(null); const [loading, setLoading] = useState(edit); const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  useEffect(() => { if (!edit) return; let active = true; requireSupabase().from("fans").select("*").eq("sno", routeSno.toUpperCase()).maybeSingle().then(({ data, error: requestError }) => { if (!active) return; if (requestError || !data) setError(requestError?.message ?? "Fan record not found."); else setFan(data); setLoading(false); }); return () => { active = false; }; }, [edit, routeSno]);
  async function submit(event) { event.preventDefault(); setBusy(true); setError(""); const values = Object.fromEntries(new FormData(event.currentTarget)); const sno = String(values.sno).trim().toUpperCase(); const payload = { sno, electrician_name: String(values.electrician_name).trim(), fixed_date: values.fixed_date, room_no: String(values.room_no).trim() };
    try { const sb = requireSupabase(); const result = edit ? await sb.from("fans").update({ electrician_name: payload.electrician_name, fixed_date: payload.fixed_date, room_no: payload.room_no }).eq("sno", routeSno.toUpperCase()) : await sb.from("fans").insert({ ...payload, after_one_year_status: "PENDING" }); fail(result.error); navigate("/fans"); }
    catch (cause) { setError(cause.message === "duplicate key value violates unique constraint \"fans_pkey\"" ? "That serial number already exists." : cause.message); } setBusy(false);
  }
  return <main className="page"><PageHeading eyebrow="Fan inventory" title={edit ? `Edit ${routeSno}` : "Register a fan"} text={edit ? "Update installation details. Inspection status follows inspection records." : "Add installation information for a ceiling fan."} action={<Link className="btn btn-light" to="/fans">Back to records</Link>} />{loading ? <div className="card empty">Loading fan…</div> : <form className="card form-card" onSubmit={submit}><ErrorNotice message={error} /><div className="form-grid"><div className="field"><label htmlFor="sno">Fan serial number</label><input className="input" id="sno" name="sno" defaultValue={fan?.sno ?? ""} maxLength="20" pattern="[A-Za-z0-9\\-]+" required readOnly={edit} /></div><div className="field"><label htmlFor="electrician_name">Electrician name</label><input className="input" id="electrician_name" name="electrician_name" defaultValue={fan?.electrician_name ?? ""} maxLength="100" required /></div><div className="field"><label htmlFor="fixed_date">Fan installation date</label><input className="input" id="fixed_date" name="fixed_date" type="date" defaultValue={fan?.fixed_date ?? ""} max={today()} required /></div><div className="field"><label htmlFor="room_no">Room number</label><input className="input" id="room_no" name="room_no" defaultValue={fan?.room_no ?? ""} maxLength="50" required /></div></div><div className="form-actions"><button type="button" className="btn btn-light" onClick={() => navigate(-1)}>Cancel</button><button className="btn btn-primary" disabled={busy}>{busy ? "Saving…" : edit ? "Save changes" : "Add fan"}</button></div></form>}</main>;
}

