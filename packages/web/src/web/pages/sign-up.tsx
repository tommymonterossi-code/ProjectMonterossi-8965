import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useT } from "../lib/i18n";
import { Mail, Lock, User, AlertCircle, ArrowRight, Eye, EyeOff, CheckCircle2 } from "lucide-react";

export default function SignUp() {
  const { t } = useT();
  const [, navigate] = useLocation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const pwdStrength = password.length === 0 ? 0 : password.length < 6 ? 1 : password.length < 10 ? 2 : 3;
  const pwdColors = ["#1e1e30", "#ef4444", "#fb923c", "#a3e635"];
  const pwdLabels = ["", "Debole", "Discreta", "Forte"];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/sign-up/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        const msg = (data.error?.message || data.message || "").toLowerCase();
        if (msg.includes("already exists") || msg.includes("use another email"))
          setError("Questa email è già registrata. Prova ad accedere.");
        else if (msg.includes("password") && msg.includes("weak"))
          setError("Password troppo debole. Usa almeno 8 caratteri.");
        else
          setError(t.error);
      } else {
        window.location.href = "/dashboard";
      }
    } catch {
      setError(t.error);
    } finally {
      setLoading(false);
    }
  };

  const perks = [
    "Database giocatori illimitato",
    "Referti strutturati con radar",
    "Scala FIGC 1-10 professionale",
    "Watchlist e priorità scout",
  ];

  return (
    <div className="min-h-screen flex" style={{ background: "#080810" }}>
      {/* LEFT — branding */}
      <div
        className="hidden lg:flex flex-col justify-between w-[45%] p-12 relative overflow-hidden"
        style={{ background: "#07070e" }}
      >
        {/* Grain */}
        <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.18, pointerEvents: "none" }}>
          <filter id="sgrain2">
            <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter="url(#sgrain2)" />
        </svg>
        {/* Pitch lines — faint stadium feel */}
        <div className="absolute inset-0 pointer-events-none" style={{ opacity: 0.035 }}>
          <div style={{ position: "absolute", bottom: "15%", left: "50%", transform: "translateX(-50%)", width: 260, height: 260, borderRadius: "50%", border: "1px solid #f8fafc" }} />
          <div style={{ position: "absolute", bottom: "calc(15% + 130px)", left: 0, right: 0, height: 1, background: "#f8fafc" }} />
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

        {/* Center */}
        <div className="relative z-10">
          <div className="w-12 h-1 rounded mb-8" style={{ background: "#a3e635" }} />
          <p className="text-4xl font-bold leading-tight tracking-tight mb-8"
            style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}>
            Tutto quello<br />
            che serve a uno<br />
            <span style={{ color: "#a3e635" }}>scout moderno.</span>
          </p>
          <div className="space-y-3">
            {perks.map((p) => (
              <div key={p} className="flex items-center gap-3">
                <CheckCircle2 size={16} style={{ color: "#a3e635", flexShrink: 0 }} />
                <p className="text-sm" style={{ color: "#94a3b8" }}>{p}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom badge */}
        <div className="relative z-10">
          <div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold"
            style={{ background: "#a3e63510", border: "1px solid #a3e63530", color: "#a3e635" }}
          >
            Piano gratuito — nessuna carta di credito
          </div>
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
          <div className="mb-8">
            <p className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: "#a3e635" }}>
              Nuovo Account
            </p>
            <h1 className="text-4xl font-bold tracking-tight"
              style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}>
              Crea il tuo profilo
            </h1>
            <p className="mt-1 text-sm" style={{ color: "#475569" }}>
              Crea il tuo account.
            </p>
          </div>

          {error && (
            <div className="flex items-center gap-3 px-4 py-3 rounded-2xl mb-6 text-sm"
              style={{ background: "#ef444412", border: "1px solid #ef444430", color: "#ef4444" }}>
              <AlertCircle size={15} className="flex-shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name */}
            <div>
              <label className="block text-xs font-bold mb-2 uppercase tracking-widest"
                style={{ color: "#64748b", fontFamily: "'Barlow Condensed', sans-serif" }}>
                {t.name}
              </label>
              <div className="relative">
                <User size={15} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: "#334155" }} />
                <input
                  type="text" value={name} onChange={(e) => setName(e.target.value)} required
                  className="w-full pl-11 pr-4 py-4 rounded-2xl text-sm outline-none transition-all"
                  style={{ background: "#0f0f1a", border: "1px solid #1e1e30", color: "#f8fafc", fontFamily: "Inter, sans-serif" }}
                  onFocus={(e) => { (e.target as HTMLElement).style.borderColor = "#a3e635"; (e.target as HTMLElement).style.background = "#0d1020"; }}
                  onBlur={(e) => { (e.target as HTMLElement).style.borderColor = "#1e1e30"; (e.target as HTMLElement).style.background = "#0f0f1a"; }}
                  placeholder="Marco Rossi"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-bold mb-2 uppercase tracking-widest"
                style={{ color: "#64748b", fontFamily: "'Barlow Condensed', sans-serif" }}>
                {t.email}
              </label>
              <div className="relative">
                <Mail size={15} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: "#334155" }} />
                <input
                  type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                  className="w-full pl-11 pr-4 py-4 rounded-2xl text-sm outline-none transition-all"
                  style={{ background: "#0f0f1a", border: "1px solid #1e1e30", color: "#f8fafc", fontFamily: "Inter, sans-serif" }}
                  onFocus={(e) => { (e.target as HTMLElement).style.borderColor = "#a3e635"; (e.target as HTMLElement).style.background = "#0d1020"; }}
                  onBlur={(e) => { (e.target as HTMLElement).style.borderColor = "#1e1e30"; (e.target as HTMLElement).style.background = "#0f0f1a"; }}
                  placeholder="scout@example.com"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-bold mb-2 uppercase tracking-widest"
                style={{ color: "#64748b", fontFamily: "'Barlow Condensed', sans-serif" }}>
                {t.password}
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: "#334155" }} />
                <input
                  type={showPwd ? "text" : "password"}
                  value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8}
                  className="w-full pl-11 pr-12 py-4 rounded-2xl text-sm outline-none transition-all"
                  style={{ background: "#0f0f1a", border: "1px solid #1e1e30", color: "#f8fafc", fontFamily: "Inter, sans-serif" }}
                  onFocus={(e) => { (e.target as HTMLElement).style.borderColor = "#a3e635"; (e.target as HTMLElement).style.background = "#0d1020"; }}
                  onBlur={(e) => { (e.target as HTMLElement).style.borderColor = "#1e1e30"; (e.target as HTMLElement).style.background = "#0f0f1a"; }}
                  placeholder="min. 8 caratteri"
                />
                <button type="button" onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-4 top-1/2 -translate-y-1/2" style={{ color: "#334155" }}>
                  {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {/* Strength bar */}
              {password.length > 0 && (
                <div className="flex items-center gap-2 mt-2">
                  <div className="flex gap-1 flex-1">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="h-1 flex-1 rounded-full transition-all"
                        style={{ background: i <= pwdStrength ? pwdColors[pwdStrength] : "#1e1e30" }} />
                    ))}
                  </div>
                  <span className="text-xs font-mono" style={{ color: pwdColors[pwdStrength] }}>
                    {pwdLabels[pwdStrength]}
                  </span>
                </div>
              )}
            </div>

            <button
              type="submit" disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl font-bold tracking-widest text-sm uppercase transition-all mt-2"
              style={{
                background: loading ? "#65a30d" : "linear-gradient(135deg, #a3e635, #84cc16)",
                color: "#000",
                fontFamily: "'Barlow Condensed', sans-serif",
                opacity: loading ? 0.8 : 1,
                boxShadow: loading ? "none" : "0 0 30px #a3e63530",
              }}
            >
              {loading ? "Creazione account..." : (
                <>
                  {t.signUp}
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <div className="flex items-center gap-4 my-6">
            <div className="flex-1 h-px" style={{ background: "#1e1e30" }} />
            <span className="text-xs" style={{ color: "#334155" }}>oppure</span>
            <div className="flex-1 h-px" style={{ background: "#1e1e30" }} />
          </div>

          <p className="text-center text-sm" style={{ color: "#475569" }}>
            {t.hasAccount}{" "}
            <Link href="/sign-in">
              <span className="font-bold cursor-pointer" style={{ color: "#a3e635" }}>
                {t.signIn} →
              </span>
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
