import { Outlet } from "react-router-dom";
import { Assistant } from "./Assistant.jsx";
import { Navbar } from "./Navbar.jsx";
import { Sidebar } from "./Sidebar.jsx";

export function AppLayout() {
  return <div className="app-shell"><Sidebar /><div className="main-area"><Navbar /><Outlet /><Assistant /></div></div>;
}
