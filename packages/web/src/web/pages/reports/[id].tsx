import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Layout } from "../../components/layout";
import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import { ChevronLeft, Edit2, Trash2, Download, ExternalLink, Calendar, Tag, AlertTriangle, Share2, Copy, Check, EyeOff } from "lucide-react";
import { SomatotipoCard } from "../../components/somatotipo-card";
import { exportNodeToPdf } from "../../components/report-pdf";

const RECOMMENDATION_COLORS: Record<string, string> = {
  da_prendere: "#a3e635",
  da_rivedere: "#06b6d4",
  da_rivedere_prospettiva: "#8b5cf6",
  da_non_prendere: "#ef4444",
  // legacy
  firma: "#a3e635",
  segui: "#06b6d4",
  rivaluta: "#fb923c",
  scarta: "#ef4444",
};

const RECOMMENDATION_LABELS: Record<string, string> = {
  da_prendere: "Da prendere",
  da_rivedere: "Da rivedere",
  da_rivedere_prospettiva: "Da rivedere in prospettiva",
  da_non_prendere: "Da non prendere",
  firma: "FIRMA",
  segui: "SEGUI",
  rivaluta: "RIVALUTA",
  scarta: "SCARTA",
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

function getRatingColor(v?: number | null) {
  if (!v) return "#475569";
  return v >= 8 ? "#a3e635" : v >= 6 ? "#06b6d4" : v >= 4 ? "#fb923c" : "#ef4444";
}

function RatingBar({ label, value }: { label: string; value?: number | null }) {
  if (!value) return null;
  const color = getRatingColor(value);
  const pct = (value / 10) * 100;
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs w-32 flex-shrink-0" style={{ color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.03em" }}>
        {label}
      </span>
      <div className="flex-1 h-1.5 rounded-full" style={{ background: "#252532" }}>
        <div className="h-1.5 rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="text-xs font-mono w-6 text-right" style={{ color }}>{value}</span>
    </div>
  );
}

function Section({ title, children, color }: { title: string; children: React.ReactNode; color?: string }) {
  return (
    <div className="rounded-2xl p-5" style={{ background: "#12121a", border: "1px solid #252532" }}>
      <h3 className="text-xs font-bold uppercase tracking-widest mb-4 pb-3 border-b" style={{ color: color || "#a3e635", fontFamily: "'Barlow Condensed', sans-serif", borderColor: "#252532" }}>
        {title}
      </h3>
      {children}
    </div>
  );
}

function Info({ label, value }: { label: string; value?: string | number | null }) {
  if (!value && value !== 0) return null;
  return (
    <div>
      <p className="text-xs uppercase tracking-widest mb-1" style={{ color: "#475569", fontFamily: "'Barlow Condensed', sans-serif" }}>{label}</p>
      <p className="text-sm" style={{ color: "#f8fafc" }}>{String(value)}</p>
    </div>
  );
}

const TABS = [
  { id: "overview", label: "OVERVIEW" },
  { id: "fasi", label: "FASI DI GIOCO" },
  { id: "valutazione", label: "TECN/FIS/MENT" },
  { id: "auxologico", label: "AUXOLOGICO" },
  { id: "extracampo", label: "EXTRA CAMPO" },
  { id: "famiglia", label: "FAMIGLIA" },
  { id: "infortuni", label: "INFORTUNI" },
  { id: "trattativa", label: "TRATTATIVA" },
  { id: "media", label: "MEDIA" },
];

function safeJson(s?: string | null, fallback: any = []) {
  if (!s) return fallback;
  try { return JSON.parse(s); } catch { return fallback; }
}

export default function ReportDetailPage({ params }: { params: { id: string } }) {
  const [, navigate] = useLocation();
  const qc = useQueryClient();
  const [activeTab, setActiveTab] = useState("overview");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareToken, setShareToken] = useState<string | null>(null);
  const [shareEnabled, setShareEnabled] = useState(false);
  const [copied, setCopied] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["report", params.id],
    queryFn: async () => {
      const res = await fetch(`/api/reports/${params.id}`);
      if (!res.ok) throw new Error("Report non trovato");
      return res.json();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await fetch(`/api/reports/${params.id}`, { method: "DELETE" });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["reports"] });
      navigate("/reports");
    },
  });

  // Sync share state from report data
  useEffect(() => {
    if (data?.report) {
      setShareEnabled(!!data.report.shareEnabled);
      setShareToken(data.report.shareToken || null);
    }
  }, [data]);

  const enableShareMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/reports/share/${params.id}/enable`, { method: "POST" });
      if (!res.ok) throw new Error("Errore");
      return res.json();
    },
    onSuccess: (d) => {
      setShareToken(d.shareToken);
      setShareEnabled(true);
    },
  });

  const disableShareMutation = useMutation({
    mutationFn: async () => {
      await fetch(`/api/reports/share/${params.id}/disable`, { method: "POST" });
    },
    onSuccess: () => {
      setShareEnabled(false);
    },
  });

  const shareUrl = shareToken ? `${window.location.origin}/r/${shareToken}` : null;

  const copyLink = async () => {
    if (!shareUrl) return;
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadPDF = async () => {
    if (!reportRef.current || !data) return;
    setExportingPdf(true);
    try {
      const name = `${data.player?.lastName || "report"}_${data.player?.firstName || ""}`.replace(/\s/g, "_");
      await exportNodeToPdf(reportRef.current, `T-ScoutID_${name}.pdf`);
    } finally {
      setExportingPdf(false);
    }
  };

  const shareNative = () => {
    if (!shareUrl || !navigator.share) return;
    navigator.share({ title: `Report Scout – ${data?.player?.firstName} ${data?.player?.lastName}`, url: shareUrl });
  };

  if (isLoading) return <Layout><div className="flex items-center justify-center gap-2 py-20" style={{ color: "#475569" }}><span className="text-sm">Caricamento...</span></div></Layout>;
  if (error || !data) return <Layout><div className="text-center py-20" style={{ color: "#ef4444" }}>Report non trovato</div></Layout>;

  const { report: r, player: p } = data;
  const infortuni = safeJson(r.infortuni, []);
  const mediaUploads = safeJson(r.mediaUploads, []);
  const mediaLinks = safeJson(r.mediaLinks, []);

  const renderTab = () => {
    switch (activeTab) {
      case "overview":
        return (
          <div className="space-y-4">
            {/* Global rating + recommendation */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {r.globalRating && (
                <div className="rounded-2xl p-4 text-center" style={{ background: "#12121a", border: `1px solid ${getRatingColor(r.globalRating)}44` }}>
                  <div className="text-4xl font-bold font-mono" style={{ color: getRatingColor(r.globalRating) }}>{r.globalRating?.toFixed(1)}</div>
                  <div className="text-xs uppercase tracking-widest mt-1" style={{ color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>OVR</div>
                </div>
              )}
              {r.techScore && (
                <div className="rounded-2xl p-4 text-center" style={{ background: "#12121a", border: "1px solid #252532" }}>
                  <div className="text-3xl font-bold font-mono" style={{ color: getRatingColor(r.techScore) }}>{r.techScore?.toFixed(1)}</div>
                  <div className="text-xs uppercase tracking-widest mt-1" style={{ color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>TECNICA</div>
                </div>
              )}
              {r.tactScore && (
                <div className="rounded-2xl p-4 text-center" style={{ background: "#12121a", border: "1px solid #252532" }}>
                  <div className="text-3xl font-bold font-mono" style={{ color: getRatingColor(r.tactScore) }}>{r.tactScore?.toFixed(1)}</div>
                  <div className="text-xs uppercase tracking-widest mt-1" style={{ color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>TATTICA</div>
                </div>
              )}
              {r.physScore && (
                <div className="rounded-2xl p-4 text-center" style={{ background: "#12121a", border: "1px solid #252532" }}>
                  <div className="text-3xl font-bold font-mono" style={{ color: getRatingColor(r.physScore) }}>{r.physScore?.toFixed(1)}</div>
                  <div className="text-xs uppercase tracking-widest mt-1" style={{ color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>FISICA</div>
                </div>
              )}
            </div>

            {/* Recommendation + stato trattativa */}
            <div className="flex gap-3 flex-wrap">
              {r.recommendation && (
                <span
                  className="px-3 py-1.5 rounded-lg text-sm font-bold uppercase"
                  style={{
                    background: (RECOMMENDATION_COLORS[r.recommendation] || "#475569") + "22",
                    color: RECOMMENDATION_COLORS[r.recommendation] || "#475569",
                    border: `1px solid ${(RECOMMENDATION_COLORS[r.recommendation] || "#475569")}44`,
                  }}
                >
                  {RECOMMENDATION_LABELS[r.recommendation] || r.recommendation}
                </span>
              )}
              {r.trattativaStato && (
                <span
                  className="px-3 py-1.5 rounded-lg text-sm"
                  style={{
                    background: (TRATTATIVA_COLORS[r.trattativaStato] || "#475569") + "18",
                    color: TRATTATIVA_COLORS[r.trattativaStato] || "#475569",
                  }}
                >
                  {TRATTATIVA_LABELS[r.trattativaStato]}
                </span>
              )}
              <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm" style={{ background: "#12121a", color: "#94a3b8" }}>
                <Calendar size={12} />
                {r.reportDate}
              </span>
              {r.context && (
                <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm uppercase" style={{ background: "#12121a", color: "#475569" }}>
                  <Tag size={12} />
                  {r.context}
                </span>
              )}
            </div>

            {/* Summary */}
            {r.summary && (
              <Section title="Sintesi Scout">
                <p className="text-sm leading-relaxed" style={{ color: "#94a3b8" }}>{r.summary}</p>
              </Section>
            )}

            {/* Radar-style score bars */}
            {(r.techScore || r.tactScore || r.physScore || r.mentScore) && (
              <Section title="Punteggi Sezioni">
                <div className="space-y-4">
                  {r.techScore && <RatingBar label="Tecnica" value={r.techScore} />}
                  {r.tactScore && <RatingBar label="Tattica" value={r.tactScore} />}
                  {r.physScore && <RatingBar label="Fisica" value={r.physScore} />}
                  {r.mentScore && <RatingBar label="Mentale" value={r.mentScore} />}
                  {r.gkScore && <RatingBar label="Portiere" value={r.gkScore} />}
                </div>
              </Section>
            )}

            {/* Somatotipo giocatore */}
            {p && (
              <Section title="Somatotipo">
                <SomatotipoCard value={p.somatotipo} readonly />
                {!p.somatotipo && (
                  <p className="text-xs mt-2" style={{ color: "#333344" }}>
                    Non classificato — aggiorna la scheda giocatore.
                  </p>
                )}
              </Section>
            )}
          </div>
        );

      case "fasi":
        return (
          <div className="space-y-4">
            {/* Contesto partita */}
            {(r.matchHomeTeam || r.matchCompetition) && (
              <Section title="Contesto Partita" color="#06b6d4">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <Info label="Casa" value={r.matchHomeTeam} />
                  <Info label="Ospite" value={r.matchAwayTeam} />
                  <Info label="Risultato" value={r.matchScore} />
                  <Info label="Competizione" value={r.matchCompetition} />
                  <Info label="Modulo" value={r.matchFormation} />
                  <Info label="Ruolo partita" value={r.matchRole} />
                  <Info label="Minuti giocati" value={r.matchMinutes ? `${r.matchMinutes}'` : null} />
                  <Info label="Condizioni campo" value={r.matchConditions} />
                </div>
              </Section>
            )}

            {/* Fase Possesso */}
            {(r.fasePossCostruzioneBasso || r.fasePossProgressione || r.fasePossFinalizzazione) && (
              <Section title="Fase di Possesso" color="#a3e635">
                <div className="space-y-3 mb-4">
                  <RatingBar label="Costruz. dal basso" value={r.fasePossCostruzioneBasso} />
                  <RatingBar label="Progressione" value={r.fasePossProgressione} />
                  <RatingBar label="Ampiezza" value={r.fasePossAmpiezza} />
                  <RatingBar label="Profondità / corsa" value={r.fasePossProfonditaCorsa} />
                  <RatingBar label="Last pass / assist" value={r.fasePossLastPass} />
                  <RatingBar label="Finalizzazione" value={r.fasePossFinalizzazione} />
                </div>
                {r.fasePossNoteLibere && <p className="text-sm mt-2" style={{ color: "#94a3b8" }}>{r.fasePossNoteLibere}</p>}
              </Section>
            )}

            {/* Fase Non Possesso */}
            {(r.faseNonPossPressingAlto || r.faseNonPossDuelliDif || r.faseNonPossOrdineFase) && (
              <Section title="Fase di Non Possesso" color="#fb923c">
                <div className="space-y-3 mb-4">
                  <RatingBar label="Pressing alto" value={r.faseNonPossPressingAlto} />
                  <RatingBar label="Duelli difensivi" value={r.faseNonPossDuelliDif} />
                  <RatingBar label="Copertura / scalate" value={r.faseNonPossCopertura} />
                  <RatingBar label="Aggressività" value={r.faseNonPossAggressivita} />
                  <RatingBar label="Ordine di fase" value={r.faseNonPossOrdineFase} />
                  <RatingBar label="Riconquista palla" value={r.faseNonPossRiconquista} />
                </div>
                {r.faseNonPossNoteLibere && <p className="text-sm mt-2" style={{ color: "#94a3b8" }}>{r.faseNonPossNoteLibere}</p>}
              </Section>
            )}

            {/* Transizione Positiva */}
            {(r.transPosVelocitaReazione || r.transPosDecisione) && (
              <Section title="Transizione Positiva" color="#a3e635">
                <div className="space-y-3 mb-4">
                  <RatingBar label="Velocità reazione" value={r.transPosVelocitaReazione} />
                  <RatingBar label="Scatto in profondità" value={r.transPosScattoProfonditaTrans} />
                  <RatingBar label="Decisione" value={r.transPosDecisione} />
                </div>
                {r.transPosNoteLibere && <p className="text-sm mt-2" style={{ color: "#94a3b8" }}>{r.transPosNoteLibere}</p>}
              </Section>
            )}

            {/* Transizione Negativa */}
            {(r.transNegPressingImm || r.transNegRientro) && (
              <Section title="Transizione Negativa" color="#ef4444">
                <div className="space-y-3 mb-4">
                  <RatingBar label="Pressing immediato" value={r.transNegPressingImm} />
                  <RatingBar label="Rientro difensivo" value={r.transNegRientro} />
                  <RatingBar label="Organizzazione" value={r.transNegOrg} />
                </div>
                {r.transNegNoteLibere && <p className="text-sm mt-2" style={{ color: "#94a3b8" }}>{r.transNegNoteLibere}</p>}
              </Section>
            )}

            {/* Calci Piazzati */}
            {(r.cpAngoli || r.cpPunizioni || r.cpRigori) && (
              <Section title="Calci Piazzati" color="#06b6d4">
                <div className="space-y-3 mb-4">
                  <RatingBar label="Calci d'angolo" value={r.cpAngoli} />
                  <RatingBar label="Punizioni" value={r.cpPunizioni} />
                  <RatingBar label="Rigori" value={r.cpRigori} />
                </div>
                {r.cpNoteLibere && <p className="text-sm mt-2" style={{ color: "#94a3b8" }}>{r.cpNoteLibere}</p>}
              </Section>
            )}

            {/* Movimenti Ripetuti */}
            {(r.movRipetuti || r.movRipetutiNote) && (
              <Section title="Movimenti Ripetuti" color="#a855f7">
                {r.movRipetuti && (
                  <p className="text-sm font-medium mb-2" style={{ color: "#f8fafc" }}>{r.movRipetuti}</p>
                )}
                {r.movRipetutiNote && (
                  <p className="text-sm" style={{ color: "#94a3b8" }}>{r.movRipetutiNote}</p>
                )}
              </Section>
            )}

            {/* Empty state */}
            {!r.fasePossCostruzioneBasso && !r.faseNonPossPressingAlto && !r.transPosVelocitaReazione && !r.transNegPressingImm && !r.cpAngoli && !r.movRipetuti && !r.matchHomeTeam && (
              <div className="text-center py-16" style={{ color: "#475569" }}>
                <p className="text-sm">Nessuna valutazione fasi di gioco per questo report.</p>
                <p className="text-xs mt-2" style={{ color: "#333344" }}>Modifica il report per aggiungere le fasi.</p>
              </div>
            )}
          </div>
        );

      case "valutazione":
        return (
          <div className="space-y-4">
            {(r.techPrimoControllo || r.techDribbling) && (
              <Section title="Tecnica">
                <div className="space-y-3">
                  <RatingBar label="Primo controllo" value={r.techPrimoControllo} />
                  <RatingBar label="Passaggio corto" value={r.techPassaggioCorto} />
                  <RatingBar label="Passaggio lungo" value={r.techPassaggioLungo} />
                  <RatingBar label="Dribbling" value={r.techDribbling} />
                  <RatingBar label="Tiro" value={r.techTiro} />
                  <RatingBar label="Cross" value={r.techCross} />
                  <RatingBar label="Colpo di testa" value={r.techColpoTesta} />
                  <RatingBar label="Piede debole" value={r["techPiedeDébole"]} />
                  <RatingBar label="Guida palla" value={r.techGuidaPalla} />
                  <RatingBar label="Difesa palla" value={r.techDifesaPalla} />
                  <RatingBar label="Contrasto" value={r.techContrasto} />
                  <RatingBar label="1 contro 1" value={r.techUnoControUno} />
                </div>
              </Section>
            )}
            {(r.tactPosizionamento || r.tactLetturaGioco) && (
              <Section title="Tattica">
                <div className="space-y-3">
                  <RatingBar label="Posizionamento" value={r.tactPosizionamento} />
                  <RatingBar label="Lettura del gioco" value={r.tactLetturaGioco} />
                  <RatingBar label="Pressing" value={r.tactPressing} />
                  <RatingBar label="Transizioni" value={r.tactTransizioni} />
                  <RatingBar label="Mov. senza palla" value={r.tactMovimentoSenzaPalla} />
                  <RatingBar label="Ordine di fase" value={r.tactCompOrdineFase} />
                  <RatingBar label="Marcamento" value={r.tactMarcamento} />
                  <RatingBar label="Inserimento off." value={r.tactInserimentoOffensivo} />
                </div>
              </Section>
            )}
            {(r.physVelocita || r.physForza) && (
              <Section title="Fisica">
                <div className="space-y-3">
                  <RatingBar label="Velocità" value={r.physVelocita} />
                  <RatingBar label="Accelerazione" value={r.physAccelerazione} />
                  <RatingBar label="Forza" value={r.physForza} />
                  <RatingBar label="Resistenza" value={r.physResistenza} />
                  <RatingBar label="Salto" value={r.physSalto} />
                  <RatingBar label="Agilità" value={r.physAgilita} />
                  <RatingBar label="Coordinazione" value={r.physCoordinazione} />
                  <RatingBar label="Rapidità" value={r.physRapidita} />
                  <RatingBar label="Progressione" value={r.physProgressione} />
                  <RatingBar label="Recupero" value={r.physRecupero} />
                </div>
              </Section>
            )}
            {(r.mentPersonalita || r.mentLeadership) && (
              <Section title="Mentale">
                <div className="space-y-3">
                  <RatingBar label="Personalità" value={r.mentPersonalita} />
                  <RatingBar label="Leadership" value={r.mentLeadership} />
                  <RatingBar label="Coraggio" value={r.mentCoraggio} />
                  <RatingBar label="Concentrazione" value={r.mentConcentrazione} />
                  <RatingBar label="Gest. pressione" value={r.mentGestionePressione} />
                  <RatingBar label="Determinazione" value={r.mentDeterminazione} />
                </div>
              </Section>
            )}
            {(r.gkPresa || r.gkRiflessi) && (
              <Section title="Portiere">
                <div className="space-y-3">
                  <RatingBar label="Presa" value={r.gkPresa} />
                  <RatingBar label="Uscite basse" value={r.gkUsciteBasse} />
                  <RatingBar label="Uscite alte" value={r.gkUsciteAlte} />
                  <RatingBar label="Rinvii" value={r.gkRinvii} />
                  <RatingBar label="Riflessi" value={r.gkRiflessi} />
                  <RatingBar label="Comunicazione" value={r.gkComunicazione} />
                  <RatingBar label="Gioco coi piedi" value={r.gkPiedi} />
                </div>
              </Section>
            )}
          </div>
        );

      case "auxologico":
        return (
          <div className="space-y-4">
            <Section title="Dati Fisici">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <Info label="Altezza attuale" value={r.auxAltezzaAttuale ? `${r.auxAltezzaAttuale} cm` : null} />
                <Info label="Peso attuale" value={r.auxPesoAttuale ? `${r.auxPesoAttuale} kg` : null} />
                <Info label="Altezza stimata adulto" value={r.auxAltezzaStimata ? `${r.auxAltezzaStimata} cm` : null} />
                <Info label="Maturazione biologica" value={r.auxMaturazioneBiologica?.replace("_", " ")} />
                <Info label="Età biologica stimata" value={r.auxEtaBiologica} />
              </div>
              {r.auxPotenzialeCrescita && (
                <div className="mt-4">
                  <RatingBar label="Potenziale crescita" value={r.auxPotenzialeCrescita} />
                </div>
              )}
            </Section>
            {r.auxNote && (
              <Section title="Note Auxologiche">
                <p className="text-sm" style={{ color: "#94a3b8" }}>{r.auxNote}</p>
              </Section>
            )}
          </div>
        );

      case "extracampo":
        return (
          <div className="space-y-4">
            {(r.extraComportamento || r.extraAttitudine) && (
              <Section title="Rating Extra Campo">
                <div className="space-y-3">
                  <RatingBar label="Comportamento" value={r.extraComportamento} />
                  <RatingBar label="Attitudine al lavoro" value={r.extraAttitudine} />
                  <RatingBar label="Gestione media" value={r.extraGestioneMedia} />
                  <RatingBar label="Disponibilità" value={r.extraDisponibilita} />
                </div>
              </Section>
            )}
            {r.extraPuntiDeboliCaratteriali && (
              <Section title="Punti Deboli Caratteriali">
                <p className="text-sm" style={{ color: "#94a3b8" }}>{r.extraPuntiDeboliCaratteriali}</p>
              </Section>
            )}
            {r.extraNote && (
              <Section title="Note Extra Campo">
                <p className="text-sm" style={{ color: "#94a3b8" }}>{r.extraNote}</p>
              </Section>
            )}
          </div>
        );

      case "famiglia":
        return (
          <div className="space-y-4">
            <Section title="Ambiente Familiare">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <Info label="Ambiente" value={r.famigliaAmbiente} />
                <Info label="Chi decide" value={r.famigliaChiDecide} />
                <Info label="Nome padre" value={r.famigliaNomePadre} />
                <Info label="Nome madre" value={r.famigliaNomeMadre} />
                <Info label="N° fratelli/sorelle" value={r.famigliaNumFratelli} />
                <Info label="Tel. famiglia" value={r.famigliaTel} />
              </div>
              {r.famigliaContesto && (
                <div className="mt-4">
                  <p className="text-xs uppercase tracking-widest mb-2" style={{ color: "#475569" }}>Contesto familiare</p>
                  <p className="text-sm" style={{ color: "#94a3b8" }}>{r.famigliaContesto}</p>
                </div>
              )}
              {r.famigliaNote && (
                <div className="mt-4">
                  <p className="text-xs uppercase tracking-widest mb-2" style={{ color: "#475569" }}>Note</p>
                  <p className="text-sm" style={{ color: "#94a3b8" }}>{r.famigliaNote}</p>
                </div>
              )}
            </Section>
            {(r.agenteNome || r.agenteTel || r.agenteEmail) && (
              <Section title="Agente">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Info label="Nome" value={r.agenteNome} />
                  <Info label="Telefono" value={r.agenteTel} />
                  <Info label="Email" value={r.agenteEmail} />
                </div>
              </Section>
            )}
          </div>
        );

      case "infortuni":
        return (
          <div className="space-y-4">
            {infortuni.length === 0 ? (
              <div className="text-center py-12" style={{ color: "#475569" }}>Nessun infortunio registrato</div>
            ) : (
              <Section title={`Storico Infortuni (${infortuni.length})`}>
                <div className="space-y-3">
                  {infortuni.map((inf: any, i: number) => (
                    <div key={i} className="p-4 rounded-xl" style={{ background: "#0a0a0f", border: "1px solid #252532" }}>
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <AlertTriangle size={14} style={{ color: inf.gravita === "grave" ? "#ef4444" : inf.gravita === "moderata" ? "#fb923c" : "#a3e635" }} />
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
                        {inf.recupero_gg && <span className="text-xs" style={{ color: "#475569" }}>{inf.recupero_gg} gg recupero</span>}
                        {inf.data && <span className="text-xs" style={{ color: "#475569" }}>{inf.data}</span>}
                      </div>
                      {inf.note && <p className="text-xs mt-1" style={{ color: "#94a3b8" }}>{inf.note}</p>}
                    </div>
                  ))}
                </div>
              </Section>
            )}
          </div>
        );

      case "trattativa":
        return (
          <div className="space-y-4">
            <Section title="Stato Trattativa">
              <div className="flex items-center gap-3 flex-wrap">
                {r.trattativaStato && (
                  <span
                    className="px-4 py-2 rounded-xl font-bold text-base"
                    style={{
                      background: (TRATTATIVA_COLORS[r.trattativaStato] || "#475569") + "22",
                      color: TRATTATIVA_COLORS[r.trattativaStato] || "#475569",
                      border: `1px solid ${(TRATTATIVA_COLORS[r.trattativaStato] || "#475569")}44`,
                    }}
                  >
                    {TRATTATIVA_LABELS[r.trattativaStato]}
                  </span>
                )}
              </div>
              {r.trattativaNote && (
                <div className="mt-4">
                  <p className="text-xs uppercase tracking-widest mb-2" style={{ color: "#475569" }}>Note</p>
                  <p className="text-sm" style={{ color: "#94a3b8" }}>{r.trattativaNote}</p>
                </div>
              )}
            </Section>
            {(r.agenteNome || r.agenteTel || r.famigliaTel) && (
              <Section title="Contatti">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Info label="Agente" value={r.agenteNome} />
                  <Info label="Tel. agente" value={r.agenteTel} />
                  <Info label="Email agente" value={r.agenteEmail} />
                  <Info label="Tel. famiglia" value={r.famigliaTel} />
                </div>
              </Section>
            )}
          </div>
        );

      case "media":
        return (
          <div className="space-y-4">
            {mediaUploads.length > 0 && (
              <Section title={`File Caricati (${mediaUploads.length})`}>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {mediaUploads.map((u: any, i: number) => (
                    <div key={i} className="rounded-xl overflow-hidden" style={{ border: "1px solid #252532" }}>
                      {u.tipo === "foto" ? (
                        <img src={u.url} alt={u.caption} className="w-full h-32 object-cover" />
                      ) : (
                        <div className="h-32 flex items-center justify-center" style={{ background: "#1a1a24" }}>
                          <span className="text-xs text-center px-2" style={{ color: "#94a3b8" }}>{u.caption}</span>
                        </div>
                      )}
                      {u.caption && (
                        <p className="text-xs p-2" style={{ color: "#475569" }}>{u.caption}</p>
                      )}
                    </div>
                  ))}
                </div>
              </Section>
            )}
            {mediaLinks.length > 0 && (
              <Section title={`Link Video (${mediaLinks.length})`}>
                <div className="space-y-2">
                  {mediaLinks.map((l: any, i: number) => (
                    <a
                      key={i}
                      href={l.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-3 p-3 rounded-xl transition-colors"
                      style={{ background: "#0a0a0f", border: "1px solid #252532" }}
                      onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.borderColor = "#06b6d4")}
                      onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.borderColor = "#252532")}
                    >
                      <ExternalLink size={14} style={{ color: "#06b6d4", flexShrink: 0 }} />
                      <span className="flex-1 text-sm truncate" style={{ color: "#06b6d4" }}>{l.caption || l.url}</span>
                      <span className="text-xs" style={{ color: "#475569" }}>{l.piattaforma}</span>
                    </a>
                  ))}
                </div>
              </Section>
            )}
            {mediaUploads.length === 0 && mediaLinks.length === 0 && (
              <div className="text-center py-12" style={{ color: "#475569" }}>Nessun media caricato</div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Layout>
      {/* Header */}
      <div className="flex items-start justify-between mb-6 gap-3">
        <div className="flex items-start gap-3">
          <Link href="/reports" className="p-2 rounded-xl mt-1" style={{ color: "#94a3b8" }}>
            <ChevronLeft size={20} />
          </Link>
          <div>
            <p className="text-xs font-mono" style={{ color: "#a3e635", letterSpacing: "0.1em" }}>REPORT SCOUTING</p>
            <h1
              className="text-3xl font-bold tracking-wider"
              style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}
            >
              {p ? `${p.firstName} ${p.lastName}` : "—"}
            </h1>
            {p && (
              <p className="text-sm mt-1" style={{ color: "#94a3b8" }}>
                {p.primaryPosition} · {p.currentClub || "n/d"} · {r.reportDate}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* PDF download button */}
          <button
            onClick={downloadPDF}
            disabled={exportingPdf}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm transition-all"
            style={{ background: "#1a1a24", border: "1px solid #252532", color: exportingPdf ? "#475569" : "#94a3b8" }}
          >
            <Download size={13} />
            <span className="hidden sm:inline">{exportingPdf ? "Export..." : "PDF"}</span>
          </button>
          {/* Share button */}
          <button
            onClick={() => {
              setShareOpen((o) => !o);
              if (!shareEnabled && !shareToken) enableShareMutation.mutate();
            }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm transition-all"
            style={{
              background: shareEnabled ? "#a3e63522" : "#1a1a24",
              border: `1px solid ${shareEnabled ? "#a3e63544" : "#252532"}`,
              color: shareEnabled ? "#a3e635" : "#94a3b8",
            }}
          >
            <Share2 size={13} />
            <span className="hidden sm:inline">{shareEnabled ? "Condiviso" : "Condividi"}</span>
          </button>

          <Link
            href={`/reports/new?edit=${params.id}`}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm"
            style={{ background: "#1a1a24", border: "1px solid #252532", color: "#94a3b8" }}
          >
            <Edit2 size={13} /> Modifica
          </Link>
          {!confirmDelete ? (
            <button
              onClick={() => setConfirmDelete(true)}
              className="p-2 rounded-xl"
              style={{ background: "#1a1a24", border: "1px solid #252532", color: "#475569" }}
            >
              <Trash2 size={14} />
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => deleteMutation.mutate()}
                className="px-3 py-2 rounded-xl text-xs font-bold"
                style={{ background: "#ef4444", color: "#fff" }}
              >
                {deleteMutation.isPending ? "..." : "Elimina"}
              </button>
              <button onClick={() => setConfirmDelete(false)} className="p-2 rounded-xl" style={{ background: "#1a1a24", color: "#94a3b8" }}>
                <X size={14} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Share panel */}
      {shareOpen && (
        <div className="mb-6 p-4 rounded-2xl" style={{ background: "#12121a", border: "1px solid #252532" }}>
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-bold uppercase tracking-widest" style={{ color: "#a3e635", fontFamily: "'Barlow Condensed', sans-serif" }}>
              Condivisione Report
            </p>
            <button onClick={() => setShareOpen(false)} style={{ color: "#475569" }}><X size={14} /></button>
          </div>

          {enableShareMutation.isPending ? (
            <p className="text-sm" style={{ color: "#475569" }}>Generazione link...</p>
          ) : shareUrl ? (
            <>
              <p className="text-xs mb-3" style={{ color: "#94a3b8" }}>
                Chiunque con questo link può visualizzare il report (senza login).
              </p>
              <div className="flex gap-2 mb-3">
                <input
                  readOnly
                  value={shareUrl}
                  className="flex-1 px-3 py-2 rounded-xl text-xs font-mono"
                  style={{ background: "#0a0a0f", border: "1px solid #252532", color: "#94a3b8" }}
                  onFocus={(e) => e.target.select()}
                />
                <button
                  onClick={copyLink}
                  className="px-3 py-2 rounded-xl text-sm flex items-center gap-1.5 transition-all"
                  style={{
                    background: copied ? "#a3e63522" : "#1a1a24",
                    border: `1px solid ${copied ? "#a3e63544" : "#252532"}`,
                    color: copied ? "#a3e635" : "#94a3b8",
                  }}
                >
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copied ? "Copiato!" : "Copia"}</span>
                </button>
                {navigator.share && (
                  <button
                    onClick={nativeShare}
                    className="px-3 py-2 rounded-xl text-sm"
                    style={{ background: "#1a1a24", border: "1px solid #252532", color: "#94a3b8" }}
                  >
                    <Share2 size={13} />
                  </button>
                )}
              </div>
              <button
                onClick={() => disableShareMutation.mutate()}
                disabled={disableShareMutation.isPending}
                className="flex items-center gap-1.5 text-xs"
                style={{ color: "#475569" }}
              >
                <EyeOff size={12} />
                {disableShareMutation.isPending ? "Disabilitazione..." : "Disabilita link"}
              </button>
            </>
          ) : (
            <p className="text-sm" style={{ color: "#ef4444" }}>Errore nella generazione del link</p>
          )}
        </div>
      )}

      {/* Tabs */}
      <div className="mb-6 overflow-x-auto">
        <div className="flex gap-1 min-w-max pb-1">
          {TABS.map((tab) => (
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

      <div ref={reportRef}>
        {renderTab()}
      </div>
    </Layout>
  );
}
