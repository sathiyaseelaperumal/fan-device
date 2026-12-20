import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  try {
    const body = await request.json();
    const sno = String(body.sno ?? "").trim().toUpperCase();
    const electrician_name = String(body.electrician_name ?? "").trim();
    const fixed_date = String(body.fixed_date ?? "");
    const room_no = String(body.room_no ?? "").trim();
    if (!/^[A-Z0-9-]{1,20}$/.test(sno)) return NextResponse.json({ error: "Serial number must use up to 20 letters, numbers, or hyphens." }, { status: 400 });
    if (!electrician_name || electrician_name.length > 100 || !room_no || room_no.length > 50) return NextResponse.json({ error: "Enter a valid electrician name and room number." }, { status: 400 });
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fixed_date) || fixed_date > new Date().toISOString().slice(0, 10)) return NextResponse.json({ error: "Enter a valid installation date that is not in the future." }, { status: 400 });
    const { error } = await supabase.from("fans").insert({ sno, electrician_name, fixed_date, room_no, after_one_year_status: "PENDING" });
    if (error) return NextResponse.json({ error: error.code === "23505" ? "That serial number already exists." : error.message }, { status: 400 });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
}
