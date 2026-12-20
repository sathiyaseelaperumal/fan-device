import Link from "next/link";
import { AppFrame } from "@/app/components/navigation";
import { Empty, Status } from "@/app/components/shared";
import { formatDate, getDueDate, getFans, getInspections, isDue } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [fans, inspections] = await Promise.all([getFans(), getInspections()]);
  const today = new Date().toISOString().slice(0, 10);
  const due = fans.filter((fan) => isDue(getDueDate(fan, inspections)));
  const safe = fans.filter((fan) => fan.after_one_year_status === "SAFE").length;
  const repair = fans.filter((fan) => fan.after_one_year_status === "NEEDS_REPAIR").length;
  const pending = fans.filter((fan) => fan.after_one_year_status === "PENDING").length;
  const upcoming = fans.map((fan) => ({ fan, due: getDueDate(fan, inspections) })).filter((x) => x.due > today).sort((a, b) => a.due.localeCompare(b.due)).slice(0, 5);

  return <AppFrame title="Overview"><main className="page">
    <div className="page-heading"><div><div className="eyebrow">Safety overview</div><h1>Fan inspection dashboard</h1><p>Track installations, annual checks, and repair follow-ups.</p></div><Link className="btn btn-primary" href="/fans/new">＋ Add fan</Link></div>
    <section className="stats" aria-label="Fan summary">
      <Metric title="Registered fans" value={fans.length} icon="◫" note="All active records" />
      <Metric title="Safe" value={safe} icon="✓" note="Latest status" />
      <Metric title="Pending" value={pending} icon="◷" note="Awaiting inspection" />
      <Metric title="Due for inspection" value={due.length} icon="!" note={`${repair} currently need repair`} />
    </section>
    <section className="grid-two">
      <div className="card"><div className="card-head"><h2 className="card-title">Recently registered fans</h2><Link className="text-link" href="/fans">All records →</Link></div>
        {fans.length ? <div className="table-wrap"><table><thead><tr><th>Serial</th><th>Room</th><th>Electrician</th><th>Status</th></tr></thead><tbody>{fans.slice(0, 7).map((fan) => <tr key={fan.sno}><td className="serial">{fan.sno}</td><td>{fan.room_no}</td><td>{fan.electrician_name}</td><td><Status value={fan.after_one_year_status} /></td></tr>)}</tbody></table></div> : <Empty title="No fans added yet" text="Register a fan to start tracking inspections." />}
      </div>
      <div className="card"><div className="card-head"><h2 className="card-title">Next inspections</h2><Link className="text-link" href="/due">View due →</Link></div><div className="card-body">{upcoming.length ? <div className="due-list">{upcoming.map(({ fan, due: date }) => <div className="due-item" key={fan.sno}><div className="due-main"><strong>{fan.sno} · Room {fan.room_no}</strong><span>{fan.electrician_name}</span></div><span className="badge">{formatDate(date)}</span></div>)}</div> : <div className="empty">No upcoming inspections.</div>}</div></div>
    </section>
  </main></AppFrame>;
}

function Metric({ title, value, icon, note }: { title: string; value: number; icon: string; note: string }) { return <article className="stat"><div className="stat-top">{title}<span className="stat-icon">{icon}</span></div><div className="stat-value">{value}</div><div className="stat-note">{note}</div></article>; }
