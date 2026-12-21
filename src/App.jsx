import { Navigate, Route, Routes } from "react-router-dom";
import { supabaseConfigured } from "./lib/supabase.js";
import { Dashboard, DuePage, FanFormPage, FansPage, HistoryPage } from "./pages/index.js";
import { AppLayout } from "./components/AppLayout.jsx";

export default function App() {
  if (!supabaseConfigured) return <main className="login-wrap"><section className="login-card"><div className="eyebrow">Setup needed</div><h1>Connect Supabase</h1><p>Create a local <code>.env</code> file with <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_PUBLISHABLE_KEY</code>, then restart the dev server.</p></section></main>;

  return <Routes>
    <Route element={<AppLayout />}>
      <Route index element={<Navigate to="/dashboard" replace />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/fans" element={<FansPage />} />
      <Route path="/fans/new" element={<FanFormPage />} />
      <Route path="/fans/:sno/edit" element={<FanFormPage edit />} />
      <Route path="/due" element={<DuePage />} />
      <Route path="/history" element={<HistoryPage />} />
      <Route path="/login" element={<Navigate to="/dashboard" replace />} />
    </Route>
    <Route path="*" element={<Navigate to="/dashboard" replace />} />
  </Routes>;
}
