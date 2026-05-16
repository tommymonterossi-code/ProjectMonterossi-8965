import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Layout } from "../../components/layout";
import { useT } from "../../lib/i18n";
import { api } from "../../lib/api";
import { ArrowLeft, Save, AlertCircle, CheckCircle } from "lucide-react";

const POSITIONS = ["GK", "CB", "RB", "LB", "CDM", "CM", "CAM", "RW", "LW", "ST"];

function InputField({ label, value, onChange, type = "text", placeholder, required }: {
  label: string; value: string; onChange: (v: string) => void;
  type?: string; placeholder?: string; required?: boolean;
}) {
  return (
    <div>
      <label className="block text-xs font-medium mb-1.5 uppercase tracking-widest" style={{ color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>
        {label} {required && <span style={{ color: "#a3e635" }}>*</span>}
      </label>
      <input
        type={type} value={value} onChange={(e) => onChange(e.target.value)}
        required={required} placeholder={placeholder}
        className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
        style={{ background: "#1a1a24", border: "1px solid #252532", color: "#f8fafc", fontFamily: "Inter, sans-serif" }}
        onFocus={(e) => ((e.target as HTMLElement).style.borderColor = "#a3e635")}
        onBlur={(e) => ((e.target as HTMLElement).style.borderColor = "#252532")}
      />
    </div>
  );
}

export default function NewPlayer() {
  const { t } = useT();
  const [, navigate] = useLocation();
  const qc = useQueryClient();

  const [form, setForm] = useState({
    firstName: "", lastName: "", primaryPosition: "",
    nationality: "", dateOfBirth: "",
    height: "", weight: "", foot: "right",
    currentClub: "", league: "", contractExpiry: "", marketValue: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const mutation = useMutation({
    mutationFn: async () => {
      const res = await api.players.$post({
        json: {
          firstName: form.firstName,
          lastName: form.lastName,
          primaryPosition: form.primaryPosition,
          nationality: form.nationality || undefined,
          dateOfBirth: form.dateOfBirth || undefined,
          height: form.height ? Number(form.height) : undefined,
          weight: form.weight ? Number(form.weight) : undefined,
          foot: form.foot,
          currentClub: form.currentClub || undefined,
          league: form.league || undefined,
          contractExpiry: form.contractExpiry || undefined,
          marketValue: form.marketValue ? Number(form.marketValue) : undefined,
        },
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Error" }));
        throw new Error((err as any).error || "Error");
      }
      return res.json();
    },
    onSuccess: (data: any) => {
      qc.invalidateQueries({ queryKey: ["players"] });
      setSuccess(true);
      setTimeout(() => navigate(`/players/${data.player?.id || data.id}`), 800);
    },
    onError: (err: Error) => setError(err.message),
  });

  const set = (key: string) => (v: string) => setForm((f) => ({ ...f, [key]: v }));

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <button onClick={() => navigate("/players")} className="flex items-center gap-2 text-sm mb-6 transition-colors" style={{ color: "#94a3b8" }}>
          <ArrowLeft size={14} /> {t.back}
        </button>
        <p className="text-xs font-mono mb-1" style={{ color: "#a3e635", letterSpacing: "0.1em" }}>NUOVO GIOCATORE</p>
        <h1 className="text-4xl font-bold tracking-wider mb-6" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}>
          {t.addPlayer}
        </h1>

        {error && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl mb-4 text-sm" style={{ background: "#ef444422", border: "1px solid #ef444444", color: "#ef4444" }}>
            <AlertCircle size={14} /> {error}
          </div>
        )}
        {success && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl mb-4 text-sm" style={{ background: "#a3e63522", border: "1px solid #a3e63544", color: "#a3e635" }}>
            <CheckCircle size={14} /> {t.success}!
          </div>
        )}

        <form onSubmit={(e) => { e.preventDefault(); setError(""); mutation.mutate(); }} className="rounded-2xl p-6" style={{ background: "#12121a", border: "1px solid #252532" }}>
          <div className="grid sm:grid-cols-2 gap-4">
            <InputField label="Nome" value={form.firstName} onChange={set("firstName")} required placeholder="Marco" />
            <InputField label="Cognome" value={form.lastName} onChange={set("lastName")} required placeholder="Rossi" />

            <div>
              <label className="block text-xs font-medium mb-1.5 uppercase tracking-widest" style={{ color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>
                {t.position} <span style={{ color: "#a3e635" }}>*</span>
              </label>
              <select value={form.primaryPosition} onChange={(e) => set("primaryPosition")(e.target.value)} required className="w-full px-4 py-3 rounded-xl text-sm outline-none" style={{ background: "#1a1a24", border: "1px solid #252532", color: form.primaryPosition ? "#f8fafc" : "#475569", fontFamily: "Inter, sans-serif" }}>
                <option value="">— {t.position} —</option>
                {POSITIONS.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5 uppercase tracking-widest" style={{ color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>{t.foot}</label>
              <select value={form.foot} onChange={(e) => set("foot")(e.target.value)} className="w-full px-4 py-3 rounded-xl text-sm outline-none" style={{ background: "#1a1a24", border: "1px solid #252532", color: "#f8fafc", fontFamily: "Inter, sans-serif" }}>
                <option value="right">{t.right}</option>
                <option value="left">{t.left}</option>
                <option value="both">{t.both}</option>
              </select>
            </div>

            <InputField label={t.nationality} value={form.nationality} onChange={set("nationality")} placeholder="ITA" />
            <InputField label={t.dateOfBirth} value={form.dateOfBirth} onChange={set("dateOfBirth")} type="date" />
            <InputField label={t.currentClub} value={form.currentClub} onChange={set("currentClub")} placeholder="Inter Milano" />
            <InputField label="Campionato" value={form.league} onChange={set("league")} placeholder="Serie A" />
            <InputField label={t.contractExpiry} value={form.contractExpiry} onChange={set("contractExpiry")} type="date" />
            <InputField label={t.height} value={form.height} onChange={set("height")} type="number" placeholder="182" />
            <InputField label={t.weight} value={form.weight} onChange={set("weight")} type="number" placeholder="75" />
            <div className="sm:col-span-2">
              <InputField label={t.marketValue} value={form.marketValue} onChange={set("marketValue")} type="number" placeholder="500000" />
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button type="submit" disabled={mutation.isPending || success} className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold" style={{ background: "#a3e635", color: "#000", fontFamily: "'Barlow Condensed', sans-serif", opacity: mutation.isPending ? 0.7 : 1 }}>
              <Save size={14} /> {mutation.isPending ? "..." : t.save}
            </button>
            <button type="button" onClick={() => navigate("/players")} className="px-6 py-3 rounded-xl text-sm" style={{ background: "transparent", color: "#94a3b8", border: "1px solid #252532", fontFamily: "'Barlow Condensed', sans-serif" }}>
              {t.cancel}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
