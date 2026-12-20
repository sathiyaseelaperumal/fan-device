import { AppFrame } from "@/app/components/navigation";
import { Empty, Status } from "@/app/components/shared";
import { InspectionForm } from "@/app/components/fan-form";
import { formatDate, getDueDate, getFans, getInspections } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function DuePage() {
  const [fans, inspections] = await Promise.all([getFans(), getInspections()]);
  const today = new Date().toISOString().slice(0, 10);
  const due = fans.map((fan) => ({ fan, date: getDueDate(fan, inspections) })).filter((item) => item.date <= today).sort((a, b) => a.date.localeCompare(b.date));
  return <AppFrame title="Due inspections"><main className="page"><div className="page-heading"><div><div className="eyebrow">Annual safety checks</div><h1>Due inspections</h1><p>Record the result of each inspection to update fan status and save history.</p></div><span className="badge badge-pending">{due.length} due</span></div>
    <section className="card">{due.length ? <div className="table-wrap"><table><thead><tr><th>Serial</th><th>Room</th><th>Electrician</th><th>Due since</th><th>Current status</th><th>Record result</th></tr></thead><tbody>{due.map(({ fan, date }) => <tr key={fan.sno}><td className="serial">{fan.sno}</td><td>{fan.room_no}</td><td>{fan.electrician_name}</td><td>{formatDate(date)}</td><td><Status value={fan.after_one_year_status} /></td><td><InspectionForm sno={fan.sno} electrician={fan.electrician_name} /></td></tr>)}</tbody></table></div> : <Empty title="You’re up to date" text="No fans are due for inspection today." />}</section>
  </main></AppFrame>;
}
