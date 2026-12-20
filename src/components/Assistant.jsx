import { useState } from "react";
import { dueDate, isDue } from "../lib/data.js";
import { requireSupabase } from "../lib/supabase.js";

export function Assistant() {
  const [open, setOpen] = useState(false); const [value, setValue] = useState(""); const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState([{ from: "assistant", text: "Hello! Ask me about fan counts, due inspections, statuses, or a serial number." }]);
  async function send(event) {
    event.preventDefault(); const text = value.trim(); if (!text || busy) return;
    setMessages((current) => [...current, { from: "user", text }]); setValue(""); setBusy(true);
    try {
      const sb = requireSupabase();
      const [{ data: fans, error: fanError }, { data: inspections, error: inspectionError }] = await Promise.all([sb.from("fans").select("*"), sb.from("fan_inspections").select("*").order("inspection_date", { ascending: false })]);
      if (fanError) throw fanError; if (inspectionError) throw inspectionError;
      const question = text.toLowerCase(); const due = (fans ?? []).filter((fan) => isDue(dueDate(fan, inspections ?? [])));
      const serialFan = (fans ?? []).find((fan) => question.includes(fan.sno.toLowerCase()));
      let reply;
      if (/^(hi|hello|hey)[!. ]*$/.test(question)) reply = "Hello! Ask me about fan counts, due inspections, statuses, or a serial number.";
      else if (serialFan) reply = `Fan ${serialFan.sno}\nRoom: ${serialFan.room_no}\nElectrician: ${serialFan.electrician_name}\nStatus: ${serialFan.after_one_year_status.replaceAll("_", " ")}\nNext inspection due: ${dueDate(serialFan, inspections ?? [])}`;
      else if (question.includes("how many") || question.includes("total") || question.includes("count")) reply = `There are ${(fans ?? []).length} registered fans, ${due.length} due for inspection, and ${(inspections ?? []).length} completed inspections.`;
      else if (question.includes("due") || question.includes("overdue")) reply = due.length ? `Due for inspection: ${due.map((fan) => `${fan.sno} (due ${dueDate(fan, inspections ?? [])})`).join(", ")}` : "No fans are due for inspection.";
      else reply = "I can help with fan counts, due inspections, statuses, and serial numbers.";
      setMessages((current) => [...current, { from: "assistant", text: reply }]);
    } catch (cause) { setMessages((current) => [...current, { from: "assistant", text: cause.message || "The assistant could not connect right now." }]); }
    setBusy(false);
  }
  return <div className="assistant"><button className="assistant-toggle" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? "Close FanSafe assistant" : "Open FanSafe assistant"}>✦</button>{open && <section className="assistant-panel" aria-label="FanSafe assistant"><header><div><strong>FanSafe assistant</strong><span>Fan records and inspections</span></div><button className="assistant-close" onClick={() => setOpen(false)} aria-label="Close">×</button></header><div className="assistant-messages" aria-live="polite">{messages.map((item, index) => <div className={`assistant-bubble ${item.from}`} key={index}>{item.text}</div>)}</div><form onSubmit={send}><input value={value} onChange={(event) => setValue(event.target.value)} placeholder="Ask a question…" maxLength="300" aria-label="Question" /><button disabled={busy}>{busy ? "…" : "Send"}</button></form></section>}</div>;
}
