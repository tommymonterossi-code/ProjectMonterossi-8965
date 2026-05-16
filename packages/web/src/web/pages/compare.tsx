import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Layout } from "../components/layout";
import { api } from "../lib/api";
import { Link } from "wouter";
import { ArrowLeft, Plus, X, Scale } from "lucide-react";

function getRatingColor(v?: number | null) {
  if (!v) return "#475569";
  return v >= 8 ? "#a3e635" : v >= 6 ? "#06b6d4" : v >= 4 ? "#fb923c" : "#ef4444";
}

const COMPARE_ROWS: { label: string; key: string; section?: string }[] = [
  { label: "RATING GLOBALE", key: "overallRating", section: "OVERVIEW" },
  { label: "POTENZIALE", key: "potentialRating" },
  { label: "Tecnica", key: "techScore", section: "SCHEDA" },
  { label: "Tattica", key: "tactScore" },
  { label: "Mentale", key: "mentScore" },
  { label: "Cognitivo", key: "cogScore" },
  { label: "Primo controllo", key: "techPrimoControllo", section: "TECNICA" },
  { label: "Passaggio corto", key: "techPassaggioCorto" },
  { label: "Passaggio lungo", key: "techPassaggioLungo" },
  { label: "Dribbling", key: "techDribbling" },
  { label: "Tiro", key: "techTiro" },
  { label: "Cross", key: "techCross" },
  { label: "Colpo di testa", key: "techColpoTesta" },
  { label: "Piede debole", key: "techPiedeDebole" },
  { label: "Guida palla", key: "techGuidaPalla" },
  { label: "Difesa palla", key: "techDifesaPalla" },
  { label: "Contrasto", key: "techContrasto" },
  { label: "1 contro 1", key: "techUnoControUno" },
  { label: "Posizionamento", key: "tactPosizionamento", section: "TATTICA" },
  { label: "Lettura gioco", key: "tactLetturaGioco" },
  { label: "Pressing", key: "tactPressing" },
  { label: "Transizioni", key: "tactTransizioni" },
  { label: "Mov. senza palla", key: "tactMovimentoSenzaPalla" },
  { label: "Fase difensiva", key: "tactFaseDifensiva" },
  { label: "Marcamento", key: "tactMarcamento" },
  { label: "Inserimento off.", key: "tactInserimentoOffensivo" },
  { label: "Leadership", key: "mentLeadership", section: "MENTALE" },
  { label: "Aggressività", key: "mentAggressivita" },
  { label: "Concentrazione", key: "mentConcentrazione" },
  { label: "Gestione pressione", key: "mentGestionePressione" },
  { label: "Determinazione", key: "mentDeterminazione" },
  { label: "Coraggio", key: "mentCoraggio" },
  { label: "Spirito sacrificio", key: "mentSpiritoSacrificio" },
  { label: "Velocità 10m", key: "motVelocita10m", section: "MOTORIO" },
  { label: "Velocità 30m", key: "motVelocita30m" },
  { label: "Salto verticale", key: "motSaltoVerticale" },
  { label: "Yo-Yo Level", key: "motYoyoLevel" },
];

function MiniBar({ value, max = 10, color }: { value?: number | null; max?: number; color: string }) {
  if (!value) return <span style={{ color: "#333344" }}>—</span>;
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm font-bold font-mono w-8 text-right" style={{ color }}>{value.toFixed ? value.toFixed(1) : value}</span>
      <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: "#1a1a24", minWidth: 40 }}>
        <div className="h-full rounded-full" style={{ width: `${Math.min((value / max) * 100, 100)}%`, background: color }} />
      </div>
    </div>
  );
}

function bestOf(players: any[], key: string): number | null {
  const vals = players.map((p) => p?.[key]).filter((v) => typeof v === "number") as number[];
  return vals.length > 0 ? Math.max(...vals) : null;
}

export default function ComparePage() {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [showPicker, setShowPicker] = useState(false);

  const { data: raw } = useQuery({
    queryKey: ["players"],
    queryFn: async () => {
      const res = await api.players.$get();
      if (!res.ok) return { players: [] };
      return res.json();
    },
  });

  const allPlayers: any[] = (raw as any)?.players || [];
  const selectedPlayers = selectedIds.map((id) => allPlayers.find((p) => p.id === id)).filter(Boolean);
  const filtered = allPlayers
    .filter((p) => !selectedIds.includes(p.id))
    .filter((p) => {
      if (!search) return true;
      const q = search.toLowerCase();
      return `${p.firstName} ${p.lastName}`.toLowerCase().includes(q) ||
        (p.currentClub || "").toLowerCase().includes(q) ||
        (p.primaryPosition || "").toLowerCase().includes(q);
    });

  const togglePlayer = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((i) => i !== id));
    } else if (selectedIds.length < 3) {
      setSelectedIds([...selectedIds, id]);
      setShowPicker(false);
    }
  };

  const COLS = ["ATTRIBUTO", ...selectedPlayers.map((p) => `${p.firstName} ${p.lastName}`), selectedPlayers.length < 3 ? "+" : ""].filter(Boolean);

  return (
    <Layout>
      <div className="max-w-5xl mx-auto">
        <Link href="/players">
          <button className="flex items-center gap-2 text-sm mb-6" style={{ color: "#94a3b8" }}>
            <ArrowLeft size={14} /> Giocatori
          </button>
        </Link>

        <div className="flex items-start justify-between mb-6">
          <div>
            <p className="text-xs font-mono mb-1" style={{ color: "#a3e635", letterSpacing: "0.1em" }}>ANALISI</p>
            <h1 className="text-4xl font-bold tracking-wider" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}>
              Confronto Giocatori
            </h1>
          </div>
        </div>

        {/* Player selector cards */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[0, 1, 2].map((slot) => {
            const p = selectedPlayers[slot];
            if (p) {
              const ovrColor = getRatingColor(p.overallRating);
              return (
                <div key={slot} className="rounded-2xl p-4 relative" style={{ background: "#12121a", border: `1px solid ${ovrColor}33` }}>
                  <button onClick={() => setSelectedIds(selectedIds.filter((_, i) => i !== slot))}
                    className="absolute top-3 right-3 w-5 h-5 rounded-full flex items-center justify-center"
                    style={{ background: "#252532", color: "#94a3b8" }}>
                    <X size={10} />
                  </button>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-base font-bold mb-2"
                    style={{ background: ovrColor + "22", color: ovrColor, fontFamily: "'Barlow Condensed', sans-serif" }}>
                    {p.firstName?.[0]}{p.lastName?.[0]}
                  </div>
                  <p className="font-bold text-sm" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}>
                    {p.firstName} {p.lastName}
                  </p>
                  <p className="text-xs" style={{ color: "#94a3b8" }}>{p.primaryPosition} · {p.currentClub || "—"}</p>
                  {p.overallRating && (
                    <p className="text-xl font-bold font-mono mt-1" style={{ color: ovrColor }}>{p.overallRating}</p>
                  )}
                </div>
              );
            }
            return (
              <button key={slot} onClick={() => setShowPicker(true)}
                className="rounded-2xl p-4 flex flex-col items-center justify-center gap-2 min-h-[100px]"
                style={{ background: "#0a0a0f", border: "2px dashed #252532", color: "#475569", cursor: "pointer" }}>
                <Plus size={18} />
                <span className="text-xs font-bold uppercase tracking-wider" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>
                  {slot === 0 ? "Aggiungi" : "Aggiungi"}
                </span>
              </button>
            );
          })}
        </div>

        {/* Picker modal */}
        {showPicker && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: "rgba(0,0,0,0.7)" }}
            onClick={() => setShowPicker(false)}>
            <div className="w-full max-w-md rounded-2xl overflow-hidden" style={{ background: "#12121a", border: "1px solid #252532" }}
              onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: "#252532" }}>
                <p className="font-bold text-sm uppercase tracking-widest" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}>
                  Seleziona giocatore
                </p>
                <button onClick={() => setShowPicker(false)} style={{ color: "#475569" }}><X size={16} /></button>
              </div>
              <div className="p-3 border-b" style={{ borderColor: "#252532" }}>
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cerca per nome, club, posizione..."
                  className="w-full px-3 py-2 rounded-xl text-sm outline-none"
                  style={{ background: "#0a0a0f", border: "1px solid #252532", color: "#f8fafc" }}
                  autoFocus
                />
              </div>
              <div className="overflow-y-auto" style={{ maxHeight: 320 }}>
                {filtered.length === 0 ? (
                  <p className="text-center py-8 text-sm" style={{ color: "#475569" }}>Nessun giocatore trovato</p>
                ) : filtered.slice(0, 30).map((p) => (
                  <button key={p.id} onClick={() => togglePlayer(p.id)}
                    className="w-full flex items-center gap-3 px-5 py-3 text-left"
                    style={{ borderBottom: "1px solid #1a1a24" }}
                    onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = "#1a1a24")}
                    onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = "transparent")}>
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                      style={{ background: getRatingColor(p.overallRating) + "22", color: getRatingColor(p.overallRating) }}>
                      {p.firstName?.[0]}{p.lastName?.[0]}
                    </div>
                    <div>
                      <p className="font-bold text-sm" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}>
                        {p.firstName} {p.lastName}
                      </p>
                      <p className="text-xs" style={{ color: "#94a3b8" }}>{p.primaryPosition} · {p.currentClub || "—"}</p>
                    </div>
                    {p.overallRating && (
                      <span className="ml-auto font-mono font-bold text-sm" style={{ color: getRatingColor(p.overallRating) }}>
                        {p.overallRating}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Comparison table */}
        {selectedPlayers.length === 0 ? (
          <div className="rounded-2xl p-12 text-center" style={{ background: "#12121a", border: "1px solid #252532" }}>
            <Scale size={40} className="mx-auto mb-3" style={{ color: "#252532" }} />
            <p className="text-sm mb-2" style={{ color: "#475569" }}>Seleziona 2 o 3 giocatori per confrontarli</p>
            <button onClick={() => setShowPicker(true)} className="mt-3 px-5 py-2.5 rounded-xl text-sm font-bold"
              style={{ background: "#a3e635", color: "#000", fontFamily: "'Barlow Condensed', sans-serif" }}>
              <Plus size={14} className="inline mr-1" /> Aggiungi giocatore
            </button>
          </div>
        ) : (
          <div className="rounded-2xl overflow-hidden" style={{ background: "#12121a", border: "1px solid #252532" }}>
            {/* Header */}
            <div className="grid border-b" style={{ gridTemplateColumns: `200px repeat(${selectedPlayers.length}, 1fr)`, borderColor: "#252532" }}>
              <div className="px-4 py-3" />
              {selectedPlayers.map((p) => {
                const ovrColor = getRatingColor(p.overallRating);
                return (
                  <div key={p.id} className="px-4 py-3 border-l text-center" style={{ borderColor: "#252532" }}>
                    <p className="font-bold text-sm" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}>
                      {p.firstName} {p.lastName}
                    </p>
                    <p className="text-xs" style={{ color: "#94a3b8" }}>{p.primaryPosition} · {p.currentClub || "—"}</p>
                    {p.overallRating && (
                      <p className="text-2xl font-bold font-mono mt-1" style={{ color: ovrColor }}>{p.overallRating}</p>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Rows */}
            {(() => {
              let lastSection = "";
              return COMPARE_ROWS.map((row) => {
                const best = bestOf(selectedPlayers, row.key);
                const showSection = row.section && row.section !== lastSection;
                if (row.section) lastSection = row.section;
                const vals = selectedPlayers.map((p) => p?.[row.key] as number | undefined | null);
                const hasAny = vals.some((v) => v != null && v !== undefined);
                if (!hasAny) return null;
                return (
                  <div key={row.key}>
                    {showSection && (
                      <div className="px-4 py-2 border-b" style={{ background: "#0a0a0f", borderColor: "#252532" }}>
                        <p className="text-[10px] font-mono uppercase tracking-widest" style={{ color: "#475569" }}>{row.section}</p>
                      </div>
                    )}
                    <div className="grid border-b hover:bg-[#151520] transition-colors"
                      style={{ gridTemplateColumns: `200px repeat(${selectedPlayers.length}, 1fr)`, borderColor: "#1a1a24" }}>
                      <div className="px-4 py-2.5 flex items-center">
                        <span className="text-xs" style={{ color: "#94a3b8" }}>{row.label}</span>
                      </div>
                      {selectedPlayers.map((p, pi) => {
                        const v = p?.[row.key] as number | undefined | null;
                        const isBest = best !== null && v === best && selectedPlayers.length > 1;
                        const color = isBest ? "#a3e635" : getRatingColor(v);
                        return (
                          <div key={pi} className="px-4 py-2.5 border-l flex items-center" style={{ borderColor: "#1a1a24" }}>
                            {v != null ? (
                              <div className="w-full">
                                <MiniBar value={v} color={color} />
                              </div>
                            ) : (
                              <span className="text-xs font-mono" style={{ color: "#333344" }}>—</span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              }).filter(Boolean);
            })()}
          </div>
        )}
      </div>
    </Layout>
  );
}
