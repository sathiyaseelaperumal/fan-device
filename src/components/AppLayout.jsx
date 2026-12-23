import { Outlet } from "react-router-dom";
import { Navbar } from "./Navbar.jsx";
import { Sidebar } from "./Sidebar.jsx";
import { useAuth } from "../auth/AuthContext.jsx";

export function AppLayout() {
  const { profile } = useAuth();
  return <div className="app-shell"><Sidebar role={profile.role} /><div className="main-area"><Navbar role={profile.role} name={profile.full_name} /><Outlet /></div></div>;
}
