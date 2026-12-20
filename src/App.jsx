import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { requireSupabase, supabase, supabaseConfigured } from "./lib/supabase.js";
import { Assistant } from "./components/Assistant.jsx";
import { Dashboard, DuePage, FanFormPage, FansPage, HistoryPage, LoginPage } from "./pages.jsx";
import { AppFrame, Loading } from "./ui.jsx";

export default function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!supabase) { setLoading(false); return; }
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (active) { setSession(data.session); setLoading(false); }
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (active) setSession(nextSession);
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  if (!supabaseConfigured) return <main className="login-wrap"><section className="login-card"><div className="eyebrow">Setup needed</div><h1>Connect Supabase</h1><p>Create a local <code>.env</code> file with <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_PUBLISHABLE_KEY</code>, then restart the dev server.</p></section></main>;
  if (loading) return <Loading />;

  return <Routes>
    <Route path="/login" element={session ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
    <Route element={session ? <AppFrame /> : <Navigate to="/login" replace />}>
      <Route index element={<Navigate to="/dashboard" replace />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/fans" element={<FansPage />} />
      <Route path="/fans/new" element={<FanFormPage />} />
      <Route path="/fans/:sno/edit" element={<FanFormPage edit />} />
      <Route path="/due" element={<DuePage />} />
      <Route path="/history" element={<HistoryPage />} />
    </Route>
    <Route path="*" element={<Navigate to={session ? "/dashboard" : "/login"} replace />} />
  </Routes>;
}
