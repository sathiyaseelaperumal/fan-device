import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

type Context = { params: Promise<{ sno: string }> };

export async function PATCH(request: Request, context: Context) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  try {
    const { sno: rawSno } = await context.params;
    const sno = decodeURIComponent(rawSno).trim().toUpperCase();
    const body = await request.json();
    const electrician_name = String(body.electrician_name ?? "").trim();
    const fixed_date = String(body.fixed_date ?? "");
    const room_no = String(body.room_no ?? "").trim();
    if (!electrician_name || electrician_name.length > 100 || !room_no || room_no.length > 50) return NextResponse.json({ error: "Enter a valid electrician name and room number." }, { status: 400 });
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fixed_date) || fixed_date > new Date().toISOString().slice(0, 10)) return NextResponse.json({ error: "Enter a valid installation date that is not in the future." }, { status: 400 });
    const { error } = await supabase.from("fans").update({ electrician_name, fixed_date, room_no }).eq("sno", sno);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
}

export async function DELETE(_request: Request, context: Context) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const { sno } = await context.params;
  const { error } = await supabase.from("fans").delete().eq("sno", decodeURIComponent(sno).trim().toUpperCase());
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
