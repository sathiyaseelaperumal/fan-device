
import { NavLink, useLocation } from "react-router-dom";
import { UsersRound } from "lucide-react";

const links = [
  ["/dashboard", "Dashboard", "▦", ["main_admin", "electrician", "viewer"]],
  ["/fans/new", "Add Device Installation", "+", ["main_admin"]],
  ["/fans", "Installation Records", "◫", ["main_admin", "viewer"]],
  ["/due", "Due checks", "⚠", ["main_admin", "electrician"]],
  ["/upcoming", "Upcoming checks", "◷", ["main_admin", "electrician", "viewer"]],
  ["/history", "History", "▤", ["main_admin", "electrician", "viewer"]],
  ["/access-requests", "Access requests", <UsersRound size={19} strokeWidth={2} />, ["main_admin"]],
];

export function Sidebar({ role }) {
  const location = useLocation();

  return (
    <aside className="sidebar !bg-gradient-to-b !from-[#2f4f76] !to-[#293f60] !text-white !border-r-[#293f60] !shadow-[5px_0_24px_rgba(41,63,96,0.18)] animate-sidebar-in">

      <NavLink
        className="brand"
        to="/dashboard"
        aria-label="Device safety dashboard"
      >
        <img src="/images/w_newtomech.png" alt="Newtomech" />
      </NavLink>

      <nav className="nav-list" aria-label="Main navigation">
        {links
          .filter(([, , , allowed]) => allowed.includes(role))
          .map(([to, label, icon]) => {

            // Keep Admin's existing mobile navigation unchanged.
            // History and Access requests stay in Admin's hamburger menu.
            const hideOnMobile =
              role === "main_admin" &&
              (to === "/history" || to === "/access-requests");

            const selected =
              location.pathname === to ||
              (to === "/fans" &&
                location.pathname.startsWith("/fans/") &&
                location.pathname !== "/fans/new");

            return (
              <NavLink
                key={to}
                to={to}
                end
                className={`nav-item ${
                  hideOnMobile ? "mobile-nav-hidden" : ""
                } !text-blue-50 hover:!bg-white/10 hover:!text-white transition-colors duration-200 ${
                  selected
                    ? "active !bg-white/15 !text-white !border-transparent !shadow-none"
                    : ""
                }`}
                aria-current={selected ? "page" : undefined}
              >
                <span className="nav-ico" aria-hidden="true">
                  {icon}
                </span>
                <span>{label}</span>
              </NavLink>
            );
          })}
      </nav>

      <div className="sidebar-foot">
        Ceiling Fan Safety Device
      </div>
    </aside>
  );
}
