import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getDueDate, isDue } from "@/lib/data";
import type { Fan, Inspection } from "@/lib/types";

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  try {
    const { message } = await request.json();
    const question = String(message ?? "").trim().toLowerCase();
    if (!question) return NextResponse.json({ reply: "Type a question about fans or inspections." }, { status: 400 });
    const [{ data: fansData, error: fansError }, { data: inspectionsData, error: inspectionsError }] = await Promise.all([
      supabase.from("fans").select("*"), supabase.from("fan_inspections").select("*").order("inspection_date", { ascending: false }),
    ]);
    if (fansError || inspectionsError) throw fansError ?? inspectionsError;
    const fans = (fansData ?? []) as Fan[]; const inspections = (inspectionsData ?? []) as Inspection[];
    const fan = fans.find((item) => question.includes(item.sno.toLowerCase()));
    if (/^(hi|hello|hey)[!. ]*$/.test(question)) return NextResponse.json({ reply: "Hello! Ask me about fan counts, due inspections, statuses, or a fan serial number." });
    if (fan) return NextResponse.json({ reply: `Fan ${fan.sno}\nRoom: ${fan.room_no}\nElectrician: ${fan.electrician_name}\nStatus: ${fan.after_one_year_status.replaceAll("_", " ")}\nNext inspection due: ${getDueDate(fan, inspections)}` });
    const due = fans.filter((item) => isDue(getDueDate(item, inspections)));
    if (question.includes("how many") || question.includes("total") || question.includes("count")) return NextResponse.json({ reply: `There are ${fans.length} registered fans, ${due.length} due for inspection, and ${inspections.length} completed inspections.` });
    if (question.includes("due") || question.includes("overdue")) return NextResponse.json({ reply: due.length ? `Due for inspection: ${due.map((item) => `${item.sno} (due ${getDueDate(item, inspections)})`).join(", ")}` : "No fans are due for inspection." });
    return NextResponse.json({ reply: "I can help with fan counts, due inspections, statuses, and serial numbers." });
  } catch (cause) {
    return NextResponse.json({ error: cause instanceof Error ? cause.message : "Could not answer that question." }, { status: 400 });
  }
}
