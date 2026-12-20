"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { Fan } from "@/lib/types";

export function FanForm({ fan }: { fan?: Fan }) {
  const router = useRouter();
  const editing = Boolean(fan);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    try {
      const response = await fetch(editing ? `/api/fans/${encodeURIComponent(fan!.sno)}` : "/api/fans", {
        method: editing ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not save fan record.");
      router.push("/fans"); router.refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not save fan record."); setBusy(false); }
  }

  return <form className="card form-card" onSubmit={submit}>
    {error && <div className="alert" role="alert">{error}</div>}
    <div className="form-grid">
      <div className="field"><label htmlFor="sno">Fan serial number</label><input className="input" id="sno" name="sno" defaultValue={fan?.sno ?? ""} maxLength={20} pattern="[A-Za-z0-9-]+" required readOnly={editing} /></div>
      <div className="field"><label htmlFor="electrician_name">Electrician name</label><input className="input" id="electrician_name" name="electrician_name" defaultValue={fan?.electrician_name ?? ""} maxLength={100} required /></div>
      <div className="field"><label htmlFor="fixed_date">Fan installation date</label><input className="input" id="fixed_date" name="fixed_date" type="date" defaultValue={fan?.fixed_date ?? ""} max={new Date().toISOString().slice(0, 10)} required /></div>
      <div className="field"><label htmlFor="room_no">Room number</label><input className="input" id="room_no" name="room_no" defaultValue={fan?.room_no ?? ""} maxLength={50} required /></div>
    </div>
    <div className="form-actions"><button className="btn btn-light" type="button" onClick={() => router.back()}>Cancel</button><button className="btn btn-primary" disabled={busy}>{busy ? "Saving…" : editing ? "Save changes" : "Add fan"}</button></div>
  </form>;
}

export function DeleteFanButton({ sno }: { sno: string }) {
  const router = useRouter(); const [busy, setBusy] = useState(false);
  async function remove() {
    if (!window.confirm(`Delete fan ${sno} and its inspection history?`)) return;
    setBusy(true);
    const response = await fetch(`/api/fans/${encodeURIComponent(sno)}`, { method: "DELETE" });
    if (response.ok) router.refresh(); else { const body = await response.json(); window.alert(body.error ?? "Delete failed."); }
    setBusy(false);
  }
  return <button className="icon-btn" type="button" aria-label={`Delete ${sno}`} title="Delete fan" disabled={busy} onClick={remove}>⌫</button>;
}

export function InspectionForm({ sno, electrician }: { sno: string; electrician: string }) {
  const router = useRouter(); const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    try {
      const response = await fetch(`/api/fans/${encodeURIComponent(sno)}/inspection`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
      const result = await response.json(); if (!response.ok) throw new Error(result.error ?? "Could not record inspection.");
      router.refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not record inspection."); }
    setBusy(false);
  }
  return <form className="inspect-form" onSubmit={submit}>
    {error && <span className="error-text">{error}</span>}
    <select className="select" name="status" aria-label={`Inspection status for ${sno}`} defaultValue="SAFE"><option value="SAFE">Safe</option><option value="NEEDS_REPAIR">Needs repair</option></select>
    <input type="hidden" name="electrician_name" value={electrician} />
    <input className="input" name="remarks" maxLength={500} placeholder="Remarks (optional)" aria-label="Inspection remarks" />
    <button className="btn btn-primary" disabled={busy}>{busy ? "Saving…" : "Record"}</button>
  </form>;
}
