import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Layout } from "../../components/layout";
import { useT } from "../../lib/i18n";
import { api } from "../../lib/api";
import { useLocation, Link } from "wouter";
import { useState, useRef } from "react";
import {
  ArrowLeft, Star, StarOff, Plus, Calendar, Ruler,
  MapPin, Clock, X, Save, AlertCircle, FileSearch, ChevronRight, Pencil,
  Share2, Copy, Check, Link as LinkIcon, Camera, Loader2,
} from "lucide-react";
import { useToast } from "../../components/toast";
import { SomatotipoCard } from "../../components/somatotipo-card";
import { FMPlayerSummary } from "../../components/fm-player-summary";

function getRatingColor(v: number) {
  return v >= 8 ? "#a3e635" : v >= 6 ? "#06b6d4" : v >= 4 ? "#fb923c" : "#ef4444";
}

function getRatingLabel(v: number) {
  return v >= 9 ? "ELITE" : v >= 8 ? "TOP" : v >= 7 ? "BUONO" : v >= 6 ? "MEDIO" : v >= 5 ? "BASSO" : "SCARSO";
}

function getRecommendationStyle(r: string) {
  const map: Record<string, { bg: string; color: string; label: string }> = {
    da_prendere: { bg: "#a3e63522", color: "#a3e635", label: "Da prendere" },
    da_rivedere: { bg: "#06b6d422", color: "#06b6d4", label: "Da rivedere" },
    da_rivedere_prospettiva: { bg: "#8b5cf622", color: "#8b5cf6", label: "Da rivedere in prospettiva" },
    da_non_prendere: { bg: "#ef444422", color: "#ef4444", label: "Da non prendere" },
    // legacy
    firma: { bg: "#a3e63522", color: "#a3e635", label: "FIRMA" },
    segui: { bg: "#06b6d422", color: "#06b6d4", label: "SEGUI" },
    scarta: { bg: "#ef444422", color: "#ef4444", label: "SCARTA" },
    rivaluta: { bg: "#fb923c22", color: "#fb923c", label: "RIVALUTA" },
  };
  return map[r] || { bg: "#ffffff11", color: "#94a3b8", label: r?.toUpperCase() || "" };
}

function calcAge(dob?: string) {
  if (!dob) return null;
  const birth = new Date(dob);
  const now = new Date();
  return now.getFullYear() - birth.getFullYear() -
    (now < new Date(now.getFullYear(), birth.getMonth(), birth.getDate()) ? 1 : 0);
}

/** RAE — Relative Age Effect
 *  Q1 (Gen-Mar) = vantaggio massimo → verde
 *  Q2 (Apr-Giu) = lieve vantaggio → lime
 *  Q3 (Lug-Set) = lieve svantaggio → ambra
 *  Q4 (Ott-Dic) = svantaggio massimo → rosso/ambra
 *  Intuitivo: barra 4 segmenti, quello attivo evidenziato + emoji + tooltip testuale */
function getRae(dob?: string) {
  if (!dob) return null;
  const month = new Date(dob).getMonth(); // 0-11
  const q = month < 3 ? 1 : month < 6 ? 2 : month < 9 ? 3 : 4;
  const labels: Record<number, { short: string; long: string; color: string; icon: string }> = {
    1: { short: "Q1", long: "Trimestre favorevole — vantaggio fisico nell'annata", color: "#22c55e", icon: "🟢" },
    2: { short: "Q2", long: "Secondo trimestre — lieve vantaggio", color: "#a3e635", icon: "🟡" },
    3: { short: "Q3", long: "Terzo trimestre — lieve svantaggio, margine di crescita", color: "#f59e0b", icon: "🟠" },
    4: { short: "Q4", long: "Trimestre sfavorevole — potenziale sottovalutato, alto margine di crescita", color: "#ef4444", icon: "🔴" },
  };
  return { quarter: q, ...labels[q] };
}

// ── Enhanced Radar Chart ─────────────────────────────────────────────────────
function RadarChart({ scores }: { scores: Array<{ label: string; value: number; color: string }> }) {
  const n = scores.length;
  if (n < 3) return null;
  const size = 260;
  const cx = size / 2;
  const cy = size / 2;
  const r = 95;
  const angle = (i: number) => (Math.PI * 2 * i) / n - Math.PI / 2;
  const gridPt = (i: number, ratio: number) => ({
    x: cx + r * ratio * Math.cos(angle(i)),
    y: cy + r * ratio * Math.sin(angle(i)),
  });
  const polyPoints = scores.map((s, i) => gridPt(i, Math.max(s.value / 10, 0.05)));
  const polyStr = polyPoints.map((p) => `${p.x},${p.y}`).join(" ");
  const grids = [0.2, 0.4, 0.6, 0.8, 1];

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-[260px]">
      {/* Grid rings */}
      {grids.map((g) => {
        const pts = scores.map((_, i) => gridPt(i, g)).map((p) => `${p.x},${p.y}`).join(" ");
        return (
          <polygon key={g} points={pts} fill="none"
            stroke={g === 1 ? "#252532" : "#1e1e2a"}
            strokeWidth={g === 1 ? 1 : 0.5} />
        );
      })}
      {/* Axis lines */}
      {scores.map((_, i) => {
        const end = gridPt(i, 1);
        return <line key={i} x1={cx} y1={cy} x2={end.x} y2={end.y} stroke="#252532" strokeWidth={0.8} />;
      })}
      {/* Filled polygon */}
      <polygon points={polyStr} fill="#a3e63520" stroke="#a3e635" strokeWidth={2} strokeLinejoin="round" />
      {/* Dots */}
      {polyPoints.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={4} fill={scores[i].color} stroke="#0a0a0f" strokeWidth={1.5} />
      ))}
      {/* Labels */}
      {scores.map((s, i) => {
        const lp = { x: cx + (r + 26) * Math.cos(angle(i)), y: cy + (r + 26) * Math.sin(angle(i)) };
        return (
          <g key={s.label}>
            <text x={lp.x} y={lp.y - 5} textAnchor="middle" dominantBaseline="middle"
              fontSize={8} fill={s.color} fontFamily="'Barlow Condensed', sans-serif"
              fontWeight="700" letterSpacing="1">
              {s.label.toUpperCase()}
            </text>
            <text x={lp.x} y={lp.y + 8} textAnchor="middle" dominantBaseline="middle"
              fontSize={9} fill="#f8fafc" fontFamily="monospace" fontWeight="bold">
              {s.value.toFixed(1)}
            </text>
          </g>
        );
      })}
      {/* Center score */}
      <circle cx={cx} cy={cy} r={22} fill="#0a0a0f" stroke="#252532" strokeWidth={1} />
    </svg>
  );
}

// ── Skill tag ────────────────────────────────────────────────────────────────
const SKILL_TAGS: Record<string, string[]> = {
  GK: ["Riflessi", "Uscite", "Comunicazione", "Piedi", "Leadership"],
  CB: ["Marcatura", "Anticipo", "Colpo di testa", "Costruzione", "Fisicità"],
  RB: ["Sovrapposizioni", "Cross", "Difesa 1v1", "Velocità", "Resistenza"],
  LB: ["Sovrapposizioni", "Cross", "Difesa 1v1", "Velocità", "Resistenza"],
  CDM: ["Interdizione", "Copertura", "Passaggio", "Visione", "Fisicità"],
  CM: ["Passaggio", "Visione", "Pressing", "Inserimento", "Tecnica"],
  CAM: ["Visione", "Dribbling", "Passaggio filtrante", "Tiro", "Tecnica"],
  RW: ["Velocità", "Dribbling", "Cross", "Tiro", "1v1"],
  LW: ["Velocità", "Dribbling", "Cross", "Tiro", "1v1"],
  ST: ["Finalizzazione", "Colpo di testa", "Movimenti", "Tiro", "Forza"],
};

function SkillTags({ position }: { position: string }) {
  const tags = SKILL_TAGS[position] || ["Tecnica", "Tattica", "Fisica", "Mentale"];
  const colors = ["#a3e635", "#06b6d4", "#fb923c", "#a855f7", "#3b82f6"];
  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((tag, i) => (
        <span key={tag} className="text-xs font-bold px-2.5 py-1 rounded-lg"
          style={{
            background: colors[i % colors.length] + "18",
            color: colors[i % colors.length],
            border: `1px solid ${colors[i % colors.length]}33`,
            fontFamily: "'Barlow Condensed', sans-serif",
            letterSpacing: "0.03em",
          }}>
          {tag}
        </span>
      ))}
    </div>
  );
}

// ── Stat bar ─────────────────────────────────────────────────────────────────
function StatBar({ label, value, color }: { label: string; value: number; color: string }) {
  const pct = (value / 10) * 100;
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs w-28 flex-shrink-0 uppercase tracking-wide"
        style={{ color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>
        {label}
      </span>
      <div className="flex-1 h-1.5 rounded-full" style={{ background: "#1a1a24" }}>
        <div className="h-1.5 rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="text-xs font-bold font-mono w-6 text-right" style={{ color }}>
        {value.toFixed(1)}
      </span>
    </div>
  );
}

// ── Evaluation Form (quick, from players page) ───────────────────────────────
function EvaluationForm({ playerId, onClose, isGK }: { playerId: string; onClose: () => void; isGK: boolean }) {
  const { t } = useT();
  const qc = useQueryClient();
  const toast = useToast();

  const techFields = [
    { key: "techPrimoControllo", label: "Primo controllo" },
    { key: "techPassaggioCort", label: "Pass. corto" },
    { key: "techPassaggioLungo", label: "Pass. lungo" },
    { key: "techDribbling", label: "Dribbling" },
    { key: "techTiro", label: "Tiro" },
    { key: "techCross", label: "Cross" },
    { key: "techColpoTesta", label: "Colpo di testa" },
    { key: "techPiedeDebole", label: "Piede debole" },
    { key: "techGuidaPalla", label: "Guida palla" },
    { key: "techDifesaPalla", label: "Difesa palla" },
    { key: "techContrasto", label: "Contrasto" },
    { key: "techUnoControUno", label: "1 contro 1" },
  ];
  const tactFields = [
    { key: "tactPosizionamento", label: "Posizionamento" },
    { key: "tactLetturaGioco", label: "Lettura gioco" },
    { key: "tactPressing", label: "Pressing" },
    { key: "tactTransizioni", label: "Transizioni" },
    { key: "tactMovimentoSenzaPalla", label: "Mov. senza palla" },
    { key: "tactCompOrdineFase", label: "Ordine di fase" },
    { key: "tactMarcamento", label: "Marcamento" },
    { key: "tactInserimentoOffensivo", label: "Inserimento off." },
  ];
  const physFields = [
    { key: "physVelocita", label: "Velocità" },
    { key: "physAccelerazione", label: "Accelerazione" },
    { key: "physForza", label: "Forza" },
    { key: "physResistenza", label: "Resistenza" },
    { key: "physSalto", label: "Salto" },
    { key: "physAgilita", label: "Agilità" },
    { key: "physRapidita", label: "Rapidità" },
    { key: "physProgressione", label: "Progressione" },
    { key: "physRecupero", label: "Recupero" },
  ];
  const mentFields = [
    { key: "mentPersonalita", label: "Personalità" },
    { key: "mentLeadership", label: "Leadership" },
    { key: "mentCoraggio", label: "Coraggio" },
    { key: "mentConcentrazione", label: "Concentrazione" },
    { key: "mentDeterminazione", label: "Determinazione" },
  ];
  const gkFields = [
    { key: "gkPresa", label: "Presa" },
    { key: "gkUsciteBasse", label: "Uscite basse" },
    { key: "gkUsciteAlte", label: "Uscite alte" },
    { key: "gkRinvii", label: "Rinvii" },
    { key: "gkRiflessi", label: "Riflessi" },
    { key: "gkPiedi", label: "Piedi" },
  ];

  const allFields = [...techFields, ...tactFields, ...physFields, ...mentFields, ...(isGK ? gkFields : [])];
  const initVals = Object.fromEntries(allFields.map((f) => [f.key, 6]));
  const [form, setForm] = useState<Record<string, any>>({
    recommendation: "segui", globalRating: 6, summary: "",
    evaluationDate: new Date().toISOString().split("T")[0],
    ...initVals,
  });
  const [error, setError] = useState("");
  const [activeSection, setActiveSection] = useState("tecnica");

  const sections = [
    { key: "tecnica", label: t.tecnica, fields: techFields, color: "#a3e635" },
    { key: "tattica", label: t.tattica, fields: tactFields, color: "#06b6d4" },
    { key: "fisica", label: t.fisica, fields: physFields, color: "#fb923c" },
    { key: "mentale", label: t.mentale, fields: mentFields, color: "#a855f7" },
    ...(isGK ? [{ key: "portiere", label: t.portiere, fields: gkFields, color: "#3b82f6" }] : []),
  ];

  const mutation = useMutation({
    mutationFn: async () => {
      const res = await api.evaluations.$post({
        json: { ...form, playerId, globalRating: Number(form.globalRating) },
      });
      if (!res.ok) throw new Error("Error");
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["playerDetail", playerId] });
      toast.success("Valutazione salvata!");
      onClose();
    },
    onError: () => { setError(t.error); toast.error(t.error); },
  });

  return (
    <div className="rounded-2xl p-5 mb-4" style={{ background: "#0a0a0f", border: "1px solid #a3e63544" }}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold tracking-wider" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}>
          {t.addEvaluation}
        </h3>
        <button onClick={onClose} style={{ color: "#94a3b8" }}><X size={16} /></button>
      </div>
      {error && <div className="flex items-center gap-2 text-sm mb-3" style={{ color: "#ef4444" }}><AlertCircle size={12} /> {error}</div>}
      <div className="grid sm:grid-cols-2 gap-4 mb-5">
        <div>
          <label className="text-xs uppercase tracking-widest mb-1 block" style={{ color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>
            {t.overall} ({form.globalRating})
          </label>
          <input type="range" min={1} max={10} step={1} value={form.globalRating}
            onChange={(e) => setForm((f) => ({ ...f, globalRating: e.target.value }))}
            className="w-full" style={{ accentColor: "#a3e635" }} />
        </div>
        <div>
          <label className="text-xs uppercase tracking-widest mb-1 block" style={{ color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>{t.recommendation}</label>
          <div className="flex gap-1.5 flex-wrap">
            {(["da_prendere", "da_rivedere", "da_rivedere_prospettiva", "da_non_prendere"] as const).map((r) => {
              const s = getRecommendationStyle(r);
              return (
                <button key={r} onClick={() => setForm((f) => ({ ...f, recommendation: r }))}
                  className="text-xs font-bold px-2.5 py-1.5 rounded-lg transition-all"
                  style={{ background: form.recommendation === r ? s.color : s.bg, color: form.recommendation === r ? "#000" : s.color, border: `1px solid ${s.color}44`, fontFamily: "'Barlow Condensed', sans-serif" }}>
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      <div className="flex gap-1 flex-wrap mb-4">
        {sections.map((s) => (
          <button key={s.key} onClick={() => setActiveSection(s.key)}
            className="text-xs px-3 py-1.5 rounded-lg font-bold transition-all"
            style={{ background: activeSection === s.key ? s.color : "#1a1a24", color: activeSection === s.key ? "#000" : s.color, fontFamily: "'Barlow Condensed', sans-serif" }}>
            {s.label}
          </button>
        ))}
      </div>
      {sections.filter((s) => s.key === activeSection).map((section) => (
        <div key={section.key} className="grid sm:grid-cols-2 gap-3 mb-4">
          {section.fields.map((field) => (
            <div key={field.key}>
              <label className="flex items-center justify-between text-xs mb-1" style={{ color: section.color, fontFamily: "'Barlow Condensed', sans-serif" }}>
                <span>{field.label}</span><span className="font-bold font-mono">{form[field.key]}</span>
              </label>
              <input type="range" min={1} max={10} step={1} value={form[field.key]}
                onChange={(e) => setForm((f) => ({ ...f, [field.key]: Number(e.target.value) }))}
                className="w-full" style={{ accentColor: section.color }} />
            </div>
          ))}
        </div>
      ))}
      <div className="mb-4">
        <label className="block text-xs mb-1.5 uppercase tracking-widest" style={{ color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>{t.notes}</label>
        <textarea value={form.summary} onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))}
          rows={3} className="w-full px-4 py-3 rounded-xl text-sm outline-none resize-none"
          style={{ background: "#1a1a24", border: "1px solid #252532", color: "#f8fafc" }}
          placeholder="Sintesi, osservazioni tecniche..."
          onFocus={(e) => ((e.target as HTMLElement).style.borderColor = "#a3e635")}
          onBlur={(e) => ((e.target as HTMLElement).style.borderColor = "#252532")} />
      </div>
      <button onClick={() => mutation.mutate()} disabled={mutation.isPending}
        className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold"
        style={{ background: "#a3e635", color: "#000", fontFamily: "'Barlow Condensed', sans-serif", opacity: mutation.isPending ? 0.7 : 1 }}>
        <Save size={13} /> {mutation.isPending ? "..." : t.save}
      </button>
    </div>
  );
}

// ── Share Modal ───────────────────────────────────────────────────────────────
function ShareModal({ playerId, onClose }: { playerId: string; onClose: () => void }) {
  const [shareToken, setShareToken] = useState<string | null>(null);
  const [shareEnabled, setShareEnabled] = useState(false);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  const shareUrl = shareToken
    ? `${window.location.origin}/share/player/${shareToken}`
    : null;

  const enable = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/players/share/${playerId}/enable`, { method: "POST" });
      const data = await res.json();
      setShareToken(data.shareToken);
      setShareEnabled(true);
    } finally {
      setLoading(false);
    }
  };

  const disable = async () => {
    setLoading(true);
    try {
      await fetch(`/api/players/share/${playerId}/disable`, { method: "POST" });
      setShareToken(null);
      setShareEnabled(false);
    } finally {
      setLoading(false);
    }
  };

  const copy = () => {
    if (!shareUrl) return;
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.8)" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="rounded-2xl p-6 w-full max-w-md" style={{ background: "#12121a", border: "1px solid #252532" }}>
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Share2 size={16} style={{ color: "#a3e635" }} />
            <h3 className="font-bold text-sm uppercase tracking-widest"
              style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}>
              Condividi scheda
            </h3>
          </div>
          <button onClick={onClose} style={{ color: "#475569" }}><X size={16} /></button>
        </div>

        <p className="text-xs mb-5" style={{ color: "#475569" }}>
          Genera un link pubblico — chiunque lo abbia può vedere la scheda senza login.
        </p>

        {!shareEnabled ? (
          <button onClick={enable} disabled={loading}
            className="w-full py-3 rounded-xl font-bold text-sm"
            style={{ background: "#a3e635", color: "#000", fontFamily: "'Barlow Condensed', sans-serif", opacity: loading ? 0.7 : 1 }}>
            {loading ? "Generazione..." : "Genera link pubblico"}
          </button>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center gap-2 p-3 rounded-xl" style={{ background: "#0a0a0f", border: "1px solid #252532" }}>
              <LinkIcon size={12} style={{ color: "#475569", flexShrink: 0 }} />
              <span className="text-xs flex-1 truncate font-mono" style={{ color: "#94a3b8" }}>{shareUrl}</span>
              <button onClick={copy}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold flex-shrink-0"
                style={{ background: copied ? "#a3e635" : "#1a1a24", color: copied ? "#000" : "#94a3b8" }}>
                {copied ? <Check size={11} /> : <Copy size={11} />}
                {copied ? "Copiato!" : "Copia"}
              </button>
            </div>
            <button onClick={disable} disabled={loading}
              className="w-full py-2 rounded-xl text-xs font-bold"
              style={{ background: "transparent", border: "1px solid #ef444433", color: "#ef4444" }}>
              {loading ? "..." : "Disattiva link"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Radar scores da player (scheda) ──────────────────────────────────────────
function buildPlayerRadar(p: any): Array<{ label: string; value: number; color: string }> {
  const scores: Array<{ label: string; value: number; color: string }> = [];
  if (p.techScore != null) scores.push({ label: "TECNICA", value: p.techScore, color: "#a3e635" });
  if (p.tactScore != null) scores.push({ label: "TATTICA", value: p.tactScore, color: "#06b6d4" });
  if (p.mentScore != null) scores.push({ label: "MENTALE", value: p.mentScore, color: "#a855f7" });
  if (p.cogScore != null) scores.push({ label: "COGNITIVO", value: p.cogScore, color: "#fb923c" });
  return scores;
}

// ── StatBars dettaglio per sezione ────────────────────────────────────────────
function SectionBars({ items }: { items: Array<{ label: string; value: number; color: string }> }) {
  return (
    <div className="space-y-2">
      {items.filter(i => i.value != null).map(i => (
        <StatBar key={i.label} label={i.label} value={i.value} color={i.color} />
      ))}
    </div>
  );
}

// ── Progression Chart (SVG puro, no lib) ─────────────────────────────────────
function ProgressionChart({ reports }: { reports: any[] }) {
  // reports è array {report: {...}} ordinato per reportDate ASC
  const data = [...reports]
    .map(({ report: r }) => ({
      date: r.reportDate || r.createdAt?.split("T")?.[0] || "?",
      ovr: r.globalRating ?? null,
      tech: r.techScore ?? null,
      tact: r.tactScore ?? null,
      phys: r.physScore ?? null,
      ment: r.mentScore ?? null,
      rec: r.recommendation ?? null,
    }))
    .filter((d) => d.ovr !== null)
    .sort((a, b) => a.date.localeCompare(b.date));

  if (data.length === 0) {
    return (
      <div className="text-center py-20 rounded-2xl" style={{ background: "#12121a", border: "1px solid #252532" }}>
        <p className="text-sm mb-2" style={{ color: "#475569" }}>Nessun dato di progressione</p>
        <p className="text-xs" style={{ color: "#333344" }}>Crea almeno 2 report con rating globale per visualizzare il grafico</p>
      </div>
    );
  }

  const W = 640, H = 260, PAD = { t: 20, r: 20, b: 48, l: 44 };
  const chartW = W - PAD.l - PAD.r;
  const chartH = H - PAD.t - PAD.b;
  const n = data.length;
  const xPos = (i: number) => PAD.l + (n === 1 ? chartW / 2 : (i / (n - 1)) * chartW);
  const yPos = (v: number) => PAD.t + chartH - ((v - 1) / 9) * chartH;
  const lineFor = (key: "ovr" | "tech" | "tact" | "phys" | "ment", color: string, width = 1.5) => {
    const pts = data.map((d, i) => d[key] !== null ? `${xPos(i)},${yPos(d[key]!)}` : null).filter(Boolean);
    if (pts.length < 1) return null;
    // Build path with gaps for nulls
    let d2 = "";
    data.forEach((dd, i) => {
      if (dd[key] === null) return;
      d2 += (d2 === "" ? "M" : " L") + `${xPos(i)},${yPos(dd[key]!)}`;
    });
    return <path d={d2} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" strokeLinecap="round" />;
  };

  const grids = [2, 4, 6, 8, 10];
  const recColors: Record<string, string> = { firma: "#a3e635", segui: "#06b6d4", rivaluta: "#fb923c", scarta: "#ef4444" };

  return (
    <div className="rounded-2xl p-5" style={{ background: "#12121a", border: "1px solid #252532" }}>
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs font-mono uppercase tracking-widest" style={{ color: "#475569" }}>PROGRESSIONE RATING NEL TEMPO</p>
        <div className="flex items-center gap-3 flex-wrap">
          {[
            { label: "OVR", color: "#f8fafc", width: 2.5 },
            { label: "TEC", color: "#a3e635" },
            { label: "TAT", color: "#06b6d4" },
            { label: "FIS", color: "#fb923c" },
            { label: "MEN", color: "#a855f7" },
          ].map(({ label, color }) => (
            <div key={label} className="flex items-center gap-1.5">
              <div className="w-4 h-0.5" style={{ background: color }} />
              <span className="text-[10px] font-mono" style={{ color: "#475569" }}>{label}</span>
            </div>
          ))}
        </div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ maxHeight: 260 }}>
        {/* Grid lines */}
        {grids.map((g) => (
          <g key={g}>
            <line x1={PAD.l} x2={W - PAD.r} y1={yPos(g)} y2={yPos(g)} stroke="#1e1e2a" strokeWidth={0.5} />
            <text x={PAD.l - 6} y={yPos(g)} textAnchor="end" dominantBaseline="middle"
              style={{ fontSize: 9, fill: "#475569", fontFamily: "monospace" }}>{g}</text>
          </g>
        ))}
        {/* Lines */}
        {lineFor("tech", "#a3e635")}
        {lineFor("tact", "#06b6d4")}
        {lineFor("phys", "#fb923c")}
        {lineFor("ment", "#a855f7")}
        {lineFor("ovr", "#f8fafc", 2.5)}
        {/* Dots + labels */}
        {data.map((d, i) => (
          <g key={i}>
            {d.ovr !== null && (
              <>
                <circle cx={xPos(i)} cy={yPos(d.ovr)} r={5} fill={recColors[d.rec ?? ""] || "#f8fafc"} stroke="#0a0a0f" strokeWidth={1.5} />
                <text x={xPos(i)} y={yPos(d.ovr) - 10} textAnchor="middle"
                  style={{ fontSize: 9, fill: "#f8fafc", fontFamily: "monospace", fontWeight: "bold" }}>
                  {d.ovr.toFixed(1)}
                </text>
              </>
            )}
            {/* Date label */}
            <text x={xPos(i)} y={H - PAD.b + 14} textAnchor="middle"
              style={{ fontSize: 8, fill: "#475569", fontFamily: "monospace" }}>
              {d.date.slice(5)}
            </text>
          </g>
        ))}
        {/* Axis */}
        <line x1={PAD.l} x2={PAD.l} y1={PAD.t} y2={H - PAD.b} stroke="#252532" strokeWidth={1} />
        <line x1={PAD.l} x2={W - PAD.r} y1={H - PAD.b} y2={H - PAD.b} stroke="#252532" strokeWidth={1} />
      </svg>
      {/* Table */}
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-xs" style={{ borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid #252532" }}>
              {["Data", "OVR", "TEC", "TAT", "FIS", "MEN", "Reco"].map((h) => (
                <th key={h} className="text-left pb-2 pr-3" style={{ color: "#475569", fontFamily: "'Barlow Condensed', sans-serif", textTransform: "uppercase", letterSpacing: "0.08em", fontSize: 10 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((d, i) => (
              <tr key={i} style={{ borderBottom: "1px solid #1a1a24" }}>
                <td className="py-2 pr-3 font-mono" style={{ color: "#94a3b8" }}>{d.date}</td>
                {(["ovr", "tech", "tact", "phys", "ment"] as const).map((k, ci) => {
                  const colors = ["#f8fafc", "#a3e635", "#06b6d4", "#fb923c", "#a855f7"];
                  return (
                    <td key={k} className="py-2 pr-3 font-mono font-bold" style={{ color: d[k] !== null ? colors[ci] : "#333344" }}>
                      {d[k] !== null ? (d[k] as number).toFixed(1) : "—"}
                    </td>
                  );
                })}
                <td className="py-2">
                  {d.rec ? (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase"
                      style={{ background: (recColors[d.rec] || "#475569") + "22", color: recColors[d.rec] || "#475569", fontFamily: "'Barlow Condensed', sans-serif" }}>
                      {d.rec}
                    </span>
                  ) : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Delta badge */}
      {data.length >= 2 && (() => {
        const first = data[0].ovr!;
        const last = data[data.length - 1].ovr!;
        const delta = last - first;
        const color = delta > 0 ? "#a3e635" : delta < 0 ? "#ef4444" : "#475569";
        return (
          <div className="mt-4 pt-4 border-t flex items-center gap-3" style={{ borderColor: "#252532" }}>
            <span className="text-xs" style={{ color: "#475569" }}>Variazione OVR ({data[0].date} → {data[data.length - 1].date})</span>
            <span className="text-sm font-bold font-mono" style={{ color }}>
              {delta > 0 ? "+" : ""}{delta.toFixed(1)}
            </span>
            <span className="text-xs" style={{ color: "#475569" }}>su {data.length} osservazioni</span>
          </div>
        );
      })()}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
export default function PlayerDetail({ params }: { params: { id: string } }) {
  const { t } = useT();
  const [, navigate] = useLocation();
  const qc = useQueryClient();
  const [showEvalForm, setShowEvalForm] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "report" | "valutazioni">("overview");
  const [showShare, setShowShare] = useState(false);
  const [photoUploading, setPhotoUploading] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);

  const uploadPhoto = async (file: File) => {
    setPhotoUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      if (!res.ok) throw new Error("upload failed");
      const { url } = await res.json();
      // PATCH player with new photo URL
      await fetch(`/api/players/${params.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photoUrl: url }),
      });
      qc.invalidateQueries({ queryKey: ["playerDetail", params.id] });
    } catch {}
    setPhotoUploading(false);
  };

  const { data: raw, isLoading } = useQuery({
    queryKey: ["playerDetail", params.id],
    queryFn: async () => {
      const res = await api.players[":id"].$get({ param: { id: params.id } });
      if (!res.ok) return null;
      return res.json();
    },
  });

  const { data: watchlistRaw = {} } = useQuery({
    queryKey: ["watchlist"],
    queryFn: async () => {
      const res = await api.watchlist.$get();
      if (!res.ok) return {};
      return res.json();
    },
  });

  // Reports for this player
  const { data: reportsRaw } = useQuery({
    queryKey: ["reports", params.id],
    queryFn: async () => {
      const res = await fetch(`/api/reports?playerId=${params.id}`);
      if (!res.ok) return { reports: [] };
      return res.json();
    },
  });

  const player = (raw as any)?.player || null;
  const evaluations = (raw as any)?.evaluations || [];
  const watchlist: any[] = (watchlistRaw as any)?.watchlist || [];
  const reports: any[] = (reportsRaw as any)?.reports || [];
  const isWatchlisted = watchlist.some((w: any) => w.playerId === params.id);

  const watchlistMutation = useMutation({
    mutationFn: async () => {
      if (isWatchlisted) {
        const entry = watchlist.find((w: any) => w.playerId === params.id);
        if (entry) await api.watchlist[":id"].$delete({ param: { id: entry.id } });
      } else {
        await api.watchlist.$post({ json: { playerId: params.id, priority: "medium" } });
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["watchlist"] }),
  });

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center gap-2 py-20" style={{ color: "#475569" }}>
          <span className="text-lg">🔎</span>
          <span className="text-sm">Osservando...</span>
        </div>
      </Layout>
    );
  }

  if (!player) {
    return (
      <Layout>
        <div className="text-center py-20">
          <p style={{ color: "#94a3b8" }}>Giocatore non trovato.</p>
          <button onClick={() => navigate("/players")} className="mt-3 text-sm" style={{ color: "#a3e635" }}>
            ← {t.back}
          </button>
        </div>
      </Layout>
    );
  }

  const p = player;
  const isGK = p.primaryPosition === "GK";
  const age = calcAge(p.dateOfBirth);
  const rae = getRae(p.dateOfBirth);

  // Latest report scores for radar
  const latestReport = reports[0]?.report;
  // Radar: preferisce dati scheda (più granulari), fallback su report
  const playerRadar = buildPlayerRadar(p);
  const reportRadar = latestReport
    ? [
        latestReport.techScore && { label: "TECNICA", value: latestReport.techScore, color: "#a3e635" },
        latestReport.tactScore && { label: "TATTICA", value: latestReport.tactScore, color: "#06b6d4" },
        latestReport.physScore && { label: "FISICA", value: latestReport.physScore, color: "#fb923c" },
        latestReport.mentScore && { label: "MENTALE", value: latestReport.mentScore, color: "#a855f7" },
        isGK && latestReport.gkScore && { label: "PORTIERE", value: latestReport.gkScore, color: "#3b82f6" },
      ].filter(Boolean) as Array<{ label: string; value: number; color: string }>
    : [];
  const radarScores = playerRadar.length > 0 ? playerRadar : reportRadar;
  const hasRadar = radarScores.length > 0;
  const radarSource = playerRadar.length > 0 ? "SCHEDA GIOCATORE" : "ULTIMO REPORT";
  const ovr = p.overallRating;
  const ovrColor = ovr ? getRatingColor(ovr) : "#475569";

  const TABS = [
    { id: "overview", label: "OVERVIEW" },
    { id: "report", label: `REPORT (${reports.length})` },
    { id: "progressione", label: "PROGRESSIONE" },
    { id: "valutazioni", label: `VALUTAZIONI (${evaluations.length})` },
  ] as const;

  return (
    <Layout>
      {showShare && <ShareModal playerId={params.id} onClose={() => setShowShare(false)} />}
      <div className="max-w-5xl mx-auto">
        <button onClick={() => navigate("/players")} className="flex items-center gap-2 text-sm mb-6" style={{ color: "#94a3b8" }}>
          <ArrowLeft size={14} /> {t.back}
        </button>

        {/* ── HERO CARD premium ─────────────────────────────────────────── */}
        <div className="rounded-3xl overflow-hidden mb-6 relative" style={{ background: "#0d0d18", border: `1px solid ${ovrColor}22` }}>
          {/* Background glow */}
          <div className="absolute inset-0 pointer-events-none" style={{
            background: `radial-gradient(ellipse at top left, ${ovrColor}08 0%, transparent 60%)`,
          }} />
          {/* Top gradient bar */}
          <div className="h-1 w-full" style={{ background: `linear-gradient(90deg, ${ovrColor}, ${ovrColor}44, transparent)` }} />

          <div className="relative p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row items-start gap-6">

              {/* Avatar */}
              <div className="relative flex-shrink-0">
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadPhoto(f); e.target.value = ""; }}
                />
                <div
                  className="w-28 h-28 sm:w-36 sm:h-36 rounded-3xl flex items-center justify-center text-6xl font-bold relative overflow-hidden cursor-pointer group"
                  style={{
                    background: p.photoUrl ? "transparent" : `linear-gradient(145deg, ${ovrColor}18, #0a0a0f)`,
                    border: `2px solid ${ovrColor}33`,
                    color: ovrColor,
                    fontFamily: "'Barlow Condensed', sans-serif",
                    boxShadow: `0 0 40px ${ovrColor}18`,
                  }}
                  onClick={() => photoInputRef.current?.click()}
                  title="Cambia foto profilo"
                >
                  {p.photoUrl ? (
                    <img
                      src={p.photoUrl}
                      alt={`${p.firstName} ${p.lastName}`}
                      style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 20 }}
                    />
                  ) : (
                    <>
                      <div className="absolute inset-0 opacity-[0.06]" style={{
                        backgroundImage: "repeating-linear-gradient(45deg, #fff 0, #fff 1px, transparent 1px, transparent 8px)",
                      }} />
                      <span className="relative z-10">
                        {p.firstName?.[0]?.toUpperCase()}{p.lastName?.[0]?.toUpperCase()}
                      </span>
                    </>
                  )}
                  {/* Hover overlay */}
                  <div className="absolute inset-0 flex items-center justify-center rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{ background: "rgba(0,0,0,0.6)" }}>
                    {photoUploading
                      ? <Loader2 size={24} style={{ color: "#fff", animation: "spin 1s linear infinite" }} />
                      : <Camera size={24} style={{ color: "#fff" }} />}
                  </div>
                </div>
                {/* Position badge */}
                <div
                  className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs font-bold font-mono whitespace-nowrap"
                  style={{ background: "#06b6d4", color: "#000", boxShadow: "0 2px 12px #06b6d440" }}
                >
                  {p.primaryPosition}
                </div>
              </div>

              {/* Main info */}
              <div className="flex-1 min-w-0 mt-2">
                {/* Club */}
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-1.5 h-1.5 rounded-full" style={{ background: "#a3e635" }} />
                  <p className="text-xs font-mono uppercase tracking-widest" style={{ color: "#475569" }}>
                    {p.currentClub || "Senza club"}{p.league ? ` · ${p.league}` : ""}
                  </p>
                </div>

                {/* Name + OVR */}
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div>
                    <h1
                      className="text-5xl sm:text-6xl font-bold tracking-tight leading-none"
                      style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}
                    >
                      {p.firstName}
                    </h1>
                    <h1
                      className="text-5xl sm:text-6xl font-bold tracking-tight leading-none"
                      style={{ fontFamily: "'Barlow Condensed', sans-serif", color: ovrColor }}
                    >
                      {p.lastName?.toUpperCase()}
                    </h1>
                    {p.secondaryPosition && (
                      <span className="text-xs mt-2 inline-block px-2 py-0.5 rounded"
                        style={{ background: "#1a1a24", color: "#475569", border: "1px solid #252532" }}>
                        + {p.secondaryPosition}
                      </span>
                    )}
                  </div>

                  {/* OVR badge */}
                  {ovr && (
                    <div className="flex flex-col items-center rounded-2xl px-6 py-4 flex-shrink-0 relative overflow-hidden"
                      style={{ background: `linear-gradient(145deg, ${ovrColor}18, #0a0a0f)`, border: `1px solid ${ovrColor}33`, boxShadow: `0 0 30px ${ovrColor}15` }}>
                      <span className="text-5xl font-bold font-mono leading-none" style={{ color: ovrColor }}>
                        {ovr.toFixed(1)}
                      </span>
                      <span className="text-xs font-bold uppercase tracking-widest mt-1.5 px-2 py-0.5 rounded"
                        style={{ color: "#000", background: ovrColor, fontFamily: "'Barlow Condensed', sans-serif" }}>
                        {getRatingLabel(ovr)}
                      </span>
                      <span className="text-xs mt-1 font-mono" style={{ color: "#475569" }}>OVR</span>
                    </div>
                  )}
                </div>

                {/* Quick stats pills */}
                <div className="flex flex-wrap gap-2 mt-5">
                  {age && (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
                      style={{ background: "#1a1a24", border: "1px solid #252532" }}>
                      <Calendar size={12} style={{ color: "#475569" }} />
                      <span className="text-xs font-bold" style={{ color: "#f8fafc" }}>{age} anni</span>
                    </div>
                  )}
                  {/* RAE — Relative Age Effect badge */}
                  {rae && (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full relative group"
                      style={{ background: "#1a1a24", border: `1px solid ${rae.color}44` }}>
                      {/* 4 mini quarter bars */}
                      <div className="flex gap-0.5 items-center">
                        {[1, 2, 3, 4].map((q) => (
                          <div key={q} style={{
                            width: 6, height: q === rae.quarter ? 12 : 8,
                            borderRadius: 2,
                            background: q === rae.quarter ? rae.color : "#252532",
                            transition: "all 0.2s",
                          }} />
                        ))}
                      </div>
                      <span className="text-xs font-bold" style={{ color: rae.color }}>{rae.short}</span>
                      {/* Tooltip */}
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 rounded-lg text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50"
                        style={{ background: "#1a1a2e", border: "1px solid #252532", color: "#e2e8f0", maxWidth: 260, whiteSpace: "normal", boxShadow: "0 8px 24px rgba(0,0,0,0.5)" }}>
                        <span style={{ fontWeight: 700, color: rae.color }}>RAE</span> — {rae.long}
                      </div>
                    </div>
                  )}
                  {p.height && (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
                      style={{ background: "#1a1a24", border: "1px solid #252532" }}>
                      <Ruler size={12} style={{ color: "#475569" }} />
                      <span className="text-xs font-bold" style={{ color: "#f8fafc" }}>{p.height} cm</span>
                    </div>
                  )}
                  {p.weight && (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
                      style={{ background: "#1a1a24", border: "1px solid #252532" }}>
                      <span className="text-xs" style={{ color: "#475569" }}>⚖</span>
                      <span className="text-xs font-bold" style={{ color: "#f8fafc" }}>{p.weight} kg</span>
                    </div>
                  )}
                  {p.foot && (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
                      style={{ background: "#1a1a24", border: "1px solid #252532" }}>
                      <span className="text-xs" style={{ color: "#475569" }}></span>
                      <span className="text-xs font-bold" style={{ color: "#f8fafc" }}>
                        {p.foot === "right" ? "Destro" : p.foot === "left" ? "Sinistro" : "Ambidestro"}
                      </span>
                    </div>
                  )}
                  {p.nationality && (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
                      style={{ background: "#1a1a24", border: "1px solid #252532" }}>
                      <MapPin size={12} style={{ color: "#475569" }} />
                      <span className="text-xs font-bold" style={{ color: "#f8fafc" }}>{p.nationality}</span>
                    </div>
                  )}
                  {p.contractExpiry && (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
                      style={{ background: "#1a1a24", border: "1px solid #252532" }}>
                      <Clock size={12} style={{ color: "#fb923c" }} />
                      <span className="text-xs font-bold" style={{ color: "#fb923c" }}>
                        Scad. {new Date(p.contractExpiry).toLocaleDateString("it-IT", { month: "short", year: "numeric" })}
                      </span>
                    </div>
                  )}
                </div>

                {/* Skill tags */}
                <div className="mt-4">
                  <SkillTags position={p.primaryPosition} />
                </div>

                {/* Potential + market value */}
                {(p.potentialRating || p.marketValue) && (
                  <div className="flex gap-6 mt-5 pt-4 border-t" style={{ borderColor: "#1a1a24" }}>
                    {p.potentialRating && (
                      <div>
                        <p className="text-xs uppercase tracking-widest mb-0.5" style={{ color: "#475569", fontFamily: "'Barlow Condensed', sans-serif" }}>Potenziale</p>
                        <p className="text-2xl font-bold font-mono" style={{ color: "#a855f7" }}>{p.potentialRating}</p>
                      </div>
                    )}
                    {p.marketValue && (
                      <div>
                        <p className="text-xs uppercase tracking-widest mb-0.5" style={{ color: "#475569", fontFamily: "'Barlow Condensed', sans-serif" }}>Valore di mercato</p>
                        <p className="text-2xl font-bold font-mono" style={{ color: "#f8fafc" }}>
                          €{p.marketValue >= 1_000_000 ? `${(p.marketValue / 1_000_000).toFixed(1)}M` : `${(p.marketValue / 1000).toFixed(0)}K`}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex gap-2 mt-6 pt-5 border-t flex-wrap" style={{ borderColor: "#1a1a24" }}>
              <button
                onClick={() => watchlistMutation.mutate()}
                disabled={watchlistMutation.isPending}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all"
                style={{
                  background: isWatchlisted ? "#a3e635" : "#1a1a24",
                  color: isWatchlisted ? "#000" : "#94a3b8",
                  border: `1px solid ${isWatchlisted ? "#a3e635" : "#252532"}`,
                  fontFamily: "'Barlow Condensed', sans-serif",
                  boxShadow: isWatchlisted ? "0 0 20px #a3e63530" : "none",
                }}>
                {isWatchlisted ? <StarOff size={14} /> : <Star size={14} />}
                {isWatchlisted ? t.removeFromWatchlist : t.addToWatchlist}
              </button>
              <Link href={`/reports/new?playerId=${params.id}`}>
                <button className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all"
                  style={{
                    background: "linear-gradient(135deg, #a3e63518, #a3e63508)",
                    border: "1px solid #a3e63544",
                    color: "#a3e635",
                    fontFamily: "'Barlow Condensed', sans-serif",
                    boxShadow: "0 0 20px #a3e63515",
                  }}>
                  <FileSearch size={14} /> Nuovo Report
                </button>
              </Link>
              <Link href={`/players/${params.id}/edit`}>
                <button className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all"
                  style={{ background: "#1a1a24", border: "1px solid #252532", color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>
                  <Pencil size={14} /> Modifica
                </button>
              </Link>
              <button
                onClick={() => setShowShare(true)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all"
                style={{ background: "#1a1a24", border: "1px solid #252532", color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>
                <Share2 size={14} /> Condividi
              </button>
            </div>
          </div>
        </div>

        {/* ── TABS ─────────────────────────────────────────────────────── */}
        <div className="flex gap-1 mb-6 overflow-x-auto">
          {TABS.map((tab) => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className="px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap"
              style={{
                fontFamily: "'Barlow Condensed', sans-serif",
                letterSpacing: "0.05em",
                background: activeTab === tab.id ? "#a3e635" : "#12121a",
                color: activeTab === tab.id ? "#000" : "#94a3b8",
                border: `1px solid ${activeTab === tab.id ? "#a3e635" : "#252532"}`,
              }}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── TAB: OVERVIEW ────────────────────────────────────────────── */}
        {activeTab === "overview" && (
          <div className="grid lg:grid-cols-5 gap-5">
            {/* FM summary */}
            <div className="lg:col-span-5 rounded-2xl p-5" style={{ background: "linear-gradient(180deg, #14141d 0%, #0f0f17 100%)", border: "1px solid #252532" }}>
              <p className="text-xs font-mono mb-4 uppercase tracking-widest" style={{ color: "#475569" }}>FOOTBALL MANAGER STYLE SUMMARY</p>
              <FMPlayerSummary player={p} latestReport={latestReport} />
            </div>

            {/* Radar */}
            <div className="lg:col-span-2">
              <div className="rounded-2xl p-5 h-full" style={{ background: "#12121a", border: "1px solid #252532" }}>
                <p className="text-xs font-mono mb-4 uppercase tracking-widest text-center" style={{ color: "#475569" }}>
                  {hasRadar ? `RADAR — ${radarSource}` : "RADAR"}
                </p>
                {hasRadar ? (
                  <div className="flex justify-center">
                    <RadarChart scores={radarScores} />
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 gap-3">
                    <div className="w-32 h-32 rounded-full flex items-center justify-center"
                      style={{ border: "2px dashed #252532" }}>
                      <span className="text-4xl" style={{ color: "#252532" }}>◎</span>
                    </div>
                    <p className="text-xs text-center" style={{ color: "#475569" }}>
                      Crea un report per<br />visualizzare il radar
                    </p>
                    <Link href={`/reports/new?playerId=${params.id}`}>
                      <span className="text-xs font-bold" style={{ color: "#a3e635" }}>+ Nuovo Report →</span>
                    </Link>
                  </div>
                )}

                {/* Legend */}
                {hasRadar && (
                  <div className="mt-4 space-y-1.5">
                    {radarScores.map((s) => (
                      <StatBar key={s.label} label={s.label} value={s.value} color={s.color} />
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Stats + info */}
            <div className="lg:col-span-3 space-y-4">
              {/* Quick scores from latest report */}
              {latestReport && (
                <div className="rounded-2xl p-5" style={{ background: "#12121a", border: "1px solid #252532" }}>
                  <p className="text-xs font-mono mb-4 uppercase tracking-widest" style={{ color: "#475569" }}>
                    ULTIMO REPORT · {latestReport.reportDate}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { label: "Tecnica", val: latestReport.techScore, color: "#a3e635" },
                      { label: "Tattica", val: latestReport.tactScore, color: "#06b6d4" },
                      { label: "Fisica", val: latestReport.physScore, color: "#fb923c" },
                      { label: "Mentale", val: latestReport.mentScore, color: "#a855f7" },
                    ].filter((s) => s.val).map((s) => (
                      <div key={s.label} className="rounded-xl p-3 text-center"
                        style={{ background: s.color + "10", border: `1px solid ${s.color}22` }}>
                        <p className="text-xl font-bold font-mono" style={{ color: s.color }}>{s.val!.toFixed(1)}</p>
                        <p className="text-xs uppercase tracking-wider mt-1"
                          style={{ color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>{s.label}</p>
                      </div>
                    ))}
                  </div>
                  {latestReport.recommendation && (
                    <div className="mt-3 flex items-center gap-2">
                      <span className="text-xs" style={{ color: "#475569" }}>Raccomandazione:</span>
                      <span className="text-xs font-bold px-2 py-0.5 rounded"
                        style={{
                          background: getRecommendationStyle(latestReport.recommendation).bg,
                          color: getRecommendationStyle(latestReport.recommendation).color,
                        }}>
                        {getRecommendationStyle(latestReport.recommendation).label}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Player info */}
              <div className="rounded-2xl p-5" style={{ background: "#12121a", border: "1px solid #252532" }}>
                <p className="text-xs font-mono mb-4 uppercase tracking-widest" style={{ color: "#475569" }}>INFO GIOCATORE</p>
                <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                  {[
                    { label: "Club", value: p.currentClub },
                    { label: "Campionato", value: p.league },
                    { label: "Nazionalità", value: p.nationality },
                    { label: "2ª Nazionalità", value: p.secondNationality },
                    { label: "Piede", value: p.foot === "right" ? "Destro" : p.foot === "left" ? "Sinistro" : p.foot === "both" ? "Ambidestro" : p.foot },
                    { label: "Altezza", value: p.height ? `${p.height} cm` : null },
                    { label: "Peso", value: p.weight ? `${p.weight} kg` : null },
                    { label: "Apertura braccia", value: p.wingspan ? `${p.wingspan} cm` : null },
                    { label: "Scadenza contratto", value: p.contractExpiry ? new Date(p.contractExpiry).toLocaleDateString("it-IT") : null },
                    { label: "Valore di mercato", value: p.marketValue ? `€${p.marketValue.toLocaleString()}` : null },
                  ].filter((i) => i.value).map((item) => (
                    <div key={item.label}>
                      <p className="text-xs uppercase tracking-widest mb-0.5"
                        style={{ color: "#475569", fontFamily: "'Barlow Condensed', sans-serif" }}>
                        {item.label}
                      </p>
                      <p className="text-sm font-medium" style={{ color: "#f8fafc" }}>{item.value}</p>
                    </div>
                  ))}
                </div>
                {p.notes && (
                  <div className="mt-4 pt-4 border-t" style={{ borderColor: "#252532" }}>
                    <p className="text-xs uppercase tracking-widest mb-2" style={{ color: "#475569" }}>Note</p>
                    <p className="text-sm leading-relaxed" style={{ color: "#94a3b8" }}>{p.notes}</p>
                  </div>
                )}
              </div>

              {/* Stats dettaglio scheda */}
              {(p.techScore != null || p.tactScore != null) && (
                <div className="rounded-2xl p-5 space-y-5" style={{ background: "#12121a", border: "1px solid #252532" }}>
                  <p className="text-xs font-mono uppercase tracking-widest" style={{ color: "#475569" }}>VALUTAZIONI SCHEDA</p>
                  {p.techScore != null && (
                    <div>
                      <p className="text-xs mb-2 font-bold uppercase tracking-wider" style={{ color: "#a3e635", fontFamily: "'Barlow Condensed', sans-serif" }}>
                        TECNICA <span className="font-mono ml-1">{p.techScore?.toFixed(1)}</span>
                      </p>
                      <SectionBars items={[
                        { label: "Primo controllo", value: p.techPrimoControllo, color: "#a3e635" },
                        { label: "Passaggio corto", value: p.techPassaggioCorto ?? p.techPassaggioCort, color: "#a3e635" },
                        { label: "Passaggio lungo", value: p.techPassaggioLungo, color: "#a3e635" },
                        { label: "Dribbling", value: p.techDribbling, color: "#a3e635" },
                        { label: "Tiro", value: p.techTiro, color: "#a3e635" },
                        { label: "Cross", value: p.techCross, color: "#a3e635" },
                        { label: "Colpo di testa", value: p.techColpoTesta, color: "#a3e635" },
                        { label: "Piede debole", value: p.techPiedeDebole, color: "#a3e635" },
                        { label: "Guida palla", value: p.techGuidaPalla, color: "#a3e635" },
                        { label: "Difesa palla", value: p.techDifesaPalla, color: "#a3e635" },
                        { label: "Contrasto", value: p.techContrasto, color: "#a3e635" },
                        { label: "1 contro 1", value: p.techUnoControUno, color: "#a3e635" },
                      ]} />
                    </div>
                  )}
                  {p.tactScore != null && (
                    <div>
                      <p className="text-xs mb-2 font-bold uppercase tracking-wider" style={{ color: "#06b6d4", fontFamily: "'Barlow Condensed', sans-serif" }}>
                        TATTICA <span className="font-mono ml-1">{p.tactScore?.toFixed(1)}</span>
                      </p>
                      <SectionBars items={[
                        { label: "Posizionamento", value: p.tactPosizionamento, color: "#06b6d4" },
                        { label: "Lettura gioco", value: p.tactLetturaGioco, color: "#06b6d4" },
                        { label: "Pressing", value: p.tactPressing, color: "#06b6d4" },
                        { label: "Transizioni", value: p.tactTransizioni, color: "#06b6d4" },
                        { label: "Mov. senza palla", value: p.tactMovimentoSenzaPalla, color: "#06b6d4" },
                        { label: "Fase difensiva", value: p.tactFaseDifensiva, color: "#06b6d4" },
                        { label: "Marcamento", value: p.tactMarcamento, color: "#06b6d4" },
                        { label: "Inserimento off.", value: p.tactInserimentoOffensivo, color: "#06b6d4" },
                      ]} />
                    </div>
                  )}
                  {p.mentScore != null && (
                    <div>
                      <p className="text-xs mb-2 font-bold uppercase tracking-wider" style={{ color: "#a855f7", fontFamily: "'Barlow Condensed', sans-serif" }}>
                        MENTALE <span className="font-mono ml-1">{p.mentScore?.toFixed(1)}</span>
                      </p>
                      <SectionBars items={[
                        { label: "Leadership", value: p.mentLeadership, color: "#a855f7" },
                        { label: "Aggressività", value: p.mentAggressivita, color: "#a855f7" },
                        { label: "Concentrazione", value: p.mentConcentrazione, color: "#a855f7" },
                        { label: "Gestione pressione", value: p.mentGestionePressione, color: "#a855f7" },
                        { label: "Determinazione", value: p.mentDeterminazione, color: "#a855f7" },
                        { label: "Coraggio", value: p.mentCoraggio, color: "#a855f7" },
                        { label: "Spirito sacrificio", value: p.mentSpiritoSacrificio, color: "#a855f7" },
                      ]} />
                      {p.mentAtteggiamento && (
                        <div className="mt-2">
                          <span className="text-xs" style={{ color: "#475569" }}>Atteggiamento: </span>
                          <span className="text-xs font-medium capitalize" style={{ color: "#a855f7" }}>{p.mentAtteggiamento}</span>
                        </div>
                      )}
                    </div>
                  )}
                  {p.cogScore != null && (
                    <div>
                      <p className="text-xs mb-2 font-bold uppercase tracking-wider" style={{ color: "#fb923c", fontFamily: "'Barlow Condensed', sans-serif" }}>
                        COGNITIVO <span className="font-mono ml-1">{p.cogScore?.toFixed(1)}</span>
                      </p>
                      <SectionBars items={[
                        { label: "Intelligenza tattica", value: p.cogIntelligenzaTattica, color: "#fb923c" },
                        { label: "Visione di gioco", value: p.cogVisioneGioco, color: "#fb923c" },
                        { label: "Velocità decisione", value: p.cogDecisioneVelocita, color: "#fb923c" },
                        { label: "Apprendimento", value: p.cogApprendimento, color: "#fb923c" },
                        { label: "Gestione errore", value: p.cogGestioneErrore, color: "#fb923c" },
                      ]} />
                    </div>
                  )}
                </div>
              )}

              {/* Somatotipo */}
              <div className="rounded-2xl p-5" style={{ background: "#12121a", border: "1px solid #252532" }}>
                <p className="text-xs font-mono mb-1 uppercase tracking-widest" style={{ color: "#475569" }}>SOMATOTIPO</p>
                <p className="text-xs mb-4" style={{ color: "#333344" }}>Profilo fisico-costituzionale del giocatore</p>
                <SomatotipoCard value={p.somatotipo} readonly />
                {!p.somatotipo && (
                  <p className="text-xs mt-3" style={{ color: "#333344" }}>Non classificato — aggiorna la scheda giocatore per impostarlo.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── TAB: REPORT ──────────────────────────────────────────────── */}
        {activeTab === "report" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs uppercase tracking-widest" style={{ color: "#475569" }}>
                {reports.length} report per questo giocatore
              </p>
              <Link href={`/reports/new?playerId=${params.id}`}>
                <button className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold"
                  style={{ background: "#a3e635", color: "#000", fontFamily: "'Barlow Condensed', sans-serif" }}>
                  <Plus size={12} /> Nuovo Report
                </button>
              </Link>
            </div>

            {reports.length === 0 ? (
              <div className="text-center py-20 rounded-2xl" style={{ background: "#12121a", border: "1px solid #252532" }}>
                <FileSearch size={40} className="mx-auto mb-3" style={{ color: "#252532" }} />
                <p className="text-sm mb-4" style={{ color: "#475569" }}>Nessun report ancora per questo giocatore</p>
                <Link href={`/reports/new?playerId=${params.id}`}>
                  <button className="px-4 py-2 rounded-xl text-sm font-bold"
                    style={{ background: "#a3e635", color: "#000" }}>
                    Crea il primo report
                  </button>
                </Link>
              </div>
            ) : (
              reports.map(({ report: rep }: any) => (
                <Link key={rep.id} href={`/reports/${rep.id}`}>
                  <div className="rounded-2xl p-4 flex items-center gap-4 cursor-pointer transition-all"
                    style={{ background: "#12121a", border: "1px solid #252532" }}
                    onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.borderColor = "#a3e635")}
                    onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.borderColor = "#252532")}>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-bold font-mono" style={{ color: "#475569" }}>{rep.reportDate}</span>
                        <span className="text-xs px-1.5 py-0.5 rounded uppercase font-mono"
                          style={{ background: "#1a1a24", color: "#475569" }}>{rep.context}</span>
                        {rep.recommendation && (
                          <span className="text-xs font-bold px-2 py-0.5 rounded uppercase"
                            style={{
                              background: getRecommendationStyle(rep.recommendation).bg,
                              color: getRecommendationStyle(rep.recommendation).color,
                            }}>
                            {rep.recommendation}
                          </span>
                        )}
                      </div>
                      {rep.summary && (
                        <p className="text-xs mt-1 line-clamp-1" style={{ color: "#94a3b8" }}>{rep.summary}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      {rep.globalRating && (
                        <div className="text-center">
                          <p className="text-2xl font-bold font-mono" style={{ color: getRatingColor(rep.globalRating) }}>
                            {rep.globalRating.toFixed(1)}
                          </p>
                          <p className="text-xs" style={{ color: "#475569" }}>OVR</p>
                        </div>
                      )}
                      <ChevronRight size={14} style={{ color: "#475569" }} />
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        )}

        {/* ── TAB: PROGRESSIONE ────────────────────────────────────────── */}
        {activeTab === "progressione" && (
          <div className="space-y-4">
            <ProgressionChart reports={reports} />
            {reports.length === 0 && (
              <div className="text-center mt-4">
                <Link href={`/reports/new?playerId=${params.id}`}>
                  <button className="px-4 py-2 rounded-xl text-sm font-bold"
                    style={{ background: "#a3e635", color: "#000" }}>
                    Crea il primo report
                  </button>
                </Link>
              </div>
            )}
          </div>
        )}

        {/* ── TAB: VALUTAZIONI (legacy) ─────────────────────────────────── */}
        {activeTab === "valutazioni" && (
          <div className="rounded-2xl overflow-hidden" style={{ background: "#12121a", border: "1px solid #252532" }}>
            <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: "#252532" }}>
              <h2 className="font-bold tracking-wider text-sm uppercase"
                style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}>
                Valutazioni rapide ({evaluations.length})
              </h2>
              <button onClick={() => setShowEvalForm(!showEvalForm)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold"
                style={{ background: showEvalForm ? "#252532" : "#a3e635", color: showEvalForm ? "#94a3b8" : "#000", fontFamily: "'Barlow Condensed', sans-serif" }}>
                {showEvalForm ? <X size={12} /> : <Plus size={12} />}
                {showEvalForm ? t.cancel : t.addEvaluation}
              </button>
            </div>
            <div className="p-5">
              {showEvalForm && (
                <EvaluationForm playerId={params.id} onClose={() => setShowEvalForm(false)} isGK={isGK} />
              )}
              {evaluations.length === 0 && !showEvalForm ? (
                <div className="text-center py-10">
                  <p className="text-sm" style={{ color: "#475569" }}>Nessuna valutazione rapida.</p>
                  <p className="text-xs mt-1" style={{ color: "#252532" }}>Usa i Report per valutazioni complete.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {evaluations.map((ev: any) => {
                    const recStyle = getRecommendationStyle(ev.recommendation || "");
                    return (
                      <div key={ev.id} className="rounded-xl p-4" style={{ background: "#1a1a24", border: "1px solid #252532" }}>
                        <div className="flex items-center gap-3 mb-2">
                          {ev.recommendation && (
                            <span className="text-xs font-bold px-2 py-0.5 rounded"
                              style={{ background: recStyle.bg, color: recStyle.color }}>
                              {ev.recommendation.toUpperCase()}
                            </span>
                          )}
                          <span className="text-2xl font-bold font-mono" style={{ color: getRatingColor(ev.globalRating || 0) }}>
                            {ev.globalRating || "—"}
                          </span>
                          <span className="text-xs ml-auto" style={{ color: "#475569" }}>
                            {ev.evaluationDate || new Date(ev.createdAt).toLocaleDateString("it-IT")}
                          </span>
                        </div>
                        <div className="grid grid-cols-4 gap-2">
                          {[
                            { label: "TEC", val: ev.techScore, color: "#a3e635" },
                            { label: "TAT", val: ev.tactScore, color: "#06b6d4" },
                            { label: "FIS", val: ev.physScore, color: "#fb923c" },
                            { label: "MEN", val: ev.mentScore, color: "#a855f7" },
                          ].filter((s) => s.val).map((s) => (
                            <div key={s.label} className="text-center">
                              <p className="text-xs" style={{ color: s.color }}>{s.label}</p>
                              <p className="text-sm font-bold font-mono" style={{ color: s.color }}>{s.val!.toFixed(1)}</p>
                            </div>
                          ))}
                        </div>
                        {ev.summary && <p className="text-xs mt-2" style={{ color: "#94a3b8" }}>{ev.summary}</p>}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
