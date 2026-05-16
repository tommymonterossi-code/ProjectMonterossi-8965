import { useQuery } from "@tanstack/react-query";
import { Layout } from "../../components/layout";
import { Link } from "wouter";
import { useState, useMemo } from "react";
import { Plus, Search, FileText, ChevronRight, Calendar } from "lucide-react";

const POSITIONS = ["GK", "CB", "RB", "LB", "CDM", "CM", "CAM", "RW", "LW", "ST"];

const RECOMMENDATION_COLORS: Record<string, string> = {
  firma: "#a3e635",
  segui: "#06b6d4",
  rivaluta: "#fb923c",
  scarta: "#ef4444",
};

const TRATTATIVA_LABELS: Record<string, string> = {
  osservato: "Osservato",
  interesse: "Interesse",
  contattato: "Contattato",
  proposta: "Proposta",
  accordo: "Accordo",
  chiuso_pos: "Chiuso ✓",
  chiuso_neg: "Chiuso ✗",
};

const TRATTATIVA_COLORS: Record<string, string> = {
  osservato: "#475569",
  interesse: "#06b6d4",
  contattato: "#fb923c",
  proposta: "#a855f7",
  accordo: "#a3e635",
  chiuso_pos: "#a3e635",
  chiuso_neg: "#ef4444",
};

function getRatingColor(v: number) {
  return v >= 8 ? "#a3e635" : v >= 6 ? "#06b6d4" : v === 5 ? "#fb923c" : "#ef4444";
}

function calcAge(dob?: string) {
  if (!dob) return null;
  const birth = new Date(dob);
  const now = new Date();
  return now.getFullYear() - birth.getFullYear() - (now < new Date(now.getFullYear(), birth.getMonth(), birth.getDate()) ? 1 : 0);
}

export default function ReportsPage() {
  const [search, setSearch] = useState("");
  const [posFilter, setPosFilter] = useState("");
  const [recommendationFilter, setRecommendationFilter] = useState("");
  const [trattativaFilter, setTrattativaFilter] = useState("");
  const [heightMin, setHeightMin] = useState("");
  const [heightMax, setHeightMax] = useState("");
  const [weightMin, setWeightMin] = useState("");
  const [weightMax, setWeightMax] = useState("");
  const [somatotipoFilter, setSomatotipoFilter] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const { data: raw = {}, isLoading } = useQuery({
    queryKey: ["reports"],
    queryFn: async () => {
      const res = await fetch("/api/reports");
      if (!res.ok) return {};
      return res.json();
    },
  });

  const allReports: any[] = (raw as any)?.reports || [];

  const filtered = useMemo(() => allReports.filter((r) => {
    const p = r.player;
    const fullName = p ? `${p.firstName} ${p.lastName}`.toLowerCase() : "";
    if (search && !fullName.includes(search.toLowerCase()) && !(p?.currentClub || "").toLowerCase().includes(search.toLowerCase())) return false;
    if (posFilter && p?.primaryPosition !== posFilter) return false;
    if (recommendationFilter && r.report.recommendation !== recommendationFilter) return false;
    if (trattativaFilter && r.report.trattativaStato !== trattativaFilter) return false;
    if (heightMin && (!p?.height || p.height < parseFloat(heightMin))) return false;
    if (heightMax && (!p?.height || p.height > parseFloat(heightMax))) return false;
    if (weightMin && (!p?.weight || p.weight < parseFloat(weightMin))) return false;
    if (weightMax && (!p?.weight || p.weight > parseFloat(weightMax))) return false;
    if (somatotipoFilter && p?.somatotipo !== somatotipoFilter) return false;
    return true;
  }), [allReports, search, posFilter, recommendationFilter, trattativaFilter, heightMin, heightMax, weightMin, weightMax, somatotipoFilter]);

  const clearFilters = () => {
    setSearch("");
    setPosFilter("");
    setRecommendationFilter("");
    setTrattativaFilter("");
    setHeightMin(""); setHeightMax("");
    setWeightMin(""); setWeightMax("");
    setSomatotipoFilter("");
  };
  const hasFilters = search || posFilter || recommendationFilter || trattativaFilter || heightMin || heightMax || weightMin || weightMax || somatotipoFilter;

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-xs font-mono mb-1" style={{ color: "#a3e635", letterSpacing: "0.1em" }}>
            SCOUTING
          </p>
          <h1
            className="text-4xl font-bold tracking-wider"
            style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}
          >
            REPORT
          </h1>
        </div>
        <Link
          href="/reports/new"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold"
          style={{ background: "#a3e635", color: "#000", fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.05em" }}
        >
          <Plus size={14} />
          <span className="hidden sm:inline">NUOVO REPORT</span>
          <span className="sm:hidden">+</span>
        </Link>
      </div>

      {/* Filters */}
      <div
        className="rounded-2xl p-4 mb-4 flex flex-col sm:flex-row gap-3 flex-wrap"
        style={{ background: "#12121a", border: "1px solid #252532" }}
      >
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#475569" }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cerca giocatore o club..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm outline-none"
            style={{ background: "#1a1a24", border: "1px solid #252532", color: "#f8fafc" }}
            onFocus={(e) => ((e.target as HTMLElement).style.borderColor = "#a3e635")}
            onBlur={(e) => ((e.target as HTMLElement).style.borderColor = "#252532")}
          />
        </div>
        <select
          value={posFilter}
          onChange={(e) => setPosFilter(e.target.value)}
          className="px-3 py-2.5 rounded-xl text-sm outline-none"
          style={{ background: "#1a1a24", border: "1px solid #252532", color: posFilter ? "#f8fafc" : "#475569" }}
        >
          <option value="">Ruolo</option>
          {POSITIONS.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
        <select
          value={recommendationFilter}
          onChange={(e) => setRecommendationFilter(e.target.value)}
          className="px-3 py-2.5 rounded-xl text-sm outline-none"
          style={{ background: "#1a1a24", border: "1px solid #252532", color: recommendationFilter ? "#f8fafc" : "#475569" }}
        >
          <option value="">Raccomandazione</option>
          <option value="firma">Firma</option>
          <option value="segui">Segui</option>
          <option value="rivaluta">Rivaluta</option>
          <option value="scarta">Scarta</option>
        </select>
        <select
          value={trattativaFilter}
          onChange={(e) => setTrattativaFilter(e.target.value)}
          className="px-3 py-2.5 rounded-xl text-sm outline-none"
          style={{ background: "#1a1a24", border: "1px solid #252532", color: trattativaFilter ? "#f8fafc" : "#475569" }}
        >
          <option value="">Trattativa</option>
          {Object.entries(TRATTATIVA_LABELS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
        {/* Filtri avanzati toggle */}
        <button onClick={() => setShowFilters(f => !f)}
          className="px-3 py-2.5 rounded-xl text-xs font-mono"
          style={{ background: showFilters ? "#a3e63522" : "#1a1a24", border: `1px solid ${showFilters ? "#a3e635" : "#252532"}`, color: showFilters ? "#a3e635" : "#94a3b8" }}>
          FILTRI {showFilters ? "▲" : "▼"}
        </button>

        {hasFilters && (
          <button
            onClick={clearFilters}
            className="px-3 py-2.5 rounded-xl text-xs"
            style={{ background: "#1a1a24", border: "1px solid #252532", color: "#ef4444" }}
          >
            Reset
          </button>
        )}
      </div>

      {/* Filtri avanzati espandibili */}
      {showFilters && (
        <div className="rounded-2xl p-4 mb-4 flex flex-wrap gap-3" style={{ background: "#0e0e18", border: "1px solid #252532" }}>
          {/* Altezza */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-mono" style={{ color: "#475569" }}>ALTEZZA (cm)</label>
            <div className="flex items-center gap-1">
              <input type="number" value={heightMin} onChange={(e) => setHeightMin(e.target.value)}
                placeholder="Min" className="w-14 px-2 py-1.5 rounded-lg text-xs outline-none"
                style={{ background: "#1a1a24", border: "1px solid #252532", color: "#f8fafc" }} />
              <span style={{ color: "#475569" }}>—</span>
              <input type="number" value={heightMax} onChange={(e) => setHeightMax(e.target.value)}
                placeholder="Max" className="w-14 px-2 py-1.5 rounded-lg text-xs outline-none"
                style={{ background: "#1a1a24", border: "1px solid #252532", color: "#f8fafc" }} />
            </div>
          </div>

          {/* Peso */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-mono" style={{ color: "#475569" }}>PESO (kg)</label>
            <div className="flex items-center gap-1">
              <input type="number" value={weightMin} onChange={(e) => setWeightMin(e.target.value)}
                placeholder="Min" className="w-14 px-2 py-1.5 rounded-lg text-xs outline-none"
                style={{ background: "#1a1a24", border: "1px solid #252532", color: "#f8fafc" }} />
              <span style={{ color: "#475569" }}>—</span>
              <input type="number" value={weightMax} onChange={(e) => setWeightMax(e.target.value)}
                placeholder="Max" className="w-14 px-2 py-1.5 rounded-lg text-xs outline-none"
                style={{ background: "#1a1a24", border: "1px solid #252532", color: "#f8fafc" }} />
            </div>
          </div>

          {/* Somatotipo */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-mono" style={{ color: "#475569" }}>SOMATOTIPO</label>
            <select value={somatotipoFilter} onChange={(e) => setSomatotipoFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg text-xs outline-none"
              style={{ background: "#1a1a24", border: "1px solid #252532", color: somatotipoFilter ? "#f8fafc" : "#475569" }}>
              <option value="">Tutti</option>
              <option value="ectomorfo">Ectomorfo</option>
              <option value="ecto-meso">Ecto-Meso</option>
              <option value="mesomorfo">Mesomorfo</option>
              <option value="meso-endo">Meso-Endo</option>
              <option value="endomorfo">Endomorfo</option>
            </select>
          </div>
        </div>
      )}

      {/* Stats row */}
      <div className="flex gap-3 mb-6 flex-wrap">
        {[
          { label: "Totale", value: allReports.length },
          { label: "Da firmare", value: allReports.filter((r) => r.report.recommendation === "firma").length, color: "#a3e635" },
          { label: "Da seguire", value: allReports.filter((r) => r.report.recommendation === "segui").length, color: "#06b6d4" },
          { label: "In trattativa", value: allReports.filter((r) => ["contattato","proposta","accordo"].includes(r.report.trattativaStato)).length, color: "#fb923c" },
        ].map(({ label, value, color }) => (
          <div
            key={label}
            className="rounded-xl px-4 py-2.5 flex items-center gap-3"
            style={{ background: "#12121a", border: "1px solid #252532" }}
          >
            <span className="text-2xl font-bold font-mono" style={{ color: color || "#f8fafc" }}>{value}</span>
            <span className="text-xs" style={{ color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.05em" }}>{label.toUpperCase()}</span>
          </div>
        ))}
      </div>

      {/* List */}
      {isLoading ? (
        <div className="flex items-center justify-center gap-2 py-20" style={{ color: "#475569" }}>
          <span className="text-lg">🔎</span>
          <span className="text-sm">Osservando...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <FileText size={48} className="mx-auto mb-4" style={{ color: "#252532" }} />
          <p style={{ color: "#475569" }}>
            {allReports.length === 0 ? "Nessun report ancora." : "Nessun risultato."}
          </p>
          {allReports.length === 0 && (
            <Link
              href="/reports/new"
              className="inline-block mt-4 px-4 py-2 rounded-xl text-sm font-bold"
              style={{ background: "#a3e635", color: "#000" }}
            >
              Crea il primo report
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(({ report, player }: any) => (
            <Link key={report.id} href={`/reports/${report.id}`}>
              <div
                className="rounded-2xl p-4 flex items-center gap-4 cursor-pointer transition-all"
                style={{ background: "#12121a", border: "1px solid #252532" }}
                onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.borderColor = "#a3e635")}
                onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.borderColor = "#252532")}
              >
                {/* Avatar */}
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold flex-shrink-0"
                  style={{ background: "#1a1a24", color: "#a3e635", fontFamily: "'Barlow Condensed', sans-serif" }}
                >
                  {player ? player.firstName[0] + player.lastName[0] : "?"}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className="font-bold text-base"
                      style={{ color: "#f8fafc", fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.03em" }}
                    >
                      {player ? `${player.firstName} ${player.lastName}` : "—"}
                    </span>
                    {player?.primaryPosition && (
                      <span
                        className="text-xs font-mono px-1.5 py-0.5 rounded"
                        style={{ background: "#252532", color: "#94a3b8" }}
                      >
                        {player.primaryPosition}
                      </span>
                    )}
                    {calcAge(player?.dateOfBirth) && (
                      <span className="text-xs" style={{ color: "#475569" }}>
                        {calcAge(player?.dateOfBirth)} anni
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 mt-1 flex-wrap">
                    <span className="text-xs" style={{ color: "#475569" }}>
                      {player?.currentClub || "Club n/d"}
                    </span>
                    <span className="text-xs flex items-center gap-1" style={{ color: "#475569" }}>
                      <Calendar size={10} />
                      {report.reportDate}
                    </span>
                    {report.context && (
                      <span
                        className="text-xs font-mono px-1.5 py-0.5 rounded uppercase"
                        style={{ background: "#1a1a24", color: "#475569", border: "1px solid #252532" }}
                      >
                        {report.context}
                      </span>
                    )}
                  </div>
                </div>

                {/* Ratings */}
                <div className="hidden sm:flex items-center gap-3">
                  {report.globalRating && (
                    <div className="text-center">
                      <div
                        className="text-xl font-bold font-mono"
                        style={{ color: getRatingColor(report.globalRating) }}
                      >
                        {report.globalRating.toFixed(1)}
                      </div>
                      <div className="text-xs" style={{ color: "#475569" }}>OVR</div>
                    </div>
                  )}
                  {report.recommendation && (
                    <span
                      className="text-xs font-bold px-2 py-1 rounded-lg uppercase"
                      style={{
                        background: (RECOMMENDATION_COLORS[report.recommendation] || "#475569") + "22",
                        color: RECOMMENDATION_COLORS[report.recommendation] || "#475569",
                        border: `1px solid ${(RECOMMENDATION_COLORS[report.recommendation] || "#475569")}44`,
                      }}
                    >
                      {report.recommendation}
                    </span>
                  )}
                  {report.trattativaStato && (
                    <span
                      className="text-xs px-2 py-1 rounded-lg"
                      style={{
                        background: (TRATTATIVA_COLORS[report.trattativaStato] || "#475569") + "18",
                        color: TRATTATIVA_COLORS[report.trattativaStato] || "#475569",
                      }}
                    >
                      {TRATTATIVA_LABELS[report.trattativaStato] || report.trattativaStato}
                    </span>
                  )}
                </div>

                <ChevronRight size={16} style={{ color: "#475569" }} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </Layout>
  );
}
