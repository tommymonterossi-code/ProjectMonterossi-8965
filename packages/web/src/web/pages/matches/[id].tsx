import { useQuery } from "@tanstack/react-query";
import { Layout } from "../../components/layout";
import { useT } from "../../lib/i18n";
import { api } from "../../lib/api";
import { useLocation } from "wouter";
import { ArrowLeft, Calendar, MapPin, Trophy, Cloud } from "lucide-react";

export default function MatchDetail({ params }: { params: { id: string } }) {
  const { t } = useT();
  const [, navigate] = useLocation();

  const { data: raw, isLoading } = useQuery({
    queryKey: ["match", params.id],
    queryFn: async () => {
      const res = await api.matches[":id"].$get({ param: { id: params.id } });
      if (!res.ok) return null;
      return res.json();
    },
  });

  const match = (raw as any)?.match || null;

  if (isLoading) {
    return <Layout><div className="flex items-center justify-center py-20"><div className="w-6 h-6 border-2 border-lime-400 border-t-transparent rounded-full animate-spin" /></div></Layout>;
  }

  if (!match) {
    return (
      <Layout>
        <div className="text-center py-20">
          <p style={{ color: "#94a3b8" }}>Partita non trovata.</p>
          <button onClick={() => navigate("/matches")} className="mt-3 text-sm" style={{ color: "#a3e635" }}>← {t.back}</button>
        </div>
      </Layout>
    );
  }

  const m = match;

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <button onClick={() => navigate("/matches")} className="flex items-center gap-2 text-sm mb-6" style={{ color: "#94a3b8" }}>
          <ArrowLeft size={14} /> {t.back}
        </button>
        <p className="text-xs font-mono mb-1" style={{ color: "#a3e635", letterSpacing: "0.1em" }}>REFERTO</p>
        <h1 className="text-4xl font-bold tracking-wider mb-1" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}>
          {m.homeTeam} <span style={{ color: "#475569" }}>VS</span> {m.awayTeam}
        </h1>
        {m.homeScore != null && m.awayScore != null && (
          <p className="text-5xl font-bold font-mono mb-6" style={{ color: "#a3e635", fontFamily: "'Barlow Condensed', sans-serif" }}>
            {m.homeScore} – {m.awayScore}
          </p>
        )}

        <div className="rounded-2xl p-6 space-y-4 mb-4" style={{ background: "#12121a", border: "1px solid #252532" }}>
          {m.competition && (
            <div className="flex items-center gap-3">
              <Trophy size={14} style={{ color: "#a3e635" }} />
              <span className="text-sm" style={{ color: "#f8fafc", fontFamily: "Inter, sans-serif" }}>{m.competition}</span>
            </div>
          )}
          {m.date && (
            <div className="flex items-center gap-3">
              <Calendar size={14} style={{ color: "#06b6d4" }} />
              <span className="text-sm" style={{ color: "#f8fafc", fontFamily: "Inter, sans-serif" }}>
                {new Date(m.date).toLocaleDateString("it-IT", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
              </span>
            </div>
          )}
          {m.venue && (
            <div className="flex items-center gap-3">
              <MapPin size={14} style={{ color: "#fb923c" }} />
              <span className="text-sm" style={{ color: "#f8fafc", fontFamily: "Inter, sans-serif" }}>{m.venue}</span>
            </div>
          )}
          {(m.weather || m.fieldCondition) && (
            <div className="flex items-center gap-3">
              <Cloud size={14} style={{ color: "#94a3b8" }} />
              <span className="text-sm" style={{ color: "#94a3b8", fontFamily: "Inter, sans-serif" }}>
                {[m.weather, m.fieldCondition].filter(Boolean).join(" · ")}
              </span>
            </div>
          )}
        </div>

        {m.homeFormation || m.awayFormation ? (
          <div className="rounded-2xl p-6 mb-4" style={{ background: "#12121a", border: "1px solid #252532" }}>
            <h2 className="text-sm font-bold uppercase tracking-widest mb-3" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#94a3b8", letterSpacing: "0.1em" }}>Moduli</h2>
            <div className="grid grid-cols-2 gap-4">
              {m.homeFormation && (
                <div>
                  <p className="text-xs" style={{ color: "#475569" }}>{m.homeTeam}</p>
                  <p className="font-bold font-mono text-lg" style={{ color: "#a3e635" }}>{m.homeFormation}</p>
                </div>
              )}
              {m.awayFormation && (
                <div>
                  <p className="text-xs" style={{ color: "#475569" }}>{m.awayTeam}</p>
                  <p className="font-bold font-mono text-lg" style={{ color: "#06b6d4" }}>{m.awayFormation}</p>
                </div>
              )}
            </div>
          </div>
        ) : null}

        {m.matchNotes && (
          <div className="rounded-2xl p-6" style={{ background: "#12121a", border: "1px solid #252532" }}>
            <h2 className="text-sm font-bold uppercase tracking-widest mb-3" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#94a3b8", letterSpacing: "0.1em" }}>{t.notes}</h2>
            <p className="text-sm leading-relaxed" style={{ color: "#94a3b8", fontFamily: "Inter, sans-serif" }}>{m.matchNotes}</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
