import { useState, useEffect, useRef, useCallback } from "react";
import { readOfflineDraft, saveOfflineDraft, clearOfflineDraft } from "../../components/offline-storage";
import { Layout } from "../../components/layout";
import { useLocation, useSearch } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Save, ChevronLeft, Plus, X, Upload, Link as LinkIcon, Mic, MicOff, Loader } from "lucide-react";

// ── Voice Button ──────────────────────────────────────────────────────────────
// Uses Web Speech API (native, offline). Falls back to /api/transcribe/audio when online.
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

function VoiceButton({ onTranscript, disabled }: { onTranscript: (text: string) => void; disabled?: boolean }) {
  const [status, setStatus] = useState<"idle" | "listening" | "uploading">("idle");
  const recRef = useRef<any>(null);
  const mediaRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const hasSpeechAPI = typeof window !== "undefined" && !!(window.SpeechRecognition || window.webkitSpeechRecognition);

  const stopListening = useCallback(() => {
    if (recRef.current) { try { recRef.current.stop(); } catch {} recRef.current = null; }
    if (mediaRef.current && mediaRef.current.state !== "inactive") { try { mediaRef.current.stop(); } catch {} }
    setStatus("idle");
  }, []);

  const startSpeechAPI = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new SpeechRecognition();
    rec.lang = "it-IT";
    rec.continuous = false;
    rec.interimResults = false;
    recRef.current = rec;

    rec.onresult = (e: any) => {
      const text = e.results[0]?.[0]?.transcript || "";
      if (text) onTranscript(text);
      setStatus("idle");
    };
    rec.onerror = () => setStatus("idle");
    rec.onend = () => setStatus("idle");

    setStatus("listening");
    rec.start();
  }, [onTranscript]);

  const startFallback = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      mediaRef.current = mr;
      chunksRef.current = [];

      mr.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      mr.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        setStatus("uploading");
        try {
          const blob = new Blob(chunksRef.current, { type: "audio/webm" });
          const fd = new FormData();
          fd.append("audio", blob, "voice.webm");
          const res = await fetch("/api/transcribe/audio", { method: "POST", body: fd });
          if (res.ok) {
            const { text } = await res.json();
            if (text) onTranscript(text);
          }
        } catch {}
        setStatus("idle");
      };

      setStatus("listening");
      mr.start();

      // Auto-stop after 30s
      setTimeout(() => { if (mr.state !== "inactive") mr.stop(); }, 30000);
    } catch {
      setStatus("idle");
    }
  }, [onTranscript]);

  const toggle = () => {
    if (status === "listening") {
      stopListening();
    } else if (status === "idle") {
      if (hasSpeechAPI) startSpeechAPI();
      else startFallback();
    }
  };

  const color = status === "listening" ? "#ef4444" : status === "uploading" ? "#fb923c" : "#475569";
  const bg = status === "listening" ? "#ef444422" : status === "uploading" ? "#fb923c22" : "transparent";

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={disabled || status === "uploading"}
      title={status === "listening" ? "Ferma registrazione" : "Dettatura vocale (it)"}
      style={{
        background: bg,
        border: `1px solid ${color}`,
        borderRadius: 8,
        padding: "4px 7px",
        cursor: "pointer",
        color,
        display: "flex",
        alignItems: "center",
        gap: 4,
        transition: "all .2s",
        flexShrink: 0,
      }}
    >
      {status === "uploading" ? (
        <Loader size={13} style={{ animation: "spin 1s linear infinite" }} />
      ) : status === "listening" ? (
        <MicOff size={13} />
      ) : (
        <Mic size={13} />
      )}
      <span style={{ fontSize: 10, fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.05em", fontWeight: 700 }}>
        {status === "listening" ? "STOP" : status === "uploading" ? "…" : "VOCE"}
      </span>
    </button>
  );
}

const TABS_MATCH = [
  { id: "anagrafica", label: "OVERVIEW" },
  { id: "fasi", label: "FASI DI GIOCO" },
  { id: "media", label: "MEDIA" },
] as const;

const TABS_PLAYER = [
  { id: "tattica", label: "TATTICA" },
  { id: "tecnica", label: "TECNICA" },
  { id: "fisica", label: "FISICA" },
  { id: "mentale", label: "MENTALE" },
  { id: "auxologico", label: "AUXOLOGICO" },
  { id: "extracampo", label: "EXTRA CAMPO" },
  { id: "famiglia", label: "FAMIGLIA" },
  { id: "infortuni", label: "INFORTUNI" },
  { id: "trattativa", label: "TRATTATIVA" },
  { id: "media_profilo", label: "MEDIA" },
] as const;

const TABS = [...TABS_MATCH, ...TABS_PLAYER] as const;

type TabId = typeof TABS[number]["id"];

// ── Textarea with note helper ─────────────────────────────────────────────────
function NoteField({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  const append = (text: string) => onChange(value ? `${value} ${text}` : text);
  return (
    <div className="flex flex-col gap-1.5">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <label className="text-xs uppercase tracking-widest" style={{ color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>{label}</label>
        <VoiceButton onTranscript={append} />
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={2}
        placeholder={placeholder}
        className="px-3 py-2.5 rounded-xl text-sm outline-none resize-none"
        style={{ background: "#1a1a24", border: "1px solid #252532", color: "#f8fafc", fontFamily: "Inter, sans-serif" }}
        onFocus={(e) => (e.target.style.borderColor = "#a3e635")}
        onBlur={(e) => (e.target.style.borderColor = "#252532")}
      />
    </div>
  );
}

const POSITIONS = ["GK", "CB", "RB", "LB", "CDM", "CM", "CAM", "RW", "LW", "ST"];
const REQUIRED_FIELDS = ["playerId", "reportDate", "context", "summary", "globalRating"];

// ── Rating slider component ──────────────────────────────────────────────────
function RatingInput({ label, value, onChange }: { label: string; value: number | ""; onChange: (v: number | "") => void }) {
  const num = typeof value === "number" ? value : 0;
  const color = num >= 8 ? "#a3e635" : num >= 6 ? "#06b6d4" : num >= 4 ? "#fb923c" : num > 0 ? "#ef4444" : "#252532";
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <label className="text-xs uppercase tracking-widest" style={{ color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>
          {label}
        </label>
        <span className="text-sm font-bold font-mono w-6 text-right" style={{ color }}>
          {value || "–"}
        </span>
      </div>
      <input
        type="range" min="0" max="10" step="0.5"
        value={num}
        onChange={(e) => {
          const v = parseFloat(e.target.value);
          onChange(v === 0 ? "" : v);
        }}
        className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
        style={{ accentColor: color, background: `linear-gradient(to right, ${color} ${num * 10}%, #252532 ${num * 10}%)` }}
      />
    </div>
  );
}

// ── Text input ───────────────────────────────────────────────────────────────
function Input({ label, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs uppercase tracking-widest" style={{ color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>{label}</label>
      <input
        {...props}
        className="px-3 py-2.5 rounded-xl text-sm outline-none"
        style={{ background: "#1a1a24", border: "1px solid #252532", color: "#f8fafc", fontFamily: "Inter, sans-serif", ...(props.style || {}) }}
        onFocus={(e) => (e.target.style.borderColor = "#a3e635")}
        onBlur={(e) => (e.target.style.borderColor = "#252532")}
      />
    </div>
  );
}

function Textarea({ label, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  const append = (text: string) => {
    const cur = (props.value as string) || "";
    const synth = { target: { value: cur ? `${cur} ${text}` : text } } as React.ChangeEvent<HTMLTextAreaElement>;
    props.onChange?.(synth);
  };
  return (
    <div className="flex flex-col gap-1.5">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <label className="text-xs uppercase tracking-widest" style={{ color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>{label}</label>
        <VoiceButton onTranscript={append} />
      </div>
      <textarea
        {...props}
        rows={3}
        className="px-3 py-2.5 rounded-xl text-sm outline-none resize-none"
        style={{ background: "#1a1a24", border: "1px solid #252532", color: "#f8fafc", fontFamily: "Inter, sans-serif" }}
        onFocus={(e) => (e.target.style.borderColor = "#a3e635")}
        onBlur={(e) => (e.target.style.borderColor = "#252532")}
      />
    </div>
  );
}

function Select({ label, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { label: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs uppercase tracking-widest" style={{ color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>{label}</label>
      <select
        {...props}
        className="px-3 py-2.5 rounded-xl text-sm outline-none"
        style={{ background: "#1a1a24", border: "1px solid #252532", color: props.value ? "#f8fafc" : "#475569" }}
        onFocus={(e) => (e.target.style.borderColor = "#a3e635")}
        onBlur={(e) => (e.target.style.borderColor = "#252532")}
      >
        {children}
      </select>
    </div>
  );
}

// ── Score badge ──────────────────────────────────────────────────────────────
function ScoreBadge({ score, label }: { score: number; label: string }) {
  const color = score >= 8 ? "#a3e635" : score >= 6 ? "#06b6d4" : score >= 4 ? "#fb923c" : "#ef4444";
  return (
    <div className="rounded-xl p-3 text-center" style={{ background: "#0a0a0f", border: `1px solid ${color}44` }}>
      <div className="text-2xl font-bold font-mono" style={{ color }}>{score.toFixed(1)}</div>
      <div className="text-xs uppercase tracking-widest mt-1" style={{ color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>{label}</div>
    </div>
  );
}

// ── Section card ─────────────────────────────────────────────────────────────
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl p-5" style={{ background: "#12121a", border: "1px solid #252532" }}>
      <h3 className="text-xs font-bold uppercase tracking-widest mb-4 pb-3 border-b" style={{ color: "#a3e635", fontFamily: "'Barlow Condensed', sans-serif", borderColor: "#252532" }}>
        {title}
      </h3>
      {children}
    </div>
  );
}

const avg = (vals: (number | "")[]) => {
  const nums = vals.filter((v) => typeof v === "number" && v > 0) as number[];
  return nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;
};

// ── Main component ───────────────────────────────────────────────────────────
export default function NewReportPage() {
  const [, navigate] = useLocation();
  const search = useSearch();
  const editId = new URLSearchParams(search).get("edit");
  const prePlayerId = new URLSearchParams(search).get("playerId");
  const qc = useQueryClient();
  const [activeTab, setActiveTab] = useState<TabId>("anagrafica");
  const [savedId, setSavedId] = useState<string | null>(editId);

  // Players list for autocomplete
  const { data: playersData } = useQuery({
    queryKey: ["players"],
    queryFn: async () => {
      const res = await fetch("/api/players");
      if (!res.ok) return { players: [] };
      return res.json();
    },
  });
  const allPlayers: any[] = playersData?.players || [];

  // Load existing report for edit mode
  const { data: existingData } = useQuery({
    queryKey: ["report", editId],
    queryFn: async () => {
      if (!editId) return null;
      const res = await fetch(`/api/reports/${editId}`);
      if (!res.ok) return null;
      return res.json();
    },
    enabled: !!editId,
  });

  // ── Form state ────────────────────────────────────────────────────────────
  const draftKey = editId ? `report-edit:${editId}` : `report-new:${prePlayerId || 'default'}`;
  const [form, setForm] = useState<any>({
    playerId: prePlayerId || "",
    reportDate: new Date().toISOString().split("T")[0],
    context: "match",
    // contesto partita
    matchHomeTeam: "", matchAwayTeam: "", matchScore: "", matchMinutes: "",
    matchFormation: "", matchRole: "", matchCompetition: "", matchConditions: "",
    // fase possesso
    fasePossCostruzioneBasso: "", fasePossProgressione: "", fasePossAmpiezza: "",
    fasePossProfonditaCorsa: "", fasePossLastPass: "", fasePossFinalizzazione: "",
    fasePossNoteLibere: "",
    // fase non possesso
    faseNonPossPressingAlto: "", faseNonPossDuelliDif: "", faseNonPossCopertura: "",
    faseNonPossAggressivita: "", faseNonPossOrdineFase: "", faseNonPossRiconquista: "",
    faseNonPossNoteLibere: "",
    // transizione positiva (recupero → attacco)
    transPosVelocitaReazione: "", transPosScattoProfonditaTrans: "", transPosDecisione: "",
    transPosNoteLibere: "",
    // transizione negativa (persa palla → recupero)
    transNegPressingImm: "", transNegRientro: "", transNegOrg: "",
    transNegNoteLibere: "",
    // calci piazzati
    cpAngoli: "", cpPunizioni: "", cpRigori: "", cpNoteLibere: "",
    // movimenti ripetuti specifici
    movRipetuti: "", movRipetutiNote: "",
    // tecnica
    techPrimoControllo: "", techPassaggioCorto: "", techPassaggioLungo: "",
    techDribbling: "", techTiro: "", techCross: "", techColpoTesta: "", "techPiedeDébole": "",
    techGuidaPalla: "", techDifesaPalla: "", techContrasto: "", techUnoControUno: "",
    // tattica (macro)
    tactPosizionamento: "", tactLetturaGioco: "", tactPressing: "",
    tactTransizioni: "", tactMovimentoSenzaPalla: "", tactCompOrdineFase: "",
    tactMarcamento: "", tactInserimentoOffensivo: "",
    // fisica
    physVelocita: "", physAccelerazione: "", physForza: "",
    physResistenza: "", physSalto: "", physAgilita: "", physCoordinazione: "",
    physRapidita: "", physProgressione: "", physRecupero: "",
    // mentale
    mentPersonalita: "", mentLeadership: "", mentCoraggio: "",
    mentConcentrazione: "", mentGestionePressione: "", mentDeterminazione: "",
    // portiere
    gkPresa: "", gkUsciteBasse: "", gkUsciteAlte: "", gkRinvii: "", gkRiflessi: "", gkComunicazione: "", gkPiedi: "",
    // auxologico
    auxAltezzaAttuale: "", auxAltezzaStimata: "", auxPesoAttuale: "",
    auxMaturazioneBiologica: "", auxEtaBiologica: "", auxPotenzialeCrescita: "", auxNote: "",
    // extra campo
    extraComportamento: "", extraAttitudine: "", extraGestioneMedia: "",
    extraDisponibilita: "", extraPuntiDeboliCaratteriali: "", extraNote: "",
    // famiglia
    famigliaContesto: "", famigliaAmbiente: "", famigliaNomePadre: "",
    famigliaNomeMadre: "", famigliaNumFratelli: "", famigliaChiDecide: "",
    famigliaTel: "", famigliaNote: "",
    // infortuni
    infortuni: [] as any[],
    // trattativa
    trattativaStato: "osservato", agenteNome: "", agenteTel: "", agenteEmail: "", trattativaNote: "",
    // note per area
    tactNote: "", techNote: "", physNote: "", mentNote: "",
    // dati fisici oggettivi
    physVelocitaMax: "", physDistanzaKm: "", physSprintCount: "",
    // media
    mediaUploads: [] as any[],
    mediaLinks: [] as any[],
    // globale
    globalRating: "", recommendation: "", summary: "",
  });

  const set = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }));

  useEffect(() => {
    const draft = readOfflineDraft<any>(draftKey, null);
    if (draft) setForm((prev: any) => ({ ...prev, ...draft }));
  }, [draftKey]);

  useEffect(() => {
    saveOfflineDraft(draftKey, form);
  }, [draftKey, form]);

  // Populate form with existing data when editing
  useEffect(() => {
    if (existingData?.report) {
      const r = existingData.report;
      const safeJson = (s: any, fallback: any) => {
        if (Array.isArray(s)) return s;
        try { return JSON.parse(s || "[]"); } catch { return fallback; }
      };
      setForm((prev: any) => ({
        ...prev,
        ...r,
        infortuni: safeJson(r.infortuni, []),
        mediaUploads: safeJson(r.mediaUploads, []),
        mediaLinks: safeJson(r.mediaLinks, []),
      }));
    }
  }, [existingData]);

  // ── Computed scores ───────────────────────────────────────────────────────
  const techScore = avg([form.techPrimoControllo, form.techPassaggioCorto, form.techPassaggioLungo, form.techDribbling, form.techTiro, form.techCross, form.techColpoTesta, form["techPiedeDébole"], form.techGuidaPalla, form.techDifesaPalla, form.techContrasto, form.techUnoControUno]);
  const tactScore = avg([form.fasePossCostruzioneBasso, form.fasePossProgressione, form.fasePossAmpiezza, form.fasePossProfonditaCorsa, form.fasePossLastPass, form.fasePossFinalizzazione, form.faseNonPossPressingAlto, form.faseNonPossDuelliDif, form.faseNonPossCopertura, form.faseNonPossAggressivita, form.faseNonPossOrdineFase, form.faseNonPossRiconquista, form.transPosVelocitaReazione, form.transPosScattoProfonditaTrans, form.transPosDecisione, form.transNegPressingImm, form.transNegRientro, form.transNegOrg]);
  const physScore = avg([form.physVelocita, form.physAccelerazione, form.physForza, form.physResistenza, form.physSalto, form.physAgilita, form.physCoordinazione, form.physRapidita, form.physProgressione, form.physRecupero]);
  const mentScore = avg([form.mentPersonalita, form.mentLeadership, form.mentCoraggio, form.mentConcentrazione, form.mentGestionePressione, form.mentDeterminazione]);

  const selectedPlayer = allPlayers.find((p: any) => p.id === form.playerId);
  const isGK = selectedPlayer?.primaryPosition === "GK";

  // ── Infortuni helpers ──────────────────────────────────────────────────────
  const [newInf, setNewInf] = useState({ data: "", tipo: "", gravita: "lieve", recupero_gg: "", note: "" });
  const addInfortunio = () => {
    if (!newInf.tipo) return;
    set("infortuni", [...form.infortuni, { ...newInf, id: Date.now() }]);
    setNewInf({ data: "", tipo: "", gravita: "lieve", recupero_gg: "", note: "" });
  };
  const removeInfortunio = (id: number) => set("infortuni", form.infortuni.filter((i: any) => i.id !== id));

  // ── Media helpers ─────────────────────────────────────────────────────────
  const [newLink, setNewLink] = useState({ piattaforma: "youtube", url: "", caption: "" });
  const addLink = () => {
    if (!newLink.url) return;
    set("mediaLinks", [...form.mediaLinks, { ...newLink, id: Date.now() }]);
    setNewLink({ piattaforma: "youtube", url: "", caption: "" });
  };
  const removeLink = (id: number) => set("mediaLinks", form.mediaLinks.filter((l: any) => l.id !== id));

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      if (res.ok) {
        const { url } = await res.json();
        set("mediaUploads", [...form.mediaUploads, { tipo: file.type.startsWith("image") ? "foto" : "video", url, caption: file.name, id: Date.now() }]);
      }
    } catch {}
  };
  const removeUpload = (id: number) => set("mediaUploads", form.mediaUploads.filter((u: any) => u.id !== id));

  // ── Save mutation ─────────────────────────────────────────────────────────
  const mutation = useMutation({
    mutationFn: async () => {
      const payload = {
        ...form,
        infortuni: JSON.stringify(form.infortuni),
        mediaUploads: JSON.stringify(form.mediaUploads),
        mediaLinks: JSON.stringify(form.mediaLinks),
      };
      // Remove empty strings → null
      Object.keys(payload).forEach((k) => {
        if (payload[k] === "") payload[k] = null;
      });
      const res = await fetch(savedId ? `/api/reports/${savedId}` : "/api/reports", {
        method: savedId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Errore salvataggio");
      }
      return res.json();
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["reports"] });
      const id = data.report?.id || savedId;
      if (id && !savedId) setSavedId(id);
      navigate(`/reports/${id}`);
    },
  });

  // ── Tab rendering ─────────────────────────────────────────────────────────
  const renderTab = () => {
    switch (activeTab) {
      case "anagrafica":
        return (
          <div className="space-y-4">
            <Section title="Selezione Giocatore">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs uppercase tracking-widest" style={{ color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>Giocatore *</label>
                <select
                  value={form.playerId}
                  onChange={(e) => set("playerId", e.target.value)}
                  className="px-3 py-2.5 rounded-xl text-sm outline-none"
                  style={{ background: "#1a1a24", border: "1px solid #252532", color: form.playerId ? "#f8fafc" : "#475569" }}
                  onFocus={(e) => (e.target.style.borderColor = "#a3e635")}
                  onBlur={(e) => (e.target.style.borderColor = "#252532")}
                >
                  <option value="">Seleziona giocatore...</option>
                  {allPlayers.map((p: any) => (
                    <option key={p.id} value={p.id}>
                      {p.firstName} {p.lastName} — {p.primaryPosition} — {p.currentClub || "n/d"}
                    </option>
                  ))}
                </select>
                {!allPlayers.length && (
                  <p className="text-xs" style={{ color: "#fb923c" }}>
                    Nessun giocatore nel DB — <a href="/players/new" style={{ color: "#a3e635" }}>aggiungi prima un giocatore</a>
                  </p>
                )}
              </div>

              {selectedPlayer && (
                <div className="mt-4 rounded-xl p-4 flex items-center gap-4" style={{ background: "#0a0a0f", border: "1px solid #252532" }}>
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold" style={{ background: "#1a1a24", color: "#a3e635" }}>
                    {selectedPlayer.firstName[0]}{selectedPlayer.lastName[0]}
                  </div>
                  <div>
                    <p className="font-bold" style={{ color: "#f8fafc", fontFamily: "'Barlow Condensed', sans-serif" }}>
                      {selectedPlayer.firstName} {selectedPlayer.lastName}
                    </p>
                    <p className="text-xs" style={{ color: "#94a3b8" }}>
                      {selectedPlayer.primaryPosition} · {selectedPlayer.currentClub || "n/d"} · {selectedPlayer.dateOfBirth || "n/d"}
                    </p>
                  </div>
                </div>
              )}
            </Section>

            <Section title="Dati Report">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label="Data report *" type="date" value={form.reportDate} onChange={(e) => set("reportDate", e.target.value)} />
                <Select label="Contesto" value={form.context} onChange={(e) => set("context", e.target.value)} required>
                  <option value="match">Partita</option>
                  <option value="training">Allenamento</option>
                  <option value="video">Video analisi</option>
                  <option value="dal_vivo">Dal vivo</option>
                </Select>
              </div>
            </Section>

            <Section title="Valutazione Globale">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <RatingInput label="Rating globale (1-10)" value={form.globalRating} onChange={(v) => set("globalRating", v)} />
                </div>
                <Select label="Raccomandazione" value={form.recommendation} onChange={(e) => set("recommendation", e.target.value)}>
                  <option value="">Seleziona...</option>
                  <option value="da_prendere">Da prendere</option>
                  <option value="da_rivedere">Da rivedere</option>
                  <option value="da_rivedere_prospettiva">Da rivedere in prospettiva</option>
                  <option value="da_non_prendere">Da non prendere</option>
                </Select>
              </div>
              <Textarea label="Sintesi scout" value={form.summary} onChange={(e) => set("summary", e.target.value)} placeholder="Impressioni generali, punti di forza, aree di miglioramento..." />
            </Section>
          </div>
        );

      case "fasi":
        return (
          <div className="space-y-4">
            {/* Contesto partita */}
            <Section title="Contesto Partita">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label="Squadra casa" value={form.matchHomeTeam} onChange={(e) => set("matchHomeTeam", e.target.value)} placeholder="es. Juventus U19" />
                <Input label="Squadra trasferta" value={form.matchAwayTeam} onChange={(e) => set("matchAwayTeam", e.target.value)} placeholder="es. Milan U19" />
                <Input label="Risultato finale" value={form.matchScore} onChange={(e) => set("matchScore", e.target.value)} placeholder="es. 2-1" />
                <Input label="Minuti giocati" type="number" value={form.matchMinutes} onChange={(e) => set("matchMinutes", e.target.value)} placeholder="es. 90" />
                <Input label="Modulo squadra osservata" value={form.matchFormation} onChange={(e) => set("matchFormation", e.target.value)} placeholder="es. 4-3-3" />
                <Input label="Ruolo ricoperto in partita" value={form.matchRole} onChange={(e) => set("matchRole", e.target.value)} placeholder="es. Terzino destro, Mediano box-to-box" />
                <Input label="Competizione" value={form.matchCompetition} onChange={(e) => set("matchCompetition", e.target.value)} placeholder="es. Campionato Primavera 2" />
                <Select label="Condizioni campo/meteo" value={form.matchConditions} onChange={(e) => set("matchConditions", e.target.value)}>
                  <option value="">Seleziona...</option>
                  <option value="ottimo">Ottimo — campo sintetico/erboso perfetto</option>
                  <option value="buono">Buono</option>
                  <option value="discreto">Discreto</option>
                  <option value="difficile">Difficile — campo pesante / pioggia</option>
                  <option value="pessimo">Pessimo</option>
                </Select>
              </div>
            </Section>

            {/* FASE POSSESSO */}
            <Section title="Fase di Possesso Palla">
              <p className="text-xs mb-4" style={{ color: "#475569" }}>
                Valuta il comportamento del giocatore quando la sua squadra è in possesso — costruzione, progressione, ampiezza/profondità, qualità finale.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-4">
                <div>
                  <RatingInput label="Costruzione dal basso / ricezione in pressione" value={form.fasePossCostruzioneBasso} onChange={(v) => set("fasePossCostruzioneBasso", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Capacità di ricevere e uscire dalla pressione avversaria, gestione del pallone in zone affollate</p>
                </div>
                <div>
                  <RatingInput label="Progressione con e senza palla" value={form.fasePossProgressione} onChange={(v) => set("fasePossProgressione", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Conduzione, dribbling, passaggi in avanzamento, capacità di superare le linee</p>
                </div>
                <div>
                  <RatingInput label="Ampiezza e larghezza del gioco" value={form.fasePossAmpiezza} onChange={(v) => set("fasePossAmpiezza", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Utilizzo degli spazi larghi, apertura del campo, cross, capacità di servire i compagni sulle fasce</p>
                </div>
                <div>
                  <RatingInput label="Profondità / corse in dietro la difesa" value={form.fasePossProfonditaCorsa} onChange={(v) => set("fasePossProfonditaCorsa", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Timing delle corse in profondità, attacca la linea difensiva, sfrutta gli spazi dietro</p>
                </div>
                <div>
                  <RatingInput label="Qualità del last pass / assist" value={form.fasePossLastPass} onChange={(v) => set("fasePossLastPass", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Passaggio decisivo, precisione negli ultimi 30 metri, scelta del momento giusto</p>
                </div>
                <div>
                  <RatingInput label="Finalizzazione / conclusione" value={form.fasePossFinalizzazione} onChange={(v) => set("fasePossFinalizzazione", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Tiro, posizionamento in area, freddezza sotto porta, colpo di testa offensivo</p>
                </div>
              </div>
              <NoteField label="Note libere — fase possesso" value={form.fasePossNoteLibere} onChange={(v) => set("fasePossNoteLibere", v)} placeholder="Descrivi azioni specifiche, pattern osservati, situazioni particolari in possesso..." />
            </Section>

            {/* FASE NON POSSESSO */}
            <Section title="Fase di Non Possesso (Difensiva)">
              <p className="text-xs mb-4" style={{ color: "#475569" }}>
                Valuta il comportamento quando la squadra non ha il pallone — pressing, duelli, coperture, disciplina tattica.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-4">
                <div>
                  <RatingInput label="Pressing alto e aggressività" value={form.faseNonPossPressingAlto} onChange={(v) => set("faseNonPossPressingAlto", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Intensità del pressing, capacità di chiudere spazi, pressing collettivo coordinato</p>
                </div>
                <div>
                  <RatingInput label="Duelli difensivi (1v1)" value={form.faseNonPossDuelliDif} onChange={(v) => set("faseNonPossDuelliDif", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Contrasto diretto, marcatura preventiva, anticipo, capacità di recupero palla</p>
                </div>
                <div>
                  <RatingInput label="Copertura e scalate" value={form.faseNonPossCopertura} onChange={(v) => set("faseNonPossCopertura", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Posizionamento a supporto dei compagni, scalate difensive, protezione della profondità</p>
                </div>
                <div>
                  <RatingInput label="Aggressività / intensità nel recupero" value={form.faseNonPossAggressivita} onChange={(v) => set("faseNonPossAggressivita", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Determinazione nel contrasto, intensità fisica, capacità di sporcare il gioco avversario</p>
                </div>
                <div>
                  <RatingInput label="Ordine di fase / disciplina tattica" value={form.faseNonPossOrdineFase} onChange={(v) => set("faseNonPossOrdineFase", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Rispetto del blocco difensivo, compattezza, distanze tra i reparti, riferimenti tattici</p>
                </div>
                <div>
                  <RatingInput label="Riconquista palla" value={form.faseNonPossRiconquista} onChange={(v) => set("faseNonPossRiconquista", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Efficacia nel recuperare palla, intercetti, tackle, duelli aerei difensivi</p>
                </div>
              </div>
              <NoteField label="Note libere — fase non possesso" value={form.faseNonPossNoteLibere} onChange={(v) => set("faseNonPossNoteLibere", v)} placeholder="Descrivi comportamenti difensivi specifici, situazioni 1v1, errori di posizionamento..." />
            </Section>

            {/* TRANSIZIONE POSITIVA */}
            <Section title="Transizione Positiva (Recupero → Attacco)">
              <p className="text-xs mb-4" style={{ color: "#475569" }}>
                Comportamento nei secondi immediatamente dopo il recupero palla — velocità di pensiero, capacità di sfruttare l'avversario fuori posizione.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-4">
                <div>
                  <RatingInput label="Velocità di reazione alla riconquista" value={form.transPosVelocitaReazione} onChange={(v) => set("transPosVelocitaReazione", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Switch mentale rapido da fase difensiva ad offensiva, primo tocco orientato verso la porta</p>
                </div>
                <div>
                  <RatingInput label="Scatto in profondità / taglio" value={form.transPosScattoProfonditaTrans} onChange={(v) => set("transPosScattoProfonditaTrans", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Corsa in dietro la difesa avversaria ancora sbilanciata, timing dell'inserimento</p>
                </div>
                <div>
                  <RatingInput label="Decisione nel fare male" value={form.transPosDecisione} onChange={(v) => set("transPosDecisione", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Scelta giusta e rapida (passaggio/conduzione/tiro) nella finestra di vantaggio numerico</p>
                </div>
              </div>
              <NoteField label="Note libere — transizione positiva" value={form.transPosNoteLibere} onChange={(v) => set("transPosNoteLibere", v)} placeholder="Descrivi contropiedi, azioni rapide, situazioni di superiorità numerica sfruttate o perse..." />
            </Section>

            {/* TRANSIZIONE NEGATIVA */}
            <Section title="Transizione Negativa (Persa Palla → Recupero)">
              <p className="text-xs mb-4" style={{ color: "#475569" }}>
                Comportamento nei secondi immediatamente dopo la perdita di palla — reazione, pressing immediato, rientro organizzato.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-4">
                <div>
                  <RatingInput label="Pressing immediato dopo persa palla" value={form.transNegPressingImm} onChange={(v) => set("transNegPressingImm", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Reazione istantanea, counterpressing, chiusura della linea di passaggio avversaria entro 5 secondi</p>
                </div>
                <div>
                  <RatingInput label="Rientro difensivo" value={form.transNegRientro} onChange={(v) => set("transNegRientro", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Velocità di rientro, posizionamento tra palla e porta, protezione degli spazi liberi</p>
                </div>
                <div>
                  <RatingInput label="Organizzazione / comunicazione" value={form.transNegOrg} onChange={(v) => set("transNegOrg", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Capacità di organizzare i compagni, leadership vocale, posizionamento di riferimento per la squadra</p>
                </div>
              </div>
              <NoteField label="Note libere — transizione negativa" value={form.transNegNoteLibere} onChange={(v) => set("transNegNoteLibere", v)} placeholder="Situazioni dopo palla persa, errori di rientro, reazioni, episodi specifici..." />
            </Section>

            {/* CALCI PIAZZATI */}
            <Section title="Calci Piazzati (Set Pieces)">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-4">
                <div>
                  <RatingInput label="Calci d'angolo (battitore / attaccante)" value={form.cpAngoli} onChange={(v) => set("cpAngoli", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Qualità del cross da angolo o inserimento in area su corner avversario</p>
                </div>
                <div>
                  <RatingInput label="Punizioni dirette / indirette" value={form.cpPunizioni} onChange={(v) => set("cpPunizioni", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Precisione nei calci di punizione, posizionamento su punizioni avversarie</p>
                </div>
                <div>
                  <RatingInput label="Rigori / freddezza dal dischetto" value={form.cpRigori} onChange={(v) => set("cpRigori", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Se osservato in partita — tecnica e freddezza</p>
                </div>
              </div>
              <NoteField label="Note calci piazzati" value={form.cpNoteLibere} onChange={(v) => set("cpNoteLibere", v)} placeholder="Esempi specifici di set pieces osservati, routine, segnali tattici..." />
            </Section>

            {/* MOVIMENTI RIPETUTI */}
            <Section title="Movimenti Ripetuti / Pattern Specifici per Ruolo">
              <p className="text-xs mb-4" style={{ color: "#475569" }}>
                Identifica i gesti tecnico-tattici che il giocatore ripete con continuità — possono essere punti di forza o debolezze automatizzate.
              </p>
              {/* Tag picker movimenti ripetuti */}
              <div style={{ marginBottom: "16px" }}>
                <p style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.08em", color: "#475569", fontFamily: "'Barlow Condensed', sans-serif", marginBottom: "10px", textTransform: "uppercase" }}>Movimenti predominanti (seleziona tutti quelli applicabili)</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  {[
                    "Taglio interno", "Corsa diagonale", "Raddoppio", "Sovrapposizione",
                    "Terzo uomo", "Rotazione", "Pressing alto", "Copertura",
                    "Uscita palla", "Smarcamento", "Inserimento offensivo", "Rottura linee",
                    "Gioco di sponda", "Pressing trigger", "Marcatura preventiva"
                  ].map((tag) => {
                    const selected = (form.movRipetuti || "").split(",").map((s: string) => s.trim()).filter(Boolean).includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => {
                          const current = (form.movRipetuti || "").split(",").map((s: string) => s.trim()).filter(Boolean);
                          const next = selected ? current.filter((t: string) => t !== tag) : [...current, tag];
                          set("movRipetuti", next.join(", "));
                        }}
                        style={{
                          padding: "5px 12px",
                          borderRadius: "999px",
                          fontSize: "12px",
                          fontWeight: 600,
                          fontFamily: "'Barlow Condensed', sans-serif",
                          letterSpacing: "0.04em",
                          cursor: "pointer",
                          border: `1px solid ${selected ? "#a3e635" : "#252532"}`,
                          background: selected ? "#a3e63522" : "#12121a",
                          color: selected ? "#a3e635" : "#64748b",
                          transition: "all 0.15s",
                        }}
                      >
                        {selected && <span style={{ marginRight: "4px" }}>✓</span>}{tag}
                      </button>
                    );
                  })}
                </div>
                {form.movRipetuti && (
                  <p style={{ fontSize: "11px", color: "#475569", marginTop: "8px", fontFamily: "Inter, sans-serif" }}>
                    Selezionati: <span style={{ color: "#a3e635" }}>{form.movRipetuti}</span>
                  </p>
                )}
              </div>
              <NoteField label="Descrizione dettagliata movimenti ripetuti" value={form.movRipetutiNote} onChange={(v) => set("movRipetutiNote", v)} placeholder="es. 'Tende sempre a rientrare sul destro dal lato sinistro, crea superiorità numerica in zona 14. Ripete il cambio di direzione destra-sinistra come trigger per il taglio...' " />
            </Section>
          </div>
        );

      case "tattica":
        return (
          <div className="space-y-4">
            {tactScore > 0 && (
              <div className="grid grid-cols-1 gap-3">
                <ScoreBadge score={tactScore} label="Score Tattica" />
              </div>
            )}
            <Section title="Lettura del Gioco">
              <p className="text-xs mb-4" style={{ color: "#475569" }}>
                Capacità cognitive e decisionali — come il giocatore legge, anticipa e gestisce le situazioni di gioco.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <RatingInput label="Posizionamento" value={form.tactPosizionamento} onChange={(v) => set("tactPosizionamento", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Scelta della posizione corretta nelle varie fasi, riferimenti spaziali</p>
                </div>
                <div>
                  <RatingInput label="Lettura del gioco" value={form.tactLetturaGioco} onChange={(v) => set("tactLetturaGioco", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Anticipazione, visione periferica, capacità di prevedere le traiettorie</p>
                </div>
                <div>
                  <RatingInput label="Pressing e capire quando pressare" value={form.tactPressing} onChange={(v) => set("tactPressing", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Trigger di pressing, scelta del momento giusto per attaccare l'uomo/palla</p>
                </div>
                <div>
                  <RatingInput label="Gestione delle transizioni" value={form.tactTransizioni} onChange={(v) => set("tactTransizioni", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Switch mentale rapidità cambio fase attacco/difesa</p>
                </div>
                <div>
                  <RatingInput label="Movimento senza palla" value={form.tactMovimentoSenzaPalla} onChange={(v) => set("tactMovimentoSenzaPalla", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Smarcamenti, tagli, corse a liberare spazio, occupazione delle zone</p>
                </div>
                <div>
                  <RatingInput label="Compattezza / ordine di fase" value={form.tactCompOrdineFase} onChange={(v) => set("tactCompOrdineFase", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Rispetto delle distanze, compattezza nel blocco, disciplina tattica collettiva</p>
                </div>
                <div>
                  <RatingInput label="Marcamento" value={form.tactMarcamento} onChange={(v) => set("tactMarcamento", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Marcatura preventiva, a uomo, a zona — capacità di contenere l'avversario diretto</p>
                </div>
                <div>
                  <RatingInput label="Inserimento offensivo" value={form.tactInserimentoOffensivo} onChange={(v) => set("tactInserimentoOffensivo", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Timing e qualità degli inserimenti in zona gol, tagli dietro la linea difensiva</p>
                </div>
              </div>
            </Section>
            <Section title="Note Tattiche">
              <Textarea label="Osservazioni tattiche generali" value={form.tactNote || ""} onChange={(e) => set("tactNote", e.target.value)} placeholder="Pattern tattici caratteristici, intelligenza posizionale, adattabilità ai sistemi di gioco..." />
            </Section>
          </div>
        );

      case "tecnica":
        return (
          <div className="space-y-4">
            {techScore > 0 && <ScoreBadge score={techScore} label="Score Tecnica" />}

            <Section title="Tecnica di Base">
              <p className="text-xs mb-4" style={{ color: "#475569" }}>
                Valutazione dei fondamentali tecnici del giocatore — indipendente dalla singola partita, basata su osservazioni cumulative.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <RatingInput label="Primo controllo" value={form.techPrimoControllo} onChange={(v) => set("techPrimoControllo", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Qualità del controllo orientato, gestione in spazi stretti e sotto pressione</p>
                </div>
                <div>
                  <RatingInput label="Passaggio corto" value={form.techPassaggioCorto} onChange={(v) => set("techPassaggioCorto", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Precisione, timing, scelta del piede nei passaggi sotto i 20 metri</p>
                </div>
                <div>
                  <RatingInput label="Passaggio lungo" value={form.techPassaggioLungo} onChange={(v) => set("techPassaggioLungo", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Qualità del lancio, traiettoria, cambio campo, filtrante in profondità</p>
                </div>
                <div>
                  <RatingInput label="Dribbling" value={form.techDribbling} onChange={(v) => set("techDribbling", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>1v1, gestione corpo, cambi di direzione, velocità di esecuzione</p>
                </div>
                <div>
                  <RatingInput label="Tiro" value={form.techTiro} onChange={(v) => set("techTiro", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Potenza, precisione, varietà delle soluzioni (rasoterra, di collo, di punta)</p>
                </div>
                <div>
                  <RatingInput label="Cross" value={form.techCross} onChange={(v) => set("techCross", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Qualità del traversone, scelta del tipo (teso, a rientrare, arretrato)</p>
                </div>
                <div>
                  <RatingInput label="Colpo di testa" value={form.techColpoTesta} onChange={(v) => set("techColpoTesta", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Efficacia offensiva e difensiva, timing del salto, direzione</p>
                </div>
                <div>
                  <RatingInput label="Piede debole" value={form["techPiedeDébole"]} onChange={(v) => set("techPiedeDébole", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Utilizzo e qualità del piede non dominante</p>
                </div>
                <div>
                  <RatingInput label="Guida della palla" value={form.techGuidaPalla} onChange={(v) => set("techGuidaPalla", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Conduzione in progressione, protezione palla in corsa</p>
                </div>
                <div>
                  <RatingInput label="Difesa della palla" value={form.techDifesaPalla} onChange={(v) => set("techDifesaPalla", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Capacità di proteggere il pallone sotto pressione del difensore</p>
                </div>
                <div>
                  <RatingInput label="Contrasto" value={form.techContrasto} onChange={(v) => set("techContrasto", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Tackle, intervento in scivolata, recupero palla</p>
                </div>
                <div>
                  <RatingInput label="Uno contro uno" value={form.techUnoControUno} onChange={(v) => set("techUnoControUno", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Capacità nel duello individuale sia offensivo che difensivo</p>
                </div>
              </div>
            </Section>

            {isGK && (
              <Section title="Portiere — Tecnica Specifica">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <RatingInput label="Presa" value={form.gkPresa} onChange={(v) => set("gkPresa", v)} />
                    <p className="text-xs mt-1" style={{ color: "#475569" }}>Sicurezza nelle prese alte/basse, gestione del rimbalzo</p>
                  </div>
                  <div>
                    <RatingInput label="Uscite basse" value={form.gkUsciteBasse} onChange={(v) => set("gkUsciteBasse", v)} />
                    <p className="text-xs mt-1" style={{ color: "#475569" }}>Tempismo nell'uscita sui piedi, coraggio nel 1v1</p>
                  </div>
                  <div>
                    <RatingInput label="Uscite alte" value={form.gkUsciteAlte} onChange={(v) => set("gkUsciteAlte", v)} />
                    <p className="text-xs mt-1" style={{ color: "#475569" }}>Dominio dell'area su cross e corner</p>
                  </div>
                  <div>
                    <RatingInput label="Rinvii / distribuzione" value={form.gkRinvii} onChange={(v) => set("gkRinvii", v)} />
                    <p className="text-xs mt-1" style={{ color: "#475569" }}>Qualità del lancio con mano e piede, costruzione dal basso</p>
                  </div>
                  <div>
                    <RatingInput label="Riflessi" value={form.gkRiflessi} onChange={(v) => set("gkRiflessi", v)} />
                    <p className="text-xs mt-1" style={{ color: "#475569" }}>Reazione su tiri ravvicinati, deviazioni, destrezza</p>
                  </div>
                  <div>
                    <RatingInput label="Comunicazione" value={form.gkComunicazione} onChange={(v) => set("gkComunicazione", v)} />
                    <p className="text-xs mt-1" style={{ color: "#475569" }}>Organizzazione della difesa, leadership vocale, gestione del gruppo</p>
                  </div>
                  <div>
                    <RatingInput label="Gioco con i piedi" value={form.gkPiedi} onChange={(v) => set("gkPiedi", v)} />
                    <p className="text-xs mt-1" style={{ color: "#475569" }}>Qualità tecnica nella costruzione, comfort con il pallone tra i piedi</p>
                  </div>
                </div>
              </Section>
            )}

            <Section title="Note Tecniche">
              <Textarea label="Osservazioni tecniche" value={form.techNote || ""} onChange={(e) => set("techNote", e.target.value)} placeholder="Fondamentali distintivi, lacune tecniche da colmare, progressi osservati nel tempo..." />
            </Section>
          </div>
        );

      case "fisica":
        return (
          <div className="space-y-4">
            {physScore > 0 && <ScoreBadge score={physScore} label="Score Fisica" />}

            <Section title="Capacità Fisiche">
              <p className="text-xs mb-4" style={{ color: "#475569" }}>
                Valutazione delle qualità atletiche del giocatore — dati da integrare con misurazioni oggettive quando disponibili.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <RatingInput label="Velocità massimale" value={form.physVelocita} onChange={(v) => set("physVelocita", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Velocità di punta in sprint, capacità di esprimere la velocità massima</p>
                </div>
                <div>
                  <RatingInput label="Accelerazione" value={form.physAccelerazione} onChange={(v) => set("physAccelerazione", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Esplosività nei primi 5-10 metri, scatto da fermo e in corsa</p>
                </div>
                <div>
                  <RatingInput label="Forza" value={form.physForza} onChange={(v) => set("physForza", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Robustezza fisica, capacità di tenere palla sotto pressione, duelli fisici</p>
                </div>
                <div>
                  <RatingInput label="Resistenza aerobica" value={form.physResistenza} onChange={(v) => set("physResistenza", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Tenuta fisica per 90', capacità di recuperare tra gli sprint</p>
                </div>
                <div>
                  <RatingInput label="Salto / elevazione" value={form.physSalto} onChange={(v) => set("physSalto", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Stacco verticale, timing del salto, elevazione complessiva</p>
                </div>
                <div>
                  <RatingInput label="Agilità" value={form.physAgilita} onChange={(v) => set("physAgilita", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Capacità di cambiare direzione, destrezza nei movimenti laterali</p>
                </div>
                <div>
                  <RatingInput label="Coordinazione motoria" value={form.physCoordinazione} onChange={(v) => set("physCoordinazione", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Controllo corporeo, equilibrio, fluidità nei movimenti complessi</p>
                </div>
                <div>
                  <RatingInput label="Rapidità" value={form.physRapidita} onChange={(v) => set("physRapidita", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Velocità di esecuzione nei gesti tecnici e nei cambi di direzione</p>
                </div>
                <div>
                  <RatingInput label="Progressione" value={form.physProgressione} onChange={(v) => set("physProgressione", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Capacità di aumentare velocità con palla al piede in conduzione</p>
                </div>
                <div>
                  <RatingInput label="Recupero" value={form.physRecupero} onChange={(v) => set("physRecupero", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Capacità di recupero fisico durante la partita, sprint ripetuti</p>
                </div>
              </div>
            </Section>

            <Section title="Dati Oggettivi (se disponibili)">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Input label="Velocità max (km/h)" type="number" value={form.physVelocitaMax || ""} onChange={(e) => set("physVelocitaMax", e.target.value)} placeholder="es. 33.4" />
                <Input label="Distanza percorsa (km)" type="number" value={form.physDistanzaKm || ""} onChange={(e) => set("physDistanzaKm", e.target.value)} placeholder="es. 10.8" />
                <Input label="Sprint (n° ad alta intensità)" type="number" value={form.physSprintCount || ""} onChange={(e) => set("physSprintCount", e.target.value)} placeholder="es. 22" />
              </div>
            </Section>

            <Section title="Note Fisiche">
              <Textarea label="Osservazioni fisiche" value={form.physNote || ""} onChange={(e) => set("physNote", e.target.value)} placeholder="Impressioni generali sull'atletismo, confronto con la categoria, potenziale fisico residuo..." />
            </Section>
          </div>
        );

      case "mentale":
        return (
          <div className="space-y-4">
            {mentScore > 0 && <ScoreBadge score={mentScore} label="Score Mentale" />}

            <Section title="Psicologia e Carattere">
              <p className="text-xs mb-4" style={{ color: "#475569" }}>
                Qualità mentali e psicologiche — elementi che determinano come il giocatore reagisce a pressione, sconfitta, critica e responsabilità.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <RatingInput label="Personalità" value={form.mentPersonalita} onChange={(v) => set("mentPersonalita", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Presenza in campo, carisma, incisività sulle dinamiche di squadra</p>
                </div>
                <div>
                  <RatingInput label="Leadership" value={form.mentLeadership} onChange={(v) => set("mentLeadership", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Capacità di guidare, influenzare positivamente i compagni, trascinare nei momenti chiave</p>
                </div>
                <div>
                  <RatingInput label="Coraggio / audacia" value={form.mentCoraggio} onChange={(v) => set("mentCoraggio", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Propensione al rischio, assunzione di responsabilità, gioca anche sotto pressione fisica</p>
                </div>
                <div>
                  <RatingInput label="Concentrazione" value={form.mentConcentrazione} onChange={(v) => set("mentConcentrazione", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Costanza dell'attenzione per 90', reazione agli errori, lucidità nei momenti chiave</p>
                </div>
                <div>
                  <RatingInput label="Gestione della pressione" value={form.mentGestionePressione} onChange={(v) => set("mentGestionePressione", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Prestazioni nei big match, nelle finali, sotto critica o in svantaggio</p>
                </div>
                <div>
                  <RatingInput label="Determinazione / fame" value={form.mentDeterminazione} onChange={(v) => set("mentDeterminazione", v)} />
                  <p className="text-xs mt-1" style={{ color: "#475569" }}>Voglia di migliorare, risposta agli ostacoli, motivazione intrinseca</p>
                </div>
              </div>
            </Section>

            <Section title="Note Psicologiche">
              <Textarea label="Osservazioni mentali e caratteriali" value={form.mentNote || ""} onChange={(e) => set("mentNote", e.target.value)} placeholder="Reazioni sotto pressione osservate, gestione degli errori, relazione con i compagni e l'allenatore, segnali di carattere forte o fragile..." />
            </Section>
          </div>
        );

      case "auxologico":
        return (
          <div className="space-y-4">
            <Section title="Dati Fisici Attuali">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Input label="Altezza attuale (cm)" type="number" value={form.auxAltezzaAttuale} onChange={(e) => set("auxAltezzaAttuale", e.target.value)} placeholder="es. 168" />
                <Input label="Peso attuale (kg)" type="number" value={form.auxPesoAttuale} onChange={(e) => set("auxPesoAttuale", e.target.value)} placeholder="es. 58" />
                <Input label="Altezza stimata adulto (cm)" type="number" value={form.auxAltezzaStimata} onChange={(e) => set("auxAltezzaStimata", e.target.value)} placeholder="es. 183" />
              </div>
            </Section>

            <Section title="Maturazione Biologica">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select label="Maturazione biologica" value={form.auxMaturazioneBiologica} onChange={(e) => set("auxMaturazioneBiologica", e.target.value)}>
                  <option value="">Seleziona...</option>
                  <option value="precoce">Precoce</option>
                  <option value="nella_norma">Nella norma</option>
                  <option value="tardiva">Tardiva</option>
                </Select>
                <Input label="Età biologica stimata" value={form.auxEtaBiologica} onChange={(e) => set("auxEtaBiologica", e.target.value)} placeholder="es. 14 anni e 3 mesi" />
              </div>
              <div className="mt-4">
                <RatingInput label="Potenziale crescita (1-10)" value={form.auxPotenzialeCrescita} onChange={(v) => set("auxPotenzialeCrescita", v)} />
              </div>
            </Section>

            <Section title="Note Auxologiche">
              <Textarea label="Note" value={form.auxNote} onChange={(e) => set("auxNote", e.target.value)} placeholder="Osservazioni su crescita, sviluppo fisico, proiezioni..." />
            </Section>
          </div>
        );

      case "extracampo":
        return (
          <div className="space-y-4">
            <Section title="Comportamento & Attitudine">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <RatingInput label="Comportamento (1-10)" value={form.extraComportamento} onChange={(v) => set("extraComportamento", v)} />
                <RatingInput label="Attitudine al lavoro (1-10)" value={form.extraAttitudine} onChange={(v) => set("extraAttitudine", v)} />
                <RatingInput label="Gestione media / esposizione (1-10)" value={form.extraGestioneMedia} onChange={(v) => set("extraGestioneMedia", v)} />
                <RatingInput label="Disponibilità / professionalità (1-10)" value={form.extraDisponibilita} onChange={(v) => set("extraDisponibilita", v)} />
              </div>
            </Section>

            <Section title="Carattere">
              <Textarea
                label="Punti deboli caratteriali"
                value={form.extraPuntiDeboliCaratteriali}
                onChange={(e) => set("extraPuntiDeboliCaratteriali", e.target.value)}
                placeholder="Egoismo, impulsività, mancanza di concentrazione, scarsa leadership sotto pressione..."
              />
              <div className="mt-4">
                <Textarea label="Note extra campo" value={form.extraNote} onChange={(e) => set("extraNote", e.target.value)} placeholder="Osservazioni generali sul comportamento fuori dal campo..." />
              </div>
            </Section>
          </div>
        );

      case "famiglia":
        return (
          <div className="space-y-4">
            <Section title="Ambiente Familiare">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select label="Ambiente" value={form.famigliaAmbiente} onChange={(e) => set("famigliaAmbiente", e.target.value)}>
                  <option value="">Seleziona...</option>
                  <option value="positivo">Positivo</option>
                  <option value="neutro">➖ Neutro</option>
                  <option value="negativo">Negativo</option>
                </Select>
                <Select label="Chi decide" value={form.famigliaChiDecide} onChange={(e) => set("famigliaChiDecide", e.target.value)}>
                  <option value="">Seleziona...</option>
                  <option value="padre">Padre</option>
                  <option value="madre">Madre</option>
                  <option value="entrambi">Entrambi i genitori</option>
                  <option value="giocatore">Il giocatore</option>
                  <option value="agente">L'agente</option>
                </Select>
                <Input label="Nome padre" value={form.famigliaNomePadre} onChange={(e) => set("famigliaNomePadre", e.target.value)} />
                <Input label="Nome madre" value={form.famigliaNomeMadre} onChange={(e) => set("famigliaNomeMadre", e.target.value)} />
                <Input label="N° fratelli / sorelle" type="number" value={form.famigliaNumFratelli} onChange={(e) => set("famigliaNumFratelli", e.target.value)} />
                <Input label="Tel. famiglia" type="tel" value={form.famigliaTel} onChange={(e) => set("famigliaTel", e.target.value)} />
              </div>
              <div className="mt-4">
                <Textarea label="Contesto familiare (descrizione)" value={form.famigliaContesto} onChange={(e) => set("famigliaContesto", e.target.value)} placeholder="Supporto dei genitori, situazione economica, dinamiche familiari rilevanti..." />
              </div>
              <div className="mt-4">
                <Textarea label="Note famiglia" value={form.famigliaNote} onChange={(e) => set("famigliaNote", e.target.value)} />
              </div>
            </Section>

            <Section title="Agente">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Input label="Nome agente" value={form.agenteNome} onChange={(e) => set("agenteNome", e.target.value)} />
                <Input label="Tel. agente" type="tel" value={form.agenteTel} onChange={(e) => set("agenteTel", e.target.value)} />
                <Input label="Email agente" type="email" value={form.agenteEmail} onChange={(e) => set("agenteEmail", e.target.value)} />
              </div>
            </Section>
          </div>
        );

      case "infortuni":
        return (
          <div className="space-y-4">
            <Section title="Aggiungi Infortunio">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <Input label="Data infortunio" type="date" value={newInf.data} onChange={(e) => setNewInf((p) => ({ ...p, data: e.target.value }))} />
                <Input label="Tipo / descrizione" value={newInf.tipo} onChange={(e) => setNewInf((p) => ({ ...p, tipo: e.target.value }))} placeholder="es. Distorsione caviglia destra" />
                <Select label="Gravità" value={newInf.gravita} onChange={(e) => setNewInf((p) => ({ ...p, gravita: e.target.value }))}>
                  <option value="lieve">Lieve</option>
                  <option value="moderata">Moderata</option>
                  <option value="grave">Grave</option>
                </Select>
                <Input label="Recupero (giorni)" type="number" value={newInf.recupero_gg} onChange={(e) => setNewInf((p) => ({ ...p, recupero_gg: e.target.value }))} placeholder="es. 21" />
              </div>
              <Input label="Note" value={newInf.note} onChange={(e) => setNewInf((p) => ({ ...p, note: e.target.value }))} />
              <button
                onClick={addInfortunio}
                disabled={!newInf.tipo}
                className="mt-4 flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-opacity"
                style={{ background: "#a3e635", color: "#000", opacity: newInf.tipo ? 1 : 0.4 }}
              >
                <Plus size={14} /> Aggiungi
              </button>
            </Section>

            <Section title={`Storico Infortuni (${form.infortuni.length})`}>
              {form.infortuni.length === 0 ? (
                <p className="text-sm text-center py-4" style={{ color: "#475569" }}>Nessun infortunio registrato</p>
              ) : (
                <div className="space-y-2">
                  {form.infortuni.map((inf: any) => (
                    <div key={inf.id} className="flex items-start justify-between gap-3 p-3 rounded-xl" style={{ background: "#0a0a0f", border: "1px solid #252532" }}>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium text-sm" style={{ color: "#f8fafc" }}>{inf.tipo}</span>
                          <span
                            className="text-xs px-1.5 py-0.5 rounded"
                            style={{
                              background: inf.gravita === "grave" ? "#ef444422" : inf.gravita === "moderata" ? "#fb923c22" : "#a3e63522",
                              color: inf.gravita === "grave" ? "#ef4444" : inf.gravita === "moderata" ? "#fb923c" : "#a3e635",
                            }}
                          >
                            {inf.gravita}
                          </span>
                          {inf.recupero_gg && <span className="text-xs" style={{ color: "#475569" }}>{inf.recupero_gg}gg recupero</span>}
                          {inf.data && <span className="text-xs" style={{ color: "#475569" }}>{inf.data}</span>}
                        </div>
                        {inf.note && <p className="text-xs mt-1" style={{ color: "#94a3b8" }}>{inf.note}</p>}
                      </div>
                      <button onClick={() => removeInfortunio(inf.id)} style={{ color: "#ef4444" }}>
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </Section>
          </div>
        );

      case "trattativa":
        return (
          <div className="space-y-4">
            <Section title="Stato Trattativa">
              <Select label="Stato" value={form.trattativaStato} onChange={(e) => set("trattativaStato", e.target.value)}>
                <option value="osservato">👁 Osservato</option>
                <option value="interesse">Interesse</option>
                <option value="contattato">📞 Contattato</option>
                <option value="proposta">📄 Proposta inviata</option>
                <option value="accordo">🤝 Accordo</option>
                <option value="chiuso_pos">Chiuso positivo</option>
                <option value="chiuso_neg">Chiuso negativo</option>
              </Select>
            </Section>

            <Section title="Contatti">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Input label="Nome agente" value={form.agenteNome} onChange={(e) => set("agenteNome", e.target.value)} />
                <Input label="Tel. agente" type="tel" value={form.agenteTel} onChange={(e) => set("agenteTel", e.target.value)} />
                <Input label="Email agente" type="email" value={form.agenteEmail} onChange={(e) => set("agenteEmail", e.target.value)} />
                <Input label="Tel. famiglia" type="tel" value={form.famigliaTel} onChange={(e) => set("famigliaTel", e.target.value)} />
              </div>
            </Section>

            <Section title="Note Trattativa">
              <Textarea
                label="Note"
                value={form.trattativaNote}
                onChange={(e) => set("trattativaNote", e.target.value)}
                placeholder="Dettagli contratto, richieste, tempistiche, ostacoli..."
                rows={5}
              />
            </Section>
          </div>
        );

      case "media":
        return (
          <div className="space-y-4">
            <Section title="Carica File (Foto / Video)">
              <label
                className="flex flex-col items-center justify-center gap-3 p-8 rounded-xl cursor-pointer transition-colors"
                style={{ border: "2px dashed #252532", background: "#0a0a0f" }}
                onDragOver={(e) => e.preventDefault()}
              >
                <Upload size={32} style={{ color: "#475569" }} />
                <span className="text-sm" style={{ color: "#94a3b8" }}>Clicca o trascina foto/video</span>
                <span className="text-xs" style={{ color: "#475569" }}>JPG, PNG, MP4, MOV — max 50MB</span>
                <input type="file" accept="image/*,video/*" onChange={handleFileUpload} className="hidden" />
              </label>

              {form.mediaUploads.length > 0 && (
                <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {form.mediaUploads.map((u: any) => (
                    <div key={u.id} className="relative rounded-xl overflow-hidden" style={{ background: "#1a1a24", border: "1px solid #252532" }}>
                      {u.tipo === "foto" ? (
                        <img src={u.url} alt={u.caption} className="w-full h-24 object-cover" />
                      ) : (
                        <div className="flex items-center justify-center h-24" style={{ color: "#475569" }}>
                          <span className="text-xs text-center p-2">{u.caption}</span>
                        </div>
                      )}
                      <button
                        onClick={() => removeUpload(u.id)}
                        className="absolute top-1 right-1 rounded-full p-1"
                        style={{ background: "#ef4444", color: "#fff" }}
                      >
                        <X size={10} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </Section>

            <Section title="Link Video Esterno">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                <Select label="Piattaforma" value={newLink.piattaforma} onChange={(e) => setNewLink((p) => ({ ...p, piattaforma: e.target.value }))}>
                  <option value="youtube">YouTube</option>
                  <option value="drive">Google Drive</option>
                  <option value="vimeo">Vimeo</option>
                  <option value="altro">Altro</option>
                </Select>
                <Input label="URL" value={newLink.url} onChange={(e) => setNewLink((p) => ({ ...p, url: e.target.value }))} placeholder="https://..." />
                <Input label="Descrizione" value={newLink.caption} onChange={(e) => setNewLink((p) => ({ ...p, caption: e.target.value }))} placeholder="es. Highlights vs Inter" />
              </div>
              <button
                onClick={addLink}
                disabled={!newLink.url}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold"
                style={{ background: "#a3e635", color: "#000", opacity: newLink.url ? 1 : 0.4 }}
              >
                <LinkIcon size={14} /> Aggiungi link
              </button>

              {form.mediaLinks.length > 0 && (
                <div className="mt-4 space-y-2">
                  {form.mediaLinks.map((l: any) => (
                    <div key={l.id} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: "#0a0a0f", border: "1px solid #252532" }}>
                      <LinkIcon size={14} style={{ color: "#475569", flexShrink: 0 }} />
                      <a href={l.url} target="_blank" rel="noreferrer" className="text-sm flex-1 truncate" style={{ color: "#06b6d4" }}>
                        {l.caption || l.url}
                      </a>
                      <span className="text-xs" style={{ color: "#475569" }}>{l.piattaforma}</span>
                      <button onClick={() => removeLink(l.id)} style={{ color: "#ef4444" }}>
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </Section>
          </div>
        );

      case "media_profilo":
        return (
          <div className="space-y-4">
            <Section title="Carica File (Foto / Video)">
              <label
                className="flex flex-col items-center justify-center gap-3 p-8 rounded-xl cursor-pointer transition-colors"
                style={{ border: "2px dashed #252532", background: "#0a0a0f" }}
                onDragOver={(e) => e.preventDefault()}
              >
                <Upload size={32} style={{ color: "#475569" }} />
                <span className="text-sm" style={{ color: "#94a3b8" }}>Clicca o trascina foto/video</span>
                <span className="text-xs" style={{ color: "#475569" }}>JPG, PNG, MP4, MOV — max 50MB</span>
                <input type="file" accept="image/*,video/*" onChange={handleFileUpload} className="hidden" />
              </label>

              {form.mediaUploads.length > 0 && (
                <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {form.mediaUploads.map((u: any) => (
                    <div key={u.id} className="relative rounded-xl overflow-hidden" style={{ background: "#1a1a24", border: "1px solid #252532" }}>
                      {u.tipo === "foto" ? (
                        <img src={u.url} alt={u.caption} className="w-full h-24 object-cover" />
                      ) : (
                        <div className="flex items-center justify-center h-24" style={{ color: "#475569" }}>
                          <span className="text-xs text-center p-2">{u.caption}</span>
                        </div>
                      )}
                      <button
                        onClick={() => removeUpload(u.id)}
                        className="absolute top-1 right-1 rounded-full p-1"
                        style={{ background: "#ef4444", color: "#fff" }}
                      >
                        <X size={10} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </Section>

            <Section title="Link Video Esterno">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                <Select label="Piattaforma" value={newLink.piattaforma} onChange={(e) => setNewLink((p) => ({ ...p, piattaforma: e.target.value }))}>
                  <option value="youtube">YouTube</option>
                  <option value="drive">Google Drive</option>
                  <option value="vimeo">Vimeo</option>
                  <option value="altro">Altro</option>
                </Select>
                <Input label="URL" value={newLink.url} onChange={(e) => setNewLink((p) => ({ ...p, url: e.target.value }))} placeholder="https://..." />
                <Input label="Descrizione" value={newLink.caption} onChange={(e) => setNewLink((p) => ({ ...p, caption: e.target.value }))} placeholder="es. Highlights vs Inter" />
              </div>
              <button
                onClick={addLink}
                disabled={!newLink.url}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold"
                style={{ background: "#a3e635", color: "#000", opacity: newLink.url ? 1 : 0.4 }}
              >
                <LinkIcon size={14} /> Aggiungi link
              </button>

              {form.mediaLinks.length > 0 && (
                <div className="mt-4 space-y-2">
                  {form.mediaLinks.map((l: any) => (
                    <div key={l.id} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: "#0a0a0f", border: "1px solid #252532" }}>
                      <LinkIcon size={14} style={{ color: "#475569", flexShrink: 0 }} />
                      <a href={l.url} target="_blank" rel="noreferrer" className="text-sm flex-1 truncate" style={{ color: "#06b6d4" }}>
                        {l.caption || l.url}
                      </a>
                      <span className="text-xs" style={{ color: "#475569" }}>{l.piattaforma}</span>
                      <button onClick={() => removeLink(l.id)} style={{ color: "#ef4444" }}>
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </Section>
          </div>
        );
    }
  };

  return (
    <Layout>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <a href="/reports" className="p-2 rounded-xl transition-colors" style={{ color: "#94a3b8" }}>
            <ChevronLeft size={20} />
          </a>
          <div>
            <p className="text-xs font-mono" style={{ color: "#a3e635", letterSpacing: "0.1em" }}>{editId ? "MODIFICA" : "NUOVO"}</p>
            <h1 className="text-3xl font-bold tracking-wider" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}>
              REPORT SCOUTING
            </h1>
          </div>
        </div>
        <button
          onClick={() => mutation.mutate()}
          disabled={!form.playerId || !form.reportDate || mutation.isPending}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-opacity"
          style={{ background: "#a3e635", color: "#000", opacity: form.playerId && form.reportDate ? 1 : 0.4 }}
        >
          <Save size={14} />
          {mutation.isPending ? "Salvataggio..." : "Salva Report"}
        </button>
      </div>

      {mutation.isError && (
        <div className="mb-4 px-4 py-3 rounded-xl text-sm" style={{ background: "#ef444422", border: "1px solid #ef4444", color: "#ef4444" }}>
          {(mutation.error as Error).message}
        </div>
      )}

      {/* Tabs */}
      <div className="mb-6 overflow-x-auto">
        <div className="flex items-center gap-2 min-w-max pb-1">

          {/* Group: REPORT PARTITA */}
          <div className="flex flex-col gap-0.5">
            <span style={{ color: "#475569", fontSize: 9, fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.1em", paddingLeft: 2 }}>
              REPORT PARTITA
            </span>
            <div className="flex gap-1">
              {TABS_MATCH.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className="px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-all"
                  style={{
                    fontFamily: "'Barlow Condensed', sans-serif",
                    letterSpacing: "0.05em",
                    background: activeTab === tab.id ? "#a3e635" : "#12121a",
                    color: activeTab === tab.id ? "#000" : "#94a3b8",
                    border: `1px solid ${activeTab === tab.id ? "#a3e635" : "#252532"}`,
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Divider */}
          <div style={{ width: 1, height: 36, background: "#252532", margin: "0 4px", flexShrink: 0, alignSelf: "flex-end", marginBottom: 2 }} />

          {/* Group: PROFILO GIOCATORE */}
          <div className="flex flex-col gap-0.5">
            <span style={{ color: "#475569", fontSize: 9, fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.1em", paddingLeft: 2 }}>
              PROFILO GIOCATORE
            </span>
            <div className="flex gap-1">
              {TABS_PLAYER.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className="px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-all"
                  style={{
                    fontFamily: "'Barlow Condensed', sans-serif",
                    letterSpacing: "0.05em",
                    background: activeTab === tab.id ? "#a3e635" : "#12121a",
                    color: activeTab === tab.id ? "#94a3b8" : "#94a3b8",
                    border: `1px solid ${activeTab === tab.id ? "#38bdf8" : "#252532"}`,
                    ...(activeTab === tab.id ? { background: "#0f172a", color: "#38bdf8" } : {}),
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* Tab content */}
      {renderTab()}
    </Layout>
  );
}
