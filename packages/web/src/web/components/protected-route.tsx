import { useSession } from "../lib/auth";
import { Redirect, useLocation } from "wouter";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { data: session, isPending } = useSession();
  const [location] = useLocation();

  if (isPending) {
    return (
      <div style={{ minHeight: "100vh", background: "#07070e", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 16, position: "relative", overflow: "hidden" }}>
        {/* Grain */}
        <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.18, pointerEvents: "none" }}>
          <filter id="pgrain">
            <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter="url(#pgrain)" />
        </svg>
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "radial-gradient(ellipse at center, transparent 40%, #000 100%)" }} />
        {/* Logo */}
        <div style={{ position: "relative", zIndex: 10, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <svg width="36" height="40" viewBox="0 0 40 44" fill="none">
              <path d="M20 2L4 8V22C4 31.4 11.2 40.2 20 42C28.8 40.2 36 31.4 36 22V8L20 2Z" fill="#0d0d1a" stroke="#a3e635" strokeWidth="1.5" />
              <text x="20" y="27" textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight="700" fontSize="14" fill="#a3e635" letterSpacing="-0.5">T</text>
            </svg>
            <span style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: 26, fontWeight: 700, letterSpacing: "0.12em", color: "#f8fafc" }}>
              T-SCOUT<span style={{ color: "#a3e635" }}>ID</span>
            </span>
          </div>
          <div style={{ width: 120, height: 1, background: "#1a1a24", borderRadius: 2, overflow: "hidden" }}>
            <div style={{ height: "100%", background: "#a3e635", borderRadius: 2, animation: "loadbar 1.4s ease-in-out infinite", width: "40%" }} />
          </div>
          <span style={{ fontFamily: "monospace", fontSize: 11, color: "#334155", letterSpacing: "0.1em" }}>Caricamento...</span>
        </div>
        <style>{`@keyframes loadbar { 0% { transform: translateX(-100%); } 100% { transform: translateX(400%); } }`}</style>
      </div>
    );
  }

  if (!session) {
    const returnTo = encodeURIComponent(location);
    return <Redirect to={`/sign-in?from=${returnTo}`} />;
  }

  return <>{children}</>;
}
