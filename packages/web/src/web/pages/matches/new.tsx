import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Layout } from "../../components/layout";
import { useT } from "../../lib/i18n";
import { api } from "../../lib/api";
import { useToast } from "../../components/toast";
import { ArrowLeft, Save, AlertCircle, TrendingUp } from "lucide-react";

function InputField({ label, value, onChange, type = "text", placeholder, required }: {
  label: string; value: string; onChange: (v: string) => void;
  type?: string; placeholder?: string; required?: boolean;
}) {
  return (
    <div>
      <label className="block text-xs font-medium mb-1.5 uppercase tracking-widest" style={{ color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>
        {label} {required && <span style={{ color: "#a3e635" }}>*</span>}
      </label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} required={required} placeholder={placeholder}
        className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
        style={{ background: "#1a1a24", border: "1px solid #252532", color: "#f8fafc", fontFamily: "Inter, sans-serif" }}
        onFocus={(e) => ((e.target as HTMLElement).style.borderColor = "#a3e635")}
        onBlur={(e) => ((e.target as HTMLElement).style.borderColor = "#252532")} />
    </div>
  );
}

export default function NewMatch() {
  const { t } = useT();
  const [, navigate] = useLocation();
  const qc = useQueryClient();
  const toast = useToast();

  const [form, setForm] = useState({
    homeTeam: "", awayTeam: "", date: "", competition: "", venue: "",
    homeScore: "", awayScore: "", matchNotes: "",
    weather: "", fieldCondition: "",
  });
  const [error, setError] = useState("");
  const [limitReached, setLimitReached] = useState<{ limit: number } | null>(null);

  const mutation = useMutation({
    mutationFn: async () => {
      const res = await api.matches.$post({
        json: {
          homeTeam: form.homeTeam,
          awayTeam: form.awayTeam,
          date: form.date || new Date().toISOString().split("T")[0],
          competition: form.competition || "—",
          venue: form.venue || undefined,
          homeScore: form.homeScore !== "" ? Number(form.homeScore) : undefined,
          awayScore: form.awayScore !== "" ? Number(form.awayScore) : undefined,
          matchNotes: form.matchNotes || undefined,
          weather: form.weather || undefined,
          fieldCondition: form.fieldCondition || undefined,
        },
      });
      if (res.status === 403) {
        const body = await res.json().catch(() => ({}));
        if ((body as any).limitReached) {
          setLimitReached({ limit: (body as any).limit });
          return null;
        }
      }
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Error" }));
        throw new Error((err as any).error || "Error");
      }
      return res.json();
    },
    onSuccess: (data: any) => {
      if (!data) return; // limit reached — wall shown
      qc.invalidateQueries({ queryKey: ["matches"] });
      toast.success(`${t.newMatch} — ${t.success}!`);
      setTimeout(() => navigate(`/matches/${data.match?.id || data.id}`), 600);
    },
    onError: (err: Error) => {
      setError(err.message);
      toast.error(err.message);
    },
  });

  const set = (key: string) => (v: string) => setForm((f) => ({ ...f, [key]: v }));

  // Upgrade wall
  if (limitReached) {
    return (
      <Layout>
        <div className="max-w-lg mx-auto text-center py-20">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6" style={{ background: "#a3e63522", border: "1px solid #a3e63544" }}>
            <TrendingUp size={28} style={{ color: "#a3e635" }} />
          </div>
          <h2 className="text-3xl font-bold tracking-wider mb-3" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}>
            Limite raggiunto
          </h2>
          <p className="text-sm mb-2" style={{ color: "#94a3b8" }}>
            Il piano gratuito include fino a <strong style={{ color: "#f8fafc" }}>{limitReached.limit} partite</strong>.
          </p>
          <p className="text-sm mb-8" style={{ color: "#94a3b8" }}>
            Passa a Pro per partite illimitate e funzionalità avanzate.
          </p>
          <div className="flex gap-3 justify-center">
            <button onClick={() => navigate("/pricing")}
              className="px-6 py-3 rounded-xl font-bold text-sm"
              style={{ background: "#a3e635", color: "#000", fontFamily: "'Barlow Condensed', sans-serif" }}>
              {t.upgrade}
            </button>
            <button onClick={() => navigate("/matches")}
              className="px-6 py-3 rounded-xl text-sm"
              style={{ background: "transparent", border: "1px solid #252532", color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>
              {t.back}
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <button onClick={() => navigate("/matches")} className="flex items-center gap-2 text-sm mb-6" style={{ color: "#94a3b8" }}>
          <ArrowLeft size={14} /> {t.back}
        </button>
        <p className="text-xs font-mono mb-1" style={{ color: "#a3e635", letterSpacing: "0.1em" }}>NUOVO REPORT</p>
        <h1 className="text-4xl font-bold tracking-wider mb-6" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}>
          {t.newMatch}
        </h1>

        {error && <div className="flex items-center gap-2 px-4 py-3 rounded-xl mb-4 text-sm" style={{ background: "#ef444422", border: "1px solid #ef444444", color: "#ef4444" }}><AlertCircle size={14} /> {error}</div>}

        <form onSubmit={(e) => { e.preventDefault(); mutation.mutate(); }} className="rounded-2xl p-6 space-y-4" style={{ background: "#12121a", border: "1px solid #252532" }}>
          <div className="grid sm:grid-cols-2 gap-4">
            <InputField label={t.homeTeam} value={form.homeTeam} onChange={set("homeTeam")} required placeholder="Inter" />
            <InputField label={t.awayTeam} value={form.awayTeam} onChange={set("awayTeam")} required placeholder="Milan" />
            <InputField label={t.competition} value={form.competition} onChange={set("competition")} placeholder="Serie A" />
            <InputField label={t.matchDate} value={form.date} onChange={set("date")} type="date" />
            <div className="sm:col-span-2">
              <InputField label={t.venue} value={form.venue} onChange={set("venue")} placeholder="San Siro, Milano" />
            </div>
            <InputField label="Gol Casa" value={form.homeScore} onChange={set("homeScore")} type="number" placeholder="2" />
            <InputField label="Gol Ospiti" value={form.awayScore} onChange={set("awayScore")} type="number" placeholder="1" />
            <div>
              <label className="block text-xs mb-1.5 uppercase tracking-widest" style={{ color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>Meteo</label>
              <select value={form.weather} onChange={(e) => set("weather")(e.target.value)} className="w-full px-4 py-3 rounded-xl text-sm outline-none" style={{ background: "#1a1a24", border: "1px solid #252532", color: "#f8fafc", fontFamily: "Inter, sans-serif" }}>
                <option value="">—</option>
                <option value="sole">☀️ Sole</option>
                <option value="nuvolo">☁️ Nuvolo</option>
                <option value="pioggia">🌧️ Pioggia</option>
                <option value="neve">❄️ Neve</option>
                <option value="vento">💨 Vento</option>
              </select>
            </div>
            <div>
              <label className="block text-xs mb-1.5 uppercase tracking-widest" style={{ color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>Fondo campo</label>
              <select value={form.fieldCondition} onChange={(e) => set("fieldCondition")(e.target.value)} className="w-full px-4 py-3 rounded-xl text-sm outline-none" style={{ background: "#1a1a24", border: "1px solid #252532", color: "#f8fafc", fontFamily: "Inter, sans-serif" }}>
                <option value="">—</option>
                <option value="ottimo">Ottimo</option>
                <option value="buono">Buono</option>
                <option value="mediocre">Mediocre</option>
                <option value="pessimo">Pessimo</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs mb-1.5 uppercase tracking-widest" style={{ color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>{t.notes}</label>
              <textarea value={form.matchNotes} onChange={(e) => set("matchNotes")(e.target.value)} rows={4}
                className="w-full px-4 py-3 rounded-xl text-sm outline-none resize-none"
                style={{ background: "#1a1a24", border: "1px solid #252532", color: "#f8fafc", fontFamily: "Inter, sans-serif" }}
                placeholder="Note tattiche, osservazioni generali..."
                onFocus={(e) => ((e.target as HTMLElement).style.borderColor = "#a3e635")}
                onBlur={(e) => ((e.target as HTMLElement).style.borderColor = "#252532")} />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={mutation.isPending} className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold" style={{ background: "#a3e635", color: "#000", fontFamily: "'Barlow Condensed', sans-serif", opacity: mutation.isPending ? 0.7 : 1 }}>
              <Save size={14} /> {mutation.isPending ? "..." : t.save}
            </button>
            <button type="button" onClick={() => navigate("/matches")} className="px-6 py-3 rounded-xl text-sm" style={{ background: "transparent", color: "#94a3b8", border: "1px solid #252532", fontFamily: "'Barlow Condensed', sans-serif" }}>
              {t.cancel}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
