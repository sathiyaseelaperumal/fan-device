
import { useState } from "react";
import { NavLink } from "react-router-dom";
import { Menu, X, History, UsersRound, LogOut } from "lucide-react";
import { requireSupabase } from "../lib/supabase.js";

const roleNames = {
  main_admin: "Admin",
  electrician: "Electrician",
  viewer: "Viewer",
};

export function Navbar({ role, name }) {
  const [busy, setBusy] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  async function signOut() {
    setBusy(true);
    await requireSupabase().auth.signOut();
  }

  return (
    <header className="topbar !bg-gradient-to-r !from-[#2f4f76] !to-[#293f60] !text-white !border-b-[#293f60] !shadow-[0_2px_8px_rgba(41,63,96,0.12)]">

      <img
        className="mobile-brand-mark"
        src="/images/w_newtomech.png"
        alt="Newtomech"
      />

      <div className="topbar-title !text-white">
        <span className="desktop-app-title">Ceiling Fan Safety Device</span>
        <span className="mobile-app-title">Safety Device</span>
      </div>

      <div className="auth-user">
        <span className="auth-user-name">
          {name || roleNames[role]}
        </span>

        <span className="auth-role-chip">
          {roleNames[role]}
        </span>

        <button
          className="btn btn-light signout-btn"
          type="button"
          onClick={signOut}
          disabled={busy}
        >
          {busy ? "Signing out…" : "Sign out"}
        </button>

        <button
          className="mobile-menu-btn"
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>

        {menuOpen && (
          <div className="mobile-dropdown">

            {role === "main_admin" && (
              <>
                <NavLink
                  to="/history"
                  className="mobile-dropdown-item"
                  onClick={() => setMenuOpen(false)}
                >
                  <History size={18} />
                  <span>History</span>
                </NavLink>

                <NavLink
                  to="/access-requests"
                  className="mobile-dropdown-item"
                  onClick={() => setMenuOpen(false)}
                >
                  <UsersRound size={18} />
                  <span>Access requests</span>
                </NavLink>

                <div className="mobile-dropdown-divider" />
              </>
            )}

            <button
              className="mobile-dropdown-item mobile-logout"
              type="button"
              onClick={signOut}
              disabled={busy}
            >
              <LogOut size={18} />
              <span>{busy ? "Signing out…" : "Sign out"}</span>
            </button>

          </div>
        )}
      </div>
    </header>
  );
}
