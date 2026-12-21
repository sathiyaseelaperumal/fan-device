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
  return <div className="assistant">
    <button className={"assistant-toggle" + (open ? " is-open" : "")} onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? "Close FanSafe assistant" : "Open FanSafe assistant"}>
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">{open ? <path d="m6 6 12 12M18 6 6 18" /> : <><path d="M4.75 5.75A2.75 2.75 0 0 1 7.5 3h9A2.75 2.75 0 0 1 19.25 5.75v6.5A2.75 2.75 0 0 1 16.5 15h-5.25l-4.5 3v-3.2a2.75 2.75 0 0 1-2-2.55v-6.5Z" /><path d="M8 8.75h8M8 11.75h5" /></>}</svg>
    </button>
    {open && <section className="assistant-panel" aria-label="FanSafe assistant">
      <header><div className="assistant-heading"><span className="assistant-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v6a2.5 2.5 0 0 1-2.5 2.5H11l-4 3v-3.2A2.5 2.5 0 0 1 5 12.5v-6Z"/><path d="M8 8.5h8M8 11.5h5"/></svg></span><div><strong>FanSafe assistant</strong><span>Ready to help with inspections</span></div></div><button className="assistant-close" onClick={() => setOpen(false)} aria-label="Close assistant"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg></button></header>
      <div className="assistant-messages" aria-live="polite">{messages.map((item, index) => <div className={"assistant-bubble " + (item.from === "assistant" ? "bot" : "user")} key={index}>{item.text}</div>)}{busy && <div className="assistant-bubble bot typing" role="status" aria-label="Assistant is typing"><i /><i /><i /></div>}</div>
      <form onSubmit={send}><input value={value} onChange={(event) => setValue(event.target.value)} placeholder="Ask about fans or inspections" maxLength="300" aria-label="Question" /><button disabled={busy || !value.trim()} aria-label="Send message"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m4 11 16-7-6.5 16-2.2-6.3L4 11Z"/><path d="m11.3 13.7 4-4"/></svg></button></form>
    </section>}
  </div>;
}
