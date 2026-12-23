import { Navigate, Route, Routes } from "react-router-dom";
import { requireSupabase, supabaseConfigured } from "./lib/supabase.js";
import { AccessRequestsPage, Dashboard, DeviceForm, DeviceRecords, DuePage, HistoryPage, UpcomingInspectionsPage } from "./pages/index.js";
import { AppLayout } from "./components/AppLayout.jsx";
import { useAuth } from "./auth/AuthContext.jsx";
import { LoginPage } from "./pages/LoginPage.jsx";
import { Loading } from "./ui.jsx";

function RecordsRoute() {
  const { profile } = useAuth();
  return <DeviceRecords readOnly={profile.role === "viewer"} />;
}

function ProtectedRoute({ roles, children }) {
  const { user, profile, loading, profileError } = useAuth();
  if (loading) return <Loading />;
  if (!user) return <Navigate to="/login" replace />;
  if (profileError || !profile) return <main className="login-wrap"><section className="login-card"><div className="eyebrow">Account setup</div><h1>Role not assigned</h1><p>{profileError || "Your account does not have an application profile yet. Ask the main admin to assign your role in Supabase."}</p><button className="btn btn-light" onClick={() => requireSupabase().auth.signOut()}>Sign out</button></section></main>;
  if (profile.approval_status !== "approved") return <main className="login-wrap"><section className="login-card"><div className="eyebrow">Access request</div><h1>{profile.approval_status === "rejected" ? "Registration declined" : "Waiting for approval"}</h1><p>{profile.approval_status === "rejected" ? "The main admin declined this account request. Contact the admin if you believe this was a mistake." : "Your registration has been received. The main admin must approve your account before you can open the app."}</p><button className="btn btn-primary" onClick={() => requireSupabase().auth.signOut()}>Sign out</button></section></main>;
  if (!roles.includes(profile.role)) return <Navigate to={profile.role === "viewer" ? "/dashboard" : profile.role === "electrician" ? "/dashboard" : "/login"} replace />;
  return children;
}

export default function App() {
  if (!supabaseConfigured) return <main className="login-wrap"><section className="login-card"><div className="eyebrow">Setup needed</div><h1>Connect Supabase</h1><p>Create a local <code>.env</code> file with <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_PUBLISHABLE_KEY</code>, then restart the dev server.</p></section></main>;

  return <Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route element={<ProtectedRoute roles={["main_admin", "electrician", "viewer"]}><AppLayout /></ProtectedRoute>}>
      <Route index element={<Navigate to="/dashboard" replace />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/access-requests" element={<ProtectedRoute roles={["main_admin"]}><AccessRequestsPage /></ProtectedRoute>} />
      <Route path="/fans" element={<ProtectedRoute roles={["main_admin", "viewer"]}><RecordsRoute /></ProtectedRoute>} />
      <Route path="/fans/new" element={<ProtectedRoute roles={["main_admin"]}><DeviceForm /></ProtectedRoute>} />
      <Route path="/fans/:sno/edit" element={<ProtectedRoute roles={["main_admin"]}><DeviceForm edit /></ProtectedRoute>} />
      <Route path="/due" element={<ProtectedRoute roles={["main_admin", "electrician"]}><DuePage /></ProtectedRoute>} />
      <Route path="/upcoming" element={<ProtectedRoute roles={["main_admin", "electrician", "viewer"]}><UpcomingInspectionsPage /></ProtectedRoute>} />
      <Route path="/history" element={<ProtectedRoute roles={["main_admin", "electrician", "viewer"]}><HistoryPage /></ProtectedRoute>} />
    </Route>
    <Route path="*" element={<Navigate to="/dashboard" replace />} />
  </Routes>;
}
