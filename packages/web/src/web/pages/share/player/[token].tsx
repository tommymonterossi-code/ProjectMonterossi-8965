import { useQuery } from "@tanstack/react-query";
import { useParams } from "wouter";
import { Calendar, Ruler, MapPin, Clock } from "lucide-react";

function getRatingColor(v: number) {
  return v >= 8 ? "#a3e635" : v >= 6 ? "#06b6d4" : v >= 4 ? "#fb923c" : "#ef4444";
}
function getRatingLabel(v: number) {
  return v >= 9 ? "ELITE" : v >= 8 ? "TOP" : v >= 7 ? "BUONO" : v >= 6 ? "MEDIO" : v >= 5 ? "BASSO" : "SCARSO";
}
function calcAge(dob?: string) {
  if (!dob) return null;
  const b = new Date(dob);
  const n = new Date();
  return n.getFullYear() - b.getFullYear() - (n < new Date(n.getFullYear(), b.getMonth(), b.getDate()) ? 1 : 0);
}

// ── Radar ────────────────────────────────────────────────────────────────────
function RadarChart({ scores }: { scores: Array<{ label: string; value: number; color: string }> }) {
  const n = scores.length;
  if (n < 3) return null;
  const size = 280, cx = size / 2, cy = size / 2, r = 100;
  const angle = (i: number) => (Math.PI * 2 * i) / n - Math.PI / 2;
  const pt = (i: number, ratio: number) => ({
    x: cx + r * ratio * Math.cos(angle(i)),
    y: cy + r * ratio * Math.sin(angle(i)),
  });
  const poly = scores.map((s, i) => pt(i, Math.max(s.value / 10, 0.05)));
  const polyStr = poly.map(p => `${p.x},${p.y}`).join(" ");
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-[280px]">
      {[0.2, 0.4, 0.6, 0.8, 1].map(g => {
        const pts = scores.map((_, i) => pt(i, g)).map(p => `${p.x},${p.y}`).join(" ");
        return <polygon key={g} points={pts} fill="none" stroke={g === 1 ? "#252532" : "#1e1e2a"} strokeWidth={g === 1 ? 1 : 0.5} />;
      })}
      {scores.map((_, i) => {
        const e = pt(i, 1);
        return <line key={i} x1={cx} y1={cy} x2={e.x} y2={e.y} stroke="#252532" strokeWidth={0.8} />;
      })}
      <polygon points={polyStr} fill="#a3e63520" stroke="#a3e635" strokeWidth={2} strokeLinejoin="round" />
      {poly.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={4} fill={scores[i].color} stroke="#0a0a0f" strokeWidth={1.5} />)}
      {scores.map((s, i) => {
        const lp = { x: cx + (r + 28) * Math.cos(angle(i)), y: cy + (r + 28) * Math.sin(angle(i)) };
        return (
          <g key={s.label}>
            <text x={lp.x} y={lp.y - 5} textAnchor="middle" dominantBaseline="middle" fontSize={8} fill={s.color}
              fontFamily="'Barlow Condensed', sans-serif" fontWeight="700" letterSpacing="1">
              {s.label}
            </text>
            <text x={lp.x} y={lp.y + 8} textAnchor="middle" dominantBaseline="middle" fontSize={9} fill="#f8fafc" fontFamily="monospace" fontWeight="bold">
              {s.value.toFixed(1)}
            </text>
          </g>
        );
      })}
      <circle cx={cx} cy={cy} r={22} fill="#0a0a0f" stroke="#252532" strokeWidth={1} />
    </svg>
  );
}

function StatBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs w-32 flex-shrink-0 uppercase tracking-wide"
        style={{ color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>{label}</span>
      <div className="flex-1 h-1.5 rounded-full" style={{ background: "#1a1a24" }}>
        <div className="h-1.5 rounded-full" style={{ width: `${(value / 10) * 100}%`, background: color }} />
      </div>
      <span className="text-xs font-bold font-mono w-6 text-right" style={{ color }}>{value.toFixed(1)}</span>
    </div>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────
export default function SharePlayerPage() {
  const params = useParams<{ token: string }>();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["sharePlayer", params.token],
    queryFn: async () => {
      const res = await fetch(`/api/players/share/${params.token}`);
      if (!res.ok) throw new Error("not found");
      return res.json();
    },
  });

  const p = data?.player;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#0a0a0f" }}>
        <p className="text-sm font-mono" style={{ color: "#475569" }}>Caricamento...</p>
      </div>
    );
  }

  if (isError || !p) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4" style={{ background: "#0a0a0f" }}>
        <p className="text-2xl font-bold" style={{ color: "#ef4444", fontFamily: "'Barlow Condensed', sans-serif" }}>Link non valido</p>
        <p className="text-sm" style={{ color: "#475569" }}>Questa scheda non esiste o la condivisione è stata disattivata.</p>
      </div>
    );
  }

  const age = calcAge(p.dateOfBirth);
  const ovr = p.overallRating;
  const ovrColor = ovr ? getRatingColor(ovr) : "#475569";

  const radarScores: Array<{ label: string; value: number; color: string }> = [
    p.techScore != null && { label: "TECNICA", value: p.techScore, color: "#a3e635" },
    p.tactScore != null && { label: "TATTICA", value: p.tactScore, color: "#06b6d4" },
    p.mentScore != null && { label: "MENTALE", value: p.mentScore, color: "#a855f7" },
    p.cogScore != null && { label: "COGNITIVO", value: p.cogScore, color: "#fb923c" },
  ].filter(Boolean) as any;

  const techItems = [
    { label: "Primo controllo", value: p.techPrimoControllo },
    { label: "Passaggio corto", value: p.techPassaggioCorto ?? p.techPassaggioCort },
    { label: "Passaggio lungo", value: p.techPassaggioLungo },
    { label: "Dribbling", value: p.techDribbling },
    { label: "Tiro", value: p.techTiro },
    { label: "Cross", value: p.techCross },
    { label: "Colpo di testa", value: p.techColpoTesta },
    { label: "Visione di gioco", value: p.techPiedelDebole ?? p.techPiedeDebole },
  ].filter(i => i.value != null) as any[];

  const tactItems = [
    { label: "Posizionamento", value: p.tactPosizionamento },
    { label: "Lettura gioco", value: p.tactLetturaGioco },
    { label: "Pressing", value: p.tactPressing },
    { label: "Transizioni", value: p.tactTransizioni },
    { label: "Mov. senza palla", value: p.tactMovimentoSenzaPalla },
    { label: "Fase difensiva", value: p.tactFaseDifensiva },
  ].filter(i => i.value != null) as any[];

  const mentItems = [
    { label: "Leadership", value: p.mentLeadership },
    { label: "Aggressività", value: p.mentAggressivita },
    { label: "Concentrazione", value: p.mentConcentrazione },
    { label: "Gestione pressione", value: p.mentGestionePressione },
    { label: "Determinazione", value: p.mentDeterminazione },
    { label: "Coraggio", value: p.mentCoraggio },
  ].filter(i => i.value != null) as any[];

  const cogItems = [
    { label: "Intelligenza tattica", value: p.cogIntelligenzaTattica },
    { label: "Visione di gioco", value: p.cogVisioneGioco },
    { label: "Velocità decisione", value: p.cogDecisioneVelocita },
    { label: "Apprendimento", value: p.cogApprendimento },
    { label: "Gestione errore", value: p.cogGestioneErrore },
  ].filter(i => i.value != null) as any[];

  return (
    <div className="min-h-screen" style={{ background: "#0a0a0f", fontFamily: "system-ui, sans-serif" }}>
      {/* Header branding */}
      <div className="border-b px-6 py-3 flex items-center justify-between" style={{ borderColor: "#1a1a24" }}>
        <span className="text-xs font-bold uppercase tracking-widest font-mono" style={{ color: "#a3e635" }}>
          T-SCOUTID
        </span>
        <span className="text-xs" style={{ color: "#252532" }}>Scheda condivisa · sola lettura</span>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Hero */}
        <div className="rounded-3xl overflow-hidden mb-6" style={{ background: "#0d0d18", border: `1px solid ${ovrColor}22` }}>
          <div className="h-1" style={{ background: `linear-gradient(90deg, ${ovrColor}, ${ovrColor}44, transparent)` }} />
          <div className="p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row items-start gap-6">
              {/* Avatar */}
              <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-3xl flex items-center justify-center text-5xl font-bold flex-shrink-0"
                style={{ background: `linear-gradient(145deg, ${ovrColor}18, #0a0a0f)`, border: `2px solid ${ovrColor}33`, color: ovrColor, fontFamily: "'Barlow Condensed', sans-serif" }}>
                {p.firstName?.[0]?.toUpperCase()}{p.lastName?.[0]?.toUpperCase()}
              </div>
              <div className="flex-1">
                <p className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: "#475569" }}>
                  {p.currentClub || "—"}{p.league ? ` · ${p.league}` : ""}
                </p>
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div>
                    <h1 className="text-5xl sm:text-6xl font-bold leading-none" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}>
                      {p.firstName}
                    </h1>
                    <h1 className="text-5xl sm:text-6xl font-bold leading-none" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: ovrColor }}>
                      {p.lastName?.toUpperCase()}
                    </h1>
                    <div className="flex gap-2 mt-2">
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold font-mono" style={{ background: "#06b6d4", color: "#000" }}>
                        {p.primaryPosition}
                      </span>
                      {p.secondaryPosition && (
                        <span className="px-2.5 py-1 rounded-full text-xs" style={{ background: "#1a1a24", color: "#475569", border: "1px solid #252532" }}>
                          +{p.secondaryPosition}
                        </span>
                      )}
                    </div>
                  </div>
                  {ovr && (
                    <div className="flex flex-col items-center rounded-2xl px-6 py-4 flex-shrink-0"
                      style={{ background: `linear-gradient(145deg, ${ovrColor}18, #0a0a0f)`, border: `1px solid ${ovrColor}33` }}>
                      <span className="text-5xl font-bold font-mono leading-none" style={{ color: ovrColor }}>{ovr.toFixed(1)}</span>
                      <span className="text-xs font-bold uppercase tracking-widest mt-1 px-2 py-0.5 rounded"
                        style={{ color: "#000", background: ovrColor, fontFamily: "'Barlow Condensed', sans-serif" }}>
                        {getRatingLabel(ovr)}
                      </span>
                      <span className="text-xs mt-1 font-mono" style={{ color: "#475569" }}>OVR</span>
                    </div>
                  )}
                </div>
                {/* Pills */}
                <div className="flex flex-wrap gap-2 mt-4">
                  {age && <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold" style={{ background: "#1a1a24", border: "1px solid #252532", color: "#f8fafc" }}>
                    <Calendar size={11} style={{ color: "#475569" }} /> {age} anni
                  </span>}
                  {p.height && <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold" style={{ background: "#1a1a24", border: "1px solid #252532", color: "#f8fafc" }}>
                    <Ruler size={11} style={{ color: "#475569" }} /> {p.height} cm
                  </span>}
                  {p.nationality && <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold" style={{ background: "#1a1a24", border: "1px solid #252532", color: "#f8fafc" }}>
                    <MapPin size={11} style={{ color: "#475569" }} /> {p.nationality}
                  </span>}
                  {p.foot && <span className="px-3 py-1.5 rounded-full text-xs font-bold" style={{ background: "#1a1a24", border: "1px solid #252532", color: "#f8fafc" }}>
                    {p.foot === "left" ? "Sinistro" : p.foot === "right" ? "Destro" : "Ambidestro"}
                  </span>}
                  {p.contractExpiry && <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold" style={{ background: "#1a1a24", border: "1px solid #252532", color: "#fb923c" }}>
                    <Clock size={11} /> Scad. {new Date(p.contractExpiry).toLocaleDateString("it-IT", { month: "short", year: "numeric" })}
                  </span>}
                  {p.marketValue && <span className="px-3 py-1.5 rounded-full text-xs font-bold" style={{ background: "#1a1a24", border: "1px solid #252532", color: "#f8fafc" }}>
                    €{p.marketValue >= 1_000_000 ? `${(p.marketValue / 1_000_000).toFixed(1)}M` : `${(p.marketValue / 1000).toFixed(0)}K`}
                  </span>}
                  {p.potentialRating && <span className="px-3 py-1.5 rounded-full text-xs font-bold" style={{ background: "#a855f718", border: "1px solid #a855f733", color: "#a855f7" }}>
                    POT {p.potentialRating}
                  </span>}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Radar + bars */}
        {radarScores.length >= 3 && (
          <div className="grid lg:grid-cols-2 gap-5 mb-6">
            <div className="rounded-2xl p-5" style={{ background: "#12121a", border: "1px solid #252532" }}>
              <p className="text-xs font-mono mb-4 uppercase tracking-widest text-center" style={{ color: "#475569" }}>RADAR VALUTAZIONI</p>
              <div className="flex justify-center">
                <RadarChart scores={radarScores} />
              </div>
              <div className="mt-4 space-y-1.5">
                {radarScores.map((s: any) => <StatBar key={s.label} label={s.label} value={s.value} color={s.color} />)}
              </div>
            </div>

            {/* Dettaglio tecnica + tattica */}
            <div className="space-y-4">
              {techItems.length > 0 && (
                <div className="rounded-2xl p-4" style={{ background: "#12121a", border: "1px solid #252532" }}>
                  <p className="text-xs font-bold mb-3 uppercase tracking-wider" style={{ color: "#a3e635", fontFamily: "'Barlow Condensed', sans-serif" }}>
                    TECNICA {p.techScore != null && <span className="font-mono ml-1">{p.techScore.toFixed(1)}</span>}
                  </p>
                  <div className="space-y-2">
                    {techItems.map((i: any) => <StatBar key={i.label} label={i.label} value={i.value} color="#a3e635" />)}
                  </div>
                </div>
              )}
              {tactItems.length > 0 && (
                <div className="rounded-2xl p-4" style={{ background: "#12121a", border: "1px solid #252532" }}>
                  <p className="text-xs font-bold mb-3 uppercase tracking-wider" style={{ color: "#06b6d4", fontFamily: "'Barlow Condensed', sans-serif" }}>
                    TATTICA {p.tactScore != null && <span className="font-mono ml-1">{p.tactScore.toFixed(1)}</span>}
                  </p>
                  <div className="space-y-2">
                    {tactItems.map((i: any) => <StatBar key={i.label} label={i.label} value={i.value} color="#06b6d4" />)}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Mentale + Cognitivo */}
        {(mentItems.length > 0 || cogItems.length > 0) && (
          <div className="grid sm:grid-cols-2 gap-5 mb-6">
            {mentItems.length > 0 && (
              <div className="rounded-2xl p-4" style={{ background: "#12121a", border: "1px solid #252532" }}>
                <p className="text-xs font-bold mb-3 uppercase tracking-wider" style={{ color: "#a855f7", fontFamily: "'Barlow Condensed', sans-serif" }}>
                  MENTALE {p.mentScore != null && <span className="font-mono ml-1">{p.mentScore.toFixed(1)}</span>}
                </p>
                <div className="space-y-2">
                  {mentItems.map((i: any) => <StatBar key={i.label} label={i.label} value={i.value} color="#a855f7" />)}
                </div>
              </div>
            )}
            {cogItems.length > 0 && (
              <div className="rounded-2xl p-4" style={{ background: "#12121a", border: "1px solid #252532" }}>
                <p className="text-xs font-bold mb-3 uppercase tracking-wider" style={{ color: "#fb923c", fontFamily: "'Barlow Condensed', sans-serif" }}>
                  COGNITIVO {p.cogScore != null && <span className="font-mono ml-1">{p.cogScore.toFixed(1)}</span>}
                </p>
                <div className="space-y-2">
                  {cogItems.map((i: any) => <StatBar key={i.label} label={i.label} value={i.value} color="#fb923c" />)}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Note scout */}
        {p.noteScout && (
          <div className="rounded-2xl p-5 mb-6" style={{ background: "#12121a", border: "1px solid #252532" }}>
            <p className="text-xs font-mono mb-3 uppercase tracking-widest" style={{ color: "#475569" }}>NOTE SCOUT</p>
            <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: "#94a3b8" }}>{p.noteScout}</p>
          </div>
        )}

        {/* Footer */}
        <div className="text-center pt-6 pb-4 border-t" style={{ borderColor: "#1a1a24" }}>
          <p className="text-xs font-mono" style={{ color: "#252532" }}>
            Generato con T-SCOUTID · Scouting Platform
          </p>
        </div>
      </div>
    </div>
  );
}
