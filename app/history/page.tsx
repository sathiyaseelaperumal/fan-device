import Link from "next/link";
import { AppFrame } from "@/app/components/navigation";
import { Empty, Status } from "@/app/components/shared";
import { formatDate, getFans, getInspections } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function HistoryPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; from?: string; to?: string }> }) {
  const params = await searchParams; const q = (params.q ?? "").trim().toLowerCase();
  const [fans, all] = await Promise.all([getFans(), getInspections()]);
  const fanMap = new Map(fans.map((fan) => [fan.sno, fan]));
  const rows = all.filter((item) => {
    const fan = fanMap.get(item.fan_sno); const name = item.electrician_name ?? fan?.electrician_name ?? "";
    return (!q || `${item.fan_sno} ${name} ${fan?.room_no ?? ""}`.toLowerCase().includes(q)) && (!params.status || item.inspection_status === params.status) && (!params.from || item.inspection_date >= params.from) && (!params.to || item.inspection_date <= params.to);
  });
  return <AppFrame title="Inspection history"><main className="page"><div className="page-heading"><div><div className="eyebrow">Completed checks</div><h1>Inspection history</h1><p>Review completed safety checks and their outcomes.</p></div></div>
    <section className="card"><div className="card-head"><h2 className="card-title">{rows.length} inspection{rows.length === 1 ? "" : "s"}</h2><Link className="btn btn-light" href="/history">Clear filters</Link></div>
      <form className="toolbar filter-row" action="/history"><input className="input" name="q" placeholder="Serial, room, or electrician" defaultValue={params.q} /><select className="select" name="status" defaultValue={params.status ?? ""}><option value="">All results</option><option value="SAFE">Safe</option><option value="NEEDS_REPAIR">Needs repair</option></select><label className="field compact"><span>From</span><input className="input" type="date" name="from" defaultValue={params.from} /></label><label className="field compact"><span>To</span><input className="input" type="date" name="to" defaultValue={params.to} /></label><button className="btn btn-primary">Apply</button></form>
      {rows.length ? <div className="table-wrap"><table><thead><tr><th>Date</th><th>Serial</th><th>Room</th><th>Electrician</th><th>Result</th><th>Remarks</th></tr></thead><tbody>{rows.map((item) => <tr key={item.id}><td>{formatDate(item.inspection_date)}</td><td className="serial">{item.fan_sno}</td><td>{fanMap.get(item.fan_sno)?.room_no ?? "—"}</td><td>{item.electrician_name ?? fanMap.get(item.fan_sno)?.electrician_name ?? "—"}</td><td><Status value={item.inspection_status} /></td><td>{item.remarks || "—"}</td></tr>)}</tbody></table></div> : <Empty title="No inspections found" text="Completed inspections will appear here." />}
    </section>
  </main></AppFrame>;
}
