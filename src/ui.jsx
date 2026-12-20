import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { requireSupabase } from "./lib/supabase.js";
import { Assistant } from "./components/Assistant.jsx";

const links = [["/dashboard", "Dashboard", "▦"], ["/fans/new", "Add fan", "+"], ["/fans", "Fan records", "◫"], ["/due", "Due checks", "◷"], ["/history", "History", "▤"]];

export function AppFrame() {
  const navigate = useNavigate(); const [busy, setBusy] = useState(false);
  async function signOut() { setBusy(true); await requireSupabase().auth.signOut(); navigate("/login", { replace: true }); setBusy(false); }
  return <div className="app-shell"><aside className="sidebar">
    <a className="brand" href="/dashboard"><img src="/images/newtomech_rb.png" alt="Newtomech" /></a>
    <nav className="nav-list" aria-label="Main navigation">{links.map(([to, label, icon]) => <NavLink key={to} to={to} className={({ isActive }) => `nav-item${isActive ? " active" : ""}`}><span className="nav-ico" aria-hidden="true">{icon}</span><span>{label}</span></NavLink>)}</nav>
    <div className="sidebar-foot">Ceiling Fan Safety Management</div>
  </aside><div className="main-area"><header className="topbar"><div className="topbar-title">FanSafe</div><div className="topbar-right"><span className="topbar-label">Safety operations</span><span className="user-dot">FS</span><button className="btn btn-light" onClick={signOut} disabled={busy}>{busy ? "Signing out…" : "Sign out"}</button></div></header><Outlet /><Assistant /></div></div>;
}

export function PageHeading({ eyebrow, title, text, action }) { return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{text && <p>{text}</p>}</div>{action}</div>; }
export function Status({ value }) { const cls = value === "SAFE" ? "badge-safe" : value === "NEEDS_REPAIR" ? "badge-repair" : "badge-pending"; return <span className={`badge ${cls}`}>{String(value).replaceAll("_", " ")}</span>; }
export function Empty({ title, text }) { return <div className="empty"><strong>{title}</strong>{text}</div>; }
export function Loading() { return <main className="login-wrap"><div className="loading-indicator" role="status">Loading FanSafe…</div></main>; }
export function ErrorNotice({ message }) { return message ? <div className="alert" role="alert">{message}</div> : null; }
