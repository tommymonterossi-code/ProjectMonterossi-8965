import { Link, useLocation } from "wouter";
import { useSession, signOut } from "../lib/auth";
import { useT } from "../lib/i18n";
import {
  LayoutDashboard,
  Users,
  Clipboard,
  UserCog,
  Star,
  Settings,
  CreditCard,
  LogOut,
  Menu,
  X,
  ChevronRight,
  FileSearch,
  Bot,
  Map,
} from "lucide-react";
import { useState } from "react";

const NAV_ITEMS = [
  { key: "dashboard", icon: LayoutDashboard, path: "/dashboard", label: null },
  { key: "players", icon: Users, path: "/players", label: null },
  { key: "coaches", icon: UserCog, path: "/coaches", label: "COACH" },
  { key: "reports", icon: FileSearch, path: "/reports", label: "REPORT" },
  { key: "matches", icon: Clipboard, path: "/matches", label: null },
  { key: "watchlist", icon: Star, path: "/watchlist", label: null },
  { key: "map", icon: Map, path: "/map", label: "MAPPA" },
];

const BOTTOM_ITEMS = [
  { key: "pricing", icon: CreditCard, path: "/pricing" },
  { key: "settings", icon: Settings, path: "/settings" },
] as const;

function RatingBadge({ value }: { value: number }) {
  const color =
    value >= 8 ? "#a3e635" : value >= 6 ? "#06b6d4" : value === 5 ? "#fb923c" : "#ef4444";
  return (
    <span
      className="font-mono text-xs font-bold px-1.5 py-0.5 rounded"
      style={{ color, background: color + "22", border: `1px solid ${color}44` }}
    >
      {value}
    </span>
  );
}

function Logo() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <svg width="28" height="32" viewBox="0 0 40 44" fill="none">
        <path d="M20 2L4 8V22C4 31.4 11.2 40.2 20 42C28.8 40.2 36 31.4 36 22V8L20 2Z" fill="#0d0d1a" stroke="#a3e635" strokeWidth="1.5" />
        <text x="20" y="27" textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight="700" fontSize="13" fill="#a3e635" letterSpacing="-0.5">T</text>
      </svg>
      <div style={{ display: "flex", flexDirection: "column", lineHeight: 1 }}>
        <span style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700, fontSize: 16, color: "#f8fafc", letterSpacing: "0.1em" }}>
          T-SCOUT<span style={{ color: "#a3e635" }}>ID</span>
        </span>
        <span style={{ fontFamily: "monospace", fontSize: 7, color: "#334155", letterSpacing: "0.18em", textTransform: "uppercase" }}>Scouting Platform</span>
      </div>
    </div>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const [location] = useLocation();
  const { t, lang, setLang } = useT();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    window.location.href = "/";
  };

  const isActive = (path: string) => location === path || location.startsWith(path + "/");

  return (
    <div className="flex min-h-screen" style={{ background: "#0a0a0f" }}>
      {/* Sidebar — desktop */}
      <aside
        className="hidden lg:flex flex-col w-64 fixed h-full z-20 card-glass"
        style={{
          borderRight: "1px solid #252532",
        }}
      >
        {/* Logo */}
        <div className="p-5 border-b" style={{ borderColor: "#252532" }}>
          <Logo />
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          {NAV_ITEMS.map(({ key, icon: Icon, path, label }) => (
            <Link
              key={key}
              href={path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm font-medium group ${
                isActive(path) ? "text-black" : ""
              }`}
              style={{
                background: isActive(path) ? "#a3e635" : "transparent",
                color: isActive(path) ? "#000" : "#94a3b8",
                fontFamily: "'Barlow Condensed', sans-serif",
                letterSpacing: "0.05em",
                fontSize: "0.875rem",
              }}
              onMouseEnter={(e) => {
                if (!isActive(path)) {
                  (e.currentTarget as HTMLElement).style.background = "#1a1a24";
                  (e.currentTarget as HTMLElement).style.color = "#f8fafc";
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive(path)) {
                  (e.currentTarget as HTMLElement).style.background = "transparent";
                  (e.currentTarget as HTMLElement).style.color = "#94a3b8";
                }
              }}
            >
              <Icon size={16} />
              <span className="uppercase tracking-widest">{label || t[key as keyof typeof t]}</span>
              {isActive(path) && <ChevronRight size={14} className="ml-auto" />}
            </Link>
          ))}
        </nav>

        {/* Bottom */}
        <div className="p-3 border-t space-y-0.5" style={{ borderColor: "#252532" }}>
          {BOTTOM_ITEMS.map(({ key, icon: Icon, path }) => (
            <Link
              key={key}
              href={path}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm"
              style={{
                background: isActive(path) ? "#a3e635" : "transparent",
                color: isActive(path) ? "#000" : "#94a3b8",
                fontFamily: "'Barlow Condensed', sans-serif",
                letterSpacing: "0.05em",
              }}
              onMouseEnter={(e) => {
                if (!isActive(path)) {
                  (e.currentTarget as HTMLElement).style.background = "#1a1a24";
                  (e.currentTarget as HTMLElement).style.color = "#f8fafc";
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive(path)) {
                  (e.currentTarget as HTMLElement).style.background = "transparent";
                  (e.currentTarget as HTMLElement).style.color = "#94a3b8";
                }
              }}
            >
              <Icon size={16} />
              <span className="uppercase tracking-widest">{t[key as keyof typeof t]}</span>
            </Link>
          ))}

          {/* Lang switcher */}
          <div className="flex gap-1 px-3 py-2">
            {(["it", "en", "es"] as const).map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                className="text-xs font-mono px-2 py-1 rounded uppercase transition-all"
                style={{
                  background: lang === l ? "#a3e635" : "#1a1a24",
                  color: lang === l ? "#000" : "#94a3b8",
                  border: "1px solid #252532",
                }}
              >
                {l}
              </button>
            ))}
          </div>

          {/* User */}
          {session && (
            <div
              className="flex items-center gap-2 px-3 py-2.5 rounded-xl mt-1"
              style={{ background: "#1a1a24" }}
            >
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
                style={{ background: "#a3e635", color: "#000" }}
              >
                {session.user.name?.[0]?.toUpperCase() || session.user.email?.[0]?.toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium truncate" style={{ color: "#f8fafc" }}>
                  {session.user.name || session.user.email}
                </p>
              </div>
              <button
                onClick={handleSignOut}
                className="p-1 rounded transition-colors"
                style={{ color: "#475569" }}
                onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.color = "#ef4444")}
                onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = "#475569")}
                title={t.signOut}
              >
                <LogOut size={14} />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="absolute inset-0"
            style={{ background: "rgba(0,0,0,0.7)" }}
            onClick={() => setMobileOpen(false)}
          />
          <aside
            className="relative w-72 h-full flex flex-col"
            style={{ background: "#12121a", borderRight: "1px solid #252532" }}
          >
            <div className="p-5 flex items-center justify-between border-b" style={{ borderColor: "#252532" }}>
              <Logo />
              <button onClick={() => setMobileOpen(false)} style={{ color: "#94a3b8" }}>
                <X size={20} />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-0.5">
              {NAV_ITEMS.map(({ key, icon: Icon, path, label }) => (
                <Link
                  key={key}
                  href={path}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm"
                  style={{
                    background: isActive(path) ? "#a3e635" : "transparent",
                    color: isActive(path) ? "#000" : "#94a3b8",
                    fontFamily: "'Barlow Condensed', sans-serif",
                    letterSpacing: "0.05em",
                  }}
                >
                  <Icon size={16} />
                  <span className="uppercase tracking-widest">{label || t[key as keyof typeof t]}</span>
                </Link>
              ))}
            </nav>
            <div className="p-3 border-t space-y-0.5" style={{ borderColor: "#252532" }}>
              {BOTTOM_ITEMS.map(({ key, icon: Icon, path }) => (
                <Link
                  key={key}
                  href={path}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm"
                  style={{ color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}
                >
                  <Icon size={16} />
                  <span className="uppercase tracking-widest">{t[key as keyof typeof t]}</span>
                </Link>
              ))}
              {session && (
                <button
                  onClick={handleSignOut}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm w-full"
                  style={{ color: "#ef4444" }}
                >
                  <LogOut size={16} />
                  <span className="uppercase tracking-widest">{t.signOut}</span>
                </button>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 lg:ml-64 flex flex-col min-h-screen">
        {/* Mobile header */}
        <header
          className="lg:hidden flex items-center justify-between px-4 py-3 border-b sticky top-0 z-10"
          style={{ background: "#12121a", borderColor: "#252532" }}
        >
          <button onClick={() => setMobileOpen(true)} style={{ color: "#94a3b8" }}>
            <Menu size={20} />
          </button>
          <Logo />
          <div className="flex gap-1">
            {(["it", "en", "es"] as const).map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                className="text-xs font-mono px-1.5 py-0.5 rounded uppercase transition-all"
                style={{
                  background: lang === l ? "#a3e635" : "transparent",
                  color: lang === l ? "#000" : "#94a3b8",
                  border: `1px solid ${lang === l ? "#a3e635" : "#252532"}`,
                  fontSize: 10,
                }}
              >
                {l}
              </button>
            ))}
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 xl:p-8">{children}</main>
      </div>
    </div>
  );
}

export { RatingBadge };
