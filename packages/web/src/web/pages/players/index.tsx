import { useQuery } from "@tanstack/react-query";
import { Layout } from "../../components/layout";
import { api } from "../../lib/api";
import { Link } from "wouter";
import { useState, useMemo } from "react";
import { Plus, Search, X, ChevronUp, ChevronDown, Star, Eye, Scale } from "lucide-react";

const POSITIONS = ["GK", "CB", "RB", "LB", "CDM", "CM", "CAM", "RW", "LW", "ST"];
const NATIONALITIES = ["Italia", "Spagna", "Francia", "Germania", "Inghilterra", "Brasile", "Argentina", "Portogallo", "Olanda", "Belgio", "Croazia", "Serbia", "Senegal", "Costa d'Avorio", "Nigeria", "Ghana", "Colombia", "Uruguay", "Messico", "USA"];

function calcAge(dob?: string | null) {
  if (!dob) return null;
  const birth = new Date(dob);
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const m = now.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--;
  return age;
}

function fmRatingColor(v?: number | null) {
  if (!v) return "#475569";
  if (v >= 8.5) return "#a3e635";
  if (v >= 7) return "#86efac";
  if (v >= 5.5) return "#fbbf24";
  if (v >= 4) return "#fb923c";
  return "#ef4444";
}

function fmRatingBg(v?: number | null) {
  if (!v) return "#1a1a24";
  if (v >= 8.5) return "#a3e63522";
  if (v >= 7) return "#86efac18";
  if (v >= 5.5) return "#fbbf2418";
  if (v >= 4) return "#fb923c18";
  return "#ef444418";
}

function posColor(pos?: string) {
  if (!pos) return "#475569";
  if (pos === "GK") return "#f59e0b";
  if (["CB", "RB", "LB"].includes(pos)) return "#3b82f6";
  if (["CDM", "CM", "CAM"].includes(pos)) return "#8b5cf6";
  return "#a3e635";
}

function formatMarketValue(v?: number | null) {
  if (!v) return "—";
  if (v >= 1_000_000) return `€${(v / 1_000_000).toFixed(1)}M`;
  if (v >= 1_000) return `€${(v / 1_000).toFixed(0)}K`;
  return `€${v}`;
}

type SortKey = "name" | "age" | "pos" | "club" | "league" | "foot" | "ovr" | "pot" | "value" | "expiry";
type SortDir = "asc" | "desc";

const COLUMNS: { key: SortKey; label: string; width: string; align?: string }[] = [
  { key: "name", label: "GIOCATORE", width: "minmax(180px,2fr)" },
  { key: "age", label: "ETÀ", width: "50px", align: "center" },
  { key: "pos", label: "RUOLO", width: "70px", align: "center" },
  { key: "club", label: "CLUB", width: "minmax(100px,1fr)" },
  { key: "league", label: "LEGA", width: "minmax(90px,1fr)" },
  { key: "foot", label: "PIEDE", width: "55px", align: "center" },
  { key: "expiry", label: "SCAD.", width: "70px", align: "center" },
  { key: "ovr", label: "OVR", width: "50px", align: "center" },
  { key: "pot", label: "POT", width: "50px", align: "center" },
  { key: "value", label: "VALORE", width: "80px", align: "right" },
];

function expiryColor(exp?: string | null) {
  if (!exp) return "#333344";
  const d = new Date(exp);
  const now = new Date();
  if (d < now) return "#ef4444"; // scaduto
  const months = (d.getFullYear() - now.getFullYear()) * 12 + d.getMonth() - now.getMonth();
  if (months <= 6) return "#fb923c"; // <6 mesi
  if (months <= 12) return "#fbbf24"; // <12 mesi
  return "#475569";
}

function formatExpiry(exp?: string | null) {
  if (!exp) return "—";
  const d = new Date(exp);
  const now = new Date();
  if (d < now) return "SCAD.";
  return `${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getFullYear()).slice(-2)}`;
}

export default function PlayersPage() {
  const [search, setSearch] = useState("");
  const [posFilter, setPosFilter] = useState("");
  const [footFilter, setFootFilter] = useState("");
  const [natFilter, setNatFilter] = useState("");
  const [ageMin, setAgeMin] = useState("");
  const [ageMax, setAgeMax] = useState("");
  const [ovrMin, setOvrMin] = useState("");
  const [heightMin, setHeightMin] = useState("");
  const [heightMax, setHeightMax] = useState("");
  const [weightMin, setWeightMin] = useState("");
  const [weightMax, setWeightMax] = useState("");
  const [somatotipoFilter, setSomatotipoFilter] = useState("");
  const [contractFilter, setContractFilter] = useState("");
  const [valueMin, setValueMin] = useState("");
  const [valueMax, setValueMax] = useState("");
  const [recFilter, setRecFilter] = useState("");
  const [watchOnly, setWatchOnly] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [showFilters, setShowFilters] = useState(false);

  const { data: raw = {}, isLoading } = useQuery({
    queryKey: ["players"],
    queryFn: async () => {
      const res = await api.players.$get();
      if (!res.ok) return {};
      return res.json();
    },
  });

  const allPlayers: any[] = (raw as any)?.players || [];

  const filtered = useMemo(() => {
    let list = allPlayers.filter((p) => {
      const fullName = `${p.firstName} ${p.lastName}`.toLowerCase();
      const age = calcAge(p.dateOfBirth);
      if (search && !fullName.includes(search.toLowerCase()) &&
        !(p.currentClub || "").toLowerCase().includes(search.toLowerCase()) &&
        !(p.nationality || "").toLowerCase().includes(search.toLowerCase()) &&
        !(p.league || "").toLowerCase().includes(search.toLowerCase())) return false;
      if (posFilter && p.primaryPosition !== posFilter) return false;
      if (footFilter && p.foot !== footFilter) return false;
      if (natFilter && (p.nationality || "") !== natFilter) return false;
      if (ageMin && age !== null && age < parseInt(ageMin)) return false;
      if (ageMax && age !== null && age > parseInt(ageMax)) return false;
      if (ovrMin && (!p.overallRating || p.overallRating < parseFloat(ovrMin))) return false;
      if (heightMin && (!p.height || p.height < parseFloat(heightMin))) return false;
      if (heightMax && (!p.height || p.height > parseFloat(heightMax))) return false;
      if (weightMin && (!p.weight || p.weight < parseFloat(weightMin))) return false;
      if (weightMax && (!p.weight || p.weight > parseFloat(weightMax))) return false;
      if (somatotipoFilter && p.somatotipo !== somatotipoFilter) return false;
      if (contractFilter && contractFilter !== "all") {
        const exp = p.contractExpiry || "";
        const now = new Date();
        const nowIso = now.toISOString().slice(0, 10);
        if (contractFilter === "expired") {
          if (!exp || exp >= nowIso) return false;
        }
        if (contractFilter === "6months") {
          const limit = new Date(); limit.setMonth(limit.getMonth() + 6);
          if (!exp || exp > limit.toISOString().slice(0, 10) || exp < nowIso) return false;
        }
        if (contractFilter === "12months") {
          const limit = new Date(); limit.setMonth(limit.getMonth() + 12);
          if (!exp || exp > limit.toISOString().slice(0, 10) || exp < nowIso) return false;
        }
      }
      if (valueMin && (!p.marketValue || p.marketValue < parseFloat(valueMin))) return false;
      if (valueMax && (!p.marketValue || p.marketValue > parseFloat(valueMax))) return false;
      if (recFilter && p.recommendation !== recFilter) return false;
      if (watchOnly && !p.isWatchlisted) return false;
      return true;
    });

    list.sort((a, b) => {
      let va: any, vb: any;
      switch (sortKey) {
        case "name": va = `${a.lastName} ${a.firstName}`.toLowerCase(); vb = `${b.lastName} ${b.firstName}`.toLowerCase(); break;
        case "age": va = calcAge(a.dateOfBirth) ?? 999; vb = calcAge(b.dateOfBirth) ?? 999; break;
        case "pos": va = a.primaryPosition || ""; vb = b.primaryPosition || ""; break;
        case "club": va = a.currentClub || ""; vb = b.currentClub || ""; break;
        case "league": va = a.league || ""; vb = b.league || ""; break;
        case "foot": va = a.foot || ""; vb = b.foot || ""; break;
        case "ovr": va = a.overallRating ?? -1; vb = b.overallRating ?? -1; break;
        case "pot": va = a.potentialRating ?? -1; vb = b.potentialRating ?? -1; break;
        case "expiry": va = a.contractExpiry ?? "9999"; vb = b.contractExpiry ?? "9999"; break;
        case "value": va = a.marketValue ?? -1; vb = b.marketValue ?? -1; break;
      }
      if (va < vb) return sortDir === "asc" ? -1 : 1;
      if (va > vb) return sortDir === "asc" ? 1 : -1;
      return 0;
    });

    return list;
  }, [allPlayers, search, posFilter, footFilter, natFilter, ageMin, ageMax, ovrMin, heightMin, heightMax, weightMin, weightMax, somatotipoFilter, contractFilter, valueMin, valueMax, recFilter, watchOnly, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("asc"); }
  }

  const hasFilters = search || posFilter || footFilter || natFilter || ageMin || ageMax || ovrMin || heightMin || heightMax || weightMin || weightMax || somatotipoFilter || contractFilter || valueMin || valueMax || recFilter || watchOnly;

  function clearAll() {
    setSearch(""); setPosFilter(""); setFootFilter(""); setNatFilter("");
    setAgeMin(""); setAgeMax(""); setOvrMin("");
    setHeightMin(""); setHeightMax(""); setWeightMin(""); setWeightMax("");
    setSomatotipoFilter(""); setContractFilter(""); setValueMin(""); setValueMax(""); setRecFilter(""); setWatchOnly(false);
  }

  const SortIcon = ({ k }: { k: SortKey }) => {
    if (sortKey !== k) return <ChevronUp size={10} style={{ color: "#333344", opacity: 0.5 }} />;
    return sortDir === "asc"
      ? <ChevronUp size={10} style={{ color: "#a3e635" }} />
      : <ChevronDown size={10} style={{ color: "#a3e635" }} />;
  };

  return (
    <Layout>
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-xs font-mono mb-0.5" style={{ color: "#a3e635", letterSpacing: "0.12em" }}>DATABASE</p>
          <h1 className="text-3xl font-bold tracking-wider" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}>
            GIOCATORI
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/compare">
            <button className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold" style={{ background: "#1a1a24", color: "#94a3b8", border: "1px solid #252532", fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.05em" }}>
              CONFRONTA
            </button>
          </Link>
          <Link href="/players/new">
            <button className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold" style={{ background: "#a3e635", color: "#000", fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.05em" }}>
              <Plus size={14} /> NUOVO
            </button>
          </Link>
        </div>
      </div>

      {/* Search bar */}
      <div className="rounded-xl p-3 mb-2 flex flex-wrap gap-2 items-center" style={{ background: "#12121a", border: "1px solid #252532" }}>
        {/* Main search */}
        <div className="relative flex-1 min-w-[160px]">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#475569" }} />
          <input
            type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Cerca per nome, club, nazione, lega..."
            className="w-full pl-8 pr-3 py-2 rounded-lg text-sm outline-none"
            style={{ background: "#1a1a24", border: "1px solid #252532", color: "#f8fafc", fontFamily: "Inter, sans-serif" }}
            onFocus={(e) => (e.target.style.borderColor = "#a3e635")}
            onBlur={(e) => (e.target.style.borderColor = "#252532")}
          />
        </div>

        {/* Ruolo */}
        <select value={posFilter} onChange={(e) => setPosFilter(e.target.value)}
          className="px-2.5 py-2 rounded-lg text-xs outline-none"
          style={{ background: "#1a1a24", border: "1px solid #252532", color: posFilter ? "#f8fafc" : "#475569" }}>
          <option value="">Ruolo</option>
          {POSITIONS.map(p => <option key={p} value={p}>{p}</option>)}
        </select>

        {/* Piede */}
        <select value={footFilter} onChange={(e) => setFootFilter(e.target.value)}
          className="px-2.5 py-2 rounded-lg text-xs outline-none"
          style={{ background: "#1a1a24", border: "1px solid #252532", color: footFilter ? "#f8fafc" : "#475569" }}>
          <option value="">Piede</option>
          <option value="right">Destro</option>
          <option value="left">Sinistro</option>
          <option value="both">Ambidestro</option>
        </select>

        {/* Filtri avanzati toggle */}
        <button onClick={() => setShowFilters(f => !f)}
          className="px-2.5 py-2 rounded-lg text-xs font-mono"
          style={{ background: showFilters ? "#a3e63522" : "#1a1a24", border: `1px solid ${showFilters ? "#a3e635" : "#252532"}`, color: showFilters ? "#a3e635" : "#94a3b8" }}>
          FILTRI {showFilters ? "▲" : "▼"}
        </button>

        {/* Watchlist toggle */}
        <button onClick={() => setWatchOnly(w => !w)}
          className="flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs"
          style={{ background: watchOnly ? "#fbbf2422" : "#1a1a24", border: `1px solid ${watchOnly ? "#fbbf24" : "#252532"}`, color: watchOnly ? "#fbbf24" : "#94a3b8" }}>
          <Star size={12} fill={watchOnly ? "#fbbf24" : "none"} /> Watch
        </button>

        {hasFilters && (
          <button onClick={clearAll} className="flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs" style={{ background: "#1a1a24", border: "1px solid #252532", color: "#ef4444" }}>
            <X size={11} /> Reset
          </button>
        )}
      </div>

      {/* Filtri avanzati espandibili */}
      {showFilters && (
        <div className="rounded-xl p-3 mb-2 flex flex-wrap gap-2" style={{ background: "#0e0e18", border: "1px solid #252532" }}>
          {/* Nazionalità */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-mono" style={{ color: "#475569" }}>NAZIONE</label>
            <select value={natFilter} onChange={(e) => setNatFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg text-xs outline-none"
              style={{ background: "#1a1a24", border: "1px solid #252532", color: natFilter ? "#f8fafc" : "#475569" }}>
              <option value="">Tutte</option>
              {NATIONALITIES.map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>

          {/* Età min-max */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-mono" style={{ color: "#475569" }}>ETÀ</label>
            <div className="flex items-center gap-1">
              <input type="number" value={ageMin} onChange={(e) => setAgeMin(e.target.value)}
                placeholder="Min" className="w-14 px-2 py-1.5 rounded-lg text-xs outline-none"
                style={{ background: "#1a1a24", border: "1px solid #252532", color: "#f8fafc" }} />
              <span style={{ color: "#475569" }}>—</span>
              <input type="number" value={ageMax} onChange={(e) => setAgeMax(e.target.value)}
                placeholder="Max" className="w-14 px-2 py-1.5 rounded-lg text-xs outline-none"
                style={{ background: "#1a1a24", border: "1px solid #252532", color: "#f8fafc" }} />
            </div>
          </div>

          {/* Rating minimo */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-mono" style={{ color: "#475569" }}>OVR MIN</label>
            <select value={ovrMin} onChange={(e) => setOvrMin(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg text-xs outline-none"
              style={{ background: "#1a1a24", border: "1px solid #252532", color: ovrMin ? "#f8fafc" : "#475569" }}>
              <option value="">Qualsiasi</option>
              {[5,6,7,8,9].map(v => <option key={v} value={v}>{v}+</option>)}
            </select>
          </div>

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

          {/* Scadenza contratto */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-mono" style={{ color: "#475569" }}>SCADENZA</label>
            <select value={contractFilter} onChange={(e) => setContractFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg text-xs outline-none"
              style={{ background: "#1a1a24", border: "1px solid #252532", color: contractFilter ? "#f8fafc" : "#475569" }}>
              <option value="">Tutte</option>
              <option value="expired">Scaduto</option>
              <option value="6months">Entro 6 mesi</option>
              <option value="12months">Entro 12 mesi</option>
            </select>
          </div>

          {/* Valore di mercato */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-mono" style={{ color: "#475569" }}>VALORE (€)</label>
            <div className="flex items-center gap-1">
              <input value={valueMin} onChange={(e) => setValueMin(e.target.value)} placeholder="Min"
                className="w-16 px-2 py-1.5 rounded-lg text-xs outline-none"
                style={{ background: "#1a1a24", border: "1px solid #252532", color: "#f8fafc" }} />
              <span style={{ color: "#475569" }}>—</span>
              <input value={valueMax} onChange={(e) => setValueMax(e.target.value)} placeholder="Max"
                className="w-16 px-2 py-1.5 rounded-lg text-xs outline-none"
                style={{ background: "#1a1a24", border: "1px solid #252532", color: "#f8fafc" }} />
            </div>
          </div>

          {/* Raccomandazione */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-mono" style={{ color: "#475569" }}>GIUDIZIO</label>
            <select value={recFilter} onChange={(e) => setRecFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg text-xs outline-none"
              style={{ background: "#1a1a24", border: "1px solid #252532", color: recFilter ? "#f8fafc" : "#475569" }}>
              <option value="">Tutti</option>
              <option value="da_prendere">Da prendere</option>
              <option value="da_rivedere">Da rivedere</option>
              <option value="da_rivedere_prospettiva">Da rivedere in prospettiva</option>
              <option value="da_non_prendere">Da non prendere</option>
            </select>
          </div>
        </div>
      )}

      {/* Count + sort info */}
      <div className="flex items-center justify-between mb-2 px-1">
        <span className="text-xs font-mono" style={{ color: "#475569" }}>
          {filtered.length} / {allPlayers.length} giocatori
          {hasFilters ? " (filtrati)" : ""}
        </span>
        <span className="text-xs font-mono" style={{ color: "#333344" }}>
          ↕ {COLUMNS.find(c => c.key === sortKey)?.label} {sortDir === "asc" ? "A→Z" : "Z→A"}
        </span>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-5 h-5 border-2 border-lime-400 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl p-12 text-center" style={{ background: "#12121a", border: "1px solid #252532" }}>
          <p className="text-sm mb-4" style={{ color: "#475569" }}>Nessun giocatore trovato</p>
          <Link href="/players/new">
            <button className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-bold" style={{ background: "#a3e635", color: "#000", fontFamily: "'Barlow Condensed', sans-serif" }}>
              <Plus size={14} /> AGGIUNGI GIOCATORE
            </button>
          </Link>
        </div>
      ) : (
        <div className="rounded-xl overflow-hidden" style={{ background: "#12121a", border: "1px solid #252532" }}>
          {/* Table header */}
          <div
            className="hidden md:grid px-4 py-2.5 border-b"
            style={{
              gridTemplateColumns: COLUMNS.map(c => c.width).join(" "),
              borderColor: "#1e1e2e",
              background: "#0e0e18",
            }}
          >
            {COLUMNS.map(col => (
              <button
                key={col.key}
                onClick={() => toggleSort(col.key)}
                className="flex items-center gap-1 text-xs font-mono uppercase tracking-widest transition-colors group"
                style={{
                  color: sortKey === col.key ? "#a3e635" : "#475569",
                  justifyContent: col.align === "center" ? "center" : col.align === "right" ? "flex-end" : "flex-start",
                  cursor: "pointer",
                  background: "none",
                  border: "none",
                  padding: 0,
                }}
              >
                {col.label}
                <SortIcon k={col.key} />
              </button>
            ))}
          </div>

          {/* Rows */}
          <div>
            {filtered.map((p: any, i: number) => {
              const age = calcAge(p.dateOfBirth);
              const footLabel = p.foot === "right" ? "D" : p.foot === "left" ? "S" : p.foot === "both" ? "A" : "—";
              return (
                <Link key={p.id} href={`/players/${p.id}`}>
                  <div
                    className="hidden md:grid px-4 py-2.5 border-b items-center cursor-pointer transition-all"
                    style={{
                      gridTemplateColumns: COLUMNS.map(c => c.width).join(" "),
                      borderColor: "#1a1a24",
                      background: i % 2 === 0 ? "transparent" : "#0d0d17",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "#1e1e2e")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = i % 2 === 0 ? "transparent" : "#0d0d17")}
                  >
                    {/* Nome */}
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold"
                        style={{ background: "#252532", color: "#a3e635", fontFamily: "'Barlow Condensed', sans-serif" }}>
                        {p.firstName?.[0]?.toUpperCase()}{p.lastName?.[0]?.toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold truncate leading-tight" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc", letterSpacing: "0.03em" }}>
                          {p.lastName?.toUpperCase()} <span style={{ color: "#94a3b8", fontWeight: 400 }}>{p.firstName}</span>
                        </p>
                        {p.nationality && <p className="text-xs truncate" style={{ color: "#475569" }}>{p.nationality}</p>}
                      </div>
                      {p.isWatchlisted && <Star size={10} fill="#fbbf24" style={{ color: "#fbbf24", flexShrink: 0 }} />}
                    </div>

                    {/* Età */}
                    <div className="text-center">
                      <span className="text-sm font-mono" style={{ color: age && age <= 21 ? "#a3e635" : "#94a3b8" }}>
                        {age ?? "—"}
                      </span>
                    </div>

                    {/* Ruolo */}
                    <div className="flex justify-center">
                      <span className="text-xs font-mono font-bold px-1.5 py-0.5 rounded"
                        style={{ background: posColor(p.primaryPosition) + "22", color: posColor(p.primaryPosition), letterSpacing: "0.05em" }}>
                        {p.primaryPosition}
                      </span>
                    </div>

                    {/* Club */}
                    <span className="text-xs truncate" style={{ color: "#94a3b8" }}>{p.currentClub || "—"}</span>

                    {/* Lega */}
                    <span className="text-xs truncate" style={{ color: "#475569" }}>{p.league || "—"}</span>

                    {/* Piede */}
                    <div className="text-center">
                      <span className="text-xs font-mono" style={{ color: p.foot === "left" ? "#06b6d4" : "#94a3b8" }}>{footLabel}</span>
                    </div>

                    {/* Scadenza */}
                    <div className="text-center">
                      <span className="text-xs font-mono font-bold" style={{ color: expiryColor(p.contractExpiry) }}>
                        {formatExpiry(p.contractExpiry)}
                      </span>
                    </div>

                    {/* OVR */}
                    <div className="flex justify-center">
                      {p.overallRating ? (
                        <span className="text-sm font-bold font-mono px-1.5 py-0.5 rounded"
                          style={{ background: fmRatingBg(p.overallRating), color: fmRatingColor(p.overallRating) }}>
                          {p.overallRating.toFixed(1)}
                        </span>
                      ) : <span style={{ color: "#333344" }}>—</span>}
                    </div>

                    {/* POT */}
                    <div className="flex justify-center">
                      {p.potentialRating ? (
                        <span className="text-xs font-mono" style={{ color: fmRatingColor(p.potentialRating) }}>
                          {p.potentialRating.toFixed(1)}
                        </span>
                      ) : <span style={{ color: "#333344" }}>—</span>}
                    </div>

                    {/* Valore */}
                    <div className="text-right">
                      <span className="text-xs font-mono" style={{ color: p.marketValue ? "#94a3b8" : "#333344" }}>
                        {formatMarketValue(p.marketValue)}
                      </span>
                    </div>
                  </div>

                  {/* Mobile row */}
                  <div
                    className="flex md:hidden items-center gap-3 px-4 py-3 border-b cursor-pointer"
                    style={{ borderColor: "#1a1a24" }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "#1e1e2e")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                  >
                    <div className="w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold"
                      style={{ background: "#252532", color: "#a3e635", fontFamily: "'Barlow Condensed', sans-serif" }}>
                      {p.firstName?.[0]?.toUpperCase()}{p.lastName?.[0]?.toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold truncate" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}>
                        {p.lastName?.toUpperCase()} {p.firstName}
                      </p>
                      <p className="text-xs" style={{ color: "#475569" }}>
                        {p.primaryPosition} · {age ? `${age}a` : ""} · {p.currentClub || "—"}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      {p.overallRating && (
                        <span className="text-sm font-bold font-mono" style={{ color: fmRatingColor(p.overallRating) }}>
                          {p.overallRating.toFixed(1)}
                        </span>
                      )}
                      <Eye size={12} style={{ color: "#333344" }} />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </Layout>
  );
}
