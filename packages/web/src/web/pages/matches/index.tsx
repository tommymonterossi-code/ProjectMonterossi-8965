import { useQuery } from "@tanstack/react-query";
import { Layout } from "../../components/layout";
import { useT } from "../../lib/i18n";
import { api } from "../../lib/api";
import { Link } from "wouter";
import { useState } from "react";
import { Plus, Search, ArrowRight, X, Calendar } from "lucide-react";

export default function MatchesPage() {
  const { t } = useT();
  const [search, setSearch] = useState("");

  const { data: raw = {}, isLoading } = useQuery({
    queryKey: ["matches"],
    queryFn: async () => {
      const res = await api.matches.$get();
      if (!res.ok) return {};
      return res.json();
    },
  });

  const allMatches: any[] = (raw as any)?.matches || [];

  const filtered = allMatches.filter((m) =>
    !search ||
    m.homeTeam?.toLowerCase().includes(search.toLowerCase()) ||
    m.awayTeam?.toLowerCase().includes(search.toLowerCase()) ||
    m.competition?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-xs font-mono mb-1" style={{ color: "#a3e635", letterSpacing: "0.1em" }}>REPORT</p>
          <h1 className="text-4xl font-bold tracking-wider" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}>{t.matches}</h1>
        </div>
        <Link href="/matches/new" className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold" style={{ background: "#a3e635", color: "#000", fontFamily: "'Barlow Condensed', sans-serif" }}>
          <Plus size={14} />
          <span className="hidden sm:inline">{t.newMatch}</span>
          <span className="sm:hidden">{t.new}</span>
        </Link>
      </div>

      <div className="rounded-2xl p-4 mb-4 flex gap-3" style={{ background: "#12121a", border: "1px solid #252532" }}>
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#475569" }} />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t.search}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm outline-none"
            style={{ background: "#1a1a24", border: "1px solid #252532", color: "#f8fafc", fontFamily: "Inter, sans-serif" }}
            onFocus={(e) => ((e.target as HTMLElement).style.borderColor = "#a3e635")}
            onBlur={(e) => ((e.target as HTMLElement).style.borderColor = "#252532")} />
        </div>
        {search && (
          <button onClick={() => setSearch("")} className="px-3 rounded-xl" style={{ background: "#1a1a24", border: "1px solid #252532", color: "#94a3b8" }}>
            <X size={12} />
          </button>
        )}
      </div>

      <p className="text-xs font-mono mb-3" style={{ color: "#475569" }}>{filtered.length} partite</p>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-6 h-6 border-2 border-lime-400 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl p-12 text-center" style={{ background: "#12121a", border: "1px solid #252532" }}>
          <p className="text-sm mb-4" style={{ color: "#475569" }}>{t.noResults}</p>
          <Link href="/matches/new" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold" style={{ background: "#a3e635", color: "#000", fontFamily: "'Barlow Condensed', sans-serif" }}>
            <Plus size={14} /> {t.newMatch}
          </Link>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((m: any) => (
            <Link key={m.id} href={`/matches/${m.id}`}>
              <div className="rounded-2xl p-5 cursor-pointer hover:scale-[1.01] transition-all" style={{ background: "#12121a", border: "1px solid #252532" }}>
                <div className="flex items-start justify-between mb-3">
                  <span className="text-xs font-mono px-2 py-0.5 rounded" style={{ background: "#252532", color: "#94a3b8" }}>
                    {m.competition || "—"}
                  </span>
                  {m.globalRating && (
                    <span className="font-bold font-mono text-sm" style={{ color: m.globalRating >= 8 ? "#a3e635" : m.globalRating >= 6 ? "#06b6d4" : "#fb923c" }}>
                      {m.globalRating}
                    </span>
                  )}
                  <ArrowRight size={12} style={{ color: "#475569" }} />
                </div>
                <p className="font-bold text-lg tracking-wide mb-1" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}>
                  {m.homeTeam} <span style={{ color: "#475569" }}>vs</span> {m.awayTeam}
                </p>
                {(m.homeScore != null && m.awayScore != null) && (
                  <p className="font-bold text-xl font-mono mb-1" style={{ color: "#a3e635" }}>
                    {m.homeScore} - {m.awayScore}
                  </p>
                )}
                <div className="flex items-center gap-3 text-xs" style={{ color: "#94a3b8" }}>
                  {m.date && <span className="flex items-center gap-1"><Calendar size={10} />{new Date(m.date).toLocaleDateString()}</span>}
                  {m.venue && <span>{m.venue}</span>}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </Layout>
  );
}
