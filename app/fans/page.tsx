import Link from "next/link";
import { AppFrame } from "@/app/components/navigation";
import { Empty, Status } from "@/app/components/shared";
import { DeleteFanButton } from "@/app/components/fan-form";
import { getFans } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function FansPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  const params = await searchParams; const q = (params.q ?? "").trim().toLowerCase(); const status = params.status ?? "";
  const allFans = await getFans();
  const fans = allFans.filter((fan) => (!q || `${fan.sno} ${fan.electrician_name} ${fan.room_no}`.toLowerCase().includes(q)) && (!status || fan.after_one_year_status === status));
  return <AppFrame title="Fan records"><main className="page">
    <div className="page-heading"><div><div className="eyebrow">Inventory</div><h1>Fan records</h1><p>Search and manage registered ceiling fans.</p></div><Link className="btn btn-primary" href="/fans/new">＋ Add fan</Link></div>
    <section className="card"><div className="card-head"><h2 className="card-title">{fans.length} record{fans.length === 1 ? "" : "s"}</h2>
      <form className="toolbar" action="/fans"><input className="input" style={{ width: 220 }} name="q" aria-label="Search serial, room, or electrician" placeholder="Search records…" defaultValue={params.q} /><select className="select" style={{ width: 160 }} name="status" aria-label="Filter by status" defaultValue={status}><option value="">All statuses</option><option value="PENDING">Pending</option><option value="SAFE">Safe</option><option value="NEEDS_REPAIR">Needs repair</option></select><button className="btn btn-light">Filter</button></form>
    </div>
      {fans.length ? <div className="table-wrap"><table><thead><tr><th>Serial number</th><th>Room</th><th>Electrician</th><th>Installed</th><th>Inspection status</th><th>Actions</th></tr></thead><tbody>{fans.map((fan) => <tr key={fan.sno}><td className="serial">{fan.sno}</td><td>{fan.room_no}</td><td>{fan.electrician_name}</td><td>{fan.fixed_date}</td><td><Status value={fan.after_one_year_status} /></td><td><div className="row-actions"><Link className="icon-btn" href={`/fans/${encodeURIComponent(fan.sno)}/edit`} aria-label={`Edit ${fan.sno}`} title="Edit">✎</Link><DeleteFanButton sno={fan.sno} /></div></td></tr>)}</tbody></table></div> : <Empty title="No matching fans" text={allFans.length ? "Try another search or status filter." : "Add a fan to begin tracking inspections."} />}
    </section>
  </main></AppFrame>;
}
