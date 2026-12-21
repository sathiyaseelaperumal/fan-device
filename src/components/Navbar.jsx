import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { requireSupabase } from "../lib/supabase.js";

export function Navbar() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  async function signOut() {
    setBusy(true);
    await requireSupabase().auth.signOut();
    navigate("/login", { replace: true });
    setBusy(false);
  }
  return <header className="topbar !bg-gradient-to-r !from-[#2f4f76] !to-[#293f60] !text-white !border-b-[#293f60] !shadow-[0_2px_8px_rgba(41,63,96,0.12)]">
    <img className="mobile-brand-mark" src="/images/w_newtomech.png" alt="Newtomech" />
    <div className="topbar-title !text-white"><span className="desktop-app-title">Ceiling Fan Safety Device</span><span className="mobile-app-title">FanSafe</span></div>
    <div className="topbar-right !text-blue-100"><span className="user-dot">FS</span><button className="btn btn-light" onClick={signOut} disabled={busy}>{busy ? "Signing out…" : "Sign out"}</button></div>
  </header>;
}
