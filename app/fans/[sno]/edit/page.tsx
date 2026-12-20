import Link from "next/link";
import { notFound } from "next/navigation";
import { AppFrame } from "@/app/components/navigation";
import { FanForm } from "@/app/components/fan-form";
import { createClient } from "@/lib/supabase/server";
import type { Fan } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function EditFanPage({ params }: { params: Promise<{ sno: string }> }) {
  const { sno } = await params; const supabase = await createClient();
  const { data, error } = await supabase.from("fans").select("*").eq("sno", decodeURIComponent(sno).toUpperCase()).maybeSingle();
  if (error) throw new Error(error.message); if (!data) notFound();
  return <AppFrame title="Edit fan"><main className="page"><div className="page-heading"><div><div className="eyebrow">Fan inventory</div><h1>Edit {data.sno}</h1><p>Update installation details. Inspection status is managed by inspection records.</p></div><Link className="btn btn-light" href="/fans">Back to records</Link></div><FanForm fan={data as Fan} /></main></AppFrame>;
}
