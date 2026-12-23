import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { requireSupabase } from "../lib/supabase.js";
import { deviceDisplayStatus, formatDate } from "../lib/data.js";
import { Empty, ErrorNotice, PageHeading, Status } from "../ui.jsx";

function fail(error) {
  if (error) throw new Error(error.message || "Request failed.");
}

export function DeviceRecords({ readOnly = false }) {
  const [devices, setDevices] = useState([]);
  const [inspections, setInspections] = useState([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");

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

  const shown = devices.filter((device) => {
    const matchesQuery = !query || `${device.sno} ${device.hostel_name} ${device.electrician_name} ${device.room_no}`.toLowerCase().includes(query.toLowerCase());
    const matchesStatus = !status || deviceDisplayStatus(device, inspections) === status;
    return matchesQuery && matchesStatus;
  });

  async function remove(device) {
    if (!window.confirm(`Delete ${device.sno} and its inspection history?`)) return;
    setBusy(device.sno);
    const { error: requestError } = await requireSupabase().from("devices").delete().eq("sno", device.sno);
    if (requestError) setError(requestError.message);
    else await load();
    setBusy("");
  }

  return (
    <main className="page">
      <PageHeading title="Device records" text={readOnly ? "Browse registered device installations." : "Search and manage registered devices."} action={!readOnly && <Link className="btn btn-primary" to="/fans/new">＋ Add device</Link>} />
      <ErrorNotice message={error} />
      <section className="card">
        <div className="card-head">
          <h2 className="card-title">{shown.length} record{shown.length === 1 ? "" : "s"}</h2>
          <div className="toolbar">
            <input className="input" style={{ width: 250 }} aria-label="Search serial, hostel, room, or electrician" placeholder="Search serial, hostel, room, or electrician" value={query} onChange={(event) => setQuery(event.target.value)} />
            <select className="select" style={{ width: 180 }} aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value)}>
              <option value="">All statuses</option>
              <option value="SAFE">OK</option>
              <option value="DUE">Inspection Due</option>
              <option value="UPCOMING">Upcoming</option>
              <option value="NEEDS_REPAIR">Needs replacement</option>
            </select>
          </div>
        </div>
        {loading ? <div className="empty">Loading device records…</div> : shown.length ? (
          <div className="table-wrap"><table className="records-table">
            <thead><tr><th>Serial no</th><th>Hostel</th><th>Room no</th><th>Electrician</th><th>Installed date</th><th>Status</th>{!readOnly && <th>Actions</th>}</tr></thead>
            <tbody>{shown.map((device) => (
              <tr key={device.sno}>
                <td className="serial">{device.sno}</td><td>{device.hostel_name}</td><td>{device.room_no}</td><td>{device.electrician_name}</td><td>{formatDate(device.fixed_date)}</td><td><Status value={deviceDisplayStatus(device, inspections)} /></td>
                {!readOnly && <td><div className="row-actions"><Link className="icon-btn" to={`/fans/${encodeURIComponent(device.sno)}/edit`} aria-label={`Edit ${device.sno}`}>✎</Link><button className="icon-btn delete-btn" aria-label={`Delete ${device.sno}`} disabled={busy === device.sno} onClick={() => remove(device)}><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg></button></div></td>}
              </tr>
            ))}</tbody>
          </table></div>
        ) : <Empty title="No matching devices" text={devices.length ? "Try another search or status filter." : "Add a device to begin tracking inspections."} />}
      </section>
    </main>
  );
}
