import { useQuery } from "@tanstack/react-query";
import { Layout } from "../components/layout";
import { useT } from "../lib/i18n";
import { api } from "../lib/api";
import { Link } from "wouter";
import {
  Users,
  Clipboard,
  Star,
  TrendingUp,
  ArrowRight,
  Plus,
  FileText,
  AlertTriangle,
} from "lucide-react";
import { useSession } from "../lib/auth";

function getRatingColor(r: number) {
  if (r >= 8.5) return "#a3e635";
  if (r >= 7) return "#06b6d4";
  if (r >= 5.5) return "#fb923c";
  return "#ef4444";
}

function getRatingLabel(r: number) {
  if (r >= 8.5) return "ELITE";
  if (r >= 7) return "TOP";
  if (r >= 5.5) return "BUONO";
  if (r >= 4) return "MEDIO";
  return "BASSO";
}

function getRecoBadge(rec: string) {
  switch (rec) {
    case "firma": return { label: "FIRMA", color: "#a3e635", bg: "#a3e63520" };
    case "segui": return { label: "SEGUI", color: "#06b6d4", bg: "#06b6d420" };
    case "rivaluta": return { label: "RIVALUTA", color: "#fb923c", bg: "#fb923c20" };
    case "scarta": return { label: "SCARTA", color: "#ef4444", bg: "#ef444420" };
    default: return null;
  }
}

const POSITION_ORDER = ["GK", "CB", "RB", "LB", "CDM", "CM", "CAM", "RW", "LW", "ST"];

export default function Dashboard() {
  const { t } = useT();
  const { data: session } = useSession();

  const { data: playersData } = useQuery({
    queryKey: ["players"],
    queryFn: async () => {
      const res = await api.players.$get();
      if (!res.ok) return { players: [] };
      return res.json();
    },
  });

  const { data: matchesData } = useQuery({
    queryKey: ["matches"],
    queryFn: async () => {
      const res = await api.matches.$get();
      if (!res.ok) return { matches: [] };
      return res.json();
    },
  });

  const { data: watchlistData } = useQuery({
    queryKey: ["watchlist"],
    queryFn: async () => {
      const res = await api.watchlist.$get();
      if (!res.ok) return { watchlist: [] };
      return res.json();
    },
  });

  const { data: reportsData } = useQuery({
    queryKey: ["reports"],
    queryFn: async () => {
      const res = await fetch("/api/reports");
      if (!res.ok) return { reports: [] };
      return res.json();
    },
  });

  const players: any[] = (playersData as any)?.players || [];
  const matches: any[] = (matchesData as any)?.matches || [];
  const watchlist: any[] = (watchlistData as any)?.watchlist || [];
  const reports: any[] = (reportsData as any)?.reports || [];

  // Top prospects: sorted by overallRating desc, with a rating
  const topProspects = [...players]
    .filter((p) => p.overallRating)
    .sort((a, b) => b.overallRating - a.overallRating)
    .slice(0, 6);

  // Contract expiry alerts — players expiring within 6 months
  const now = new Date();
  const in6Months = new Date(now.getFullYear(), now.getMonth() + 6, now.getDate());
  const expiringPlayers = players
    .filter((p) => {
      if (!p.contractExpiry) return false;
      const exp = new Date(p.contractExpiry);
      return exp >= now && exp <= in6Months;
    })
    .sort((a, b) => new Date(a.contractExpiry).getTime() - new Date(b.contractExpiry).getTime())
    .slice(0, 5);
  const expiredPlayers = players
    .filter((p) => p.contractExpiry && new Date(p.contractExpiry) < now)
    .sort((a, b) => new Date(b.contractExpiry).getTime() - new Date(a.contractExpiry).getTime())
    .slice(0, 3);

  // Position distribution
  const posCounts: Record<string, number> = {};
  players.forEach((p) => {
    if (p.primaryPosition) {
      posCounts[p.primaryPosition] = (posCounts[p.primaryPosition] || 0) + 1;
    }
  });
  const posEntries = POSITION_ORDER
    .filter((pos) => posCounts[pos])
    .map((pos) => ({ pos, count: posCounts[pos] }));
  const maxPos = Math.max(...posEntries.map((e) => e.count), 1);

  // Recent reports — last 3, enriched with player name
  const recentReports = [...reports]
    .sort((a, b) => new Date(b.reportDate || b.createdAt).getTime() - new Date(a.reportDate || a.createdAt).getTime())
    .slice(0, 3)
    .map((r) => {
      const player = players.find((p) => p.id === r.playerId);
      return { ...r, playerName: player ? `${player.firstName} ${player.lastName}` : "—" };
    });

  const stats = [
    { label: t.totalPlayers, value: players.length, icon: Users, color: "#a3e635", href: "/players" },
    { label: t.totalMatches, value: matches.length, icon: Clipboard, color: "#06b6d4", href: "/matches" },
    { label: t.watchlistCount, value: watchlist.length, icon: Star, color: "#a855f7", href: "/watchlist" },
    { label: "Report Scouting", value: reports.length, icon: FileText, color: "#fb923c", href: "/reports" },
  ];

  return (
    <Layout>
      <div className="flex items-start justify-between mb-8">
        <div>
          <p className="text-xs font-mono mb-1" style={{ color: "#a3e635", letterSpacing: "0.1em" }}>DASHBOARD</p>
          <h1
            className="text-4xl font-bold tracking-wider"
            style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}
          >
            Ciao, {session?.user.name?.split(" ")[0] || "Scout"}
          </h1>
        </div>
        <Link
          href="/players/new"
          className="hidden sm:flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold"
          style={{ background: "#a3e635", color: "#000", fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.05em" }}
        >
          <Plus size={14} /> {t.newPlayer}
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href}>
            <div
              className="rounded-2xl p-5 cursor-pointer transition-all hover:scale-[1.02]"
              style={{ background: "#12121a", border: "1px solid #252532" }}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: stat.color + "22" }}>
                  <stat.icon size={16} style={{ color: stat.color }} />
                </div>
                <TrendingUp size={12} style={{ color: "#475569" }} />
              </div>
              <p className="text-3xl font-bold mb-0.5" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: stat.color }}>
                {stat.value}
              </p>
              <p className="text-xs uppercase tracking-widest" style={{ color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>
                {stat.label}
              </p>
            </div>
          </Link>
        ))}
      </div>

      {/* ── Contract expiry alerts ─────────────────────────────────────── */}
      {(expiringPlayers.length > 0 || expiredPlayers.length > 0) && (
        <div className="rounded-2xl overflow-hidden mb-6" style={{ background: "#12121a", border: "1px solid #fb923c44" }}>
          <div className="flex items-center gap-2 px-5 py-3.5 border-b" style={{ borderColor: "#fb923c22", background: "#fb923c11" }}>
            <AlertTriangle size={14} style={{ color: "#fb923c" }} />
            <h2 className="font-bold text-xs uppercase tracking-widest" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#fb923c" }}>
              Alert Scadenza Contratti
            </h2>
            <span className="ml-auto text-xs font-mono" style={{ color: "#475569" }}>
              {expiringPlayers.length + expiredPlayers.length} giocatori
            </span>
          </div>
          <div className="divide-y" style={{ borderColor: "#1a1a24" }}>
            {expiredPlayers.map((p) => {
              const daysAgo = Math.floor((now.getTime() - new Date(p.contractExpiry).getTime()) / 86400000);
              return (
                <Link key={p.id} href={`/players/${p.id}`}>
                  <div className="flex items-center gap-3 px-5 py-3 cursor-pointer"
                    onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = "#1a1a24")}
                    onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = "transparent")}>
                    <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                      style={{ background: "#ef444422", color: "#ef4444", border: "1px solid #ef444444" }}>
                      {p.firstName?.[0]}{p.lastName?.[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm truncate" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}>
                        {p.firstName} {p.lastName}
                      </p>
                      <p className="text-xs" style={{ color: "#94a3b8" }}>{p.primaryPosition} · {p.currentClub || "—"}</p>
                    </div>
                    <span className="text-xs font-bold px-2 py-0.5 rounded flex-shrink-0"
                      style={{ background: "#ef444422", color: "#ef4444", fontFamily: "'Barlow Condensed', sans-serif" }}>
                      SCADUTO {daysAgo}gg fa
                    </span>
                  </div>
                </Link>
              );
            })}
            {expiringPlayers.map((p) => {
              const exp = new Date(p.contractExpiry);
              const daysLeft = Math.ceil((exp.getTime() - now.getTime()) / 86400000);
              const urgent = daysLeft <= 30;
              const color = urgent ? "#ef4444" : daysLeft <= 90 ? "#fb923c" : "#f59e0b";
              return (
                <Link key={p.id} href={`/players/${p.id}`}>
                  <div className="flex items-center gap-3 px-5 py-3 cursor-pointer"
                    onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = "#1a1a24")}
                    onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = "transparent")}>
                    <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                      style={{ background: color + "22", color, border: `1px solid ${color}44` }}>
                      {p.firstName?.[0]}{p.lastName?.[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm truncate" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}>
                        {p.firstName} {p.lastName}
                      </p>
                      <p className="text-xs" style={{ color: "#94a3b8" }}>{p.primaryPosition} · {p.currentClub || "—"}</p>
                    </div>
                    <div className="flex flex-col items-end gap-0.5 flex-shrink-0">
                      <span className="text-xs font-bold px-2 py-0.5 rounded"
                        style={{ background: color + "22", color, fontFamily: "'Barlow Condensed', sans-serif" }}>
                        {daysLeft}gg
                      </span>
                      <span className="text-[10px]" style={{ color: "#475569" }}>
                        {exp.toLocaleDateString("it-IT", { day: "2-digit", month: "short", year: "numeric" })}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Empty state onboarding ─────────────────────────────────────── */}
      {players.length === 0 && reports.length === 0 && (
        <div className="rounded-2xl p-8 mb-6 text-center" style={{ background: "#12121a", border: "1px solid #a3e63533" }}>
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: "#a3e63511", border: "1px solid #a3e63533" }}>
            <Users size={28} style={{ color: "#a3e635" }} />
          </div>
          <h2 className="text-2xl font-bold mb-2" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc", letterSpacing: "0.05em" }}>
            Benvenuto in ScoutID
          </h2>
          <p className="text-sm mb-6 max-w-md mx-auto" style={{ color: "#94a3b8" }}>
            Inizia aggiungendo il tuo primo giocatore. Puoi poi creare report scouting, monitorare le scadenze contrattuali e gestire la tua watchlist.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/players/new" className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold"
              style={{ background: "#a3e635", color: "#000", fontFamily: "'Barlow Condensed', sans-serif" }}>
              <Plus size={14} /> Aggiungi giocatore
            </Link>
            <Link href="/reports/new" className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold"
              style={{ background: "#1a1a24", color: "#94a3b8", border: "1px solid #252532", fontFamily: "'Barlow Condensed', sans-serif" }}>
              <FileText size={14} /> Crea report
            </Link>
          </div>
          {/* Steps */}
          <div className="grid sm:grid-cols-3 gap-4 mt-8 text-left">
            {[
              { step: "01", icon: Users, color: "#a3e635", title: "Aggiungi giocatori", desc: "Crea la scheda anagrafica del giocatore con posizione, club e dati fisici." },
              { step: "02", icon: FileText, color: "#fb923c", title: "Scrivi report", desc: "Valuta fasi di gioco, tecnica, fisica e mentale dopo ogni osservazione." },
              { step: "03", icon: Star, color: "#a855f7", title: "Gestisci watchlist", desc: "Monitora i prospects prioritari e tieni traccia delle scadenze contratto." },
            ].map(({ step, icon: Icon, color, title, desc }) => (
              <div key={step} className="rounded-xl p-4" style={{ background: "#0a0a0f", border: "1px solid #252532" }}>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-mono font-bold" style={{ color: "#475569" }}>{step}</span>
                  <Icon size={14} style={{ color }} />
                </div>
                <p className="font-bold text-sm mb-1" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}>{title}</p>
                <p className="text-xs" style={{ color: "#475569" }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Top Prospects leaderboard */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl overflow-hidden" style={{ background: "#12121a", border: "1px solid #252532" }}>
            <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: "#252532" }}>
              <h2 className="font-bold tracking-wider text-sm uppercase" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc", letterSpacing: "0.1em" }}>
                Top Prospects
              </h2>
              <Link href="/players" className="flex items-center gap-1 text-xs" style={{ color: "#a3e635", fontFamily: "'Barlow Condensed', sans-serif" }}>
                {t.view} <ArrowRight size={12} />
              </Link>
            </div>
            {topProspects.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm mb-2" style={{ color: "#475569" }}>Nessun giocatore con rating</p>
                <p className="text-xs" style={{ color: "#475569" }}>Aggiungi un report scouting per valorizzare i giocatori</p>
                <Link href="/players/new" className="inline-flex items-center gap-1.5 mt-3 px-4 py-2 rounded-xl text-xs font-bold" style={{ background: "#a3e635", color: "#000", fontFamily: "'Barlow Condensed', sans-serif" }}>
                  <Plus size={12} /> {t.newPlayer}
                </Link>
              </div>
            ) : (
              <div className="divide-y" style={{ borderColor: "#252532" }}>
                {topProspects.map((p, i) => {
                  const rColor = getRatingColor(p.overallRating);
                  const rLabel = getRatingLabel(p.overallRating);
                  // Find latest report recommendation for this player
                  const playerReports = reports
                    .filter((r) => r.playerId === p.id)
                    .sort((a, b) => new Date(b.reportDate || b.createdAt).getTime() - new Date(a.reportDate || a.createdAt).getTime());
                  const latestRec = playerReports[0]?.recommendation;
                  const recoBadge = latestRec ? getRecoBadge(latestRec) : null;

                  return (
                    <Link key={p.id} href={`/players/${p.id}`}>
                      <div
                        className="flex items-center gap-3 px-5 py-3.5 cursor-pointer"
                        onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = "#1a1a24")}
                        onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = "transparent")}
                      >
                        {/* Rank */}
                        <span className="text-xs font-mono w-5 text-right flex-shrink-0" style={{ color: i === 0 ? "#a3e635" : "#475569" }}>
                          {i + 1}
                        </span>
                        {/* Avatar */}
                        <div
                          className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                          style={{ background: rColor + "22", color: rColor, border: `1px solid ${rColor}44` }}
                        >
                          {p.firstName?.[0]}{p.lastName?.[0]}
                        </div>
                        {/* Name + position */}
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-sm tracking-wider truncate" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}>
                            {p.firstName} {p.lastName}
                          </p>
                          <p className="text-xs" style={{ color: "#94a3b8" }}>
                            {p.primaryPosition} · {p.currentClub || "—"} · {p.nationality || ""}
                          </p>
                        </div>
                        {/* Reco badge */}
                        {recoBadge && (
                          <span
                            className="hidden sm:block text-xs font-bold px-2 py-0.5 rounded-lg flex-shrink-0"
                            style={{ background: recoBadge.bg, color: recoBadge.color, fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.05em" }}
                          >
                            {recoBadge.label}
                          </span>
                        )}
                        {/* OVR */}
                        <div className="flex flex-col items-end flex-shrink-0">
                          <span className="text-lg font-bold font-mono leading-none" style={{ color: rColor }}>
                            {p.overallRating}
                          </span>
                          <span className="text-[10px] font-bold" style={{ color: rColor, fontFamily: "'Barlow Condensed', sans-serif", opacity: 0.8 }}>
                            {rLabel}
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Position distribution */}
          {posEntries.length > 0 && (
            <div className="rounded-2xl p-5" style={{ background: "#12121a", border: "1px solid #252532" }}>
              <h2 className="font-bold tracking-wider text-sm uppercase mb-4" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc", letterSpacing: "0.1em" }}>
                Giocatori per Ruolo
              </h2>
              <div className="space-y-2">
                {posEntries.map(({ pos, count }) => (
                  <div key={pos} className="flex items-center gap-3">
                    <span className="text-xs font-mono w-10 text-right flex-shrink-0" style={{ color: "#94a3b8" }}>{pos}</span>
                    <div className="flex-1 h-5 rounded-full overflow-hidden" style={{ background: "#0a0a0f" }}>
                      <div
                        className="h-full rounded-full flex items-center pl-2 transition-all"
                        style={{
                          width: `${Math.max((count / maxPos) * 100, 8)}%`,
                          background: "linear-gradient(90deg, #a3e63588, #a3e635)",
                          minWidth: 28,
                        }}
                      >
                        <span className="text-[10px] font-bold" style={{ color: "#000", fontFamily: "'Barlow Condensed', sans-serif" }}>{count}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right column: recent reports + quick actions */}
        <div className="space-y-4">
          {/* Recent reports */}
          <div className="rounded-2xl overflow-hidden" style={{ background: "#12121a", border: "1px solid #252532" }}>
            <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: "#252532" }}>
              <h2 className="font-bold tracking-wider text-sm uppercase" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc", letterSpacing: "0.1em" }}>
                Ultimi Report
              </h2>
              <Link href="/reports" className="flex items-center gap-1 text-xs" style={{ color: "#a3e635" }}>
                {t.view} <ArrowRight size={12} />
              </Link>
            </div>
            {recentReports.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm mb-3" style={{ color: "#475569" }}>Nessun report ancora</p>
                <Link href="/reports/new" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold" style={{ background: "#a3e635", color: "#000", fontFamily: "'Barlow Condensed', sans-serif" }}>
                  <Plus size={12} /> Nuovo Report
                </Link>
              </div>
            ) : (
              <div className="divide-y" style={{ borderColor: "#252532" }}>
                {recentReports.map((r) => {
                  const recoBadge = r.recommendation ? getRecoBadge(r.recommendation) : null;
                  const date = r.reportDate || r.createdAt;
                  return (
                    <Link key={r.id} href={`/reports/${r.id}`}>
                      <div
                        className="px-5 py-3.5 cursor-pointer"
                        onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = "#1a1a24")}
                        onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = "transparent")}
                      >
                        <div className="flex items-center justify-between gap-2 mb-0.5">
                          <p className="font-bold text-sm tracking-wide truncate" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}>
                            {r.playerName}
                          </p>
                          {recoBadge && (
                            <span
                              className="text-[10px] font-bold px-1.5 py-0.5 rounded flex-shrink-0"
                              style={{ background: recoBadge.bg, color: recoBadge.color, fontFamily: "'Barlow Condensed', sans-serif" }}
                            >
                              {recoBadge.label}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center justify-between">
                          <p className="text-xs" style={{ color: "#94a3b8" }}>
                            {date ? new Date(date).toLocaleDateString("it-IT") : "—"}
                          </p>
                          {r.globalRating && (
                            <span className="text-xs font-mono font-bold" style={{ color: getRatingColor(r.globalRating) }}>
                              OVR {r.globalRating}
                            </span>
                          )}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Recent matches */}
          <div className="rounded-2xl overflow-hidden" style={{ background: "#12121a", border: "1px solid #252532" }}>
            <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: "#252532" }}>
              <h2 className="font-bold tracking-wider text-sm uppercase" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc", letterSpacing: "0.1em" }}>
                {t.recentMatches}
              </h2>
              <Link href="/matches" className="flex items-center gap-1 text-xs" style={{ color: "#a3e635" }}>
                {t.view} <ArrowRight size={12} />
              </Link>
            </div>
            {matches.length === 0 ? (
              <div className="p-6 text-center">
                <p className="text-sm mb-3" style={{ color: "#475569" }}>{t.noResults}</p>
                <Link href="/matches/new" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold" style={{ background: "#a3e635", color: "#000", fontFamily: "'Barlow Condensed', sans-serif" }}>
                  <Plus size={12} /> {t.newMatch}
                </Link>
              </div>
            ) : (
              <div className="divide-y" style={{ borderColor: "#252532" }}>
                {matches.slice(0, 3).map((m: any) => (
                  <Link key={m.id} href={`/matches/${m.id}`}>
                    <div
                      className="px-5 py-3.5 cursor-pointer"
                      onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = "#1a1a24")}
                      onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = "transparent")}
                    >
                      <p className="font-bold text-sm tracking-wide mb-0.5" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}>
                        {m.homeTeam} vs {m.awayTeam}
                      </p>
                      <p className="text-xs" style={{ color: "#94a3b8" }}>
                        {m.competition} · {m.date ? new Date(m.date).toLocaleDateString() : "—"}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Quick actions */}
          <div className="grid grid-cols-2 gap-2">
            <Link href="/players/new">
              <div className="rounded-xl p-3.5 cursor-pointer hover:scale-[1.02] transition-all flex flex-col gap-1.5" style={{ background: "#a3e63511", border: "1px solid #a3e63533" }}>
                <Users size={16} style={{ color: "#a3e635" }} />
                <span className="text-xs font-bold uppercase tracking-widest" style={{ color: "#a3e635", fontFamily: "'Barlow Condensed', sans-serif" }}>{t.newPlayer}</span>
              </div>
            </Link>
            <Link href="/reports/new">
              <div className="rounded-xl p-3.5 cursor-pointer hover:scale-[1.02] transition-all flex flex-col gap-1.5" style={{ background: "#fb923c11", border: "1px solid #fb923c33" }}>
                <FileText size={16} style={{ color: "#fb923c" }} />
                <span className="text-xs font-bold uppercase tracking-widest" style={{ color: "#fb923c", fontFamily: "'Barlow Condensed', sans-serif" }}>Nuovo Report</span>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  );
}
