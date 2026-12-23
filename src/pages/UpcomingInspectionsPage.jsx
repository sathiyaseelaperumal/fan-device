import { useEffect, useState } from "react";
import { requireSupabase } from "../lib/supabase.js";
import { deviceDisplayStatus, dueDate, formatDate } from "../lib/data.js";
import { Empty, ErrorNotice, PageHeading } from "../ui.jsx";

export function UpcomingInspectionsPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const sb = requireSupabase();
        const [deviceResult, inspectionResult] = await Promise.all([
          sb.from("devices").select("*").order("sno"),
          sb.from("device_inspection").select("*").order("inspection_date", { ascending: false }),
        ]);
        if (deviceResult.error) throw deviceResult.error;
        if (inspectionResult.error) throw inspectionResult.error;
        const upcoming = (deviceResult.data ?? [])
          .map((device) => ({ device, date: dueDate(device, inspectionResult.data ?? []), status: deviceDisplayStatus(device, inspectionResult.data ?? []) }))
          .filter((item) => item.status === "UPCOMING")
          .sort((a, b) => a.date.localeCompare(b.date));
        if (active) setRows(upcoming);
      } catch (cause) {
        if (active) setError(cause.message || "Could not load upcoming inspections.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  return (
    <main className="page">
      <PageHeading  title="Upcoming inspections" text="See the next scheduled inspection date for each device that is not yet due." action={<span className="badge">{loading ? "Loading…" : `${rows.length} upcoming`}</span>} />
      <ErrorNotice message={error} />
      <section className="card">
        {loading ? <div className="empty">Loading upcoming inspections…</div> : rows.length ? (
          <div className="table-wrap">
            <table className="upcoming-table">
              <thead><tr><th>Serial no</th><th>Hostel</th><th>Room no</th><th>Electrician</th><th>inspection date</th></tr></thead>
              <tbody>{rows.map(({ device, date }) => (
                <tr key={device.sno}>
                  <td className="serial">{device.sno}</td>
                  <td>{device.hostel_name}</td>
                  <td>{device.room_no}</td>
                  <td>{device.electrician_name}</td>
                  <td>{formatDate(date)}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : <Empty title="No upcoming inspections" text="Future inspection dates will appear here. Devices already due are listed under Due checks." />}
      </section>
    </main>
  );
}
