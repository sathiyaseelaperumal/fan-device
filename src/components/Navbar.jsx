export function Navbar() {
  return (
    <header className="topbar !bg-gradient-to-r !from-[#2f4f76] !to-[#293f60] !text-white !border-b-[#293f60] !shadow-[0_2px_8px_rgba(41,63,96,0.12)]">
      <img className="mobile-brand-mark" src="/images/w_newtomech.png" alt="Newtomech" />
      <div className="topbar-title !text-white">
        <span className="desktop-app-title">Ceiling Fan Safety Device</span>
        <span className="mobile-app-title">FanSafe</span>
      </div>
    </header>
  );
}
