import { useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { useT } from "../lib/i18n";
import { Mail, Lock, AlertCircle, ArrowRight, Eye, EyeOff } from "lucide-react";

export default function SignIn() {
  const { t } = useT();
  const [, navigate] = useLocation();
  const search = useSearch();
  const params = new URLSearchParams(search);
  const returnTo = params.get("from") ? decodeURIComponent(params.get("from")!) : "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/sign-in/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        const msg = (data.error?.message || data.message || "").toLowerCase();
        if (msg.includes("invalid") || msg.includes("credentials"))
          setError("Email o password non corretti.");
        else if (msg.includes("too many"))
          setError("Troppi tentativi. Riprova tra qualche minuto.");
        else
          setError("Email o password non corretti.");
      } else {
        window.location.href = returnTo;
      }
    } catch {
      setError(t.error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: "#080810" }}>
      {/* LEFT — branding panel */}
      <div
        className="hidden lg:flex flex-col justify-between w-[45%] p-12 relative overflow-hidden"
        style={{ background: "#07070e" }}
      >
        {/* Grain */}
        <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.18, pointerEvents: "none" }}>
          <filter id="sgrain">
            <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter="url(#sgrain)" />
        </svg>
        {/* Pitch lines — faint stadium feel */}
        <div className="absolute inset-0 pointer-events-none" style={{ opacity: 0.035 }}>
          {/* centre circle */}
          <div style={{ position: "absolute", bottom: "15%", left: "50%", transform: "translateX(-50%)", width: 260, height: 260, borderRadius: "50%", border: "1px solid #f8fafc" }} />
          {/* halfway line */}
          <div style={{ position: "absolute", bottom: "calc(15% + 130px)", left: 0, right: 0, height: 1, background: "#f8fafc" }} />
          {/* penalty arc top */}
          <div style={{ position: "absolute", top: "12%", left: "50%", transform: "translateX(-50%)", width: 140, height: 70, borderBottom: "1px solid #f8fafc", borderRadius: "0 0 70px 70px" }} />
        </div>
        {/* Vignette */}
        <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse at 30% 60%, transparent 30%, #000 90%)" }} />

        {/* Logo */}
        <Link href="/">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }} className="cursor-pointer relative z-10">
            <svg width="32" height="36" viewBox="0 0 40 44" fill="none">
              <path d="M20 2L4 8V22C4 31.4 11.2 40.2 20 42C28.8 40.2 36 31.4 36 22V8L20 2Z" fill="#0d0d1a" stroke="#a3e635" strokeWidth="1.5" />
              <text x="20" y="27" textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight="700" fontSize="13" fill="#a3e635" letterSpacing="-0.5">T</text>
            </svg>
            <div style={{ display: "flex", flexDirection: "column", lineHeight: 1 }}>
              <span style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700, fontSize: 20, color: "#f8fafc", letterSpacing: "0.1em" }}>
                T-SCOUT<span style={{ color: "#a3e635" }}>ID</span>
              </span>
              <span style={{ fontFamily: "monospace", fontSize: 8, color: "#334155", letterSpacing: "0.18em", textTransform: "uppercase" }}>Scouting Platform</span>
            </div>
          </div>
        </Link>

        {/* Center quote */}
        <div className="relative z-10">
          <div className="w-12 h-1 rounded mb-8" style={{ background: "#a3e635" }} />
          <p
            className="text-4xl font-bold leading-tight tracking-tight mb-6"
            style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}
          >
            "Nello scouting, come nella vita, è importante essere resilienti"
          </p>
          <p className="text-sm leading-relaxed max-w-xs mb-3" style={{ color: "#a3e635", fontFamily: "'Barlow Condensed', sans-serif" }}>
            Gianfranco Multineddu
          </p>
          <p className="text-sm leading-relaxed max-w-xs" style={{ color: "#475569" }}>
            Traccia giocatori, scrivi referti strutturati e costruisci il tuo database personale di scouting.
          </p>
        </div>

        {/* Stats row */}
        <div className="flex gap-8 relative z-10">
          {[
            { value: "7", label: "Macro aree di valutazione" },
            { value: "1-10", label: "Scala FIGC" },
            { value: "∞", label: "Giocatori tracciabili" },
          ].map((s) => (
            <div key={s.label}>
              <p className="text-2xl font-bold font-mono" style={{ color: "#a3e635" }}>{s.value}</p>
              <p className="text-xs mt-0.5" style={{ color: "#475569" }}>{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT — form */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 relative">
        {/* Mobile logo */}
        <Link href="/">
          <div style={{ display: "flex", alignItems: "center", gap: 8 }} className="mb-10 lg:hidden cursor-pointer">
            <svg width="26" height="30" viewBox="0 0 40 44" fill="none">
              <path d="M20 2L4 8V22C4 31.4 11.2 40.2 20 42C28.8 40.2 36 31.4 36 22V8L20 2Z" fill="#0d0d1a" stroke="#a3e635" strokeWidth="1.5" />
              <text x="20" y="27" textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight="700" fontSize="13" fill="#a3e635" letterSpacing="-0.5">T</text>
            </svg>
            <span style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700, fontSize: 18, color: "#f8fafc", letterSpacing: "0.1em" }}>
              T-SCOUT<span style={{ color: "#a3e635" }}>ID</span>
            </span>
          </div>
        </Link>

        <div className="w-full max-w-md">
          {/* Header */}
          <div className="mb-8">
            <p className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: "#a3e635" }}>
              Accesso Scout
            </p>
            <h1
              className="text-4xl font-bold tracking-tight"
              style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}
            >
              Bentornato
            </h1>
            <p className="mt-1 text-sm" style={{ color: "#475569" }}>
              {t.signInSubtitle}
            </p>
          </div>

          {/* Error */}
          {error && (
            <div
              className="flex items-center gap-3 px-4 py-3 rounded-2xl mb-6 text-sm"
              style={{ background: "#ef444412", border: "1px solid #ef444430", color: "#ef4444" }}
            >
              <AlertCircle size={15} className="flex-shrink-0" />
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                className="block text-xs font-bold mb-2 uppercase tracking-widest"
                style={{ color: "#64748b", fontFamily: "'Barlow Condensed', sans-serif" }}
              >
                {t.email}
              </label>
              <div className="relative">
                <Mail size={15} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: "#334155" }} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full pl-11 pr-4 py-4 rounded-2xl text-sm outline-none transition-all"
                  style={{ background: "#0f0f1a", border: "1px solid #1e1e30", color: "#f8fafc", fontFamily: "Inter, sans-serif" }}
                  onFocus={(e) => { (e.target as HTMLElement).style.borderColor = "#a3e635"; (e.target as HTMLElement).style.background = "#0d1020"; }}
                  onBlur={(e) => { (e.target as HTMLElement).style.borderColor = "#1e1e30"; (e.target as HTMLElement).style.background = "#0f0f1a"; }}
                  placeholder="scout@example.com"
                />
              </div>
            </div>

            <div>
              <label
                className="block text-xs font-bold mb-2 uppercase tracking-widest"
                style={{ color: "#64748b", fontFamily: "'Barlow Condensed', sans-serif" }}
              >
                {t.password}
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: "#334155" }} />
                <input
                  type={showPwd ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full pl-11 pr-12 py-4 rounded-2xl text-sm outline-none transition-all"
                  style={{ background: "#0f0f1a", border: "1px solid #1e1e30", color: "#f8fafc", fontFamily: "Inter, sans-serif" }}
                  onFocus={(e) => { (e.target as HTMLElement).style.borderColor = "#a3e635"; (e.target as HTMLElement).style.background = "#0d1020"; }}
                  onBlur={(e) => { (e.target as HTMLElement).style.borderColor = "#1e1e30"; (e.target as HTMLElement).style.background = "#0f0f1a"; }}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-4 top-1/2 -translate-y-1/2"
                  style={{ color: "#334155" }}
                >
                  {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl font-bold tracking-widest text-sm uppercase transition-all mt-2"
              style={{
                background: loading ? "#65a30d" : "linear-gradient(135deg, #a3e635, #84cc16)",
                color: "#000",
                fontFamily: "'Barlow Condensed', sans-serif",
                opacity: loading ? 0.8 : 1,
                boxShadow: loading ? "none" : "0 0 30px #a3e63530",
              }}
            >
              {loading ? "Accesso in corso..." : (
                <>
                  {t.signIn}
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-4 my-6">
            <div className="flex-1 h-px" style={{ background: "#1e1e30" }} />
            <span className="text-xs" style={{ color: "#334155" }}>oppure</span>
            <div className="flex-1 h-px" style={{ background: "#1e1e30" }} />
          </div>

          <p className="text-center text-sm" style={{ color: "#475569" }}>
            {t.noAccount}{" "}
            <Link href="/sign-up">
              <span className="font-bold cursor-pointer" style={{ color: "#a3e635" }}>
                {t.signUp} →
              </span>
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
