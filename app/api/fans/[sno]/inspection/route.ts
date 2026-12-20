import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

type Context = { params: Promise<{ sno: string }> };

export async function POST(request: Request, context: Context) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  try {
    const { sno } = await context.params;
    const body = await request.json();
    const status = String(body.status ?? "");
    const electrician = String(body.electrician_name ?? "").trim();
    const remarks = String(body.remarks ?? "").trim();
    if (!["SAFE", "NEEDS_REPAIR"].includes(status)) return NextResponse.json({ error: "Choose a valid inspection result." }, { status: 400 });
    if (remarks.length > 500) return NextResponse.json({ error: "Remarks must be 500 characters or fewer." }, { status: 400 });
    const { error } = await supabase.rpc("record_fan_inspection", {
      p_fan_sno: decodeURIComponent(sno).trim().toUpperCase(),
      p_inspection_status: status,
      p_electrician_name: electrician || null,
      p_remarks: remarks || null,
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
}
