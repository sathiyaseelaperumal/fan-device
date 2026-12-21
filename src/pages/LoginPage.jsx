import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { requireSupabase } from "../lib/supabase.js";
import { ErrorNotice } from "../ui.jsx";

export function LoginPage() {
  const navigate = useNavigate(); const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError("");
    try { const { error: authError } = await requireSupabase().auth.signInWithPassword({ email, password }); fail(authError); navigate("/dashboard", { replace: true }); }
    catch (cause) { setError(cause.message || "Sign in failed."); }
    setBusy(false);
  }
  return <main className="login-wrap"><section className="login-card"><img src="/images/newtomech_rb.png" alt="Newtomech" className="login-logo" /><div className="eyebrow">Fan safety management</div><h1>Welcome back</h1><p>Sign in with the admin account created in Supabase.</p><form className="login-form" onSubmit={submit}><ErrorNotice message={error} /><div className="field"><label htmlFor="email">Email</label><input className="input" id="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required /></div><div className="field"><label htmlFor="password">Password</label><input className="input" id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></div><button className="btn btn-primary" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button></form></section></main>;
}

