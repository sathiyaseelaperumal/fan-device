import type { Fan, Inspection } from "@/lib/types";
import { createClient } from "@/lib/supabase/server";

export async function getFans(): Promise<Fan[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("fans").select("*").order("sno");
  if (error) throw new Error(`Could not load fan records: ${error.message}`);
  return (data ?? []) as Fan[];
}

export async function getInspections(): Promise<Inspection[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("fan_inspections").select("*").order("inspection_date", { ascending: false }).order("id", { ascending: false });
  if (error) throw new Error(`Could not load inspection history: ${error.message}`);
  return (data ?? []) as Inspection[];
}

export function getDueDate(fan: Fan, inspections: Inspection[]): string {
  const latest = inspections
    .filter((item) => item.fan_sno === fan.sno)
    .sort((a, b) => b.inspection_date.localeCompare(a.inspection_date) || b.id - a.id)[0];
  const date = new Date(`${latest?.inspection_date ?? fan.fixed_date}T00:00:00Z`);
  date.setUTCFullYear(date.getUTCFullYear() + 1);
  return date.toISOString().slice(0, 10);
}

export function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${value.slice(0, 10)}T00:00:00Z`));
}

export function isDue(date: string): boolean {
  return date <= new Date().toISOString().slice(0, 10);
}
