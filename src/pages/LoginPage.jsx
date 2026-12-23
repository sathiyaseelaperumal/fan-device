import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { requireSupabase } from "../lib/supabase.js";
import { useAuth } from "../auth/AuthContext.jsx";
import { ErrorNotice } from "../ui.jsx";
import { ShieldCheck, Wrench, Eye } from "lucide-react";

const roles = [
  { id: "main_admin", title: "Admin", detail: "Manage devices, inspections, and staff access.",     icon: <ShieldCheck size={23} strokeWidth={1.8} /> },
  { id: "electrician", title: "Electrician", detail: "Record inspection results and view device schedules.",  icon: <Wrench size={23} strokeWidth={1.8} />, signup: true },
  { id: "viewer", title: "Viewer", detail: "View device records, upcoming checks, and history.",  icon: <Eye size={23} strokeWidth={1.8} />, signup: true },
];

const authRedirectBase = (import.meta.env.VITE_AUTH_REDIRECT_URL || window.location.origin).replace(/\/+$/, "");

export function LoginPage() {
  const navigate = useNavigate();
  const { user, profile, loading: authLoading } = useAuth();
  const [role, setRole] = useState(null);
  const [register, setRegister] = useState(false);
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user && profile && !authLoading) navigate("/dashboard", { replace: true });
  }, [user, profile, authLoading, navigate]);

  async function submit(event) {
    event.preventDefault();
    setBusy(true); setError(""); setNotice("");
    const sb = requireSupabase();
    try {
      if (register) {
        const { data, error: authError } = await sb.auth.signUp({
          email: email.trim(), password,
          options: {
            data: { full_name: fullName.trim(), mobile_number: mobile.trim(), role },
            emailRedirectTo: `${authRedirectBase}/login`,
          },
        });
        if (authError) throw authError;
        if (data.session) await sb.auth.signOut();
        if (!data.session) {
          setNotice("Registration received. Confirm your email if asked, then wait for the main admin to approve your account before signing in.");
        } else {
          setNotice("Registration received. Wait for the main admin to approve your account before signing in.");
        }
        setRegister(false);
      } else {
        const { data, error: authError } = await sb.auth.signInWithPassword({ email: email.trim(), password });
        if (authError) throw authError;
        const { data: profile, error: profileError } = await sb.from("user_profiles").select("role, approval_status").eq("id", data.user.id).maybeSingle();
        if (profileError) throw profileError;
        if (!profile || profile.role !== role) {
          await sb.auth.signOut();
          throw new Error(`This account is not registered as ${roles.find((item) => item.id === role)?.title}. Choose the matching login option.`);
        }
        if (profile.approval_status !== "approved") {
          await sb.auth.signOut();
          throw new Error(profile.approval_status === "rejected" ? "The main admin declined this registration. Contact the admin if you think this is a mistake." : "Your account is waiting for main admin approval. Please try signing in after it is approved.");
        }
        navigate("/dashboard", { replace: true });
      }
    } catch (cause) {
      setError(cause.message || (register ? "Registration failed." : "Sign in failed."));
    } finally { setBusy(false); }
  }

  function choose(nextRole) {
    setRole(nextRole); setRegister(false); setError(""); setNotice("");
  }

  return <main className="auth-page">
    <section className="auth-panel">
      <div className="auth-brand"><img src="/images/w_newtomech.png" alt="Newtomech" /><span>Ceiling Fan Safety Device</span></div>
      <div className="auth-intro"><h1>{role ? `${register ? "Create" : "Sign in to"} ${roles.find((item) => item.id === role)?.title} account` : "Choose your access"}</h1><p>{role ? "Use your registered email and password to continue." : "Choose the account type that matches your work."}</p></div>
      {!role ? <div className="role-choices">{roles.map((item) => <button type="button" className="role-choice" key={item.id} onClick={() => choose(item.id)}><span className="role-icon" aria-hidden="true">{item.icon}</span><span className="role-copy"><strong>{item.title}</strong><small>{item.detail}</small></span><span className="role-arrow" aria-hidden="true">→</span></button>)}</div> : <form className="login-form auth-form" onSubmit={submit}>
        <ErrorNotice message={error} />
        {notice && <div className="auth-notice" role="status">{notice}</div>}
        {register && <>
          <div className="field"><label htmlFor="full-name">Full name</label><input className="input" id="full-name" autoComplete="name" value={fullName} onChange={(event) => setFullName(event.target.value)} maxLength={100} required /></div>
          <div className="field"><label htmlFor="mobile">Mobile number</label><input className="input" id="mobile" type="tel" autoComplete="tel" value={mobile} onChange={(event) => setMobile(event.target.value)} maxLength={30} required /></div>
        </>}
        <div className="field"><label htmlFor="email">Email</label><input className="input" id="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></div>
        <div className="field"><label htmlFor="password">Password</label><input className="input" id="password" type="password" autoComplete={register ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} minLength={6} required /></div>
        <button className="btn btn-primary" disabled={busy}>{busy ? "Please wait…" : register ? "Register account" : "Sign in"}</button>
        {roles.find((item) => item.id === role)?.signup && <button type="button" className="auth-switch" onClick={() => { setRegister((value) => !value); setError(""); setNotice(""); }}>{register ? "Already registered? Sign in" : "New here? Register your account"}</button>}
        <button type="button" className="auth-back" onClick={() => { setRole(null); setRegister(false); setError(""); setNotice(""); }}>← Choose another account type</button>
      </form>}
      <div className="auth-foot">Your account role controls which pages and actions are available.</div>
    </section>
  </main>;
}
