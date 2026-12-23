import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { requireSupabase } from "../lib/supabase.js";
import { deviceDisplayStatus, dueDate, formatDate } from "../lib/data.js";
import { Empty, ErrorNotice, PageHeading, Status } from "../ui.jsx";
import { useAuth } from "../auth/AuthContext.jsx";

function fail(error) {
  if (error) throw new Error(error.message || "Request failed.");
}

export function Dashboard() {
  const { profile } = useAuth();
  const [devices, setDevices] = useState([]);
  const [inspections, setInspections] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const sb = requireSupabase();
        const [deviceResult, inspectionResult] = await Promise.all([
          sb.from("devices").select("*").order("fixed_date", { ascending: false }),
          sb.from("device_inspection").select("*").order("inspection_date", { ascending: false }),
        ]);
        fail(deviceResult.error);
        fail(inspectionResult.error);
        if (active) {
          setDevices(deviceResult.data ?? []);
          setInspections(inspectionResult.data ?? []);
        }
      } catch (cause) {
        if (active) setError(cause.message);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const deviceRows = devices.map((device) => ({
    device,
    status: deviceDisplayStatus(device, inspections),
    date: dueDate(device, inspections),
  }));
  const count = (status) => deviceRows.filter((item) => item.status === status).length;
  const upcoming = deviceRows
    .filter((item) => item.status === "UPCOMING")
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3);

  return (
    <main className="page">
      <PageHeading title="Device Monitoring Dashboard" text="Monitor device installations, preventive checks, and replacement requirements." action={profile?.role === "main_admin" && <Link className="btn btn-primary" to="/fans/new">+ Add Device</Link>} />
      <ErrorNotice message={error} />
      {loading ? <div className="card empty">Loading device data…</div> : <>
        <section className="stats">
          <Metric title="Safety Device Installed Fans" value={devices.length} icon="◫"  />
          <Metric title="Preventive Check Completed Fans" value={count("SAFE")} icon="✓"  />
          <Metric title="Due for Preventive Checks" value={count("DUE")} icon="⚠" />
          <Metric title="Upcoming Preventive Checks" value={count("UPCOMING")} icon="◷"  />
          <Metric title="Devices Requiring Replacement" value={count("NEEDS_REPAIR")} icon="!"  />
        </section>

        <section className="grid-two">
          <div className="card">
            <div className="card-head"><h2 className="card-title">Recently Installed Devices</h2><Link className="text-link" to="/fans">All records →</Link></div>
            {devices.length ? <div className="table-wrap"><table className="dashboard-table">
              <thead><tr><th>Serial no</th><th>Hostel</th><th>Room</th><th>Electrician</th><th>Installed date</th></tr></thead>
              <tbody>{devices.slice(0, 4).map((device) => <tr key={device.sno}>
                <td className="serial">{device.sno}</td><td>{device.hostel_name}</td><td>{device.room_no}</td><td>{device.electrician_name}</td><td>{formatDate(device.fixed_date)}</td>
              </tr>)}</tbody>
            </table></div> : <Empty title="No devices added yet" text="Register a device to start tracking inspections." />}
          </div>

          <div className="card">
            <div className="card-head"><h2 className="card-title">Next inspections</h2><Link className="text-link" to="/upcoming">View upcoming →</Link></div>
            <div className="card-body">{upcoming.length ? <div className="due-list">{upcoming.map(({ device, date }) => (
              <div className="due-item" key={device.sno}>
                <div className="due-main"><strong>{device.sno} · {device.hostel_name} · Room {device.room_no}</strong><span>{device.electrician_name}</span></div>
                <span className="badge">{formatDate(date)}</span>
              </div>
            ))}</div> : <div className="empty">No upcoming inspections.</div>}</div>
          </div>
        </section>
      </>}
    </main>
  );
}

function Metric({ title, value, icon, note }) {
  return <article className="stat"><div className="stat-top"><span className="stat-label">{title}</span><span className="stat-icon" aria-hidden="true">{icon}</span></div><div className="stat-value">{value}</div><div className="stat-note">{note}</div></article>;
}
