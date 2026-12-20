export function Status({ value }: { value: string }) {
  const cls = value === "SAFE" ? "badge-safe" : value === "NEEDS_REPAIR" ? "badge-repair" : "badge-pending";
  return <span className={`badge ${cls}`}>{value.replaceAll("_", " ")}</span>;
}

export function Empty({ title, text }: { title: string; text: string }) {
  return <div className="empty"><strong>{title}</strong>{text}</div>;
}
