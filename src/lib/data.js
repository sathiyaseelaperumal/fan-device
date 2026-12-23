export function dueDate(fan, inspections) {
  const latest = inspections
    .filter((item) => item.device_sno === fan.sno)
    .sort((a, b) => b.inspection_date.localeCompare(a.inspection_date) || b.id - a.id)[0];
  const date = new Date(`${latest?.inspection_date ?? fan.fixed_date}T00:00:00Z`);
  date.setUTCFullYear(date.getUTCFullYear() + 1);
  return date.toISOString().slice(0, 10);
}

export function formatDate(value) {
  return new Intl.DateTimeFormat("en", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" })
    .format(new Date(`${String(value).slice(0, 10)}T00:00:00Z`));
}

export function today() { return new Date().toISOString().slice(0, 10); }
export function isDue(date) { return date <= today(); }

export function deviceDisplayStatus(device, inspections = []) {
  if (device.after_one_year_status === "NEEDS_REPAIR") return "NEEDS_REPAIR";
  if (isDue(dueDate(device, inspections))) return "DUE";
  if (device.after_one_year_status === "SAFE") return "SAFE";
  return "UPCOMING";
}
