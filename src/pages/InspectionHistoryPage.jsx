import { useEffect, useMemo, useState } from "react";
import { requireSupabase } from "../lib/supabase.js";
import { formatDate } from "../lib/data.js";
import { Empty, ErrorNotice, PageHeading, Status } from "../ui.jsx";

function fail(error) {
  if (error) throw new Error(error.message || "Request failed.");
}

export function HistoryPage() {
  const [fans, setFans] = useState([]);
  const [inspections, setInspections] = useState([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const sb = requireSupabase();
        const [fanResult, inspectionResult] = await Promise.all([
          sb.from("devices").select("*"),
          sb.from("device_inspection").select("*").order("inspection_date", { ascending: false }).order("id", { ascending: false }),
        ]);
        fail(fanResult.error);
        fail(inspectionResult.error);
        if (active) {
          setFans(fanResult.data ?? []);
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

  const fanMap = useMemo(() => new Map(fans.map((fan) => [fan.sno, fan])), [fans]);
  const rows = inspections.filter((item) => {
    const fan = fanMap.get(item.device_sno);
    const name = item.electrician_name ?? fan?.electrician_name ?? "";
    const searchable = `${item.device_sno} ${fan?.hostel_name ?? ""} ${name} ${fan?.room_no ?? ""}`.toLowerCase();
    return (!query || searchable.includes(query.toLowerCase())) && (!status || item.inspection_status === status);
  });

  return (
    <main className="page">
      <PageHeading title="Inspection history" text="Preventive Checks and Results" />
      <ErrorNotice message={error} />
      <section className="card">
        <div className="card-head">
          <h2 className="card-title">{loading ? "Loading" : `${rows.length} inspection${rows.length === 1 ? "" : "s"}`}</h2>
          <button className="btn btn-light" onClick={() => { setQuery(""); setStatus(""); }}>Clear filters</button>
        </div>
        <div className="toolbar filter-row history-filters">
          <input className="input" aria-label="Search serial, hostel, room, or electrician" placeholder="Serial, hostel, room, or electrician" value={query} onChange={(event) => setQuery(event.target.value)} />
          <select className="select" aria-label="Filter inspection result" value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="">All results</option>
            <option value="SAFE">OK</option>
            <option value="NEEDS_REPAIR">Needs replacement</option>
          </select>
        </div>
        {loading ? <div className="empty">Loading inspection history</div> : rows.length ? (
          <div className="table-wrap">
            <table className="history-table">
              <thead><tr><th>Date</th><th>Serial no</th><th>Hostel</th><th>Room</th><th>Electrician</th><th>Result</th></tr></thead>
              <tbody>{rows.map((item) => <tr key={item.id}>
                <td>{formatDate(item.inspection_date)}</td>
                <td className="serial">{item.device_sno}</td>
                <td>{fanMap.get(item.device_sno)?.hostel_name ?? "�"}</td>
                <td>{fanMap.get(item.device_sno)?.room_no ?? "�"}</td>
                <td>{item.electrician_name ?? fanMap.get(item.device_sno)?.electrician_name ?? "�"}</td>
                <td><Status value={item.inspection_status} /></td>
              </tr>)}</tbody>
            </table>
          </div>
        ) : <Empty title="No inspections found" text="Completed inspections will appear here." />}
      </section>
    </main>
  );
}
