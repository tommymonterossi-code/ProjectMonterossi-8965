import { useEffect, useState, useRef } from "react";
import { useParams } from "wouter";
import { Target, Download, AlertTriangle, Shield, Zap, Brain, Activity } from "lucide-react";
import { exportNodeToPdf } from "../../components/report-pdf";

const RECOMMENDATION_COLORS: Record<string, string> = {
  firma: "#a3e635",
  segui: "#06b6d4",
  rivaluta: "#fb923c",
  scarta: "#ef4444",
};
const RECOMMENDATION_LABELS: Record<string, string> = {
  firma: "DA FIRMARE",
  segui: "DA SEGUIRE",
  rivaluta: "RIVALUTARE",
  scarta: "SCARTARE",
};

function calcAge(dob?: string | null) {
  if (!dob) return null;
  const b = new Date(dob);
  const n = new Date();
  let a = n.getFullYear() - b.getFullYear();
  if (n.getMonth() - b.getMonth() < 0 || (n.getMonth() === b.getMonth() && n.getDate() < b.getDate())) a--;
  return a;
}

function getRatingColor(v?: number | null) {
  if (!v) return "#475569";
  if (v >= 8) return "#a3e635";
  if (v >= 6) return "#06b6d4";
  if (v >= 4) return "#fb923c";
  return "#ef4444";
}

function RatingBar({ label, value }: { label: string; value?: number | null }) {
  if (!value) return null;
  const color = getRatingColor(value);
  return (
    <div className="flex items-center gap-2 py-0.5">
      <span className="text-xs w-36 flex-shrink-0" style={{ color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>{label}</span>
      <div className="flex-1 h-1.5 rounded-full" style={{ background: "#1e1e2e" }}>
        <div className="h-1.5 rounded-full" style={{ width: `${(value / 10) * 100}%`, background: color }} />
      </div>
      <span className="text-xs font-mono w-5 text-right font-bold" style={{ color }}>{value}</span>
    </div>
  );
}

function RadarChart({ data }: { data: { label: string; value: number; color: string }[] }) {
  const size = 200;
  const cx = size / 2;
  const cy = size / 2;
  const r = 75;
  const n = data.length;

  const points = data.map((d, i) => {
    const angle = (i * 2 * Math.PI) / n - Math.PI / 2;
    const ratio = d.value / 10;
    return {
      x: cx + r * ratio * Math.cos(angle),
      y: cy + r * ratio * Math.sin(angle),
      lx: cx + (r + 20) * Math.cos(angle),
      ly: cy + (r + 20) * Math.sin(angle),
      gx: cx + r * Math.cos(angle),
      gy: cy + r * Math.sin(angle),
    };
  });

  const poly = points.map((p) => `${p.x},${p.y}`).join(" ");
  const gridLevels = [2, 4, 6, 8, 10];

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {gridLevels.map((level) => {
        const gpts = data.map((_, i) => {
          const angle = (i * 2 * Math.PI) / n - Math.PI / 2;
          const ratio = level / 10;
          return `${cx + r * ratio * Math.cos(angle)},${cy + r * ratio * Math.sin(angle)}`;
        }).join(" ");
        return <polygon key={level} points={gpts} fill="none" stroke="#252532" strokeWidth="0.5" />;
      })}
      {points.map((p, i) => <line key={i} x1={cx} y1={cy} x2={p.gx} y2={p.gy} stroke="#252532" strokeWidth="0.5" />)}
      <polygon points={poly} fill="#a3e63530" stroke="#a3e635" strokeWidth="1.5" />
      {points.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r="3" fill={data[i].color} />)}
      {points.map((p, i) => (
        <text key={i} x={p.lx} y={p.ly} textAnchor="middle" dominantBaseline="middle" fontSize="7" fill="#94a3b8" fontFamily="'Barlow Condensed', sans-serif" fontWeight="600">
          {data[i].label}
        </text>
      ))}
    </svg>
  );
}

function ScoreCircle({ label, value, color, icon }: { label: string; value?: number | null; color: string; icon: React.ReactNode }) {
  if (!value) return null;
  const r = 22;
  const circ = 2 * Math.PI * r;
  const dash = (value / 10) * circ;
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative w-14 h-14">
        <svg width="56" height="56" viewBox="0 0 56 56" className="-rotate-90">
          <circle cx="28" cy="28" r={r} fill="none" stroke="#1e1e2e" strokeWidth="4" />
          <circle cx="28" cy="28" r={r} fill="none" stroke={color} strokeWidth="4" strokeDasharray={`${dash} ${circ}`} strokeLinecap="round" />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center" style={{ color }}>{icon}</div>
      </div>
      <span className="text-lg font-bold font-mono" style={{ color }}>{value.toFixed(1)}</span>
      <span className="text-xs font-mono uppercase tracking-widest" style={{ color: "#475569" }}>{label}</span>
    </div>
  );
}

function PdfPage({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ background: "#0a0a0f", minHeight: "100vh", fontFamily: "Inter, sans-serif" }}>
      {children}
    </div>
  );
}

export default function SharedReport() {
  const params = useParams<{ token: string }>();
  const token = params.token;
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [showRadar, setShowRadar] = useState(true);
  const [generating, setGenerating] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch(`/api/share/${token}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.message) setError(d.message);
        else setData(d);
      })
      .catch(() => setError("Errore di rete"))
      .finally(() => setLoading(false));
  }, [token]);

  const downloadPDF = async () => {
    if (!reportRef.current || !data) return;
    setGenerating(true);
    try {
      const playerName = `${data.player?.lastName}_${data.player?.firstName}`.replace(/\s/g, "_");
      await exportNodeToPdf(reportRef.current, `T-ScoutID_Report_${playerName}.pdf`);
    } finally {
      setGenerating(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center" style={{ background: "#0a0a0f" }}><div className="w-6 h-6 border-2 border-lime-400 border-t-transparent rounded-full animate-spin" /></div>;
  if (error) return <div className="min-h-screen flex items-center justify-center flex-col gap-4" style={{ background: "#0a0a0f" }}><AlertTriangle size={40} style={{ color: "#ef4444" }} /><p style={{ color: "#94a3b8", fontFamily: "Inter, sans-serif" }}>{error}</p></div>;

  const { report, player } = data;
  const age = calcAge(player?.dateOfBirth);
  const recColor = RECOMMENDATION_COLORS[report.recommendation] || "#475569";
  const recLabel = RECOMMENDATION_LABELS[report.recommendation] || report.recommendation?.toUpperCase();
  const radarData = [
    { label: "TEC", value: report.techScore || 0, color: "#a3e635" },
    { label: "TAT", value: report.tactScore || 0, color: "#06b6d4" },
    { label: "FIS", value: report.physScore || 0, color: "#f59e0b" },
    { label: "MEN", value: report.mentScore || 0, color: "#a855f7" },
  ].filter((d) => d.value > 0);

  const shareUrl = window.location.href;
  const shareText = `Referto scout: ${player?.firstName} ${player?.lastName} — ${player?.primaryPosition} — ${player?.currentClub || ""}`;

  return (
    <PdfPage>
      <div data-pdf-hide="true" className="sticky top-0 z-50 flex items-center justify-between px-4 py-3" style={{ background: "#0a0a0f", borderBottom: "1px solid #1a1a24" }}>
        <a href="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "#a3e635" }}><Target size={14} className="text-black" /></div>
          <span className="font-bold tracking-widest text-sm" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}>T-SCOUT<span style={{ color: "#a3e635" }}>ID</span></span>
        </a>
        <div className="flex items-center gap-2">
          <button onClick={() => setShowRadar((r) => !r)} className="px-3 py-1.5 rounded-lg text-xs font-mono" style={{ background: showRadar ? "#a3e63522" : "#1a1a24", border: `1px solid ${showRadar ? "#a3e635" : "#252532"}`, color: showRadar ? "#a3e635" : "#94a3b8" }}>{showRadar ? "RADAR ✓" : "RADAR"}</button>
          <button onClick={downloadPDF} disabled={generating} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold" style={{ background: "#a3e635", color: "#000", fontFamily: "'Barlow Condensed', sans-serif", opacity: generating ? 0.7 : 1 }}><Download size={12} />{generating ? "..." : "PDF"}</button>
          <button onClick={() => navigator.share ? navigator.share({ title: `T-ScoutID — ${player?.firstName} ${player?.lastName}`, text: shareText, url: shareUrl }) : navigator.clipboard.writeText(shareUrl)} className="px-3 py-1.5 rounded-lg text-xs font-bold" style={{ background: "#25d366", color: "#fff", fontFamily: "'Barlow Condensed', sans-serif" }}>CONDIVIDI</button>
        </div>
      </div>

      <div ref={reportRef} style={{ background: "#0a0a0f", padding: "24px", maxWidth: "800px", margin: "0 auto" }}>
        <div className="flex items-center justify-between mb-6 pb-4" style={{ borderBottom: "2px solid #a3e635" }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "#a3e635" }}><Target size={20} className="text-black" /></div>
            <div>
              <p className="font-bold tracking-widest text-lg" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}>T-SCOUT<span style={{ color: "#a3e635" }}>ID</span></p>
              <p className="text-xs" style={{ color: "#475569", fontFamily: "Inter, sans-serif" }}>SCOUTING REPORT PROFESSIONALE</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs font-mono" style={{ color: "#475569" }}>{new Date(report.reportDate).toLocaleDateString("it-IT", { day: "2-digit", month: "long", year: "numeric" })}</p>
            <p className="text-xs font-mono mt-0.5" style={{ color: "#333344" }}>#{token?.substring(0, 8).toUpperCase()}</p>
          </div>
        </div>

        <div className="rounded-2xl p-5 mb-4 flex items-center gap-5" style={{ background: "#12121a", border: "1px solid #252532" }}>
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold flex-shrink-0" style={{ background: "#1e1e2e", color: "#a3e635", fontFamily: "'Barlow Condensed', sans-serif" }}>{player?.firstName?.[0]}{player?.lastName?.[0]}</div>
          <div className="flex-1 min-w-0">
            <h1 className="text-3xl font-bold tracking-wider truncate" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}>{player?.lastName?.toUpperCase()} <span style={{ color: "#94a3b8", fontWeight: 400 }}>{player?.firstName}</span></h1>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              {player?.primaryPosition && <span className="text-xs font-mono font-bold px-2 py-0.5 rounded" style={{ background: "#a3e63522", color: "#a3e635" }}>{player.primaryPosition}</span>}
              {age && <span className="text-sm" style={{ color: "#94a3b8" }}>{age} anni</span>}
              {player?.nationality && <span className="text-sm" style={{ color: "#94a3b8" }}>{player.nationality}</span>}
              {player?.currentClub && <span className="text-sm font-medium" style={{ color: "#f8fafc" }}>{player.currentClub}</span>}
              {player?.league && <span className="text-sm" style={{ color: "#475569" }}>{player.league}</span>}
            </div>
          </div>
          {report.recommendation && <div className="flex-shrink-0 text-center"><div className="px-4 py-2 rounded-xl font-bold text-sm tracking-widest" style={{ background: recColor + "22", border: `1px solid ${recColor}`, color: recColor, fontFamily: "'Barlow Condensed', sans-serif" }}>{recLabel}</div>{report.globalRating && <p className="text-3xl font-bold font-mono mt-2" style={{ color: getRatingColor(report.globalRating) }}>{report.globalRating.toFixed(1)}</p>}</div>}
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="rounded-2xl p-5" style={{ background: "#12121a", border: "1px solid #252532" }}>
            <p className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: "#475569", fontFamily: "'Barlow Condensed', sans-serif" }}>SCORE PER AREA</p>
            <div className="flex flex-wrap justify-around gap-3">
              <ScoreCircle label="TEC" value={report.techScore} color="#a3e635" icon={<Zap size={14} />} />
              <ScoreCircle label="TAT" value={report.tactScore} color="#06b6d4" icon={<Shield size={14} />} />
              <ScoreCircle label="FIS" value={report.physScore} color="#f59e0b" icon={<Activity size={14} />} />
              <ScoreCircle label="MEN" value={report.mentScore} color="#a855f7" icon={<Brain size={14} />} />
              {report.gkScore && <ScoreCircle label="GK" value={report.gkScore} color="#ef4444" icon={<Target size={14} />} />}
            </div>
          </div>

          {showRadar && radarData.length >= 3 && <div className="rounded-2xl p-5 flex flex-col items-center justify-center" style={{ background: "#12121a", border: "1px solid #252532" }}><p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: "#475569", fontFamily: "'Barlow Condensed', sans-serif" }}>RADAR</p><RadarChart data={radarData} /></div>}
        </div>

        <div className="grid grid-cols-1 gap-4 mb-4">
          {(report.techPrimoControllo || report.techDribbling || report.techTiro) && <div className="rounded-2xl p-4" style={{ background: "#12121a", border: "1px solid #252532" }}><div className="flex items-center gap-2 mb-3"><Zap size={13} style={{ color: "#a3e635" }} /><p className="text-xs font-bold uppercase tracking-widest" style={{ color: "#a3e635", fontFamily: "'Barlow Condensed', sans-serif" }}>TECNICA</p>{report.techScore && <span className="ml-auto text-sm font-bold font-mono" style={{ color: "#a3e635" }}>{report.techScore.toFixed(1)}</span>}</div><div className="grid grid-cols-2 gap-x-6 gap-y-0.5"><RatingBar label="Primo controllo" value={report.techPrimoControllo} /><RatingBar label="Passaggio corto" value={report.techPassaggioCorto} /><RatingBar label="Passaggio lungo" value={report.techPassaggioLungo} /><RatingBar label="Dribbling" value={report.techDribbling} /><RatingBar label="Tiro" value={report.techTiro} /><RatingBar label="Cross" value={report.techCross} /><RatingBar label="Colpo di testa" value={report.techColpoTesta} /><RatingBar label="Piede debole" value={report.techPiedeDébole} /></div></div>}
          {(report.tactPosizionamento || report.tactLetturaGioco) && <div className="rounded-2xl p-4" style={{ background: "#12121a", border: "1px solid #252532" }}><div className="flex items-center gap-2 mb-3"><Shield size={13} style={{ color: "#06b6d4" }} /><p className="text-xs font-bold uppercase tracking-widest" style={{ color: "#06b6d4", fontFamily: "'Barlow Condensed', sans-serif" }}>TATTICA</p>{report.tactScore && <span className="ml-auto text-sm font-bold font-mono" style={{ color: "#06b6d4" }}>{report.tactScore.toFixed(1)}</span>}</div><div className="grid grid-cols-2 gap-x-6 gap-y-0.5"><RatingBar label="Posizionamento" value={report.tactPosizionamento} /><RatingBar label="Lettura gioco" value={report.tactLetturaGioco} /><RatingBar label="Pressing" value={report.tactPressing} /><RatingBar label="Transizioni" value={report.tactTransizioni} /><RatingBar label="Mov. senza palla" value={report.tactMovimentoSenzaPalla} /><RatingBar label="Ordine di fase" value={report.tactCompOrdineFase} /></div></div>}
          {(report.physVelocita || report.physForza) && <div className="rounded-2xl p-4" style={{ background: "#12121a", border: "1px solid #252532" }}><div className="flex items-center gap-2 mb-3"><Activity size={13} style={{ color: "#f59e0b" }} /><p className="text-xs font-bold uppercase tracking-widest" style={{ color: "#f59e0b", fontFamily: "'Barlow Condensed', sans-serif" }}>FISICA</p>{report.physScore && <span className="ml-auto text-sm font-bold font-mono" style={{ color: "#f59e0b" }}>{report.physScore.toFixed(1)}</span>}</div><div className="grid grid-cols-2 gap-x-6 gap-y-0.5"><RatingBar label="Velocità" value={report.physVelocita} /><RatingBar label="Accelerazione" value={report.physAccelerazione} /><RatingBar label="Forza" value={report.physForza} /><RatingBar label="Resistenza" value={report.physResistenza} /><RatingBar label="Salto" value={report.physSalto} /><RatingBar label="Agilità" value={report.physAgilita} /><RatingBar label="Coordinazione" value={report.physCoordinazione} /></div></div>}
          {(report.mentPersonalita || report.mentLeadership) && <div className="rounded-2xl p-4" style={{ background: "#12121a", border: "1px solid #252532" }}><div className="flex items-center gap-2 mb-3"><Brain size={13} style={{ color: "#a855f7" }} /><p className="text-xs font-bold uppercase tracking-widest" style={{ color: "#a855f7", fontFamily: "'Barlow Condensed', sans-serif" }}>MENTALE</p>{report.mentScore && <span className="ml-auto text-sm font-bold font-mono" style={{ color: "#a855f7" }}>{report.mentScore.toFixed(1)}</span>}</div><div className="grid grid-cols-2 gap-x-6 gap-y-0.5"><RatingBar label="Personalità" value={report.mentPersonalita} /><RatingBar label="Leadership" value={report.mentLeadership} /><RatingBar label="Coraggio" value={report.mentCoraggio} /><RatingBar label="Concentrazione" value={report.mentConcentrazione} /><RatingBar label="Gestione pressione" value={report.mentGestionePressione} /><RatingBar label="Determinazione" value={report.mentDeterminazione} /></div></div>}
        </div>

        {report.summary && <div className="rounded-2xl p-4 mb-4" style={{ background: "#12121a", border: "1px solid #252532" }}><p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: "#a3e635", fontFamily: "'Barlow Condensed', sans-serif" }}>NOTE SCOUT</p><p className="text-sm leading-relaxed" style={{ color: "#94a3b8", fontFamily: "Inter, sans-serif" }}>{report.summary}</p></div>}

        <div className="mt-6 pt-4 flex items-end justify-between" style={{ borderTop: "1px solid #1a1a24" }}>
          <div>
            <p className="text-xs font-mono" style={{ color: "#333344" }}>Documento generato da T-ScoutID</p>
            <p className="text-xs font-mono" style={{ color: "#333344" }}>t-scoutid.app — Piattaforma Professionale per Scout</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-bold" style={{ color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.05em" }}>Tommaso Monterossi</p>
            <p className="text-xs" style={{ color: "#475569" }}>Creator & Founder, T-ScoutID</p>
          </div>
        </div>
      </div>
    </PdfPage>
  );
}
