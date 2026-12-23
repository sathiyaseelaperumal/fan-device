import { useEffect, useState } from "react";
import { requireSupabase } from "../lib/supabase.js";
import { deviceDisplayStatus, dueDate, formatDate } from "../lib/data.js";
import { Empty, ErrorNotice, PageHeading, Status } from "../ui.jsx";

function fail(error) {
  if (error) throw new Error(error.message || "Request failed.");
}

export function DuePage() {
  const [devices, setDevices] = useState([]);
  const [inspections, setInspections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    try {
      const sb = requireSupabase();
      const [deviceResult, inspectionResult] = await Promise.all([
        sb.from("devices").select("*").order("sno"),
        sb.from("device_inspection").select("*").order("inspection_date", { ascending: false }),
      ]);
      fail(deviceResult.error);
      fail(inspectionResult.error);
      setDevices(deviceResult.data ?? []);
      setInspections(inspectionResult.data ?? []);
    } catch (cause) {
      setError(cause.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const due = devices
    .map((device) => ({ device, date: dueDate(device, inspections), status: deviceDisplayStatus(device, inspections) }))
    .filter((item) => item.status === "DUE")
    .sort((a, b) => a.date.localeCompare(b.date));

  return (
    <main className="page">
      <PageHeading  title="Due inspections" text="Record an outcome for inspections that are due. The due date is based on installation or the latest inspection." action={<span className="badge badge-pending">{loading ? "Loading…" : `${due.length} due`}</span>} />
      <ErrorNotice message={error} />
      <section className="card">
        {loading ? <div className="empty">Loading due inspections…</div> : due.length ? (
          <div className="table-wrap due-desktop">
            <table className="due-table">
              <colgroup><col /><col /><col /><col /><col /><col /></colgroup>
              <thead><tr><th>Serial no</th><th>Room no</th><th>Electrician</th><th>Due since</th><th>Status</th><th>Record result</th></tr></thead>
              <tbody>{due.map(({ device, date, status }) => (
                <tr key={device.sno}>
                  <td className="serial due-serial"><div className="due-mobile-fan-head"><strong>{device.sno}</strong><span className="due-mobile-status"><Status value={status} /></span></div><small className="due-mobile-meta">Room {device.room_no} · {device.electrician_name}</small><small className="due-mobile-meta">Due {formatDate(date)}</small></td>
                  <td>{device.room_no}</td>
                  <td>{device.electrician_name}</td>
                  <td>{formatDate(date)}</td>
                  <td className="due-desktop-status"><Status value={status} /></td>
                  <td><InspectionAction device={device} onSaved={load} /></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : <Empty title="You’re up to date" text="No devices are due for inspection." />}
      </section>
    </main>
  );
}

function InspectionAction({ device, onSaved }) {
  const [status, setStatus] = useState("SAFE");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const { error: requestError } = await requireSupabase().rpc("record_device_inspection", {
      p_device_sno: device.sno,
      p_inspection_status: status,
      p_electrician_name: device.electrician_name,
    });
    if (requestError) setError(requestError.message);
    else await onSaved();
    setBusy(false);
  }

  return <form className="inspect-form" onSubmit={submit}>
    <select className="select" value={status} aria-label={`Inspection result for ${device.sno}`} onChange={(event) => setStatus(event.target.value)}>
      <option value="SAFE">OK</option>
      <option value="NEEDS_REPAIR">Needs replacement</option>
    </select>
    <button className="btn btn-primary" disabled={busy}>{busy ? "Saving…" : "Save"}</button>
    {error && <span className="error-text">{error}</span>}
  </form>;
}
