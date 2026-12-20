"use client";

import { useState, type FormEvent } from "react";

type Message = { from: "assistant" | "user"; text: string };

export function Assistant() {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<Message[]>([{ from: "assistant", text: "Hello! Ask me about fan counts, due inspections, statuses, or a serial number." }]);
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const text = value.trim(); if (!text || busy) return;
    setMessages((current) => [...current, { from: "user", text }]); setValue(""); setBusy(true);
    try {
      const response = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: text }) });
      const body = await response.json(); setMessages((current) => [...current, { from: "assistant", text: body.reply ?? body.error ?? "No reply." }]);
    } catch { setMessages((current) => [...current, { from: "assistant", text: "The assistant could not connect right now." }]); }
    setBusy(false);
  }
  return <div className="assistant"><button className="assistant-toggle" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? "Close FanSafe assistant" : "Open FanSafe assistant"}>✦</button>{open && <section className="assistant-panel" aria-label="FanSafe assistant"><header><div><strong>FanSafe assistant</strong><span>Fan records and inspections</span></div><button className="assistant-close" onClick={() => setOpen(false)} aria-label="Close">×</button></header><div className="assistant-messages" aria-live="polite">{messages.map((item, i) => <div className={`assistant-bubble ${item.from}`} key={i}>{item.text}</div>)}</div><form onSubmit={send}><input value={value} onChange={(e) => setValue(e.target.value)} placeholder="Ask a question…" maxLength={300} aria-label="Question" /><button disabled={busy}>Send</button></form></section>}</div>;
}
