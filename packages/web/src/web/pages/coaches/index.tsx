import { Layout } from "../../components/layout";
import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Save, UserCog, AlertTriangle, MessageSquareText, BadgeInfo, Plus,
  Trash2, ChevronDown, ChevronUp, Edit3, X, Shield, Target, Brain,
  Flame, Eye, Users, Zap, Heart
} from "lucide-react";

const API_BASE = "/api/coaches";

async function fetchCoaches() {
  const res = await fetch(API_BASE);
  if (!res.ok) throw new Error("Errore caricamento");
  return res.json();
}

async function createCoach(data: any) {
  const res = await fetch(API_BASE, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
  if (!res.ok) throw new Error("Errore creazione");
  return res.json();
}

async function updateCoach(id: string, data: any) {
  const res = await fetch(`${API_BASE}/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
  if (!res.ok) throw new Error("Errore aggiornamento");
  return res.json();
}

const EMPTY_FORM = {
  name: "", currentClub: "", league: "", nationality: "", preferredFormation: "",
  styleOfPlay: "", communicationStyle: "",
  leadership: 0, discipline: 0, adaptability: 0, matchReading: 0,
  pressIntensity: 0, tacticalFlexibility: 0, developmentFocus: 0,
  emotionalControl: 0, groupManagement: 0,
  strengths: "", criticalPoints: "", notes: "",
};

type CoachForm = typeof EMPTY_FORM;

const RATING_FIELDS: { key: keyof CoachForm; label: string; icon: any; color: string }[] = [
  { key: "leadership", label: "Leadership", icon: Shield, color: "#a3e635" },
  { key: "discipline", label: "Disciplina", icon: Target, color: "#06b6d4" },
  { key: "adaptability", label: "Adattabilita", icon: Zap, color: "#fb923c" },
  { key: "matchReading", label: "Lettura partita", icon: Eye, color: "#a855f7" },
  { key: "pressIntensity", label: "Intensita pressing", icon: Flame, color: "#ef4444" },
  { key: "tacticalFlexibility", label: "Flessibilita tattica", icon: Brain, color: "#06b6d4" },
  { key: "developmentFocus", label: "Sviluppo giovani", icon: Users, color: "#a3e635" },
  { key: "emotionalControl", label: "Controllo emotivo", icon: Heart, color: "#fb923c" },
  { key: "groupManagement", label: "Gestione gruppo", icon: UserCog, color: "#a855f7" },
];

function ratingColor(v: number) {
  if (v >= 8.5) return "#a3e635";
  if (v >= 7) return "#06b6d4";
  if (v >= 5) return "#fb923c";
  if (v > 0) return "#ef4444";
  return "#334155";
}

function avgRating(form: CoachForm) {
  const vals = RATING_FIELDS.map(f => Number(form[f.key]) || 0).filter(v => v > 0);
  if (!vals.length) return 0;
  return +(vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1);
}

export default function CoachesPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["coaches"], queryFn: fetchCoaches });
  const coaches: any[] = data?.coaches || [];

  const [mode, setMode] = useState<"list" | "form">("list");
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<CoachForm>({ ...EMPTY_FORM });
  const [saved, setSaved] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const createMut = useMutation({
    mutationFn: (d: any) => createCoach(d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["coaches"] }); setSaved(true); setTimeout(() => { setSaved(false); setMode("list"); setForm({ ...EMPTY_FORM }); setEditId(null); }, 1200); },
  });

  const updateMut = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => updateCoach(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["coaches"] }); setSaved(true); setTimeout(() => { setSaved(false); setMode("list"); setForm({ ...EMPTY_FORM }); setEditId(null); }, 1200); },
  });

  function openNew() {
    setForm({ ...EMPTY_FORM });
    setEditId(null);
    setMode("form");
  }

  function openEdit(coach: any) {
    setForm({
      name: coach.name || "",
      currentClub: coach.currentClub || "",
      league: coach.league || "",
      nationality: coach.nationality || "",
      preferredFormation: coach.preferredFormation || "",
      styleOfPlay: coach.styleOfPlay || "",
      communicationStyle: coach.communicationStyle || "",
      leadership: coach.leadership || 0,
      discipline: coach.discipline || 0,
      adaptability: coach.adaptability || 0,
      matchReading: coach.matchReading || 0,
      pressIntensity: coach.pressIntensity || 0,
      tacticalFlexibility: coach.tacticalFlexibility || 0,
      developmentFocus: coach.developmentFocus || 0,
      emotionalControl: coach.emotionalControl || 0,
      groupManagement: coach.groupManagement || 0,
      strengths: coach.strengths || "",
      criticalPoints: coach.criticalPoints || "",
      notes: coach.notes || "",
    });
    setEditId(coach.id);
    setMode("form");
  }

  function handleSave() {
    if (!form.name.trim()) return;
    if (editId) {
      updateMut.mutate({ id: editId, data: form });
    } else {
      createMut.mutate(form);
    }
  }

  const setField = (key: keyof CoachForm, val: any) => setForm(prev => ({ ...prev, [key]: val }));

  const avg = avgRating(form);

  // ────── LIST VIEW ──────
  if (mode === "list") {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
          <div className="mb-8 flex items-end justify-between gap-4 flex-wrap">
            <div>
              <p className="text-xs uppercase tracking-widest mb-2" style={{ color: "#475569", fontFamily: "'Barlow Condensed', sans-serif" }}>Allenatori</p>
              <h1 className="text-3xl sm:text-4xl font-bold" style={{ color: "#f8fafc" }}>Schede allenatore</h1>
              <p className="mt-2 max-w-xl text-sm leading-relaxed" style={{ color: "#94a3b8" }}>
                Valutazione completa dei coach: stile, leadership, difetti, tattica e impatto.
              </p>
            </div>
            <button onClick={openNew} className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold" style={{ background: "#a3e635", color: "#000", fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.05em" }}>
              <Plus size={14} /> Nuovo coach
            </button>
          </div>

          {isLoading ? (
            <div className="text-center py-20">
              <p className="text-sm" style={{ color: "#475569" }}>Caricamento...</p>
            </div>
          ) : coaches.length === 0 ? (
            <div className="rounded-2xl p-12 text-center" style={{ background: "#12121a", border: "1px solid #252532" }}>
              <UserCog size={40} style={{ color: "#252532", margin: "0 auto 12px" }} />
              <p className="text-sm mb-1" style={{ color: "#94a3b8" }}>Nessuna scheda allenatore</p>
              <p className="text-xs mb-4" style={{ color: "#475569" }}>Crea la prima valutazione di un coach</p>
              <button onClick={openNew} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold" style={{ background: "#a3e635", color: "#000", fontFamily: "'Barlow Condensed', sans-serif" }}>
                <Plus size={12} /> Nuovo coach
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {coaches.map((c: any) => {
                const isExpanded = expandedId === c.id;
                const ratings = RATING_FIELDS.map(f => ({ ...f, value: c[f.key] || 0 }));
                const cAvg = +(ratings.filter(r => r.value > 0).reduce((a, r) => a + r.value, 0) / Math.max(ratings.filter(r => r.value > 0).length, 1)).toFixed(1);
                return (
                  <div key={c.id} className="rounded-2xl overflow-hidden" style={{ background: "#12121a", border: "1px solid #252532" }}>
                    {/* Header row */}
                    <div
                      className="flex items-center gap-3 px-5 py-4 cursor-pointer"
                      onClick={() => setExpandedId(isExpanded ? null : c.id)}
                      onMouseEnter={e => (e.currentTarget.style.background = "#1a1a24")}
                      onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                    >
                      <div className="w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                        style={{ background: ratingColor(cAvg) + "22", color: ratingColor(cAvg), border: `1px solid ${ratingColor(cAvg)}44` }}>
                        {c.name?.split(" ").map((w: string) => w[0]).join("").slice(0, 2)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm tracking-wider truncate" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}>
                          {c.name}
                        </p>
                        <p className="text-xs truncate" style={{ color: "#94a3b8" }}>
                          {c.currentClub || "—"} · {c.league || "—"} · {c.preferredFormation || "—"}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0">
                        {cAvg > 0 && (
                          <div className="text-right">
                            <span className="text-lg font-bold font-mono" style={{ color: ratingColor(cAvg) }}>{cAvg}</span>
                            <p className="text-[10px] uppercase tracking-widest" style={{ color: "#475569", fontFamily: "'Barlow Condensed', sans-serif" }}>MEDIA</p>
                          </div>
                        )}
                        {isExpanded ? <ChevronUp size={16} style={{ color: "#475569" }} /> : <ChevronDown size={16} style={{ color: "#475569" }} />}
                      </div>
                    </div>

                    {/* Expanded detail */}
                    {isExpanded && (
                      <div className="border-t px-5 py-5 space-y-5" style={{ borderColor: "#252532" }}>
                        {/* Rating bars */}
                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                          {ratings.map(r => (
                            <div key={r.key} className="flex items-center gap-3">
                              <r.icon size={13} style={{ color: r.color, flexShrink: 0 }} />
                              <span className="text-xs w-28 flex-shrink-0 truncate" style={{ color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>{r.label}</span>
                              <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: "#0a0a0f" }}>
                                <div className="h-full rounded-full transition-all" style={{
                                  width: `${(r.value / 10) * 100}%`,
                                  background: ratingColor(r.value),
                                }} />
                              </div>
                              <span className="text-xs font-mono w-7 text-right" style={{ color: ratingColor(r.value) }}>{r.value || "—"}</span>
                            </div>
                          ))}
                        </div>

                        {/* Text sections */}
                        <div className="grid md:grid-cols-2 gap-4">
                          {c.styleOfPlay && (
                            <TextSection title="Stile di gioco" content={c.styleOfPlay} />
                          )}
                          {c.communicationStyle && (
                            <TextSection title="Comunicazione" content={c.communicationStyle} />
                          )}
                          {c.strengths && (
                            <TextSection title="Punti di forza" content={c.strengths} color="#a3e635" />
                          )}
                          {c.criticalPoints && (
                            <TextSection title="Punti critici" content={c.criticalPoints} color="#ef4444" />
                          )}
                        </div>
                        {c.notes && (
                          <TextSection title="Note scout" content={c.notes} full />
                        )}

                        {/* Actions */}
                        <div className="flex gap-2 pt-2">
                          <button onClick={() => openEdit(c)} className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold" style={{ background: "#a3e63522", color: "#a3e635", border: "1px solid #a3e63544", fontFamily: "'Barlow Condensed', sans-serif" }}>
                            <Edit3 size={12} /> Modifica
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </Layout>
    );
  }

  // ────── FORM VIEW ──────
  return (
    <Layout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <div className="mb-6 flex items-center justify-between gap-4 flex-wrap">
          <div>
            <p className="text-xs uppercase tracking-widest mb-1" style={{ color: "#475569", fontFamily: "'Barlow Condensed', sans-serif" }}>
              {editId ? "Modifica" : "Nuova"} scheda
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold" style={{ color: "#f8fafc" }}>
              {editId ? form.name || "Allenatore" : "Nuovo allenatore"}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            {saved && (
              <span className="px-3 py-1.5 rounded-xl text-xs font-bold" style={{ background: "#a3e63522", border: "1px solid #a3e63544", color: "#a3e635" }}>
                Salvato
              </span>
            )}
            <button onClick={() => { setMode("list"); setEditId(null); setForm({ ...EMPTY_FORM }); }} className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs" style={{ color: "#94a3b8", border: "1px solid #252532" }}>
              <X size={12} /> Chiudi
            </button>
          </div>
        </div>

        {/* Avg rating badge */}
        {avg > 0 && (
          <div className="mb-5 flex items-center gap-3">
            <div className="px-4 py-2 rounded-xl flex items-center gap-2" style={{ background: ratingColor(avg) + "18", border: `1px solid ${ratingColor(avg)}44` }}>
              <span className="text-xl font-bold font-mono" style={{ color: ratingColor(avg) }}>{avg}</span>
              <span className="text-xs uppercase tracking-widest" style={{ color: ratingColor(avg), fontFamily: "'Barlow Condensed', sans-serif" }}>MEDIA COMPLESSIVA</span>
            </div>
          </div>
        )}

        <div className="space-y-5">
          {/* Info base */}
          <FormSection title="Informazioni base" icon={BadgeInfo}>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <InputField label="Nome" value={form.name} onChange={v => setField("name", v)} placeholder="Es. Antonio Conte" required />
              <InputField label="Club attuale" value={form.currentClub} onChange={v => setField("currentClub", v)} placeholder="Es. SSC Napoli" />
              <InputField label="Campionato" value={form.league} onChange={v => setField("league", v)} placeholder="Es. Serie A" />
              <InputField label="Nazionalita" value={form.nationality} onChange={v => setField("nationality", v)} placeholder="Es. Italia" />
              <InputField label="Modulo preferito" value={form.preferredFormation} onChange={v => setField("preferredFormation", v)} placeholder="Es. 3-5-2 / 3-4-2-1" />
            </div>
          </FormSection>

          {/* Rating sliders */}
          <FormSection title="Valutazioni (1-10)" icon={Target}>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {RATING_FIELDS.map(rf => (
                <RatingSlider
                  key={rf.key}
                  label={rf.label}
                  icon={rf.icon}
                  color={rf.color}
                  value={Number(form[rf.key]) || 0}
                  onChange={v => setField(rf.key, v)}
                />
              ))}
            </div>
          </FormSection>

          {/* Text fields */}
          <FormSection title="Analisi qualitativa" icon={MessageSquareText}>
            <div className="space-y-3">
              <TextArea label="Stile di gioco" value={form.styleOfPlay} onChange={v => setField("styleOfPlay", v)} placeholder="Descrivi il sistema tattico, la filosofia di gioco, il tipo di calcio..." rows={4} />
              <TextArea label="Stile comunicativo" value={form.communicationStyle} onChange={v => setField("communicationStyle", v)} placeholder="Come comunica in panchina, in conferenza, con i giocatori..." rows={3} />
              <div className="grid md:grid-cols-2 gap-3">
                <TextArea label="Punti di forza" value={form.strengths} onChange={v => setField("strengths", v)} placeholder="Leadership, organizzazione, impatto immediato, mentalita..." rows={5} accentColor="#a3e635" />
                <TextArea label="Punti critici" value={form.criticalPoints} onChange={v => setField("criticalPoints", v)} placeholder="Flessibilita, burnout, gestione giovani, controllo emotivo..." rows={5} accentColor="#ef4444" />
              </div>
              <TextArea label="Note scout" value={form.notes} onChange={v => setField("notes", v)} placeholder="Osservazioni complete: contesto, partite osservate, giudizio finale, parametri auxologici del coaching..." rows={6} />
            </div>
          </FormSection>

          {/* Save button */}
          <div className="flex justify-end pt-2 pb-8">
            <button
              onClick={handleSave}
              disabled={!form.name.trim() || createMut.isPending || updateMut.isPending}
              className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold disabled:opacity-50"
              style={{ background: "#a3e635", color: "#000", fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.05em" }}
            >
              <Save size={14} /> {createMut.isPending || updateMut.isPending ? "Salvataggio..." : editId ? "Aggiorna scheda" : "Salva scheda"}
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}

// ────── SUB-COMPONENTS ──────

function FormSection({ title, icon: Icon, children }: { title: string; icon: any; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl p-4 sm:p-5" style={{ background: "#12121a", border: "1px solid #252532" }}>
      <div className="flex items-center gap-2 mb-4">
        <Icon size={14} style={{ color: "#a3e635" }} />
        <p className="text-xs uppercase tracking-widest font-bold" style={{ color: "#a3e635", fontFamily: "'Barlow Condensed', sans-serif" }}>{title}</p>
      </div>
      {children}
    </div>
  );
}

function InputField({ label, value, onChange, placeholder, required }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; required?: boolean }) {
  return (
    <div>
      <label className="block text-xs uppercase tracking-widest mb-1.5" style={{ color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>
        {label} {required && <span style={{ color: "#ef4444" }}>*</span>}
      </label>
      <input
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2.5 rounded-lg text-sm outline-none focus:ring-1"
        style={{ background: "#0a0a0f", border: "1px solid #252532", color: "#f8fafc", caretColor: "#a3e635" }}
      />
    </div>
  );
}

function TextArea({ label, value, onChange, placeholder, rows, accentColor }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; rows?: number; accentColor?: string }) {
  return (
    <div>
      <label className="block text-xs uppercase tracking-widest mb-1.5" style={{ color: accentColor || "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>
        {label}
      </label>
      <textarea
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows || 3}
        className="w-full px-3 py-2.5 rounded-lg text-sm outline-none resize-y focus:ring-1"
        style={{ background: "#0a0a0f", border: "1px solid #252532", color: "#f8fafc", caretColor: "#a3e635", lineHeight: 1.6 }}
      />
    </div>
  );
}

function RatingSlider({ label, icon: Icon, color, value, onChange }: { label: string; icon: any; color: string; value: number; onChange: (v: number) => void }) {
  const [hovering, setHovering] = useState<number | null>(null);
  const displayVal = hovering !== null ? hovering : value;

  return (
    <div className="rounded-xl p-3" style={{ background: "#0a0a0f", border: "1px solid #1a1a24" }}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Icon size={13} style={{ color }} />
          <span className="text-xs uppercase tracking-widest" style={{ color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>{label}</span>
        </div>
        <span className="text-sm font-bold font-mono" style={{ color: ratingColor(displayVal) }}>{displayVal || "—"}</span>
      </div>
      {/* Clickable dots 1-10 */}
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => {
          const half = n - 0.5;
          const isActive = value >= n;
          const isHalf = !isActive && value >= half;
          return (
            <button
              key={n}
              type="button"
              onMouseEnter={() => setHovering(n)}
              onMouseLeave={() => setHovering(null)}
              onClick={() => onChange(value === n ? n - 0.5 : n)}
              className="flex-1 h-3 rounded-sm transition-all cursor-pointer"
              style={{
                background: (hovering !== null ? n <= hovering : isActive) ? ratingColor(hovering ?? value) : isHalf ? ratingColor(value) + "66" : "#1a1a24",
                border: `1px solid ${(hovering !== null ? n <= hovering : isActive) ? ratingColor(hovering ?? value) + "66" : "#252532"}`,
              }}
              title={`${n}`}
            />
          );
        })}
      </div>
      {/* Quick set buttons */}
      <div className="flex gap-1 mt-1.5">
        {[5, 6, 7, 8, 9].map(q => (
          <button key={q} type="button" onClick={() => onChange(q)} className="text-[10px] px-1.5 py-0.5 rounded" style={{ background: value === q ? ratingColor(q) + "33" : "#12121a", color: value === q ? ratingColor(q) : "#475569", border: `1px solid ${value === q ? ratingColor(q) + "44" : "#1a1a24"}` }}>
            {q}
          </button>
        ))}
      </div>
    </div>
  );
}

function TextSection({ title, content, color, full }: { title: string; content: string; color?: string; full?: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const lines = content.split("\n");
  const isLong = lines.length > 4 || content.length > 300;
  const display = expanded ? content : lines.slice(0, 4).join("\n").slice(0, 300);

  return (
    <div className={full ? "" : ""}>
      <p className="text-xs uppercase tracking-widest mb-1.5 font-bold" style={{ color: color || "#a3e635", fontFamily: "'Barlow Condensed', sans-serif" }}>{title}</p>
      <p className="text-xs leading-relaxed whitespace-pre-wrap" style={{ color: "#cbd5e1" }}>
        {display}{!expanded && isLong && "..."}
      </p>
      {isLong && (
        <button onClick={() => setExpanded(!expanded)} className="text-[10px] mt-1 underline" style={{ color: "#475569" }}>
          {expanded ? "Mostra meno" : "Mostra tutto"}
        </button>
      )}
    </div>
  );
}
