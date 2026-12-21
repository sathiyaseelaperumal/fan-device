import { NavLink, useLocation } from "react-router-dom";

const links = [["/dashboard", "Dashboard", "▦"], ["/fans/new", "Add  fan", "+"], ["/fans", "Fan records", "◫"], ["/due", "Due checks", "◷"], ["/history", " History", "▤"]];

export function Sidebar() {
  const location = useLocation();
  return <aside className="sidebar !bg-gradient-to-b !from-[#2f4f76] !to-[#293f60] !text-white !border-r-[#293f60] !shadow-[5px_0_24px_rgba(41,63,96,0.18)] animate-sidebar-in">
    <NavLink className="brand" to="/dashboard" aria-label="FanSafe dashboard"><img src="/images/w_newtomech.png" alt="Newtomech" /></NavLink>
    <nav className="nav-list" aria-label="Main navigation">{links.map(([to, label, icon]) => {
      const selected = location.pathname === to || (to === "/fans" && location.pathname.startsWith("/fans/") && location.pathname !== "/fans/new");
      return <NavLink key={to} to={to} end className={`nav-item !text-blue-50 hover:!bg-white/10 hover:!text-white transition-colors duration-200 ${selected ? "active !bg-white/15 !text-white !border-transparent !shadow-none" : ""}`} aria-current={selected ? "page" : undefined}><span className="nav-ico" aria-hidden="true">{icon}</span><span>{label}</span></NavLink>;
    })}</nav>
    <div className="sidebar-foot">Ceiling Fan Safety Management</div>
  </aside>;
}
