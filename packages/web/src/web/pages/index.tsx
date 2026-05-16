import React, { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "wouter";
import { useT } from "../lib/i18n";

/* ═══════════════════════════════════════════════════════════════
   T-SCOUTID — LANDING PAGE
   Football Manager inspired, fully interactive, mobile-first
   "Da uno scout, per uno scout"
   ═══════════════════════════════════════════════════════════════ */

// ── Colors ──
const C = {
  bg: "#0a0a0f",
  surface: "#101018",
  card: "#14141e",
  border: "#1e1e2e",
  lime: "#a3e635",
  cyan: "#06b6d4",
  orange: "#fb923c",
  purple: "#a855f7",
  red: "#ef4444",
  text: "#f1f5f9",
  muted: "#b0bec5",
  dim: "#7a8a99",
  dark: "#4a5568",
};

// ── Font helpers ──
const barlow = "'Barlow Condensed', sans-serif";
const mono = "'JetBrains Mono', 'Fira Code', monospace";

// ── Animated counter hook ──
function useCounter(end: number, duration = 1800, active = false) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!active) return;
    let start = 0;
    const t0 = Date.now();
    const tick = () => {
      const elapsed = Date.now() - t0;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(Math.round(eased * end));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [active, end, duration]);
  return val;
}

// ── Intersection observer hook ──
function useInView(threshold = 0.2) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold });
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, visible };
}

// ═══════════════════════════════════════════════════════════════
//  LOGO
// ═══════════════════════════════════════════════════════════════
function Logo({ size = 1 }: { size?: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 * size }}>
      <svg width={32 * size} height={36 * size} viewBox="0 0 40 44" fill="none">
        <path d="M20 2L4 8V22C4 31.4 11.2 40.2 20 42C28.8 40.2 36 31.4 36 22V8L20 2Z" fill={C.bg} stroke={C.lime} strokeWidth="1.5" />
        <text x="20" y="27" textAnchor="middle" fontFamily={barlow} fontWeight="700" fontSize="14" fill={C.lime} letterSpacing="-0.5">T</text>
      </svg>
      <div style={{ display: "flex", flexDirection: "column", lineHeight: 1 }}>
        <span style={{ fontFamily: barlow, fontWeight: 800, fontSize: 18 * size, color: C.text, letterSpacing: "0.12em" }}>
          T-SCOUT<span style={{ color: C.lime }}>ID</span>
        </span>
        <span style={{ fontFamily: mono, fontSize: 7 * size, color: C.dark, letterSpacing: "0.2em", textTransform: "uppercase" as const, marginTop: 2 }}>
          Scouting Platform
        </span>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
//  RADAR CHART — SVG animated
// ═══════════════════════════════════════════════════════════════
function RadarChart({ values, labels, size = 200, animated = false }: {
  values: number[]; labels: string[]; size?: number; animated?: boolean;
}) {
  const n = values.length;
  const cx = size / 2, cy = size / 2, r = size * 0.38;
  const [progress, setProgress] = useState(animated ? 0 : 1);

  useEffect(() => {
    if (!animated) return;
    let frame: number;
    const t0 = Date.now();
    const dur = 1200;
    const tick = () => {
      const p = Math.min((Date.now() - t0) / dur, 1);
      setProgress(1 - Math.pow(1 - p, 3));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [animated]);

  const angleStep = (2 * Math.PI) / n;
  const getPoint = (i: number, val: number) => {
    const angle = angleStep * i - Math.PI / 2;
    return { x: cx + r * (val / 10) * Math.cos(angle), y: cy + r * (val / 10) * Math.sin(angle) };
  };

  const gridLevels = [2, 4, 6, 8, 10];
  const colors = [C.lime, C.cyan, C.orange, C.purple, C.lime, C.cyan, C.orange];

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {/* Grid */}
      {gridLevels.map((level) => (
        <polygon key={level}
          points={Array.from({ length: n }, (_, i) => { const p = getPoint(i, level); return `${p.x},${p.y}`; }).join(" ")}
          fill="none" stroke={C.border} strokeWidth="0.5" opacity={0.6}
        />
      ))}
      {/* Axes */}
      {Array.from({ length: n }, (_, i) => {
        const p = getPoint(i, 10);
        return <line key={i} x1={cx} y1={cy} x2={p.x} y2={p.y} stroke={C.border} strokeWidth="0.5" opacity={0.4} />;
      })}
      {/* Data polygon */}
      <polygon
        points={values.map((v, i) => { const p = getPoint(i, v * progress); return `${p.x},${p.y}`; }).join(" ")}
        fill={`${C.lime}18`} stroke={C.lime} strokeWidth="1.5" strokeLinejoin="round"
      />
      {/* Data points */}
      {values.map((v, i) => {
        const p = getPoint(i, v * progress);
        return <circle key={i} cx={p.x} cy={p.y} r={3} fill={colors[i % colors.length]} />;
      })}
      {/* Labels */}
      {labels.map((label, i) => {
        const p = getPoint(i, 12.2);
        return (
          <text key={i} x={p.x} y={p.y} textAnchor="middle" dominantBaseline="central"
            fontFamily={barlow} fontWeight="700" fontSize={size * 0.044} fill={colors[i % colors.length]}
            letterSpacing="0.04em"
          >{label}</text>
        );
      })}
    </svg>
  );
}

// ═══════════════════════════════════════════════════════════════
//  FM-STYLE PLAYER CARD (interactive)
// ═══════════════════════════════════════════════════════════════
function FMPlayerCard({ player, delay = 0 }: { player: typeof DEMO_PLAYERS[0]; delay?: number }) {
  const { t: tr } = useT();
  const [hovered, setHovered] = useState(false);
  const [show, setShow] = useState(false);
  useEffect(() => { const t = setTimeout(() => setShow(true), delay); return () => clearTimeout(t); }, [delay]);
  const footLabel = tr[player.footKey];
  const recoMap = { FIRMA: tr.firma, SEGUI: tr.segui, SCARTA: tr.scarta, RIVALUTA: tr.rivaluta } as Record<string, string>;
  const recoLabel = recoMap[player.reco] || player.reco;

  const ratingColor = player.rating >= 8 ? C.lime : player.rating >= 6.5 ? C.cyan : player.rating >= 5 ? C.orange : C.red;
  const recoBg = player.reco === "FIRMA" ? C.lime : player.reco === "SEGUI" ? C.cyan : player.reco === "RIVALUTA" ? C.orange : C.red;

  return (
    <div
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      style={{
        borderRadius: 16, overflow: "hidden",
        background: hovered ? `linear-gradient(135deg, ${C.card}, #1a1a28)` : C.card,
        border: `1px solid ${hovered ? C.lime + "40" : C.border}`,
        transform: show ? "translateY(0)" : "translateY(24px)",
        opacity: show ? 1 : 0,
        transition: "all 0.5s cubic-bezier(0.16,1,0.3,1)",
        cursor: "default",
      }}
    >
      {/* Header bar */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", borderBottom: `1px solid ${C.border}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: `linear-gradient(135deg, ${ratingColor}20, ${ratingColor}08)`,
            border: `1px solid ${ratingColor}40`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontFamily: mono, fontWeight: 800, fontSize: 14, color: ratingColor,
          }}>
            {player.rating.toFixed(1)}
          </div>
          <div>
            <div style={{ fontFamily: barlow, fontWeight: 800, fontSize: 14, color: C.text, letterSpacing: "0.04em" }}>{player.name}</div>
            <div style={{ fontFamily: mono, fontSize: 9, color: C.dim, letterSpacing: "0.1em" }}>{player.club} — {player.age} {tr.demoYearsOld}</div>
          </div>
        </div>
        <div style={{
          padding: "3px 8px", borderRadius: 6, fontSize: 9, fontWeight: 800,
          fontFamily: barlow, letterSpacing: "0.1em",
          background: recoBg + "18", color: recoBg, border: `1px solid ${recoBg}30`,
        }}>{recoLabel}</div>
      </div>

      {/* Stats grid */}
      <div style={{ padding: "12px 16px", display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6 }}>
        {player.stats.map((s) => {
          const col = s.val >= 8 ? C.lime : s.val >= 6.5 ? C.cyan : s.val >= 5 ? C.orange : C.red;
          return (
            <div key={s.label} style={{ textAlign: "center" }}>
              <div style={{ fontFamily: mono, fontWeight: 700, fontSize: 14, color: col }}>{s.val.toFixed(1)}</div>
              <div style={{ fontFamily: barlow, fontSize: 8, color: C.dim, letterSpacing: "0.12em", textTransform: "uppercase" as const, marginTop: 2 }}>{s.label}</div>
            </div>
          );
        })}
      </div>

      {/* Position + foot */}
      <div style={{ display: "flex", gap: 6, padding: "0 16px 12px" }}>
        <span style={{ padding: "3px 8px", borderRadius: 6, fontSize: 9, fontFamily: barlow, fontWeight: 700, letterSpacing: "0.08em", background: C.lime + "12", color: C.lime, border: `1px solid ${C.lime}20` }}>{player.position}</span>
        <span style={{ padding: "3px 8px", borderRadius: 6, fontSize: 9, fontFamily: barlow, fontWeight: 700, letterSpacing: "0.08em", background: C.cyan + "12", color: C.cyan, border: `1px solid ${C.cyan}20` }}>{footLabel}</span>
        <span style={{ padding: "3px 8px", borderRadius: 6, fontSize: 9, fontFamily: barlow, fontWeight: 700, letterSpacing: "0.08em", background: C.purple + "12", color: C.purple, border: `1px solid ${C.purple}20` }}>{player.nat}</span>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
//  FEATURE CARD with icon + hover
// ═══════════════════════════════════════════════════════════════
function FeatureCard({ icon, title, desc, accent, index }: {
  icon: React.ReactNode; title: string; desc: string; accent: string; index: number;
}) {
  const [hovered, setHovered] = useState(false);
  const { ref, visible } = useInView(0.15);

  return (
    <div ref={ref}
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      style={{
        borderRadius: 18, padding: 24, display: "flex", flexDirection: "column", gap: 14,
        background: hovered ? `linear-gradient(135deg, ${C.card}, ${accent}08)` : C.card,
        border: `1px solid ${hovered ? accent + "40" : C.border}`,
        transform: visible ? "translateY(0)" : "translateY(30px)",
        opacity: visible ? 1 : 0,
        transition: `all 0.6s cubic-bezier(0.16,1,0.3,1) ${index * 0.1}s`,
        cursor: "default",
      }}
    >
      <div style={{
        width: 40, height: 40, borderRadius: 12,
        background: `linear-gradient(135deg, ${accent}20, ${accent}08)`,
        border: `1px solid ${accent}30`,
        display: "flex", alignItems: "center", justifyContent: "center",
        color: accent,
      }}>{icon}</div>
      <div style={{ fontFamily: barlow, fontWeight: 800, fontSize: 17, color: "#f1f5f9", letterSpacing: "0.02em" }}>{title}</div>
      <div style={{ fontSize: 13, color: "#aab4bf", lineHeight: 1.75 }}>{desc}</div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
//  DEMO DATA
// ═══════════════════════════════════════════════════════════════
const DEMO_PLAYERS = [
  { name: "M. Frendrup", club: "Genoa", age: 23, position: "CM", footKey: "right" as const, nat: "DEN", rating: 7.8, reco: "SEGUI" as const,
    stats: [{ label: "TEC", val: 7.5 }, { label: "TAT", val: 8.0 }, { label: "FIS", val: 7.5 }, { label: "MEN", val: 8.0 }] },
  { name: "S. Iling-Junior", club: "Bologna", age: 21, position: "LW", footKey: "right" as const, nat: "ENG", rating: 6.8, reco: "RIVALUTA" as const,
    stats: [{ label: "TEC", val: 7.0 }, { label: "TAT", val: 6.0 }, { label: "FIS", val: 7.5 }, { label: "MEN", val: 6.5 }] },
  { name: "N. Paz", club: "Como", age: 20, position: "AMF", footKey: "left" as const, nat: "ARG", rating: 8.2, reco: "FIRMA" as const,
    stats: [{ label: "TEC", val: 8.5 }, { label: "TAT", val: 7.5 }, { label: "FIS", val: 7.0 }, { label: "MEN", val: 8.0 }] },
];

const RADAR_VALUES = [8.2, 7.5, 7.0, 8.0, 6.5, 7.8, 6.0];
const RADAR_LABELS = ["TEC", "TAT", "FIS", "MEN", "POR", "AUX", "EXT"];

// ═══════════════════════════════════════════════════════════════
//  WHY SECTION — "Da uno scout, per uno scout"
// ═══════════════════════════════════════════════════════════════
function WhySection() {
  const { ref, visible } = useInView(0.15);
  const { t } = useT();

  const reasons = [
    { emoji: "01", title: t.why1Title, desc: t.why1Desc },
    { emoji: "02", title: t.why2Title, desc: t.why2Desc },
    { emoji: "03", title: t.why3Title, desc: t.why3Desc },
    { emoji: "04", title: t.why4Title, desc: t.why4Desc },
  ];

  return (
    <section ref={ref} style={{ padding: "60px 20px 70px", background: C.bg }}>
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        <div style={{ marginBottom: 8 }}>
          <span style={{ fontFamily: mono, fontSize: 10, color: C.lime, letterSpacing: "0.2em" }}>{t.whySection}</span>
        </div>
        <h2 style={{
          fontFamily: barlow, fontWeight: 800, fontSize: "clamp(26px, 5vw, 42px)",
          color: C.text, lineHeight: 1.1, marginBottom: 8,
        }}>
          {t.whyTitle1}<br />{t.whyTitle2}
        </h2>
        <p style={{ fontSize: 15, color: "#c8d1db", lineHeight: 1.75, maxWidth: 520, marginBottom: 36 }}>
          {t.whyDesc}
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(240px, 100%), 1fr))", gap: 16 }}>
          {reasons.map((r, i) => (
            <div key={i} style={{
              padding: 20, borderRadius: 16,
              background: C.card, border: `1px solid ${C.border}`,
              transform: visible ? "translateY(0)" : "translateY(20px)",
              opacity: visible ? 1 : 0,
              transition: `all 0.5s ease ${i * 0.12}s`,
            }}>
              <div style={{
                fontFamily: mono, fontSize: 11, color: C.lime, marginBottom: 12,
                padding: "3px 8px", borderRadius: 6, display: "inline-block",
                background: C.lime + "10", border: `1px solid ${C.lime}20`,
              }}>{r.emoji}</div>
              <div style={{ fontFamily: barlow, fontWeight: 800, fontSize: 16, color: "#f1f5f9", marginBottom: 8, letterSpacing: "0.02em" }}>{r.title}</div>
              <div style={{ fontSize: 13, color: "#aab4bf", lineHeight: 1.75 }}>{r.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════
//  INTERACTIVE LIVE DEMO SECTION
// ═══════════════════════════════════════════════════════════════
function LiveDemoSection() {
  const { ref, visible } = useInView(0.1);
  const { t } = useT();
  const [activeTab, setActiveTab] = useState<"radar" | "cards" | "match">("radar");

  const tabs = [
    { id: "radar" as const, label: t.demoTabRadar },
    { id: "cards" as const, label: t.demoTabCards },
    { id: "match" as const, label: t.demoTabMatch },
  ];

  return (
    <section ref={ref} style={{ padding: "60px 20px 70px", background: C.surface }}>
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        <div style={{ marginBottom: 8 }}>
          <span style={{ fontFamily: mono, fontSize: 10, color: C.cyan, letterSpacing: "0.2em" }}>{t.demoSection}</span>
        </div>
        <h2 style={{
          fontFamily: barlow, fontWeight: 800, fontSize: "clamp(26px, 5vw, 42px)",
          color: C.text, lineHeight: 1.1, marginBottom: 6,
        }}>
          {t.demoTitle}
        </h2>
        <p style={{ fontSize: 15, color: "#c8d1db", marginBottom: 28, maxWidth: 460, lineHeight: 1.7 }}>
          {t.demoDesc}
        </p>

        {/* Tab switcher */}
        <div style={{ display: "flex", gap: 4, marginBottom: 24, background: C.bg, borderRadius: 12, padding: 4, width: "fit-content" }}>
          {tabs.map((tab) => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
              padding: "8px 18px", borderRadius: 8, border: "none", cursor: "pointer",
              fontFamily: barlow, fontWeight: 700, fontSize: 12, letterSpacing: "0.1em",
              background: activeTab === tab.id ? C.lime : "transparent",
              color: activeTab === tab.id ? C.bg : C.dim,
              transition: "all 0.2s ease",
            }}>{tab.label}</button>
          ))}
        </div>

        {/* Content */}
        <div style={{
          minHeight: 320, borderRadius: 18, overflow: "hidden",
          background: C.card, border: `1px solid ${C.border}`,
          padding: 24,
        }}>
          {activeTab === "radar" && <RadarDemo animated={visible} />}
          {activeTab === "cards" && <CardsDemo />}
          {activeTab === "match" && <MatchDemo />}
        </div>
      </div>
    </section>
  );
}

function RadarDemo({ animated }: { animated: boolean }) {
  const { t } = useT();
  const [values, setValues] = useState([8.2, 7.5, 7.0, 8.0, 6.5, 7.8, 6.0]);
  const labels = ["TEC", "TAT", "FIS", "MEN", "POR", "AUX", "EXT"];

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontFamily: barlow, fontWeight: 800, fontSize: 16, color: C.text, marginBottom: 4 }}>{t.radarTitle}</div>
        <div style={{ fontFamily: mono, fontSize: 10, color: C.muted }}>{t.radarSubtitle}</div>
      </div>

      <RadarChart values={values} labels={labels} size={220} animated={animated} />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(130px, 100%), 1fr))", gap: 8, width: "100%", maxWidth: 500 }}>
        {labels.map((label, i) => {
          const col = values[i] >= 8 ? C.lime : values[i] >= 6.5 ? C.cyan : values[i] >= 5 ? C.orange : C.red;
          return (
            <div key={label} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 10px", borderRadius: 8, background: C.bg }}>
              <span style={{ fontFamily: barlow, fontSize: 10, color: col, fontWeight: 700, letterSpacing: "0.1em", width: 28 }}>{label}</span>
              <input type="range" min="1" max="10" step="0.5" value={values[i]}
                onChange={(e) => { const nv = [...values]; nv[i] = parseFloat(e.target.value); setValues(nv); }}
                style={{ flex: 1, accentColor: col, height: 3, cursor: "pointer" }}
              />
              <span style={{ fontFamily: mono, fontSize: 11, fontWeight: 700, color: col, width: 26, textAlign: "right" }}>{values[i].toFixed(1)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CardsDemo() {
  const { t } = useT();
  return (
    <div>
      <div style={{ fontFamily: barlow, fontWeight: 800, fontSize: 16, color: C.text, marginBottom: 4 }}>{t.cardsTitle}</div>
      <div style={{ fontFamily: mono, fontSize: 10, color: C.muted, marginBottom: 16 }}>{t.cardsSubtitle}</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(260px, 100%), 1fr))", gap: 12 }}>
        {DEMO_PLAYERS.map((p, i) => <FMPlayerCard key={p.name} player={p} delay={i * 150} />)}
      </div>
    </div>
  );
}

function MatchDemo() {
  const { t } = useT();
  const phases = [
    { phase: t.matchPhase1, home: "Inter", away: "Lazio", homeVal: "62%", awayVal: "38%" },
    { phase: t.matchPhase2, home: "Inter", away: "Lazio", homeVal: "7", awayVal: "2" },
    { phase: t.matchPhase3, home: "Inter", away: "Lazio", homeVal: "23", awayVal: "11" },
  ];

  return (
    <div>
      <div style={{ fontFamily: barlow, fontWeight: 800, fontSize: 16, color: C.text, marginBottom: 4 }}>{t.matchTitle}</div>
      <div style={{ fontFamily: mono, fontSize: 10, color: C.muted, marginBottom: 16 }}>{t.matchSubtitle}</div>

      {/* Match header */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "center", gap: 12,
        padding: "12px 14px", borderRadius: 14, background: C.bg, border: `1px solid ${C.border}`, marginBottom: 16, flexWrap: "wrap" as const,
      }}>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontFamily: barlow, fontWeight: 800, fontSize: 16, color: C.text }}>INTER</div>
          <div style={{ fontFamily: mono, fontSize: 9, color: C.muted }}>Cristian Chivu</div>
        </div>
        <div style={{
          padding: "8px 16px", borderRadius: 10,
          background: C.lime + "12", border: `1px solid ${C.lime}30`,
          fontFamily: mono, fontWeight: 800, fontSize: 20, color: C.lime,
        }}>3 — 0</div>
        <div style={{ textAlign: "left" }}>
          <div style={{ fontFamily: barlow, fontWeight: 800, fontSize: 16, color: C.text }}>LAZIO</div>
          <div style={{ fontFamily: mono, fontSize: 9, color: C.muted }}>Maurizio Sarri</div>
        </div>
      </div>

      {/* Phase stats */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {phases.map((p, i) => (
          <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: 12, alignItems: "center", padding: "10px 14px", borderRadius: 10, background: C.bg }}>
            <div style={{ textAlign: "right", fontFamily: mono, fontWeight: 700, fontSize: 14, color: C.lime }}>{p.homeVal}</div>
            <div style={{ fontFamily: barlow, fontSize: 10, color: C.dim, letterSpacing: "0.08em", textAlign: "center", minWidth: 80 }}>{p.phase}</div>
            <div style={{ textAlign: "left", fontFamily: mono, fontWeight: 700, fontSize: 14, color: C.muted }}>{p.awayVal}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
//  STATS COUNTER SECTION
// ═══════════════════════════════════════════════════════════════
function StatsSection() {
  const { ref, visible } = useInView(0.3);
  const { t } = useT();
  const v1 = useCounter(7, 1200, visible);
  const v2 = useCounter(10, 1200, visible);

  const stats = [
    { value: v1.toString(), label: t.stat1Label, accent: C.lime },
    { value: `1-${v2}`, label: t.stat2Label, accent: C.cyan },
    { value: t.stat3Value, label: t.stat3Label2, accent: C.orange },
    { value: t.stat4Value, label: t.stat4Label, accent: C.purple },
  ];

  return (
    <section ref={ref} style={{ padding: "48px 20px", background: C.bg, borderTop: `1px solid ${C.border}`, borderBottom: `1px solid ${C.border}` }}>
      <div style={{ maxWidth: 900, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(140px, 45%), 1fr))", gap: 16 }}>
        {stats.map((s, i) => (
          <div key={i} style={{
            textAlign: "center", padding: "18px 12px", borderRadius: 14,
            background: C.card, border: `1px solid ${C.border}`,
            transform: visible ? "translateY(0) scale(1)" : "translateY(10px) scale(0.96)",
            opacity: visible ? 1 : 0,
            transition: `all 0.5s ease ${i * 0.1}s`,
          }}>
            <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 28, color: s.accent, lineHeight: 1 }}>{s.value}</div>
            <div style={{ fontFamily: barlow, fontSize: 10, color: C.dim, letterSpacing: "0.12em", textTransform: "uppercase" as const, marginTop: 6 }}>{s.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════
//  WORKFLOW SECTION — How it works
// ═══════════════════════════════════════════════════════════════
function WorkflowSection() {
  const { ref, visible } = useInView(0.15);
  const { t } = useT();

  const steps = [
    { n: "01", title: t.step1Title, desc: t.step1Desc, accent: C.lime },
    { n: "02", title: t.step2Title, desc: t.step2Desc, accent: C.cyan },
    { n: "03", title: t.step3Title, desc: t.step3Desc, accent: C.orange },
    { n: "04", title: t.step4Title, desc: t.step4Desc, accent: C.purple },
  ];

  return (
    <section ref={ref} style={{ padding: "60px 20px 70px", background: C.bg }}>
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        <div style={{ marginBottom: 8 }}>
          <span style={{ fontFamily: mono, fontSize: 10, color: C.orange, letterSpacing: "0.2em" }}>{t.workflowSection}</span>
        </div>
        <h2 style={{ fontFamily: barlow, fontWeight: 800, fontSize: "clamp(26px, 5vw, 42px)", color: C.text, lineHeight: 1.1, marginBottom: 36 }}>
          {t.workflowTitle1}<br />{t.workflowTitle2}
        </h2>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(200px, 100%), 1fr))", gap: 16 }}>
          {steps.map((s, i) => (
            <div key={i} style={{
              padding: 20, borderRadius: 16,
              background: C.card, border: `1px solid ${C.border}`,
              transform: visible ? "translateY(0)" : "translateY(20px)",
              opacity: visible ? 1 : 0,
              transition: `all 0.5s ease ${i * 0.12}s`,
              position: "relative" as const,
            }}>
              <div style={{
                position: "absolute" as const, top: -1, left: 20, padding: "4px 12px",
                borderRadius: "0 0 8px 8px",
                background: s.accent, fontFamily: mono, fontWeight: 800, fontSize: 10, color: C.bg,
              }}>{s.n}</div>
              <div style={{ fontFamily: barlow, fontWeight: 800, fontSize: 16, color: "#f1f5f9", marginTop: 20, marginBottom: 8, letterSpacing: "0.02em" }}>{s.title}</div>
              <div style={{ fontSize: 13, color: "#aab4bf", lineHeight: 1.75 }}>{s.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}



// ═══════════════════════════════════════════════════════════════
//  MAIN LANDING
// ═══════════════════════════════════════════════════════════════
export default function Landing() {
  const { t, lang, setLang } = useT();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: C.text, fontFamily: "Inter, system-ui, sans-serif", overflowX: "hidden", width: "100%" }}>


      {/* ─── NAV ─── */}
      <nav style={{
        position: "sticky", top: 0, zIndex: 50,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "10px 16px",
        background: scrolled ? "rgba(10,10,15,0.97)" : "rgba(10,10,15,0.85)",
        borderBottom: `1px solid ${scrolled ? C.lime + "15" : C.border}`,
        backdropFilter: "blur(12px)",
        transition: "all 0.3s ease",
      }}>
        <Logo size={0.9} />
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>

          {(["it", "en", "es"] as const).map((l) => (
            <button key={l} onClick={() => setLang(l)} style={{
              padding: "2px 6px", borderRadius: 4, fontSize: 8, fontFamily: mono, textTransform: "uppercase" as const,
              border: `1px solid ${C.lime}20`, cursor: "pointer",
              background: lang === l ? C.lime : "transparent", color: lang === l ? C.bg : C.dim,
              transition: "all 0.2s ease",
            }}>{l}</button>
          ))}
          <Link href="/sign-in" style={{
            fontSize: 11, padding: "7px 14px", borderRadius: 8, marginLeft: 4,
            border: `1px solid ${C.lime}30`, color: C.text,
            fontFamily: barlow, fontWeight: 700, letterSpacing: "0.08em", textDecoration: "none",
            background: "rgba(17,17,27,0.85)",
          }}>{t.navSignIn}</Link>
        </div>
      </nav>

      {/* ─── HERO ─── */}
      <section style={{ position: "relative", overflow: "hidden" }}>
        <img src="/hero_scout_stadium.jpg" alt="Scout in stadium"
          style={{
            width: "100%", height: "auto", minHeight: 300, maxHeight: 520,
            objectFit: "cover", objectPosition: "center 30%", display: "block",
            filter: "brightness(0.65) contrast(1.1) saturate(0.95)",
          }}
        />
        <div style={{
          position: "absolute", inset: 0,
          background: `linear-gradient(180deg, rgba(10,10,15,0.05) 0%, rgba(10,10,15,0.15) 35%, rgba(10,10,15,0.75) 75%, ${C.bg} 100%)`,
        }} />
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "0 20px 28px" }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 12px",
            borderRadius: 999, border: `1px solid ${C.lime}50`, background: C.lime + "15", marginBottom: 14,
          }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: C.lime, boxShadow: `0 0 10px ${C.lime}aa` }} />
            <span style={{ fontSize: 9, color: C.lime, fontFamily: mono, letterSpacing: "0.14em", textTransform: "uppercase" as const }}>
              {t.heroBadge}
            </span>
          </div>
          <h1 style={{
            fontFamily: barlow, fontWeight: 900, fontSize: "clamp(36px, 9vw, 72px)",
            lineHeight: 0.92, letterSpacing: "-0.5px", margin: 0,
            textShadow: "0 2px 20px rgba(0,0,0,0.8), 0 0 40px rgba(0,0,0,0.5)",
          }}>
            <span style={{ color: "#ffffff" }}>{t.heroHeadline1}</span><br />
            <span style={{ color: C.lime, textShadow: `0 0 30px ${C.lime}40, 0 2px 15px rgba(0,0,0,0.7)` }}>{t.heroHeadline2}</span><br />
            <span style={{ fontSize: "0.65em", color: "#e2e8f0", fontWeight: 700, textShadow: "0 2px 12px rgba(0,0,0,0.7)" }}>{t.heroHeadline3} {t.heroHeadline4}</span>
          </h1>
        </div>
      </section>

      {/* ─── CTA + DESC ─── */}
      <section style={{ padding: "28px 20px 40px", background: C.bg }}>
        <p style={{ fontSize: 15, color: "#c8d1db", lineHeight: 1.75, marginBottom: 24, maxWidth: 520 }}>
          {t.heroDesc2}
        </p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 0 }}>
          <Link href="/sign-up" style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            padding: "14px 32px", borderRadius: 12, fontSize: 14, fontWeight: 800,
            fontFamily: barlow, letterSpacing: "0.1em", textTransform: "uppercase" as const,
            background: C.lime, color: C.bg, textDecoration: "none",
            boxShadow: `0 0 30px ${C.lime}25, 0 4px 20px ${C.lime}15`,
            transition: "all 0.2s ease",
          }}>
            {t.navStartNow}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
          </Link>
          <Link href="/sign-in" style={{
            display: "inline-flex", alignItems: "center", padding: "14px 22px", borderRadius: 12,
            fontSize: 12, fontFamily: barlow, fontWeight: 700, letterSpacing: "0.08em",
            background: C.card, border: `1px solid ${C.lime}20`, color: C.text, textDecoration: "none",
          }}>{t.navSignIn}</Link>
          <Link href="/demo" style={{
            display: "inline-flex", alignItems: "center", gap: 6, padding: "14px 22px", borderRadius: 12,
            fontSize: 12, fontFamily: barlow, fontWeight: 700, letterSpacing: "0.08em",
            background: "transparent", border: `1px solid #a3e63544`, color: "#a3e635", textDecoration: "none",
          }}>◉ PROVA DEMO</Link>
        </div>
      </section>

      {/* ─── STATS ─── */}
      <StatsSection />

      {/* ─── WHY ─── */}
      <WhySection />

      {/* ─── FEATURES ─── */}
      <section style={{ padding: "60px 20px 70px", background: C.surface }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <div style={{ marginBottom: 8 }}>
            <span style={{ fontFamily: mono, fontSize: 10, color: C.lime, letterSpacing: "0.2em" }}>{t.featuresSection}</span>
          </div>
          <h2 style={{ fontFamily: barlow, fontWeight: 800, fontSize: "clamp(26px, 5vw, 42px)", color: C.text, lineHeight: 1.1, marginBottom: 36 }}>
            {t.featuresHeadline}
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(250px, 100%), 1fr))", gap: 16 }}>
            <FeatureCard index={0} accent={C.lime}
              icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>}
              title={t.feat1Title}
              desc={t.feat1Desc}
            />
            <FeatureCard index={1} accent={C.cyan}
              icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>}
              title={t.feat2Title}
              desc={t.feat2Desc}
            />
            <FeatureCard index={2} accent={C.orange}
              icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>}
              title={t.feat3Title}
              desc={t.feat3Desc}
            />
            <FeatureCard index={3} accent={C.purple}
              icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>}
              title={t.feat4Title}
              desc={t.feat4Desc}
            />
            <FeatureCard index={4} accent={C.cyan}
              icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>}
              title={t.feat5Title}
              desc={t.feat5Desc}
            />
            <FeatureCard index={5} accent={C.lime}
              icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>}
              title={t.feat6Title}
              desc={t.feat6Desc}
            />
          </div>
        </div>
      </section>

      {/* ─── LIVE DEMO ─── */}
      <LiveDemoSection />

      {/* ─── WORKFLOW ─── */}
      <WorkflowSection />

      {/* ─── CTA FINALE ─── */}
      <section style={{ padding: "70px 20px 80px", background: C.surface, textAlign: "center" }}>
        <div style={{ maxWidth: 600, margin: "0 auto" }}>
          <span style={{ fontFamily: mono, fontSize: 10, color: C.lime, letterSpacing: "0.2em" }}>{t.ctaSectionLabel}</span>
          <h2 style={{ fontFamily: barlow, fontWeight: 900, fontSize: "clamp(30px, 7vw, 52px)", lineHeight: 1.05, marginTop: 12, marginBottom: 12, color: C.text }}>
            {t.ctaTitle1}<br /><span style={{ color: C.lime }}>{t.ctaTitle2}</span><br />{t.ctaTitle3}
          </h2>
          <p style={{ fontSize: 15, color: "#c8d1db", marginBottom: 28, lineHeight: 1.7 }}>
            {t.ctaDesc}
          </p>
          <Link href="/sign-up" style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            padding: "16px 40px", borderRadius: 14, fontSize: 15, fontWeight: 800,
            fontFamily: barlow, letterSpacing: "0.12em", textTransform: "uppercase" as const,
            background: C.lime, color: C.bg, textDecoration: "none",
            boxShadow: `0 0 40px ${C.lime}30, 0 4px 24px ${C.lime}18`,
          }}>
            {t.navCreateAccount}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
          </Link>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer style={{ padding: "24px 20px 32px", borderTop: `1px solid ${C.border}`, background: C.bg }}>
        <div style={{ maxWidth: 900, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <div>
            <Logo size={0.8} />
            <div style={{ fontFamily: mono, fontSize: 9, color: C.dark, marginTop: 6, letterSpacing: "0.06em" }}>
              {t.footerTagline}
            </div>
          </div>
          <span style={{ fontSize: 9, color: C.dark, fontFamily: mono }}>2024-{new Date().getFullYear()} T-ScoutID</span>
        </div>
      </footer>

      {/* Pulse animation removed */}
    </div>
  );
}
