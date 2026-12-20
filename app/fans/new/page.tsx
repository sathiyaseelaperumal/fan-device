import Link from "next/link";
import { AppFrame } from "@/app/components/navigation";
import { FanForm } from "@/app/components/fan-form";

export default function NewFanPage() {
  return <AppFrame title="Add fan"><main className="page"><div className="page-heading"><div><div className="eyebrow">Fan inventory</div><h1>Register a fan</h1><p>Add the installation information for a ceiling fan.</p></div><Link className="btn btn-light" href="/fans">Back to records</Link></div><FanForm /></main></AppFrame>;
}
