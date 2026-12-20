"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Assistant } from "@/app/components/assistant";
import type { ReactNode } from "react";

const links = [
  ["/dashboard", "Dashboard", "▦"],
  ["/fans/new", "Add fan", "+"],
  ["/fans", "Fan records", "◫"],
  ["/due", "Due checks", "◷"],
  ["/history", "History", "▤"],
] as const;

export function Navigation() {
  const path = usePathname();
  return <aside className="sidebar">
    <Link className="brand" href="/dashboard"><img src="/images/newtomech_rb.png" alt="Newtomech" /></Link>
    <nav className="nav-list" aria-label="Main navigation">{links.map(([href, label, icon]) => {
      const active = path === href || (href === "/fans" && path.startsWith("/fans/") && path !== "/fans/new");
      return <Link key={href} className={`nav-item${active ? " active" : ""}`} href={href} aria-current={active ? "page" : undefined}><span className="nav-ico" aria-hidden="true">{icon}</span><span>{label}</span></Link>;
    })}</nav>
    <div className="sidebar-foot">Ceiling Fan Safety Management</div>
  </aside>;
}

export function LogoutButton() {
  const router = useRouter();
  async function logout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/login"); router.refresh();
  }
  return <button className="btn btn-light" onClick={logout}>Sign out</button>;
}

export function AppFrame({ children, title = "FanSafe" }: { children: ReactNode; title?: string }) {
  return <div className="app-shell"><Navigation /><div className="main-area"><header className="topbar"><div className="topbar-title">{title}</div><div className="topbar-right"><span className="topbar-label">Safety operations</span><span className="user-dot">FS</span><LogoutButton /></div></header>{children}<Assistant /></div></div>;
}
