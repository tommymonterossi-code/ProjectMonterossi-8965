import { useState, useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Layout } from "../../components/layout";
import { useT } from "../../lib/i18n";
import { api } from "../../lib/api";
import { useToast } from "../../components/toast";
import { ArrowLeft, Save, Plus, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { SomatotipoCard } from "../../components/somatotipo-card";
import { RatingSlider, RatingLegend } from "../../components/rating-slider";

const POSITIONS = ["GK", "CB", "RB", "LB", "CDM", "CM", "CAM", "RW", "LW", "ST"];
const TANNER_STAGES = ["1 — Prepubere", "2 — Inizio pubertà", "3 — Pubertà media", "4 — Pubertà avanzata", "5 — Adulto"];
const MATURAZIONE_OPTIONS = ["precoce", "nella_norma", "tardiva"];
const GRAVITA_OPTIONS = ["lieve", "moderata", "grave"];

function InputField({ label, value, onChange, type = "text", placeholder, required, unit }: {
  label: string; value: string; onChange: (v: string) => void;
  type?: string; placeholder?: string; required?: boolean; unit?: string;
}) {
  return (
    <div>
      <label style={{ display: "block", fontSize: 11, fontWeight: 700, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.08em", color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>
        {label} {required && <span style={{ color: "#a3e635" }}>*</span>}
        {unit && <span style={{ color: "#475569", marginLeft: 4, fontSize: 10, textTransform: "none" }}>({unit})</span>}
      </label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} required={required} placeholder={placeholder}
        style={{ width: "100%", padding: "10px 14px", borderRadius: 10, fontSize: 13, outline: "none", background: "#1a1a24", border: "1px solid #252532", color: "#f8fafc", fontFamily: "Inter, sans-serif", boxSizing: "border-box" }}
        onFocus={(e) => (e.target.style.borderColor = "#a3e635")}
        onBlur={(e) => (e.target.style.borderColor = "#252532")}
      />
    </div>
  );
}

function SelectField({ label, value, onChange, options, placeholder }: {
  label: string; value: string; onChange: (v: string) => void;
  options: { value: string; label: string }[]; placeholder?: string;
}) {
  return (
    <div>
      <label style={{ display: "block", fontSize: 11, fontWeight: 700, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.08em", color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)}
        style={{ width: "100%", padding: "10px 14px", borderRadius: 10, fontSize: 13, outline: "none", background: "#1a1a24", border: "1px solid #252532", color: value ? "#f8fafc" : "#475569", fontFamily: "Inter, sans-serif" }}>
        <option value="">{placeholder || "— Seleziona —"}</option>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

function TextAreaField({ label, value, onChange, placeholder, rows = 3 }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string; rows?: number;
}) {
  return (
    <div>
      <label style={{ display: "block", fontSize: 11, fontWeight: 700, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.08em", color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>{label}</label>
      <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={rows} placeholder={placeholder}
        style={{ width: "100%", padding: "10px 14px", borderRadius: 10, fontSize: 13, outline: "none", background: "#1a1a24", border: "1px solid #252532", color: "#f8fafc", fontFamily: "Inter, sans-serif", resize: "vertical", boxSizing: "border-box" }}
        onFocus={(e) => (e.target.style.borderColor = "#a3e635")}
        onBlur={(e) => (e.target.style.borderColor = "#252532")}
      />
    </div>
  );
}

function SectionHeader({ title, subtitle, open, onToggle }: { title: string; subtitle?: string; open: boolean; onToggle: () => void }) {
  return (
    <button type="button" onClick={onToggle} style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 0", background: "none", border: "none", cursor: "pointer", borderBottom: "1px solid #1e1e2a", marginBottom: open ? 20 : 0 }}>
      <div style={{ textAlign: "left" }}>
        <div style={{ fontSize: 14, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "#a3e635", fontFamily: "'Barlow Condensed', sans-serif" }}>{title}</div>
        {subtitle && <div style={{ fontSize: 11, color: "#475569", fontFamily: "Inter, sans-serif", marginTop: 2 }}>{subtitle}</div>}
      </div>
      {open ? <ChevronUp size={16} color="#475569" /> : <ChevronDown size={16} color="#475569" />}
    </button>
  );
}

type InfortunioEntry = { tipo: string; data: string; gravita: string; recupero_gg: string; ricaduta: boolean; note: string };
const defaultInfortunio = (): InfortunioEntry => ({ tipo: "", data: "", gravita: "lieve", recupero_gg: "", ricaduta: false, note: "" });

const emptyForm = {
  firstName: "", lastName: "", primaryPosition: "", secondaryPosition: "",
  nationality: "", dateOfBirth: "", foot: "right",
  currentClub: "", league: "", contractExpiry: "", marketValue: "",
  overallRating: "", potentialRating: "",
  height: "", weight: "", wingspan: "", somatotipo: "",
  auxAltezzaPadre: "", auxAltezzaMadre: "", auxAltezzaPredetta: "",
  auxEtaBiologica: "", auxEtaCronologica: "", auxStadioTanner: "",
  auxMaturazione: "", auxPotenzialeCrescita: "", auxNote: "",
  motVelocita10m: "", motVelocita30m: "", motSaltoVerticale: "",
  motSaltoLungo: "", motYoyoLevel: "", motForzaIsomet: "", motAgilita505: "", motNote: "",
  techPrimoControllo: 0, techPassaggioCorto: 0, techPassaggioLungo: 0,
  techDribbling: 0, techTiro: 0, techCross: 0, techColpoTesta: 0, techPiedeDebole: 0,
  techGuidaPalla: 0, techDifesaPalla: 0, techContrasto: 0, techUnoControUno: 0, techNote: "",
  tactPosizionamento: 0, tactLetturaGioco: 0, tactPressing: 0,
  tactTransizioni: 0, tactMovimentoSenzaPalla: 0, tactFaseDifensiva: 0,
  tactMarcamento: 0, tactInserimentoOffensivo: 0, tactNote: "",
  mentLeadership: 0, mentAggressivita: 0, mentConcentrazione: 0,
  mentGestionePressione: 0, mentDeterminazione: 0, mentCoraggio: 0,
  mentSpiritoSacrificio: 0, mentAtteggiamento: "normale", mentNote: "",
  cogIntelligenzaTattica: 0, cogVisioneGioco: 0, cogDecisioneVelocita: 0,
  cogApprendimento: 0, cogGestioneErrore: 0, cogNote: "",
  discEspulsioni: "", discSqualifiche: "", discGiornateStop: "",
  discPrecedentiExtra: "", discNote: "",
  noteScout: "",
};

export default function EditPlayer() {
  const { t } = useT();
  const [, navigate] = useLocation();
  const params = useParams<{ id: string }>();
  const qc = useQueryClient();
  const toast = useToast();

  const [sections, setSections] = useState({
    anagrafica: true, fisico: true, auxologico: false,
    motorie: false, tecnica: false, tattica: false,
    mentale: false, cognitivo: false, disciplinare: false,
    infortuni: false, note: false,
  });
  const toggleSection = (k: keyof typeof sections) => setSections(s => ({ ...s, [k]: !s[k] }));

  const [form, setForm] = useState(emptyForm);
  const [infortuni, setInfortuni] = useState<InfortunioEntry[]>([]);

  const { data: raw, isLoading } = useQuery({
    queryKey: ["player", params.id],
    queryFn: async () => {
      const res = await api.players[":id"].$get({ param: { id: params.id } });
      if (!res.ok) return null;
      return res.json();
    },
  });

  const player = (raw as any)?.player || null;

  useEffect(() => {
    if (!player) return;
    setForm({
      firstName: player.firstName || "",
      lastName: player.lastName || "",
      primaryPosition: player.primaryPosition || "",
      secondaryPosition: player.secondaryPosition || "",
      nationality: player.nationality || "",
      dateOfBirth: player.dateOfBirth || "",
      foot: player.foot || "right",
      currentClub: player.currentClub || "",
      league: player.league || "",
      contractExpiry: player.contractExpiry || "",
      marketValue: player.marketValue ? String(player.marketValue) : "",
      overallRating: player.overallRating ? String(player.overallRating) : "",
      potentialRating: player.potentialRating ? String(player.potentialRating) : "",
      height: player.height ? String(player.height) : "",
      weight: player.weight ? String(player.weight) : "",
      wingspan: player.wingspan ? String(player.wingspan) : "",
      somatotipo: player.somatotipo || "",
      auxAltezzaPadre: player.auxAltezzaPadre ? String(player.auxAltezzaPadre) : "",
      auxAltezzaMadre: player.auxAltezzaMadre ? String(player.auxAltezzaMadre) : "",
      auxAltezzaPredetta: player.auxAltezzaPredetta ? String(player.auxAltezzaPredetta) : "",
      auxEtaBiologica: player.auxEtaBiologica ? String(player.auxEtaBiologica) : "",
      auxEtaCronologica: player.auxEtaCronologica ? String(player.auxEtaCronologica) : "",
      auxStadioTanner: player.auxStadioTanner ? String(player.auxStadioTanner) : "",
      auxMaturazione: player.auxMaturazione || "",
      auxPotenzialeCrescita: player.auxPotenzialeCrescita ? String(player.auxPotenzialeCrescita) : "",
      auxNote: player.auxNote || "",
      motVelocita10m: player.motVelocita10m ? String(player.motVelocita10m) : "",
      motVelocita30m: player.motVelocita30m ? String(player.motVelocita30m) : "",
      motSaltoVerticale: player.motSaltoVerticale ? String(player.motSaltoVerticale) : "",
      motSaltoLungo: player.motSaltoLungo ? String(player.motSaltoLungo) : "",
      motYoyoLevel: player.motYoyoLevel ? String(player.motYoyoLevel) : "",
      motForzaIsomet: player.motForzaIsomet ? String(player.motForzaIsomet) : "",
      motAgilita505: player.motAgilita505 ? String(player.motAgilita505) : "",
      motNote: player.motNote || "",
      techPrimoControllo: player.techPrimoControllo || 0,
      techPassaggioCorto: player.techPassaggioCorto || 0,
      techPassaggioLungo: player.techPassaggioLungo || 0,
      techDribbling: player.techDribbling || 0,
      techTiro: player.techTiro || 0,
      techCross: player.techCross || 0,
      techColpoTesta: player.techColpoTesta || 0,
      techPiedeDebole: player.techPiedeDebole || 0,
      techGuidaPalla: player.techGuidaPalla || 0,
      techDifesaPalla: player.techDifesaPalla || 0,
      techContrasto: player.techContrasto || 0,
      techUnoControUno: player.techUnoControUno || 0,
      techNote: player.techNote || "",
      tactPosizionamento: player.tactPosizionamento || 0,
      tactLetturaGioco: player.tactLetturaGioco || 0,
      tactPressing: player.tactPressing || 0,
      tactTransizioni: player.tactTransizioni || 0,
      tactMovimentoSenzaPalla: player.tactMovimentoSenzaPalla || 0,
      tactFaseDifensiva: player.tactFaseDifensiva || 0,
      tactMarcamento: player.tactMarcamento || 0,
      tactInserimentoOffensivo: player.tactInserimentoOffensivo || 0,
      tactNote: player.tactNote || "",
      mentLeadership: player.mentLeadership || 0,
      mentAggressivita: player.mentAggressivita || 0,
      mentConcentrazione: player.mentConcentrazione || 0,
      mentGestionePressione: player.mentGestionePressione || 0,
      mentDeterminazione: player.mentDeterminazione || 0,
      mentCoraggio: player.mentCoraggio || 0,
      mentSpiritoSacrificio: player.mentSpiritoSacrificio || 0,
      mentAtteggiamento: player.mentAtteggiamento || "normale",
      mentNote: player.mentNote || "",
      cogIntelligenzaTattica: player.cogIntelligenzaTattica || 0,
      cogVisioneGioco: player.cogVisioneGioco || 0,
      cogDecisioneVelocita: player.cogDecisioneVelocita || 0,
      cogApprendimento: player.cogApprendimento || 0,
      cogGestioneErrore: player.cogGestioneErrore || 0,
      cogNote: player.cogNote || "",
      discEspulsioni: player.discEspulsioni ? String(player.discEspulsioni) : "",
      discSqualifiche: player.discSqualifiche ? String(player.discSqualifiche) : "",
      discGiornateStop: player.discGiornateStop ? String(player.discGiornateStop) : "",
      discPrecedentiExtra: player.discPrecedentiExtra || "",
      discNote: player.discNote || "",
      noteScout: player.noteScout || "",
    });
    try { setInfortuni(JSON.parse(player.infortuni || "[]")); } catch { setInfortuni([]); }
  }, [player]);

  const set = (key: string) => (v: string | number) => setForm(f => ({ ...f, [key]: v }));

  const mutation = useMutation({
    mutationFn: async () => {
      const payload: any = {
        ...form,
        height: form.height ? Number(form.height) : undefined,
        weight: form.weight ? Number(form.weight) : undefined,
        wingspan: form.wingspan ? Number(form.wingspan) : undefined,
        marketValue: form.marketValue ? Number(form.marketValue) : undefined,
        overallRating: form.overallRating ? Number(form.overallRating) : undefined,
        potentialRating: form.potentialRating ? Number(form.potentialRating) : undefined,
        auxAltezzaPadre: form.auxAltezzaPadre ? Number(form.auxAltezzaPadre) : undefined,
        auxAltezzaMadre: form.auxAltezzaMadre ? Number(form.auxAltezzaMadre) : undefined,
        auxAltezzaPredetta: form.auxAltezzaPredetta ? Number(form.auxAltezzaPredetta) : undefined,
        auxEtaBiologica: form.auxEtaBiologica ? Number(form.auxEtaBiologica) : undefined,
        auxEtaCronologica: form.auxEtaCronologica ? Number(form.auxEtaCronologica) : undefined,
        auxStadioTanner: form.auxStadioTanner ? Number(form.auxStadioTanner) : undefined,
        auxPotenzialeCrescita: form.auxPotenzialeCrescita ? Number(form.auxPotenzialeCrescita) : undefined,
        motVelocita10m: form.motVelocita10m ? Number(form.motVelocita10m) : undefined,
        motVelocita30m: form.motVelocita30m ? Number(form.motVelocita30m) : undefined,
        motSaltoVerticale: form.motSaltoVerticale ? Number(form.motSaltoVerticale) : undefined,
        motSaltoLungo: form.motSaltoLungo ? Number(form.motSaltoLungo) : undefined,
        motYoyoLevel: form.motYoyoLevel ? Number(form.motYoyoLevel) : undefined,
        motForzaIsomet: form.motForzaIsomet ? Number(form.motForzaIsomet) : undefined,
        motAgilita505: form.motAgilita505 ? Number(form.motAgilita505) : undefined,
        techPrimoControllo: form.techPrimoControllo || undefined,
        techPassaggioCorto: form.techPassaggioCorto || undefined,
        techPassaggioLungo: form.techPassaggioLungo || undefined,
        techDribbling: form.techDribbling || undefined,
        techTiro: form.techTiro || undefined,
        techCross: form.techCross || undefined,
        techColpoTesta: form.techColpoTesta || undefined,
        techPiedeDebole: form.techPiedeDebole || undefined,
        techGuidaPalla: form.techGuidaPalla || undefined,
        techDifesaPalla: form.techDifesaPalla || undefined,
        techContrasto: form.techContrasto || undefined,
        techUnoControUno: form.techUnoControUno || undefined,
        tactPosizionamento: form.tactPosizionamento || undefined,
        tactLetturaGioco: form.tactLetturaGioco || undefined,
        tactPressing: form.tactPressing || undefined,
        tactTransizioni: form.tactTransizioni || undefined,
        tactMovimentoSenzaPalla: form.tactMovimentoSenzaPalla || undefined,
        tactFaseDifensiva: form.tactFaseDifensiva || undefined,
        tactMarcamento: form.tactMarcamento || undefined,
        tactInserimentoOffensivo: form.tactInserimentoOffensivo || undefined,
        mentLeadership: form.mentLeadership || undefined,
        mentAggressivita: form.mentAggressivita || undefined,
        mentConcentrazione: form.mentConcentrazione || undefined,
        mentGestionePressione: form.mentGestionePressione || undefined,
        mentDeterminazione: form.mentDeterminazione || undefined,
        mentCoraggio: form.mentCoraggio || undefined,
        mentSpiritoSacrificio: form.mentSpiritoSacrificio || undefined,
        mentAtteggiamento: form.mentAtteggiamento || undefined,
        cogIntelligenzaTattica: form.cogIntelligenzaTattica || undefined,
        cogVisioneGioco: form.cogVisioneGioco || undefined,
        cogDecisioneVelocita: form.cogDecisioneVelocita || undefined,
        cogApprendimento: form.cogApprendimento || undefined,
        cogGestioneErrore: form.cogGestioneErrore || undefined,
        discEspulsioni: form.discEspulsioni ? Number(form.discEspulsioni) : 0,
        discSqualifiche: form.discSqualifiche ? Number(form.discSqualifiche) : 0,
        discGiornateStop: form.discGiornateStop ? Number(form.discGiornateStop) : 0,
        infortuni: JSON.stringify(infortuni),
      };
      // Compute scores
      const avgOf = (keys: string[]) => {
        const vals = keys.map(k => Number(payload[k])).filter(v => v > 0);
        return vals.length > 0 ? Math.round((vals.reduce((a,b)=>a+b,0)/vals.length)*10)/10 : undefined;
      };
      payload.techScore = avgOf(["techPrimoControllo","techPassaggioCorto","techPassaggioLungo","techDribbling","techTiro","techCross","techColpoTesta","techPiedeDebole","techGuidaPalla","techDifesaPalla","techContrasto","techUnoControUno"]);
      payload.tactScore = avgOf(["tactPosizionamento","tactLetturaGioco","tactPressing","tactTransizioni","tactMovimentoSenzaPalla","tactFaseDifensiva","tactMarcamento","tactInserimentoOffensivo"]);
      payload.mentScore = avgOf(["mentLeadership","mentAggressivita","mentConcentrazione","mentGestionePressione","mentDeterminazione","mentCoraggio","mentSpiritoSacrificio"]);
      payload.cogScore = avgOf(["cogIntelligenzaTattica","cogVisioneGioco","cogDecisioneVelocita","cogApprendimento","cogGestioneErrore"]);
      const res = await api.players[":id"].$put({ param: { id: params.id }, json: payload });
      if (!res.ok) throw new Error("Errore nel salvataggio");
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["players"] });
      qc.invalidateQueries({ queryKey: ["player", params.id] });
      toast.success("Modifiche salvate!");
      setTimeout(() => navigate(`/players/${params.id}`), 500);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  if (isLoading) return <Layout><div style={{ padding: 40, color: "#475569", textAlign: "center" }}>Caricamento...</div></Layout>;
  if (!player) return <Layout><div style={{ padding: 40, color: "#ef4444", textAlign: "center" }}>Giocatore non trovato</div></Layout>;

  return (
    <Layout>
      <div style={{ maxWidth: 760, margin: "0 auto", padding: "0 16px 80px" }}>
        <button onClick={() => navigate(`/players/${params.id}`)} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#94a3b8", background: "none", border: "none", cursor: "pointer", marginBottom: 24 }}>
          <ArrowLeft size={14} /> {t.back}
        </button>
        <p style={{ fontSize: 11, color: "#a3e635", fontFamily: "monospace", letterSpacing: "0.1em", marginBottom: 4 }}>MODIFICA GIOCATORE</p>
        <h1 style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: 36, fontWeight: 700, color: "#f8fafc", marginBottom: 32 }}>
          {player.firstName} {player.lastName}
        </h1>

        <form onSubmit={(e) => {
          e.preventDefault();
          if (!form.firstName.trim() || !form.lastName.trim()) { toast.error("Nome e cognome obbligatori"); return; }
          if (!form.primaryPosition) { toast.error("Seleziona il ruolo primario"); return; }
          mutation.mutate();
        }}>

          {/* ANAGRAFICA */}
          <div style={{ background: "#12121a", border: "1px solid #252532", borderRadius: 16, padding: "0 20px", marginBottom: 12 }}>
            <SectionHeader title="Anagrafica" subtitle="Dati identificativi e contrattuali" open={sections.anagrafica} onToggle={() => toggleSection("anagrafica")} />
            {sections.anagrafica && (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, paddingBottom: 20 }}>
                <InputField label="Nome" value={form.firstName} onChange={set("firstName")} required placeholder="Marco" />
                <InputField label="Cognome" value={form.lastName} onChange={set("lastName")} required placeholder="Rossi" />
                <SelectField label={t.position + " *"} value={form.primaryPosition} onChange={set("primaryPosition")} options={POSITIONS.map(p => ({ value: p, label: p }))} placeholder="— Ruolo primario —" />
                <SelectField label="Ruolo secondario" value={form.secondaryPosition} onChange={set("secondaryPosition")} options={POSITIONS.map(p => ({ value: p, label: p }))} />
                <SelectField label={t.foot} value={form.foot} onChange={set("foot")} options={[{ value: "right", label: t.right }, { value: "left", label: t.left }, { value: "both", label: t.both }]} />
                <InputField label={t.nationality} value={form.nationality} onChange={set("nationality")} placeholder="ITA" />
                <InputField label={t.dateOfBirth} value={form.dateOfBirth} onChange={set("dateOfBirth")} type="date" />
                <InputField label={t.currentClub} value={form.currentClub} onChange={set("currentClub")} placeholder="Inter Milano" />
                <InputField label="Campionato" value={form.league} onChange={set("league")} placeholder="Serie A" />
                <InputField label={t.contractExpiry} value={form.contractExpiry} onChange={set("contractExpiry")} type="date" />
                <InputField label={t.marketValue} value={form.marketValue} onChange={set("marketValue")} type="number" placeholder="500000" unit="€" />
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, gridColumn: "1 / -1" }}>
                  <InputField label="Rating attuale (OVR)" value={form.overallRating} onChange={set("overallRating")} type="number" placeholder="7.5" />
                  <InputField label="Potenziale (POT)" value={form.potentialRating} onChange={set("potentialRating")} type="number" placeholder="9.0" />
                </div>
              </div>
            )}
          </div>

          {/* FISICO */}
          <div style={{ background: "#12121a", border: "1px solid #252532", borderRadius: 16, padding: "0 20px", marginBottom: 12 }}>
            <SectionHeader title="Dati Fisici & Somatotipo" subtitle="Misure antropometriche e tipologia corporea" open={sections.fisico} onToggle={() => toggleSection("fisico")} />
            {sections.fisico && (
              <div style={{ paddingBottom: 20 }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 20 }}>
                  <InputField label={t.height} value={form.height} onChange={set("height")} type="number" placeholder="182" unit="cm" />
                  <InputField label={t.weight} value={form.weight} onChange={set("weight")} type="number" placeholder="75" unit="kg" />
                  <InputField label="Apertura braccia" value={form.wingspan} onChange={set("wingspan")} type="number" placeholder="186" unit="cm" />
                </div>
                <label style={{ display: "block", fontSize: 11, fontWeight: 700, marginBottom: 12, textTransform: "uppercase", letterSpacing: "0.08em", color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>SOMATOTIPO</label>
                <SomatotipoCard value={form.somatotipo as any} onChange={(v) => setForm(f => ({ ...f, somatotipo: v }))} />
              </div>
            )}
          </div>

          {/* AUXOLOGICO */}
          <div style={{ background: "#12121a", border: "1px solid #252532", borderRadius: 16, padding: "0 20px", marginBottom: 12 }}>
            <SectionHeader title="Sviluppo Auxologico" subtitle="Crescita, maturazione biologica e potenziale fisico" open={sections.auxologico} onToggle={() => toggleSection("auxologico")} />
            {sections.auxologico && (
              <div style={{ paddingBottom: 20 }}>
                <div style={{ background: "#0e0e18", border: "1px solid #1e1e2a", borderRadius: 10, padding: "10px 14px", marginBottom: 16, fontSize: 11, color: "#475569", fontFamily: "Inter, sans-serif", lineHeight: 1.5 }}>
                  L'auxologia studia la crescita individuale. Il confronto tra età biologica e cronologica permette di valutare il potenziale reale indipendentemente dalla precocità dello sviluppo.
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                  <InputField label="Altezza padre" value={form.auxAltezzaPadre} onChange={set("auxAltezzaPadre")} type="number" placeholder="178" unit="cm" />
                  <InputField label="Altezza madre" value={form.auxAltezzaMadre} onChange={set("auxAltezzaMadre")} type="number" placeholder="165" unit="cm" />
                  <InputField label="Altezza predetta (adulto)" value={form.auxAltezzaPredetta} onChange={set("auxAltezzaPredetta")} type="number" placeholder="182" unit="cm" />
                  <InputField label="Potenziale crescita residuo" value={form.auxPotenzialeCrescita} onChange={set("auxPotenzialeCrescita")} type="number" placeholder="4.5" unit="cm" />
                  <InputField label="Età biologica" value={form.auxEtaBiologica} onChange={set("auxEtaBiologica")} type="number" placeholder="14.5" unit="anni" />
                  <InputField label="Età cronologica" value={form.auxEtaCronologica} onChange={set("auxEtaCronologica")} type="number" placeholder="15.0" unit="anni" />
                  <SelectField label="Stadio Tanner" value={form.auxStadioTanner} onChange={set("auxStadioTanner")} options={TANNER_STAGES.map((l, i) => ({ value: String(i + 1), label: l }))} />
                  <SelectField label="Maturazione" value={form.auxMaturazione} onChange={set("auxMaturazione")} options={MATURAZIONE_OPTIONS.map(v => ({ value: v, label: v.replace("_", " ").replace(/^\w/, c => c.toUpperCase()) }))} />
                  <div style={{ gridColumn: "1 / -1" }}>
                    <TextAreaField label="Note auxologiche" value={form.auxNote} onChange={set("auxNote")} placeholder="Osservazioni su sviluppo fisico, proporzioni, tempistiche..." rows={2} />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* CAPACITÀ MOTORIE */}
          <div style={{ background: "#12121a", border: "1px solid #252532", borderRadius: 16, padding: "0 20px", marginBottom: 12 }}>
            <SectionHeader title="Capacità Motorie" subtitle="Test oggettivi di performance fisica" open={sections.motorie} onToggle={() => toggleSection("motorie")} />
            {sections.motorie && (
              <div style={{ paddingBottom: 20 }}>
                <div style={{ background: "#0e0e18", border: "1px solid #1e1e2a", borderRadius: 10, padding: "10px 14px", marginBottom: 16, fontSize: 11, color: "#475569", fontFamily: "Inter, sans-serif" }}>
                  Dati misurabili da test standardizzati. Inserire solo se disponibili.
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                  <InputField label="Velocità 0-10m" value={form.motVelocita10m} onChange={set("motVelocita10m")} type="number" placeholder="1.82" unit="sec" />
                  <InputField label="Velocità 0-30m" value={form.motVelocita30m} onChange={set("motVelocita30m")} type="number" placeholder="4.05" unit="sec" />
                  <InputField label="Salto verticale (CMJ)" value={form.motSaltoVerticale} onChange={set("motSaltoVerticale")} type="number" placeholder="62" unit="cm" />
                  <InputField label="Salto in lungo" value={form.motSaltoLungo} onChange={set("motSaltoLungo")} type="number" placeholder="230" unit="cm" />
                  <InputField label="Yo-Yo Test (livello)" value={form.motYoyoLevel} onChange={set("motYoyoLevel")} type="number" placeholder="19.5" />
                  <InputField label="Forza isometrica" value={form.motForzaIsomet} onChange={set("motForzaIsomet")} type="number" placeholder="120" unit="kg" />
                  <InputField label="505 Agility Test" value={form.motAgilita505} onChange={set("motAgilita505")} type="number" placeholder="2.35" unit="sec" />
                  <div style={{ gridColumn: "1 / -1" }}>
                    <TextAreaField label="Note test motori" value={form.motNote} onChange={set("motNote")} placeholder="Condizioni del test, strumenti usati..." rows={2} />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* TECNICA */}
          <div style={{ background: "#12121a", border: "1px solid #252532", borderRadius: 16, padding: "0 20px", marginBottom: 12 }}>
            <SectionHeader title="Tecnica" subtitle="Qualità tecnico-palla 1-10" open={sections.tecnica} onToggle={() => toggleSection("tecnica")} />
            {sections.tecnica && (
              <div style={{ paddingBottom: 20 }}>
                <RatingLegend />
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  <RatingSlider label="Primo controllo" value={form.techPrimoControllo} onChange={(v) => set("techPrimoControllo")(v)} description="Ricezione e ammortizzazione del pallone" />
                  <RatingSlider label="Passaggio corto" value={form.techPassaggioCorto} onChange={(v) => set("techPassaggioCorto")(v)} />
                  <RatingSlider label="Passaggio lungo" value={form.techPassaggioLungo} onChange={(v) => set("techPassaggioLungo")(v)} />
                  <RatingSlider label="Dribbling" value={form.techDribbling} onChange={(v) => set("techDribbling")(v)} />
                  <RatingSlider label="Tiro" value={form.techTiro} onChange={(v) => set("techTiro")(v)} />
                  <RatingSlider label="Cross" value={form.techCross} onChange={(v) => set("techCross")(v)} />
                  <RatingSlider label="Colpo di testa" value={form.techColpoTesta} onChange={(v) => set("techColpoTesta")(v)} />
                  <RatingSlider label="Piede debole" value={form.techPiedeDebole} onChange={(v) => set("techPiedeDebole")(v)} description="Qualità con il piede non dominante" />
                  <RatingSlider label="Guida della palla" value={form.techGuidaPalla} onChange={(v) => set("techGuidaPalla")(v)} description="Conduzione e protezione palla in corsa" />
                  <RatingSlider label="Difesa della palla" value={form.techDifesaPalla} onChange={(v) => set("techDifesaPalla")(v)} description="Capacità di proteggere il pallone sotto pressione" />
                  <RatingSlider label="Contrasto" value={form.techContrasto} onChange={(v) => set("techContrasto")(v)} description="Qualità nel tackle e nel recupero palla" />
                  <RatingSlider label="Uno contro uno" value={form.techUnoControUno} onChange={(v) => set("techUnoControUno")(v)} description="Capacità nel duello individuale offensivo e difensivo" />
                  <TextAreaField label="Note tecniche" value={form.techNote} onChange={set("techNote")} rows={2} />
                </div>
              </div>
            )}
          </div>

          {/* TATTICA */}
          <div style={{ background: "#12121a", border: "1px solid #252532", borderRadius: 16, padding: "0 20px", marginBottom: 12 }}>
            <SectionHeader title="Tattica" subtitle="Intelligenza e applicazione tattica 1-10" open={sections.tattica} onToggle={() => toggleSection("tattica")} />
            {sections.tattica && (
              <div style={{ paddingBottom: 20 }}>
                <RatingLegend />
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  <RatingSlider label="Posizionamento" value={form.tactPosizionamento} onChange={(v) => set("tactPosizionamento")(v)} description="Occupazione degli spazi in fase offensiva e difensiva" />
                  <RatingSlider label="Lettura del gioco" value={form.tactLetturaGioco} onChange={(v) => set("tactLetturaGioco")(v)} description="Anticipazione e comprensione delle situazioni" />
                  <RatingSlider label="Pressing" value={form.tactPressing} onChange={(v) => set("tactPressing")(v)} />
                  <RatingSlider label="Transizioni" value={form.tactTransizioni} onChange={(v) => set("tactTransizioni")(v)} description="Velocità e qualità nelle transizioni pos/neg" />
                  <RatingSlider label="Movimento senza palla" value={form.tactMovimentoSenzaPalla} onChange={(v) => set("tactMovimentoSenzaPalla")(v)} />
                  <RatingSlider label="Fase difensiva" value={form.tactFaseDifensiva} onChange={(v) => set("tactFaseDifensiva")(v)} description="Applicazione tattica in non possesso" />
                  <RatingSlider label="Marcamento" value={form.tactMarcamento} onChange={(v) => set("tactMarcamento")(v)} description="Capacità di seguire e contenere l'avversario diretto" />
                  <RatingSlider label="Inserimento offensivo" value={form.tactInserimentoOffensivo} onChange={(v) => set("tactInserimentoOffensivo")(v)} description="Timing e qualità degli inserimenti in zona gol" />
                  <TextAreaField label="Note tattiche" value={form.tactNote} onChange={set("tactNote")} rows={2} />
                </div>
              </div>
            )}
          </div>

          {/* MENTALE */}
          <div style={{ background: "#12121a", border: "1px solid #252532", borderRadius: 16, padding: "0 20px", marginBottom: 12 }}>
            <SectionHeader title="Mentale & Caratteriale" subtitle="Profilo psicologico e attitudinale 1-10" open={sections.mentale} onToggle={() => toggleSection("mentale")} />
            {sections.mentale && (
              <div style={{ paddingBottom: 20 }}>
                <RatingLegend />
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  <RatingSlider label="Leadership" value={form.mentLeadership} onChange={(v) => set("mentLeadership")(v)} description="Capacità di influenzare positivamente il gruppo" />
                  <RatingSlider label="Aggressività agonistica" value={form.mentAggressivita} onChange={(v) => set("mentAggressivita")(v)} description="Intensità competitiva (non violenza)" />
                  <RatingSlider label="Concentrazione" value={form.mentConcentrazione} onChange={(v) => set("mentConcentrazione")(v)} />
                  <RatingSlider label="Gestione della pressione" value={form.mentGestionePressione} onChange={(v) => set("mentGestionePressione")(v)} description="Rendimento nei momenti chiave" />
                  <RatingSlider label="Determinazione" value={form.mentDeterminazione} onChange={(v) => set("mentDeterminazione")(v)} description="Costanza e volontà di miglioramento" />
                  <RatingSlider label="Coraggio" value={form.mentCoraggio} onChange={(v) => set("mentCoraggio")(v)} description="Propensione al rischio tecnico e al contrasto" />
                  <RatingSlider label="Spirito di sacrificio" value={form.mentSpiritoSacrificio} onChange={(v) => set("mentSpiritoSacrificio")(v)} description="Disponibilità a lavorare per la squadra e coprire i compagni" />
                  <div style={{ marginTop: 8 }}>
                    <label className="text-xs font-medium" style={{ color: "#94a3b8" }}>Atteggiamento in partita</label>
                    <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
                      {["scontroso", "lamentoso", "normale", "timido"].map(att => (
                        <button key={att} type="button" onClick={() => set("mentAtteggiamento")(att)}
                          style={{ padding: "6px 14px", borderRadius: 8, fontSize: 13, fontWeight: 500, border: `1px solid ${form.mentAtteggiamento === att ? "#a3e635" : "#252532"}`, background: form.mentAtteggiamento === att ? "#a3e63520" : "#0a0a12", color: form.mentAtteggiamento === att ? "#a3e635" : "#64748b", cursor: "pointer", textTransform: "capitalize" }}>
                          {att}
                        </button>
                      ))}
                    </div>
                  </div>
                  <TextAreaField label="Note caratteriali" value={form.mentNote} onChange={set("mentNote")} rows={2} />
                </div>
              </div>
            )}
          </div>

          {/* COGNITIVO */}
          <div style={{ background: "#12121a", border: "1px solid #252532", borderRadius: 16, padding: "0 20px", marginBottom: 12 }}>
            <SectionHeader title="Cognitivo" subtitle="Intelligenza calcistica e capacità decisionale 1-10" open={sections.cognitivo} onToggle={() => toggleSection("cognitivo")} />
            {sections.cognitivo && (
              <div style={{ paddingBottom: 20 }}>
                <RatingLegend />
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  <RatingSlider label="Intelligenza tattica" value={form.cogIntelligenzaTattica} onChange={(v) => set("cogIntelligenzaTattica")(v)} description="Comprensione profonda delle situazioni di gioco" />
                  <RatingSlider label="Visione di gioco" value={form.cogVisioneGioco} onChange={(v) => set("cogVisioneGioco")(v)} description="Capacità di leggere gli spazi prima di ricevere" />
                  <RatingSlider label="Velocità decisionale" value={form.cogDecisioneVelocita} onChange={(v) => set("cogDecisioneVelocita")(v)} description="Rapidità nella scelta della soluzione corretta" />
                  <RatingSlider label="Apprendimento" value={form.cogApprendimento} onChange={(v) => set("cogApprendimento")(v)} description="Velocità di assimilazione di schemi e correzioni" />
                  <RatingSlider label="Gestione dell'errore" value={form.cogGestioneErrore} onChange={(v) => set("cogGestioneErrore")(v)} description="Reazione psicologica dopo un errore" />
                  <TextAreaField label="Note cognitive" value={form.cogNote} onChange={set("cogNote")} rows={2} />
                </div>
              </div>
            )}
          </div>

          {/* DISCIPLINARE */}
          <div style={{ background: "#12121a", border: "1px solid #252532", borderRadius: 16, padding: "0 20px", marginBottom: 12 }}>
            <SectionHeader title="Precedenti Disciplinari" subtitle="Espulsioni, squalifiche e precedenti extrafield" open={sections.disciplinare} onToggle={() => toggleSection("disciplinare")} />
            {sections.disciplinare && (
              <div style={{ paddingBottom: 20 }}>
                <div style={{ background: "#1a0a0a", border: "1px solid #2a1515", borderRadius: 10, padding: "10px 14px", marginBottom: 16, fontSize: 11, color: "#94a3b8", fontFamily: "Inter, sans-serif" }}>
                  Informazioni riservate. Usare con responsabilità nel rispetto della privacy del calciatore.
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 16 }}>
                  <InputField label="Espulsioni totali" value={form.discEspulsioni} onChange={set("discEspulsioni")} type="number" placeholder="0" />
                  <InputField label="Squalifiche" value={form.discSqualifiche} onChange={set("discSqualifiche")} type="number" placeholder="0" />
                  <InputField label="Giornate di stop" value={form.discGiornateStop} onChange={set("discGiornateStop")} type="number" placeholder="0" />
                </div>
                <TextAreaField label="Precedenti extrafield" value={form.discPrecedentiExtra} onChange={set("discPrecedentiExtra")} placeholder="Eventuali fatti disciplinari fuori dal campo..." rows={2} />
                <div style={{ marginTop: 12 }}>
                  <TextAreaField label="Note disciplinari" value={form.discNote} onChange={set("discNote")} rows={2} />
                </div>
              </div>
            )}
          </div>

          {/* INFORTUNI */}
          <div style={{ background: "#12121a", border: "1px solid #252532", borderRadius: 16, padding: "0 20px", marginBottom: 12 }}>
            <SectionHeader title="Storico Infortuni" subtitle="Registro infortuni e tempi di recupero" open={sections.infortuni} onToggle={() => toggleSection("infortuni")} />
            {sections.infortuni && (
              <div style={{ paddingBottom: 20 }}>
                {infortuni.length === 0 && (
                  <p style={{ color: "#475569", fontSize: 13, fontFamily: "Inter, sans-serif", marginBottom: 16 }}>Nessun infortunio registrato.</p>
                )}
                {infortuni.map((inf, i) => (
                  <div key={i} style={{ background: "#0e0e18", border: "1px solid #1e1e2a", borderRadius: 12, padding: 14, marginBottom: 10 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                      <span style={{ fontSize: 12, color: "#a3e635", fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700 }}>INFORTUNIO #{i + 1}</span>
                      <button type="button" onClick={() => setInfortuni(prev => prev.filter((_, j) => j !== i))} style={{ background: "none", border: "none", cursor: "pointer", color: "#ef4444" }}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                      <InputField label="Tipo infortunio" value={inf.tipo} onChange={(v) => setInfortuni(prev => prev.map((x, j) => j === i ? { ...x, tipo: v } : x))} placeholder="Lesione muscolare coscia dx" />
                      <InputField label="Data" value={inf.data} onChange={(v) => setInfortuni(prev => prev.map((x, j) => j === i ? { ...x, data: v } : x))} type="date" />
                      <SelectField label="Gravità" value={inf.gravita} onChange={(v) => setInfortuni(prev => prev.map((x, j) => j === i ? { ...x, gravita: v } : x))} options={GRAVITA_OPTIONS.map(v => ({ value: v, label: v.charAt(0).toUpperCase() + v.slice(1) }))} />
                      <InputField label="Recupero" value={inf.recupero_gg} onChange={(v) => setInfortuni(prev => prev.map((x, j) => j === i ? { ...x, recupero_gg: v } : x))} type="number" placeholder="21" unit="gg" />
                      <div style={{ gridColumn: "1 / -1" }}>
                        <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 12, color: "#94a3b8", fontFamily: "Inter, sans-serif" }}>
                          <input type="checkbox" checked={inf.ricaduta} onChange={(e) => setInfortuni(prev => prev.map((x, j) => j === i ? { ...x, ricaduta: e.target.checked } : x))} />
                          Ricaduta (stesso infortunio precedente)
                        </label>
                      </div>
                      <div style={{ gridColumn: "1 / -1" }}>
                        <TextAreaField label="Note" value={inf.note} onChange={(v) => setInfortuni(prev => prev.map((x, j) => j === i ? { ...x, note: v } : x))} rows={2} />
                      </div>
                    </div>
                  </div>
                ))}
                <button type="button" onClick={() => setInfortuni(prev => [...prev, defaultInfortunio()])}
                  style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 16px", borderRadius: 10, fontSize: 13, background: "#1a1a24", border: "1px dashed #252532", color: "#94a3b8", cursor: "pointer", fontFamily: "Inter, sans-serif" }}>
                  <Plus size={14} /> Aggiungi infortunio
                </button>
              </div>
            )}
          </div>

          {/* NOTE SCOUT */}
          <div style={{ background: "#12121a", border: "1px solid #252532", borderRadius: 16, padding: "0 20px", marginBottom: 24 }}>
            <SectionHeader title="Note Scout" subtitle="Osservazioni libere e impressioni personali" open={sections.note} onToggle={() => toggleSection("note")} />
            {sections.note && (
              <div style={{ paddingBottom: 20 }}>
                <TextAreaField label="Note libere" value={form.noteScout} onChange={set("noteScout")} placeholder="Impressioni generali, contesto familiare, attitudine in allenamento..." rows={5} />
              </div>
            )}
          </div>

          <div style={{ display: "flex", gap: 12 }}>
            <button type="submit" disabled={mutation.isPending}
              style={{ display: "flex", alignItems: "center", gap: 8, padding: "14px 28px", borderRadius: 12, fontSize: 15, fontWeight: 700, background: "#a3e635", color: "#000", fontFamily: "'Barlow Condensed', sans-serif", border: "none", cursor: mutation.isPending ? "not-allowed" : "pointer", opacity: mutation.isPending ? 0.7 : 1 }}>
              <Save size={16} /> {mutation.isPending ? "Salvando..." : "Salva modifiche"}
            </button>
            <button type="button" onClick={() => navigate(`/players/${params.id}`)}
              style={{ padding: "14px 24px", borderRadius: 12, fontSize: 14, background: "transparent", border: "1px solid #252532", color: "#94a3b8", cursor: "pointer" }}>
              {t.cancel}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
