/**
 * ScoutID — DEMO MODE
 * Pagina pubblica, no auth, dati seed statici, read-only.
 * Navigazione interna: Lista → Profilo → Report → Watchlist → Confronto → Mappa
 */
import { useState, useEffect, useRef } from "react";
import { Link } from "wouter";

// ─── PALETTE ─────────────────────────────────────────────────────────────────
const C = {
  bg: "#07070e",
  card: "#0f0f1a",
  border: "#1e1e2e",
  lime: "#a3e635",
  cyan: "#06b6d4",
  orange: "#fb923c",
  purple: "#a855f7",
  red: "#ef4444",
  muted: "#475569",
  text: "#f8fafc",
  sub: "#94a3b8",
};

// ─── SEED DATA ────────────────────────────────────────────────────────────────
// ─── SEED DATA ────────────────────────────────────────────────────────────────
// Giocatori reali Serie B / Serie C — stagione 2025/26
const PLAYERS = [
  {
    id: "p1",
    firstName: "Mattia", lastName: "Liberali",
    photoFile: "liberali.jpg",
    dob: "2007-04-06", nationality: "Italia",
    primaryPosition: "CAM", foot: "S",
    currentClub: "Catanzaro", league: "Serie B",
    height: 176, weight: 68,
    overallRating: 7.8, resilience: 9.2,
    marketValue: 5000000, contractExpiry: "2028-06-30",
    techScore: 8.0, tactScore: 7.5, mentScore: 7.6, cogScore: 8.0,
    techPrimoControllo: 8.2, techPassaggioCorto: 7.8, techPassaggioLungo: 7.0,
    techDribbling: 8.5, techTiro: 7.8, techCross: 7.0,
    techColpoTesta: 5.5, techPiedeDebole: 7.2,
    tactPosizionamento: 8.0, tactLetturaGioco: 7.8, tactPressing: 7.2,
    tactTransizioni: 8.2, tactMovimentoSenzaPalla: 8.4, tactFaseDifensiva: 6.0,
    mentLeadership: 7.2, mentAggressivita: 7.0, mentConcentrazione: 7.8,
    mentGestionePressione: 7.5, mentDeterminazione: 8.0, mentCoraggio: 7.8,
    motVelocita10m: 1.61, motVelocita30m: 3.72, motSaltoVerticale: 51, motYoyoLevel: 17.8,
    bio: "Trequartista classe 2007, in prestito dall'Inter a Catanzaro. 17 gol in 35 presenze nella Serie B 2024/25 — miglior giovane del campionato. Piede mancino naturale, gioca tra le linee con libertà totale. Valore mercato stimato 5M€. Atteso in Serie A nella stagione 2026/27.",
    tags: ["Taglio interno", "Terzo uomo", "Smarcamento"],
    watchlist: true, watchPriority: "high",
  },
  {
    id: "p2",
    firstName: "Christian", lastName: "Comotto",
    photoFile: "comotto.jpg",
    dob: "2008-01-15", nationality: "Italia",
    primaryPosition: "CB", foot: "D",
    currentClub: "Spezia", league: "Serie B",
    height: 185, weight: 78,
    overallRating: 7.2, resilience: 8.8,
    marketValue: 2000000, contractExpiry: "2027-06-30",
    techScore: 7.0, tactScore: 7.4, mentScore: 7.5, cogScore: 7.2,
    techPrimoControllo: 7.2, techPassaggioCorto: 7.0, techPassaggioLungo: 7.5,
    techDribbling: 5.8, techTiro: 5.0, techCross: 5.5,
    techColpoTesta: 8.0, techPiedeDebole: 6.5,
    tactPosizionamento: 7.6, tactLetturaGioco: 7.4, tactPressing: 7.0,
    tactTransizioni: 7.0, tactMovimentoSenzaPalla: 6.2, tactFaseDifensiva: 7.8,
    mentLeadership: 7.4, mentAggressivita: 7.8, mentConcentrazione: 7.5,
    mentGestionePressione: 7.2, mentDeterminazione: 7.8, mentCoraggio: 8.0,
    motVelocita10m: 1.68, motVelocita30m: 3.90, motSaltoVerticale: 66, motYoyoLevel: 17.2,
    bio: "Difensore centrale classe 2008, di proprietà del Milan in prestito allo Spezia. Giocatore più giovane schierato in Serie B 2025/26. Fisicamente dominante per la sua età, ottimo nel gioco aereo e nel duello diretto. Da monitorare con attenzione.",
    tags: ["Copertura", "Uscita palla"],
    watchlist: true, watchPriority: "high",
  },
  {
    id: "p3",
    firstName: "Raphael", lastName: "Kofler",
    photoFile: "kofler.jpg",
    dob: "2005-02-20", nationality: "Italia",
    primaryPosition: "CM", foot: "D",
    currentClub: "Südtirol", league: "Serie B",
    height: 180, weight: 74,
    overallRating: 7.4, resilience: 8.6,
    marketValue: 2500000, contractExpiry: "2027-06-30",
    techScore: 7.2, tactScore: 7.8, mentScore: 7.4, cogScore: 7.6,
    techPrimoControllo: 7.4, techPassaggioCorto: 7.8, techPassaggioLungo: 7.5,
    techDribbling: 7.0, techTiro: 6.8, techCross: 7.0,
    techColpoTesta: 6.5, techPiedeDebole: 6.2,
    tactPosizionamento: 8.0, tactLetturaGioco: 7.8, tactPressing: 7.6,
    tactTransizioni: 7.5, tactMovimentoSenzaPalla: 7.2, tactFaseDifensiva: 7.4,
    mentLeadership: 7.2, mentAggressivita: 7.5, mentConcentrazione: 7.6,
    mentGestionePressione: 7.4, mentDeterminazione: 7.8, mentCoraggio: 7.5,
    motVelocita10m: 1.66, motVelocita30m: 3.85, motSaltoVerticale: 58, motYoyoLevel: 18.2,
    bio: "Mezzala classe 2005 del Südtirol, uno dei profili tecnici più completi della B. Eccellente nella copertura e nella distribuzione. Ha attirato l'interesse di diversi club di Serie A. Bilinguismo italiano-tedesco, mentalità solida.",
    tags: ["Pressing alto", "Rotazione", "Copertura"],
    watchlist: true, watchPriority: "medium",
  },
  {
    id: "p4",
    firstName: "Matteo", lastName: "Dagasso",
    photoFile: "dagasso.jpg",
    dob: "2004-10-08", nationality: "Italia",
    primaryPosition: "LW", foot: "D",
    currentClub: "Venezia", league: "Serie B",
    height: 177, weight: 70,
    overallRating: 7.1, resilience: 8.4,
    marketValue: 1800000, contractExpiry: "2028-06-30",
    techScore: 7.5, tactScore: 6.8, mentScore: 7.0, cogScore: 7.0,
    techPrimoControllo: 7.8, techPassaggioCorto: 7.2, techPassaggioLungo: 6.5,
    techDribbling: 8.2, techTiro: 7.0, techCross: 7.4,
    techColpoTesta: 5.5, techPiedeDebole: 7.5,
    tactPosizionamento: 7.0, tactLetturaGioco: 6.8, tactPressing: 7.0,
    tactTransizioni: 7.5, tactMovimentoSenzaPalla: 7.8, tactFaseDifensiva: 5.8,
    mentLeadership: 6.5, mentAggressivita: 7.2, mentConcentrazione: 6.8,
    mentGestionePressione: 6.6, mentDeterminazione: 7.4, mentCoraggio: 7.2,
    motVelocita10m: 1.58, motVelocita30m: 3.68, motSaltoVerticale: 52, motYoyoLevel: 17.0,
    bio: "Ala sinistra classe 2004 con piede invertito. Forte nel dribbling in velocità e nella sovrapposizione. Cresciuto nel vivaio della Juventus, ora al Venezia. Tra i più rapidi della categoria, da sviluppare nella fase difensiva.",
    tags: ["Taglio interno", "Sovrapposizione", "Corsa diagonale"],
    watchlist: false, watchPriority: "low",
  },
  {
    id: "p5",
    firstName: "Samuele", lastName: "Angori",
    photoFile: "angori.jpg",
    dob: "2003-04-28", nationality: "Italia",
    primaryPosition: "LB", foot: "S",
    currentClub: "Pisa", league: "Serie A",
    height: 180, weight: 73,
    overallRating: 7.6, resilience: 8.5,
    marketValue: 4000000, contractExpiry: "2029-06-30",
    techScore: 7.4, tactScore: 7.8, mentScore: 7.5, cogScore: 7.4,
    techPrimoControllo: 7.5, techPassaggioCorto: 7.6, techPassaggioLungo: 7.2,
    techDribbling: 7.8, techTiro: 6.5, techCross: 8.0,
    techColpoTesta: 6.5, techPiedeDebole: 6.0,
    tactPosizionamento: 7.8, tactLetturaGioco: 7.6, tactPressing: 8.0,
    tactTransizioni: 7.8, tactMovimentoSenzaPalla: 7.5, tactFaseDifensiva: 7.6,
    mentLeadership: 7.2, mentAggressivita: 7.8, mentConcentrazione: 7.5,
    mentGestionePressione: 7.4, mentDeterminazione: 7.8, mentCoraggio: 7.8,
    motVelocita10m: 1.60, motVelocita30m: 3.74, motSaltoVerticale: 56, motYoyoLevel: 18.5,
    bio: "Terzino sinistro classe 2003, uno dei migliori della Serie B 2024/25 con il Pisa promosso in A. Cross di alta qualità, ottimo nel pressing offensivo. Già nel radar di Roma e Lazio. Nazionale U21 italiana.",
    tags: ["Sovrapposizione", "Cross", "Pressing alto"],
    watchlist: true, watchPriority: "high",
  },
  {
    id: "p6",
    firstName: "Alessio", lastName: "Cacciamani",
    photoFile: "cacciamani.jpg",
    dob: "2007-03-22", nationality: "Italia",
    primaryPosition: "RW", foot: "D",
    currentClub: "Juve Stabia", league: "Serie B",
    height: 173, weight: 67,
    overallRating: 7.0, resilience: 8.5,
    marketValue: 1500000, contractExpiry: "2028-06-30",
    techScore: 7.6, tactScore: 6.8, mentScore: 7.0, cogScore: 7.2,
    techPrimoControllo: 7.8, techPassaggioCorto: 7.0, techPassaggioLungo: 6.5,
    techDribbling: 8.0, techTiro: 7.2, techCross: 7.5,
    techColpoTesta: 5.2, techPiedeDebole: 6.8,
    tactPosizionamento: 7.0, tactLetturaGioco: 6.8, tactPressing: 7.0,
    tactTransizioni: 7.5, tactMovimentoSenzaPalla: 7.8, tactFaseDifensiva: 5.5,
    mentLeadership: 6.5, mentAggressivita: 7.2, mentConcentrazione: 7.0,
    mentGestionePressione: 6.8, mentDeterminazione: 7.5, mentCoraggio: 7.4,
    motVelocita10m: 1.57, motVelocita30m: 3.65, motSaltoVerticale: 50, motYoyoLevel: 16.8,
    bio: "Esterno destro classe 2007 di proprietà del Torino, in prestito alla Juve Stabia. 18 anni, tra i più giovani titolari della B. Veloce, tecnico, ottimo nell'uno contro uno. Il Torino ha grandi aspettative su di lui.",
    tags: ["Taglio interno", "Smarcamento", "Corsa diagonale"],
    watchlist: false, watchPriority: "low",
  },
  {
    id: "p7",
    firstName: "Lorenzo", lastName: "Palmisani",
    photoFile: "palmisani.jpg",
    dob: "2004-01-23", nationality: "Italia",
    primaryPosition: "GK", foot: "D",
    currentClub: "Frosinone", league: "Serie B",
    height: 192, weight: 86,
    overallRating: 7.5, resilience: 8.6,
    marketValue: 2000000, contractExpiry: "2028-06-30",
    techScore: 7.2, tactScore: 7.6, mentScore: 7.8, cogScore: 7.5,
    techPrimoControllo: 7.0, techPassaggioCorto: 7.5, techPassaggioLungo: 7.8,
    techDribbling: 5.0, techTiro: 5.0, techCross: 5.0,
    techColpoTesta: 7.0, techPiedeDebole: 7.2,
    tactPosizionamento: 8.0, tactLetturaGioco: 7.8, tactPressing: 5.5,
    tactTransizioni: 7.0, tactMovimentoSenzaPalla: 6.5, tactFaseDifensiva: 8.0,
    mentLeadership: 8.0, mentAggressivita: 7.0, mentConcentrazione: 8.0,
    mentGestionePressione: 7.8, mentDeterminazione: 8.0, mentCoraggio: 8.2,
    motVelocita10m: 1.76, motVelocita30m: 4.10, motSaltoVerticale: 72, motYoyoLevel: 16.5,
    bio: "Portiere classe 2004, miglior portiere della Serie B 2025/26. Convocato in Nazionale U21 italiana. Ottimi piedi, leader in area. Figlio dell'ex portiere Marco Palmisani. Di proprietà del Frosinone, seguito da diversi club di A.",
    tags: ["Uscita palla"],
    watchlist: true, watchPriority: "medium",
  },
  {
    id: "p8",
    firstName: "Luka", lastName: "Topalović",
    photoFile: "topalovic.jpg",
    dob: "2006-02-23", nationality: "Slovenia",
    primaryPosition: "CAM", foot: "D",
    currentClub: "Inter U23", league: "Serie C",
    height: 187, weight: 78,
    overallRating: 7.2, resilience: 8.8,
    marketValue: 2800000, contractExpiry: "2029-06-30",
    techScore: 7.4, tactScore: 7.2, mentScore: 7.5, cogScore: 7.6,
    techPrimoControllo: 7.5, techPassaggioCorto: 7.6, techPassaggioLungo: 7.0,
    techDribbling: 7.8, techTiro: 7.5, techCross: 6.8,
    techColpoTesta: 7.0, techPiedeDebole: 6.5,
    tactPosizionamento: 7.5, tactLetturaGioco: 7.4, tactPressing: 7.0,
    tactTransizioni: 7.6, tactMovimentoSenzaPalla: 8.0, tactFaseDifensiva: 6.2,
    mentLeadership: 7.2, mentAggressivita: 7.0, mentConcentrazione: 7.6,
    mentGestionePressione: 7.4, mentDeterminazione: 8.0, mentCoraggio: 7.8,
    motVelocita10m: 1.63, motVelocita30m: 3.80, motSaltoVerticale: 60, motYoyoLevel: 17.5,
    bio: "Trequartista sloveno classe 2006 dell'Inter. Protagonista assoluto della Serie C Girone A 2025/26: 11 gol e 7 assist in 28 partite. Contratto lungo con l'Inter, già convocato nella Nazionale maggiore slovena. Prospetto da tenere in osservazione prioritaria.",
    tags: ["Taglio interno", "Terzo uomo", "Smarcamento"],
    watchlist: true, watchPriority: "high",
  },
  {
    id: "p9",
    firstName: "David", lastName: "Puczka",
    photoFile: "puczka.jpg",
    dob: "2005-01-26", nationality: "Austria",
    primaryPosition: "LB", foot: "S",
    currentClub: "Juventus Next Gen", league: "Serie C",
    height: 183, weight: 77,
    overallRating: 7.3, resilience: 8.4,
    marketValue: 2000000, contractExpiry: "2027-06-30",
    techScore: 7.2, tactScore: 7.4, mentScore: 7.2, cogScore: 7.0,
    techPrimoControllo: 7.4, techPassaggioCorto: 7.5, techPassaggioLungo: 7.0,
    techDribbling: 7.8, techTiro: 7.5, techCross: 7.8,
    techColpoTesta: 6.5, techPiedeDebole: 6.0,
    tactPosizionamento: 7.5, tactLetturaGioco: 7.2, tactPressing: 7.5,
    tactTransizioni: 7.4, tactMovimentoSenzaPalla: 7.6, tactFaseDifensiva: 7.2,
    mentLeadership: 7.0, mentAggressivita: 7.5, mentConcentrazione: 7.2,
    mentGestionePressione: 7.0, mentDeterminazione: 7.5, mentCoraggio: 7.4,
    motVelocita10m: 1.62, motVelocita30m: 3.79, motSaltoVerticale: 57, motYoyoLevel: 17.8,
    bio: "Terzino sinistro austriaco classe 2005, miglior giocatore della Juventus Next Gen in Serie C 2025/26. 10 gol e 5 assist in 34 presenze — numeri straordinari per un difensore. Nazionale U21 Austria. Richiesto in prestito da 3 club di Serie B per gennaio.",
    tags: ["Sovrapposizione", "Cross", "Corsa diagonale"],
    watchlist: false, watchPriority: "low",
  },
];

const REPORTS = [
  {
    id: "r1",
    playerId: "p1",
    date: "2025-11-15",
    match: "Catanzaro vs Palermo",
    venue: "Stadio Nicola Ceravolo, Catanzaro",
    competition: "Serie B",
    recommendation: "da_prendere",
    overallRating: 8.2,
    notes: "Prestazione straordinaria. Liberali ha illuminato la trequarti sin dal fischio iniziale, con movimenti tra le linee impossibili da contenere. Gol su punizione al 34' e assist per il 2-0. Visione di gioco fuori categoria. Uno dei talenti più cristallini visti in B negli ultimi 10 anni.",
    techScore: 8.5, tactScore: 8.0, mentScore: 7.8, cogScore: 8.2,
    movRipetuti: ["Taglio interno", "Terzo uomo"],
    positivi: "Gol, assist, dribbling riusciti 7/8, visione di gioco, pressing sul portiere",
    negativi: "Calo fisico negli ultimi 15', recupero palla da migliorare",
    shareToken: "demo-share-r1",
  },
  {
    id: "r2",
    playerId: "p8",
    date: "2025-11-22",
    match: "Inter U23 vs Virtus Verona",
    venue: "Suning Training Center, Appiano Gentile",
    competition: "Serie C Girone A",
    recommendation: "da_prendere",
    overallRating: 8.0,
    notes: "Topalović dominante. Gol nel primo tempo con conclusione da fuori area, assist per il 3-0. Si muove con libertà tra le linee come un giocatore di categoria superiore. Fisicamente già pronto per la B, mentalità da top player.",
    techScore: 7.8, tactScore: 7.8, mentScore: 8.0, cogScore: 8.0,
    movRipetuti: ["Terzo uomo", "Smarcamento"],
    positivi: "Gol, assist, visione periferica, pressing organizzato, leadership",
    negativi: "Tende a lavorare solo con il piede destro in situazioni di pressione",
    shareToken: "demo-share-r2",
  },
  {
    id: "r3",
    playerId: "p5",
    date: "2025-10-28",
    match: "Pisa vs Sassuolo",
    venue: "Arena Garibaldi, Pisa",
    competition: "Serie A",
    recommendation: "da_rivedere",
    overallRating: 7.4,
    notes: "Angori ha confermato il livello visto in B. Cross preciso per tutto il match, sovrapposizioni continue sulla fascia sinistra. Già adattato alla Serie A. Da rivedere contro avversari più fisici per valutare tenuta difensiva.",
    techScore: 7.5, tactScore: 7.6, mentScore: 7.2, cogScore: 7.4,
    movRipetuti: ["Sovrapposizione", "Cross"],
    positivi: "Cross, inserimenti, pressing, duelli vinti 6/9",
    negativi: "In difficoltà su alcune uscite alte, da migliorare il colpo di testa",
    shareToken: "demo-share-r3",
  },
];

const MATCHES = [
  { id: "m1", date: "2025-11-15", homeTeam: "Catanzaro", awayTeam: "Palermo", homeScore: 2, awayScore: 0, venue: "Catanzaro", competition: "Serie B" },
  { id: "m2", date: "2025-11-22", homeTeam: "Inter U23", awayTeam: "Virtus Verona", homeScore: 3, awayScore: 0, venue: "Appiano Gentile", competition: "Serie C" },
  { id: "m3", date: "2025-10-28", homeTeam: "Pisa", awayTeam: "Sassuolo", homeScore: 1, awayScore: 1, venue: "Pisa", competition: "Serie A" },
  { id: "m4", date: "2025-11-08", homeTeam: "Spezia", awayTeam: "Sampdoria", homeScore: 2, awayScore: 1, venue: "La Spezia", competition: "Serie B" },
  { id: "m5", date: "2025-10-19", homeTeam: "Frosinone", awayTeam: "Bari", homeScore: 1, awayScore: 0, venue: "Frosinone", competition: "Serie B" },
];

// ─── UTILS ────────────────────────────────────────────────────────────────────
function calcAge(dob: string) {
  const b = new Date(dob);
  const n = new Date();
  return n.getFullYear() - b.getFullYear() -
    (n < new Date(n.getFullYear(), b.getMonth(), b.getDate()) ? 1 : 0);
}

function getRaeDemo(dob: string) {
  const month = new Date(dob).getMonth();
  const q = month < 3 ? 1 : month < 6 ? 2 : month < 9 ? 3 : 4;
  const data: Record<number, { short: string; color: string; tip: string }> = {
    1: { short: "Q1", color: "#22c55e", tip: "Trimestre favorevole" },
    2: { short: "Q2", color: "#a3e635", tip: "Lieve vantaggio" },
    3: { short: "Q3", color: "#f59e0b", tip: "Lieve svantaggio — margine di crescita" },
    4: { short: "Q4", color: "#ef4444", tip: "Trimestre sfavorevole — alto margine di crescita" },
  };
  return { quarter: q, ...data[q] };
}

function RaeBadge({ dob }: { dob: string }) {
  const rae = getRaeDemo(dob);
  return (
    <span title={`RAE — ${rae.tip}`} style={{
      display: "inline-flex", alignItems: "center", gap: 4,
      background: "#1a1a24", border: `1px solid ${rae.color}44`,
      borderRadius: 20, padding: "2px 8px", fontSize: 11, fontWeight: 700,
      color: rae.color, cursor: "help",
    }}>
      <span style={{ display: "flex", gap: 2 }}>
        {[1,2,3,4].map((q) => (
          <span key={q} style={{
            display: "inline-block", width: 4, height: q === rae.quarter ? 10 : 6,
            borderRadius: 1.5, background: q === rae.quarter ? rae.color : "#252532",
          }} />
        ))}
      </span>
      {rae.short}
    </span>
  );
}

function posColor(pos: string) {
  if (pos === "GK") return C.orange;
  if (["CB", "RB", "LB"].includes(pos)) return "#3b82f6";
  if (["CDM", "CM", "CAM"].includes(pos)) return C.purple;
  return C.lime;
}

function ratingColor(v: number) {
  return v >= 8 ? C.lime : v >= 7 ? "#86efac" : v >= 5.5 ? "#fbbf24" : C.orange;
}

function fmv(v: number) {
  if (v >= 1_000_000) return `€${(v / 1_000_000).toFixed(1)}M`;
  if (v >= 1_000) return `€${(v / 1_000).toFixed(0)}K`;
  return `€${v}`;
}

function recStyle(r: string) {
  const m: Record<string, { bg: string; color: string; label: string }> = {
    da_prendere: { bg: "#a3e63522", color: C.lime, label: "DA PRENDERE" },
    da_rivedere: { bg: "#06b6d422", color: C.cyan, label: "DA RIVEDERE" },
    da_rivedere_prospettiva: { bg: "#8b5cf622", color: "#8b5cf6", label: "DA RIVEDERE IN PROSPETTIVA" },
    da_non_prendere: { bg: "#ef444422", color: C.red, label: "DA NON PRENDERE" },
    // legacy
    firma: { bg: "#a3e63522", color: C.lime, label: "FIRMA" },
    segui: { bg: "#06b6d422", color: C.cyan, label: "SEGUI" },
    scarta: { bg: "#ef444422", color: C.red, label: "SCARTA" },
    rivaluta: { bg: "#fb923c22", color: C.orange, label: "RIVALUTA" },
  };
  return m[r] || { bg: "#ffffff11", color: C.sub, label: r.toUpperCase() };
}

// ─── COMPONENTS ───────────────────────────────────────────────────────────────

function Logo() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <svg width="26" height="30" viewBox="0 0 40 44" fill="none">
        <path d="M20 2L4 8V22C4 31.4 11.2 40.2 20 42C28.8 40.2 36 31.4 36 22V8L20 2Z"
          fill="#0d0d1a" stroke={C.lime} strokeWidth="1.5" />
        <text x="20" y="27" textAnchor="middle" fontFamily="'Barlow Condensed',sans-serif"
          fontWeight="700" fontSize="13" fill={C.lime} letterSpacing="-0.5">T</text>
      </svg>
      <div style={{ lineHeight: 1 }}>
        <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700, fontSize: 15, color: C.text, letterSpacing: "0.1em" }}>
          T-SCOUT<span style={{ color: C.lime }}>ID</span>
        </div>
        <div style={{ fontFamily: "monospace", fontSize: 7, color: "#334155", letterSpacing: "0.18em" }}>SCOUTING PLATFORM</div>
      </div>
    </div>
  );
}

function DemoBanner() {
  return (
    <div style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 9999,
      background: `linear-gradient(90deg, ${C.lime}22, ${C.lime}44, ${C.lime}22)`,
      borderBottom: `1px solid ${C.lime}66`,
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: "6px 16px", gap: 12,
    }}>
      <span style={{ fontFamily: "monospace", fontSize: 11, color: C.lime, letterSpacing: "0.2em", fontWeight: 700 }}>
        ◉ MODALITÀ DEMO
      </span>
      <span style={{ color: C.sub, fontSize: 11 }}>
        Dati di esempio — Nessuna modifica salvata
      </span>
      <Link href="/" style={{ marginLeft: "auto", fontSize: 11, color: C.lime, textDecoration: "none", fontFamily: "monospace" }}>
        Accedi →
      </Link>
    </div>
  );
}

function Tab({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} style={{
      padding: "8px 16px",
      background: active ? C.lime : "transparent",
      color: active ? "#000" : C.sub,
      border: "none",
      borderRadius: 8,
      fontFamily: "'Barlow Condensed',sans-serif",
      fontWeight: 700,
      fontSize: 13,
      letterSpacing: "0.08em",
      cursor: "pointer",
      transition: "all 0.15s",
    }}>{label}</button>
  );
}

function StatBar({ label, value }: { label: string; value?: number | null }) {
  if (!value) return null;
  const color = ratingColor(value);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
      <span style={{ color: C.sub, fontSize: 12, width: 180, flexShrink: 0 }}>{label}</span>
      <div style={{ flex: 1, height: 4, background: "#1e1e2e", borderRadius: 2 }}>
        <div style={{ width: `${(value / 10) * 100}%`, height: "100%", background: color, borderRadius: 2 }} />
      </div>
      <span style={{ color, fontFamily: "monospace", fontSize: 12, fontWeight: 700, width: 28, textAlign: "right" }}>
        {value.toFixed(1)}
      </span>
    </div>
  );
}

function RadarChart({ scores }: { scores: Array<{ label: string; value: number; color: string }> }) {
  const n = scores.length;
  const size = 220;
  const cx = size / 2, cy = size / 2, r = 82;
  const angle = (i: number) => (Math.PI * 2 * i) / n - Math.PI / 2;
  const pt = (i: number, rr: number) => ({
    x: cx + rr * Math.cos(angle(i)),
    y: cy + rr * Math.sin(angle(i)),
  });
  const gridLevels = [2, 4, 6, 8, 10];
  const dataPath = scores.map((s, i) => {
    const p = pt(i, (s.value / 10) * r);
    return `${i === 0 ? "M" : "L"}${p.x},${p.y}`;
  }).join(" ") + "Z";

  return (
    <svg width={size} height={size} style={{ display: "block", margin: "0 auto" }}>
      {gridLevels.map((lvl) => (
        <polygon key={lvl}
          points={scores.map((_, i) => { const p = pt(i, (lvl / 10) * r); return `${p.x},${p.y}`; }).join(" ")}
          fill="none" stroke={C.border} strokeWidth="1" />
      ))}
      {scores.map((_, i) => {
        const outer = pt(i, r);
        return <line key={i} x1={cx} y1={cy} x2={outer.x} y2={outer.y} stroke={C.border} strokeWidth="1" />;
      })}
      <path d={dataPath} fill={`${C.lime}22`} stroke={C.lime} strokeWidth="1.5" />
      {scores.map((s, i) => {
        const p = pt(i, (s.value / 10) * r);
        return <circle key={i} cx={p.x} cy={p.y} r={3} fill={C.lime} />;
      })}
      {scores.map((s, i) => {
        const lp = pt(i, r + 18);
        return (
          <text key={i} x={lp.x} y={lp.y} textAnchor="middle" dominantBaseline="middle"
            fill={C.sub} fontSize="9" fontFamily="'Barlow Condensed',sans-serif" fontWeight="700" letterSpacing="0.05em">
            {s.label}
          </text>
        );
      })}
    </svg>
  );
}

function Card({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div style={{
      background: C.card, border: `1px solid ${C.border}`, borderRadius: 14,
      padding: "20px", ...style
    }}>
      {children}
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700, fontSize: 11,
      color: C.muted, letterSpacing: "0.15em", marginBottom: 12,
      borderBottom: `1px solid ${C.border}`, paddingBottom: 8,
    }}>{children}</div>
  );
}

// ─── VIEWS ────────────────────────────────────────────────────────────────────

const POSITIONS_FILTER = ["", "GK", "CB", "RB", "LB", "CDM", "CM", "CAM", "LW", "RW", "ST"];

function PlayersView({ onSelect }: { onSelect: (id: string) => void }) {
  const [search, setSearch] = useState("");
  const [posF, setPosF] = useState("");
  const [isMobile, setIsMobile] = useState(() => typeof window !== "undefined" && window.innerWidth < 700);

  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 700);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);

  const filtered = PLAYERS.filter((p) => {
    const name = `${p.firstName} ${p.lastName}`.toLowerCase();
    if (search && !name.includes(search.toLowerCase()) && !p.currentClub.toLowerCase().includes(search.toLowerCase())) return false;
    if (posF && p.primaryPosition !== posF) return false;
    return true;
  });

  return (
    <div>
      {/* Filters */}
      <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
        <div style={{ position: "relative", flex: 1, minWidth: 180 }}>
          <input
            placeholder="Cerca per nome o club..."
            value={search} onChange={(e) => setSearch(e.target.value)}
            style={{
              width: "100%", padding: "10px 16px", background: C.card,
              border: `1px solid ${C.border}`, borderRadius: 10, color: C.text,
              fontSize: 13, outline: "none", boxSizing: "border-box",
            }}
          />
        </div>
        <select value={posF} onChange={(e) => setPosF(e.target.value)} style={{
          padding: "10px 14px", background: C.card, border: `1px solid ${C.border}`,
          borderRadius: 10, color: posF ? C.text : C.muted, fontSize: 13, outline: "none",
        }}>
          <option value="">Tutti i ruoli</option>
          {POSITIONS_FILTER.slice(1).map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>

      {isMobile ? (
        /* Mobile: card stack */
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {filtered.map((p) => {
            const age = calcAge(p.dob);
            const pc = posColor(p.primaryPosition);
            const rc = ratingColor(p.overallRating);
            return (
              <div key={p.id} onClick={() => onSelect(p.id)} style={{
                background: C.card, border: `1px solid ${C.border}`, borderRadius: 12,
                padding: "14px 16px", cursor: "pointer", transition: "border-color 0.15s",
              }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = C.lime + "66"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = C.border; }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
                  <PlayerAvatar id={p.id} firstName={p.firstName} lastName={p.lastName} size={44} pos={p.primaryPosition} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 15, color: C.text }}>{p.firstName} {p.lastName}</div>
                    <div style={{ fontSize: 12, color: C.muted }}>{p.nationality} · {p.currentClub}</div>
                  </div>
                  <span style={{
                    background: pc + "22", color: pc, fontFamily: "'Barlow Condensed',sans-serif",
                    fontWeight: 700, fontSize: 12, padding: "3px 10px", borderRadius: 6,
                    border: `1px solid ${pc}44`,
                  }}>{p.primaryPosition}</span>
                </div>
                <div style={{ display: "flex", gap: 10, fontSize: 12, alignItems: "center", flexWrap: "wrap" }}>
                  <span style={{ color: C.muted }}>{age} anni</span>
                  <RaeBadge dob={p.dob} />
                  <span style={{ color: C.muted }}>{p.league}</span>
                  <span style={{ marginLeft: "auto", display: "flex", gap: 12 }}>
                    <span>OVR <b style={{ color: rc, fontFamily: "monospace" }}>{p.overallRating.toFixed(1)}</b></span>
                    <span>RES <b style={{ color: C.cyan, fontFamily: "monospace" }}>{p.resilience.toFixed(1)}</b></span>
                    <span style={{ color: C.muted }}>{fmv(p.marketValue)}</span>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Desktop: table */
        <>
          <div style={{
            display: "grid", gridTemplateColumns: "2fr 50px 70px 1fr 1fr 55px 55px 80px",
            gap: 8, padding: "8px 16px",
            fontFamily: "'Barlow Condensed',sans-serif", fontSize: 10, color: C.muted,
            letterSpacing: "0.12em", borderBottom: `1px solid ${C.border}`, marginBottom: 4,
          }}>
            {["GIOCATORE", "ETÀ", "RUOLO", "CLUB", "LEGA", "OVR", "RES", "VALORE"].map((h) => (
              <span key={h}>{h}</span>
            ))}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {filtered.map((p) => {
              const age = calcAge(p.dob);
              const pc = posColor(p.primaryPosition);
              const rc = ratingColor(p.overallRating);
              return (
                <div key={p.id} onClick={() => onSelect(p.id)} style={{
                  display: "grid", gridTemplateColumns: "2fr 50px 70px 1fr 1fr 55px 55px 80px",
                  gap: 8, padding: "12px 16px",
                  background: C.card, border: `1px solid ${C.border}`, borderRadius: 10,
                  cursor: "pointer", transition: "all 0.15s", alignItems: "center",
                }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = C.lime + "66"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = C.border; }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <PlayerAvatar id={p.id} firstName={p.firstName} lastName={p.lastName} size={32} pos={p.primaryPosition} />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14, color: C.text }}>{p.firstName} {p.lastName}</div>
                      <div style={{ fontSize: 11, color: C.muted }}>{p.nationality}</div>
                    </div>
                  </div>
                  <span style={{ fontSize: 13, color: C.sub }}>{age}</span>
                  <span style={{
                    display: "inline-flex", alignItems: "center", justifyContent: "center",
                    background: pc + "22", color: pc, fontFamily: "'Barlow Condensed',sans-serif",
                    fontWeight: 700, fontSize: 11, padding: "2px 8px", borderRadius: 6,
                    border: `1px solid ${pc}44`,
                  }}>{p.primaryPosition}</span>
                  <span style={{ fontSize: 12, color: C.sub }}>{p.currentClub}</span>
                  <span style={{ fontSize: 12, color: C.muted }}>{p.league}</span>
                  <span style={{ fontFamily: "monospace", fontWeight: 700, fontSize: 14, color: rc }}>{p.overallRating.toFixed(1)}</span>
                  <span style={{ fontFamily: "monospace", fontWeight: 700, fontSize: 13, color: C.cyan }}>{p.resilience.toFixed(1)}</span>
                  <span style={{ fontSize: 12, color: C.muted }}>{fmv(p.marketValue)}</span>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

function PlayerDetailView({ id, onBack, onReport }: { id: string; onBack: () => void; onReport: (rid: string) => void }) {
  const [tab, setTab] = useState<"overview" | "scheda" | "report">("overview");
  const p = PLAYERS.find((x) => x.id === id);
  if (!p) return <div style={{ color: C.red }}>Giocatore non trovato</div>;

  const age = calcAge(p.dob);
  const pc = posColor(p.primaryPosition);
  const rc = ratingColor(p.overallRating);
  const reports = REPORTS.filter((r) => r.playerId === id);

  const radarScores = [
    { label: "TECHNICAL", value: p.techScore, color: C.lime },
    { label: "TACTICAL", value: p.tactScore, color: C.cyan },
    { label: "MENTAL", value: p.mentScore, color: C.orange },
    { label: "COGNITIVE", value: p.cogScore, color: C.purple },
    { label: "PHYSICAL", value: (p.motVelocita10m ? 10 - (p.motVelocita10m - 1.5) * 10 : 7), color: "#06b6d4" },
    { label: "RESILIENCE", value: p.resilience, color: "#f59e0b" },
  ];

  return (
    <div>
      {/* Back */}
      <button onClick={onBack} style={{
        display: "flex", alignItems: "center", gap: 6, background: "none",
        border: "none", color: C.sub, cursor: "pointer", fontSize: 13, marginBottom: 20,
      }}>← Torna alla lista</button>

      {/* Header */}
      <Card style={{ marginBottom: 16, display: "flex", gap: 20, flexWrap: "wrap", alignItems: "center" }}>
        <PlayerAvatar id={p.id} firstName={p.firstName} lastName={p.lastName} size={64} pos={p.primaryPosition} />
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <h2 style={{ margin: 0, fontSize: 24, fontWeight: 700, color: C.text }}>{p.firstName} {p.lastName}</h2>
            <span style={{
              background: pc + "22", color: pc, fontFamily: "'Barlow Condensed',sans-serif",
              fontWeight: 700, fontSize: 12, padding: "3px 10px", borderRadius: 6,
            }}>{p.primaryPosition}</span>
          </div>
          <div style={{ color: C.sub, fontSize: 13, marginTop: 4, display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
            <span>{p.currentClub} · {p.league} · {p.nationality} · {age} anni · {p.height}cm · Piede {p.foot}</span>
            <RaeBadge dob={p.dob} />
          </div>
          <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>Scadenza: {p.contractExpiry}</div>
        </div>
        {/* Ratings */}
        <div style={{ display: "flex", gap: 16 }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontFamily: "monospace", fontSize: 32, fontWeight: 700, color: rc }}>{p.overallRating.toFixed(1)}</div>
            <div style={{ fontSize: 10, color: C.muted, letterSpacing: "0.1em" }}>OVR</div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontFamily: "monospace", fontSize: 32, fontWeight: 700, color: C.cyan }}>{p.resilience.toFixed(1)}</div>
            <div style={{ fontSize: 10, color: C.muted, letterSpacing: "0.1em" }}>RES</div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontFamily: "monospace", fontSize: 20, fontWeight: 700, color: C.orange, marginTop: 6 }}>{fmv(p.marketValue)}</div>
            <div style={{ fontSize: 10, color: C.muted, letterSpacing: "0.1em" }}>VALORE</div>
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 6, marginBottom: 16 }}>
        <Tab label="OVERVIEW" active={tab === "overview"} onClick={() => setTab("overview")} />
        <Tab label="SCHEDA TECNICA" active={tab === "scheda"} onClick={() => setTab("scheda")} />
        <Tab label="REPORT" active={tab === "report"} onClick={() => setTab("report")} />
      </div>

      {tab === "overview" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <Card>
            <SectionTitle>RADAR VALUTAZIONI</SectionTitle>
            <RadarChart scores={radarScores} />
          </Card>
          <Card>
            <SectionTitle>PROFILO</SectionTitle>
            <p style={{ color: C.sub, fontSize: 13, lineHeight: 1.7, marginTop: 0 }}>{p.bio}</p>
            <SectionTitle>TAG MOVIMENTI</SectionTitle>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {p.tags.map((t) => (
                <span key={t} style={{
                  background: C.cyan + "22", color: C.cyan,
                  fontFamily: "monospace", fontSize: 11, padding: "3px 10px",
                  borderRadius: 20, border: `1px solid ${C.cyan}44`,
                }}>{t}</span>
              ))}
            </div>
          </Card>
          <Card style={{ gridColumn: "1 / -1" }}>
            <SectionTitle>ATTRIBUTI PRINCIPALI</SectionTitle>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 40px" }}>
              <div>
                <StatBar label="Tecnica globale" value={p.techScore} />
                <StatBar label="Tattica globale" value={p.tactScore} />
                <StatBar label="Mentale" value={p.mentScore} />
                <StatBar label="Cognitivo" value={p.cogScore} />
              </div>
              <div>
                <StatBar label="Dribbling" value={p.techDribbling} />
                <StatBar label="Passaggio lungo" value={p.techPassaggioLungo} />
                <StatBar label="Tiro" value={p.techTiro} />
                <StatBar label="Posizionamento" value={p.tactPosizionamento} />
              </div>
            </div>
          </Card>
        </div>
      )}

      {tab === "scheda" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <Card>
            <SectionTitle>TECNICA</SectionTitle>
            <StatBar label="Primo controllo" value={p.techPrimoControllo} />
            <StatBar label="Passaggio corto" value={p.techPassaggioCorto} />
            <StatBar label="Passaggio lungo" value={p.techPassaggioLungo} />
            <StatBar label="Dribbling" value={p.techDribbling} />
            <StatBar label="Tiro" value={p.techTiro} />
            <StatBar label="Cross" value={p.techCross} />
            <StatBar label="Colpo di testa" value={p.techColpoTesta} />
            <StatBar label="Piede debole" value={p.techPiedeDebole} />
          </Card>
          <Card>
            <SectionTitle>TATTICA</SectionTitle>
            <StatBar label="Posizionamento" value={p.tactPosizionamento} />
            <StatBar label="Lettura gioco" value={p.tactLetturaGioco} />
            <StatBar label="Pressing" value={p.tactPressing} />
            <StatBar label="Transizioni" value={p.tactTransizioni} />
            <StatBar label="Mov. senza palla" value={p.tactMovimentoSenzaPalla} />
            <StatBar label="Fase difensiva" value={p.tactFaseDifensiva} />
          </Card>
          <Card>
            <SectionTitle>MENTALE</SectionTitle>
            <StatBar label="Leadership" value={p.mentLeadership} />
            <StatBar label="Aggressività" value={p.mentAggressivita} />
            <StatBar label="Concentrazione" value={p.mentConcentrazione} />
            <StatBar label="Gestione pressione" value={p.mentGestionePressione} />
            <StatBar label="Determinazione" value={p.mentDeterminazione} />
            <StatBar label="Coraggio" value={p.mentCoraggio} />
          </Card>
          <Card>
            <SectionTitle>MOTORIO</SectionTitle>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {[
                { label: "Velocità 10m", value: `${p.motVelocita10m}s`, color: C.lime },
                { label: "Velocità 30m", value: `${p.motVelocita30m}s`, color: C.lime },
                { label: "Salto verticale", value: `${p.motSaltoVerticale}cm`, color: C.cyan },
                { label: "Yo-Yo Level", value: `${p.motYoyoLevel}`, color: C.orange },
              ].map((m) => (
                <div key={m.label} style={{
                  background: "#0a0a0f", borderRadius: 10, padding: "14px 16px",
                  border: `1px solid ${C.border}`,
                }}>
                  <div style={{ fontSize: 10, color: C.muted, letterSpacing: "0.1em", marginBottom: 6 }}>{m.label}</div>
                  <div style={{ fontFamily: "monospace", fontSize: 22, fontWeight: 700, color: m.color }}>{m.value}</div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {tab === "report" && (
        <div>
          {reports.length === 0 ? (
            <Card>
              <p style={{ color: C.muted, textAlign: "center", margin: 0 }}>Nessun report per questo giocatore.</p>
            </Card>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {reports.map((rep) => {
                const rs = recStyle(rep.recommendation);
                return (
                  <Card key={rep.id} style={{ cursor: "pointer" }} onClick={() => onReport(rep.id)}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <div>
                        <div style={{ fontWeight: 600, color: C.text, marginBottom: 4 }}>{rep.match}</div>
                        <div style={{ fontSize: 12, color: C.muted }}>{rep.date} · {rep.competition}</div>
                        <div style={{ fontSize: 12, color: C.muted }}>{rep.venue}</div>
                      </div>
                      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                        <span style={{ fontFamily: "monospace", fontSize: 18, fontWeight: 700, color: ratingColor(rep.overallRating) }}>
                          {rep.overallRating.toFixed(1)}
                        </span>
                        <span style={{
                          background: rs.bg, color: rs.color,
                          fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700,
                          fontSize: 11, padding: "3px 10px", borderRadius: 6,
                        }}>{rs.label}</span>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ReportDetailView({ id, onBack }: { id: string; onBack: () => void }) {
  const [copied, setCopied] = useState(false);
  const rep = REPORTS.find((r) => r.id === id);
  if (!rep) return <div style={{ color: C.red }}>Report non trovato</div>;
  const p = PLAYERS.find((x) => x.id === rep.playerId);
  const rs = recStyle(rep.recommendation);
  const shareLink = `${window.location.origin}/demo/share/${rep.shareToken}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(shareLink).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div>
      <button onClick={onBack} style={{
        display: "flex", alignItems: "center", gap: 6, background: "none",
        border: "none", color: C.sub, cursor: "pointer", fontSize: 13, marginBottom: 20,
      }}>← Torna al giocatore</button>

      <Card style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: C.text, marginBottom: 4 }}>
              {p?.firstName} {p?.lastName}
            </h2>
            <div style={{ color: C.muted, fontSize: 13 }}>{rep.match}</div>
            <div style={{ color: C.muted, fontSize: 12 }}>{rep.date} · {rep.competition} · {rep.venue}</div>
          </div>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontFamily: "monospace", fontSize: 28, fontWeight: 700, color: ratingColor(rep.overallRating) }}>
                {rep.overallRating.toFixed(1)}
              </div>
              <div style={{ fontSize: 10, color: C.muted }}>RATING</div>
            </div>
            <span style={{
              background: rs.bg, color: rs.color,
              fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700,
              fontSize: 13, padding: "6px 14px", borderRadius: 8,
              border: `1px solid ${rs.color}44`,
            }}>{rs.label}</span>
          </div>
        </div>
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
        <Card>
          <SectionTitle>VALUTAZIONI PARZIALI</SectionTitle>
          <StatBar label="Tecnica" value={rep.techScore} />
          <StatBar label="Tattica" value={rep.tactScore} />
          <StatBar label="Mentale" value={rep.mentScore} />
          <StatBar label="Cognitivo" value={rep.cogScore} />
        </Card>
        <Card>
          <SectionTitle>MOVIMENTI OSSERVATI</SectionTitle>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>
            {rep.movRipetuti.map((t) => (
              <span key={t} style={{
                background: C.cyan + "22", color: C.cyan,
                fontFamily: "monospace", fontSize: 11, padding: "3px 10px",
                borderRadius: 20, border: `1px solid ${C.cyan}44`,
              }}>{t}</span>
            ))}
          </div>
          <SectionTitle>ASPETTI POSITIVI</SectionTitle>
          <p style={{ color: "#86efac", fontSize: 13, margin: "0 0 12px" }}>+ {rep.positivi}</p>
          <SectionTitle>ASPETTI NEGATIVI</SectionTitle>
          <p style={{ color: C.red, fontSize: 13, margin: 0 }}>- {rep.negativi}</p>
        </Card>
      </div>

      <Card style={{ marginBottom: 16 }}>
        <SectionTitle>NOTE SCOUT</SectionTitle>
        <p style={{ color: C.sub, fontSize: 14, lineHeight: 1.7, margin: 0 }}>{rep.notes}</p>
      </Card>

      {/* Share DS */}
      <Card style={{ background: "#06b6d411", border: `1px solid ${C.cyan}44` }}>
        <SectionTitle>CONDIVIDI CON DS</SectionTitle>
        <p style={{ color: C.sub, fontSize: 13, margin: "0 0 12px" }}>
          Genera un link pubblico per condividere questo report con il Direttore Sportivo. Il destinatario vede il report senza accedere alla piattaforma.
        </p>
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <div style={{
            flex: 1, padding: "10px 14px", background: C.bg,
            border: `1px solid ${C.border}`, borderRadius: 8,
            fontFamily: "monospace", fontSize: 12, color: C.cyan,
            wordBreak: "break-all", minWidth: 200,
          }}>{shareLink}</div>
          <button onClick={handleCopy} style={{
            padding: "10px 20px", background: copied ? C.lime + "22" : C.cyan + "22",
            border: `1px solid ${copied ? C.lime : C.cyan}44`,
            color: copied ? C.lime : C.cyan,
            borderRadius: 8, cursor: "pointer", fontFamily: "'Barlow Condensed',sans-serif",
            fontWeight: 700, fontSize: 13, letterSpacing: "0.05em",
          }}>{copied ? "✓ COPIATO" : "COPIA LINK"}</button>
        </div>
        <p style={{ fontSize: 11, color: C.muted, margin: "10px 0 0" }}>
          ⚠ In modalità demo il link non è attivo — nella versione reale il DS può aprirlo senza login.
        </p>
      </Card>
    </div>
  );
}

function WatchlistView({ onSelect }: { onSelect: (id: string) => void }) {
  const wl = PLAYERS.filter((p) => p.watchlist);
  const priorityOrder: Record<string, number> = { high: 0, medium: 1, low: 2 };
  const sorted = [...wl].sort((a, b) => priorityOrder[a.watchPriority] - priorityOrder[b.watchPriority]);

  const prStyle = (p: string) => ({
    high: { color: C.red, bg: C.red + "22", label: "ALTA" },
    medium: { color: C.orange, bg: C.orange + "22", label: "MEDIA" },
    low: { color: C.cyan, bg: C.cyan + "22", label: "BASSA" },
  }[p] || { color: C.sub, bg: "#fff1", label: p.toUpperCase() });

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div style={{ color: C.sub, fontSize: 14 }}>{sorted.length} giocatori monitorati</div>
        <button style={{
          padding: "8px 16px", background: C.lime + "22",
          border: `1px solid ${C.lime}44`, color: C.lime,
          borderRadius: 8, cursor: "pointer",
          fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700, fontSize: 12,
        }} onClick={() => alert("Demo: esporta CSV non disponibile in questa modalità")}>
          ↓ ESPORTA CSV
        </button>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {sorted.map((p) => {
          const ps = prStyle(p.watchPriority);
          const rc = ratingColor(p.overallRating);
          const age = calcAge(p.dob);
          const pc = posColor(p.primaryPosition);
          return (
            <Card key={p.id} style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: 16 }}
              onClick={() => onSelect(p.id)}>
              <PlayerAvatar id={p.id} firstName={p.firstName} lastName={p.lastName} size={44} pos={p.primaryPosition} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, color: C.text }}>{p.firstName} {p.lastName}</div>
                <div style={{ fontSize: 12, color: C.muted }}>{p.primaryPosition} · {p.currentClub} · {age} anni</div>
              </div>
              <span style={{
                background: ps.bg, color: ps.color,
                fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700,
                fontSize: 10, padding: "2px 8px", borderRadius: 6,
              }}>{ps.label}</span>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontFamily: "monospace", fontSize: 20, fontWeight: 700, color: rc }}>{p.overallRating.toFixed(1)}</div>
                <div style={{ fontSize: 10, color: C.muted }}>{fmv(p.marketValue)}</div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function CompareView() {
  const [selected, setSelected] = useState<string[]>(["p1", "p3"]);
  const [picker, setPicker] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  const players = selected.map((id) => PLAYERS.find((p) => p.id === id) || null);
  const filteredPick = PLAYERS.filter((p) => {
    if (selected.includes(p.id)) return false;
    const name = `${p.firstName} ${p.lastName}`.toLowerCase();
    return !search || name.includes(search.toLowerCase());
  });

  const ROWS: { label: string; key: keyof typeof PLAYERS[0]; section?: string }[] = [
    { label: "RATING GLOBALE", key: "overallRating", section: "OVERVIEW" },
    { label: "RESILIENZA", key: "resilience" },
    { label: "Tecnica", key: "techScore", section: "SCHEDA" },
    { label: "Tattica", key: "tactScore" },
    { label: "Mentale", key: "mentScore" },
    { label: "Dribbling", key: "techDribbling", section: "TECNICA" },
    { label: "Tiro", key: "techTiro" },
    { label: "Passaggio lungo", key: "techPassaggioLungo" },
    { label: "Posizionamento", key: "tactPosizionamento", section: "TATTICA" },
    { label: "Lettura gioco", key: "tactLetturaGioco" },
    { label: "Pressing", key: "tactPressing" },
    { label: "Leadership", key: "mentLeadership", section: "MENTALE" },
    { label: "Determinazione", key: "mentDeterminazione" },
  ];

  return (
    <div>
      {/* Player pickers */}
      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
        {[0, 1, 2].map((idx) => {
          const p = players[idx];
          return (
            <div key={idx} onClick={() => { setPicker(idx); setSearch(""); }} style={{
              flex: 1, minWidth: 140, padding: "14px", background: C.card,
              border: `1px solid ${p ? C.lime + "44" : C.border}`,
              borderRadius: 12, cursor: "pointer", textAlign: "center",
            }}>
              {p ? (
                <>
                  <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700, color: C.text, fontSize: 16 }}>
                    {p.firstName} {p.lastName}
                  </div>
                  <div style={{ fontSize: 12, color: C.muted }}>{p.primaryPosition} · {p.currentClub}</div>
                  <div style={{ fontFamily: "monospace", fontSize: 18, color: ratingColor(p.overallRating), marginTop: 4 }}>
                    {p.overallRating.toFixed(1)}
                  </div>
                </>
              ) : (
                <div style={{ color: C.muted, fontSize: 22 }}>+ Aggiungi</div>
              )}
            </div>
          );
        })}
      </div>

      {/* Picker modal */}
      {picker !== null && (
        <div style={{
          position: "fixed", inset: 0, background: "#000a", zIndex: 100,
          display: "flex", alignItems: "center", justifyContent: "center",
        }} onClick={() => setPicker(null)}>
          <div onClick={(e) => e.stopPropagation()} style={{
            background: C.card, border: `1px solid ${C.border}`,
            borderRadius: 16, padding: 20, width: 360, maxHeight: 500, overflowY: "auto",
          }}>
            <input placeholder="Cerca giocatore..." value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoFocus
              style={{
                width: "100%", padding: "10px 14px", background: C.bg,
                border: `1px solid ${C.border}`, borderRadius: 8, color: C.text,
                fontSize: 13, outline: "none", marginBottom: 12, boxSizing: "border-box",
              }} />
            {filteredPick.map((pl) => (
              <div key={pl.id} onClick={() => {
                const ns = [...selected];
                if (picker < ns.length) ns[picker] = pl.id;
                else ns.push(pl.id);
                setSelected(ns.slice(0, 3));
                setPicker(null);
              }} style={{
                padding: "12px", borderRadius: 8, cursor: "pointer",
                display: "flex", justifyContent: "space-between", alignItems: "center",
                marginBottom: 4,
              }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "#1e1e2e"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
              >
                <div>
                  <div style={{ color: C.text, fontWeight: 600 }}>{pl.firstName} {pl.lastName}</div>
                  <div style={{ fontSize: 12, color: C.muted }}>{pl.primaryPosition} · {pl.currentClub}</div>
                </div>
                <span style={{ fontFamily: "monospace", color: ratingColor(pl.overallRating) }}>{pl.overallRating.toFixed(1)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Compare table */}
      <Card>
        <div style={{
          display: "grid",
          gridTemplateColumns: `180px ${players.filter(Boolean).length > 0 ? players.filter(Boolean).map(() => "1fr").join(" ") : "1fr 1fr"}`,
          gap: 8,
        }}>
          {/* Header */}
          <div />
          {players.filter(Boolean).map((p) => (
            <div key={p!.id} style={{ textAlign: "center", fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700, fontSize: 14, color: C.text, paddingBottom: 12, borderBottom: `1px solid ${C.border}` }}>
              {p!.firstName} {p!.lastName}
              <div style={{ fontSize: 11, color: C.muted, fontWeight: 400 }}>{p!.primaryPosition}</div>
            </div>
          ))}

          {/* Rows */}
          {ROWS.map((row) => {
            const vals = players.filter(Boolean).map((p) => Number(p![row.key]) || 0);
            const max = Math.max(...vals);
            return (
              <>
                {row.section && (
                  <div key={`sec-${row.key}`} style={{
                    gridColumn: `1 / -1`,
                    fontFamily: "'Barlow Condensed',sans-serif", fontSize: 10,
                    color: C.muted, letterSpacing: "0.15em",
                    paddingTop: 16, paddingBottom: 4,
                    borderTop: `1px solid ${C.border}`,
                  }}>{row.section}</div>
                )}
                <div key={`label-${row.key}`} style={{ fontSize: 13, color: C.sub, display: "flex", alignItems: "center" }}>
                  {row.label}
                </div>
                {players.filter(Boolean).map((p) => {
                  const v = Number(p![row.key]) || 0;
                  const isBest = v === max && max > 0;
                  return (
                    <div key={`${p!.id}-${row.key}`} style={{ textAlign: "center", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <span style={{
                        fontFamily: "monospace", fontWeight: 700, fontSize: 15,
                        color: isBest ? C.lime : ratingColor(v),
                        background: isBest ? C.lime + "22" : "transparent",
                        padding: "2px 8px", borderRadius: 6,
                      }}>{v.toFixed ? v.toFixed(1) : v}</span>
                    </div>
                  );
                })}
              </>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

function MapView() {
  const mapRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  const matchCoords: Record<string, [number, number]> = {
    "m1": [42.5633, 12.6561], // Terni
    "m2": [45.1167, 7.6167],  // Torino
    "m3": [41.1296, 14.7812], // Benevento
    "m4": [44.6989, 10.6295], // Reggio Emilia
    "m5": [43.7228, 10.4017], // Pisa
  };

  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(link);
    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.onload = () => setReady(true);
    document.head.appendChild(script);
  }, []);

  useEffect(() => {
    if (!ready || !mapRef.current || (window as any).L === undefined) return;
    const L = (window as any).L;
    if ((mapRef.current as any)._leaflet_id) return;

    const map = L.map(mapRef.current, { zoomControl: true }).setView([42.5, 12.5], 5);
    L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
      attribution: "©OpenStreetMap ©CartoDB", maxZoom: 19,
    }).addTo(map);

    const icon = L.divIcon({
      className: "",
      html: `<div style="width:28px;height:28px;background:#a3e635;border-radius:50%;border:2px solid #fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;color:#000;">⚽</div>`,
      iconSize: [28, 28], iconAnchor: [14, 14],
    });

    MATCHES.forEach((m) => {
      const coords = matchCoords[m.id];
      if (!coords) return;
      const score = m.homeScore !== null && m.awayScore !== null
        ? ` (${m.homeScore}-${m.awayScore})` : "";
      L.marker(coords, { icon }).addTo(map)
        .bindPopup(`<b>${m.homeTeam} vs ${m.awayTeam}${score}</b><br>${m.date}<br>${m.competition}`);
    });
  }, [ready]);

  return (
    <div>
      <div style={{ marginBottom: 16, color: C.sub, fontSize: 14 }}>
        {MATCHES.length} partite osservate — click sui pin per i dettagli
      </div>
      <Card style={{ padding: 0, overflow: "hidden", height: 420 }}>
        {!ready && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: C.muted }}>
            Caricamento mappa...
          </div>
        )}
        <div ref={mapRef} style={{ width: "100%", height: "100%", display: ready ? "block" : "none" }} />
      </Card>
      {/* Match list below map */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 16 }}>
        {MATCHES.map((m) => (
          <div key={m.id} style={{
            display: "flex", alignItems: "center", gap: 14,
            background: C.card, border: `1px solid ${C.border}`,
            borderRadius: 10, padding: "12px 16px",
          }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: C.lime, flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, color: C.text, fontSize: 14 }}>
                {m.homeTeam} vs {m.awayTeam}
                {m.homeScore !== null && <span style={{ color: C.lime, marginLeft: 8 }}>{m.homeScore}-{m.awayScore}</span>}
              </div>
              <div style={{ fontSize: 12, color: C.muted }}>{m.date} · {m.competition} · {m.venue}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── MAIN DEMO PAGE ───────────────────────────────────────────────────────────

type View =
  | { type: "players" }
  | { type: "playerDetail"; id: string }
  | { type: "reportDetail"; rid: string; pid: string }
  | { type: "watchlist" }
  | { type: "compare" }
  | { type: "map" };

const NAV = [
  { id: "players", label: "GIOCATORI" },
  { id: "watchlist", label: "WATCHLIST" },
  { id: "compare", label: "CONFRONTO" },
  { id: "map", label: "MAPPA" },
];

// ─── AVATAR ───────────────────────────────────────────────────────────────────
function PlayerAvatar({ id, firstName, lastName, size = 44, pos }: {
  id: string; firstName: string; lastName: string; size?: number; pos: string;
}) {
  const [err, setErr] = useState(false);
  const pc = posColor(pos);
  // Cerca photoFile nel player corrispondente
  const player = PLAYERS.find(p => p.id === id);
  const photoFile = player?.photoFile;
  const avatarUrl = photoFile ? `/players/${photoFile}` : null;

  if (err || !avatarUrl) {
    return (
      <div style={{
        width: size, height: size, borderRadius: size * 0.22,
        background: pc + "22", border: `1px solid ${pc}44`,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700,
        fontSize: size * 0.32, color: pc, flexShrink: 0,
      }}>{firstName[0]}{lastName[0]}</div>
    );
  }

  return (
    <div style={{
      width: size, height: size, borderRadius: size * 0.22,
      overflow: "hidden", border: `1px solid ${pc}55`, flexShrink: 0,
      background: "#0f0f1a",
    }}>
      <img src={avatarUrl} alt={`${firstName} ${lastName}`}
        width={size} height={size}
        style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top center" }}
        onError={() => setErr(true)}
      />
    </div>
  );
}

export default function DemoPage() {
  const [view, setView] = useState<View>({ type: "players" });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 900);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const activeNav = view.type === "playerDetail" || view.type === "reportDetail" ? "players" : view.type;

  const setNav = (id: string) => {
    if (id === "players") setView({ type: "players" });
    else if (id === "watchlist") setView({ type: "watchlist" });
    else if (id === "compare") setView({ type: "compare" });
    else if (id === "map") setView({ type: "map" });
    setSidebarOpen(false);
  };

  const pageTitle: Record<string, string> = {
    players: "Giocatori",
    playerDetail: "Profilo",
    reportDetail: "Report",
    watchlist: "Watchlist",
    compare: "Confronto",
    map: "Mappa Partite",
  };

  const SidebarContent = () => (
    <>
      <div style={{ padding: "18px 16px 14px", borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Logo />
        {isMobile && (
          <button onClick={() => setSidebarOpen(false)} style={{ background: "none", border: "none", color: C.sub, cursor: "pointer", fontSize: 20, lineHeight: 1 }}>✕</button>
        )}
      </div>
      <nav style={{ padding: "12px 10px", flex: 1 }}>
        {NAV.map((n) => (
          <button key={n.id} onClick={() => setNav(n.id)} style={{
            display: "flex", alignItems: "center", width: "100%",
            padding: "12px 14px", borderRadius: 10, border: "none",
            background: activeNav === n.id ? C.lime : "transparent",
            color: activeNav === n.id ? "#000" : C.sub,
            fontFamily: "'Barlow Condensed',sans-serif",
            fontWeight: 700, fontSize: 15, letterSpacing: "0.06em",
            cursor: "pointer", marginBottom: 3, textAlign: "left",
            transition: "all 0.15s",
          }}>{n.label}</button>
        ))}
      </nav>
      <div style={{ padding: "16px", borderTop: `1px solid ${C.border}` }}>
        <Link href="/sign-up" onClick={() => setSidebarOpen(false)} style={{
          display: "block", textAlign: "center",
          padding: "11px", background: C.lime, color: "#000",
          borderRadius: 10, fontFamily: "'Barlow Condensed',sans-serif",
          fontWeight: 700, fontSize: 13, letterSpacing: "0.08em",
          textDecoration: "none",
        }}>ACCEDI / REGISTRATI</Link>
      </div>
    </>
  );

  return (
    <div style={{ background: C.bg, minHeight: "100vh", paddingTop: 36 }}>
      <DemoBanner />

      {/* Mobile overlay */}
      {isMobile && sidebarOpen && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 200,
          background: "rgba(0,0,0,0.75)",
        }} onClick={() => setSidebarOpen(false)}>
          <aside onClick={(e) => e.stopPropagation()} style={{
            position: "absolute", top: 36, left: 0, bottom: 0, width: 260,
            background: C.card, borderRight: `1px solid ${C.border}`,
            display: "flex", flexDirection: "column",
          }}>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Layout */}
      <div style={{ display: "flex", minHeight: "calc(100vh - 36px)" }}>
        {/* Sidebar — desktop only */}
        {!isMobile && (
          <aside style={{
            width: 220, flexShrink: 0, background: C.card,
            borderRight: `1px solid ${C.border}`,
            display: "flex", flexDirection: "column",
            position: "sticky", top: 36, height: "calc(100vh - 36px)",
            overflow: "hidden",
          }}>
            <SidebarContent />
          </aside>
        )}

        {/* Main */}
        <main style={{ flex: 1, padding: isMobile ? "16px" : "28px 32px", overflowX: "hidden" }}>
          {/* Mobile topbar */}
          {isMobile && (
            <div style={{
              display: "flex", alignItems: "center", gap: 12, marginBottom: 20,
              background: C.card, borderRadius: 12, padding: "10px 14px",
              border: `1px solid ${C.border}`,
            }}>
              <button onClick={() => setSidebarOpen(true)} style={{
                background: "none", border: "none", color: C.sub, cursor: "pointer",
                fontSize: 20, padding: 4, lineHeight: 1,
              }}>☰</button>
              <span style={{
                fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700,
                fontSize: 16, color: C.text, letterSpacing: "0.08em",
              }}>{pageTitle[view.type] || "Demo"}</span>
              <span style={{ marginLeft: "auto", fontSize: 11, color: C.muted }}>DEMO</span>
            </div>
          )}

          {!isMobile && (
            <h1 style={{
              margin: "0 0 24px", fontSize: 24, fontWeight: 700,
              fontFamily: "'Barlow Condensed',sans-serif",
              letterSpacing: "0.08em", color: C.text,
            }}>
              {pageTitle[view.type] || "Demo"}
              <span style={{ color: C.muted, fontSize: 14, fontWeight: 400, marginLeft: 12 }}>
                — Modalità Demo
              </span>
            </h1>
          )}

          {view.type === "players" && (
            <PlayersView onSelect={(id) => setView({ type: "playerDetail", id })} />
          )}
          {view.type === "playerDetail" && (
            <PlayerDetailView
              id={view.id}
              onBack={() => setView({ type: "players" })}
              onReport={(rid) => setView({ type: "reportDetail", rid, pid: view.id })}
            />
          )}
          {view.type === "reportDetail" && (
            <ReportDetailView
              id={view.rid}
              onBack={() => setView({ type: "playerDetail", id: view.pid })}
            />
          )}
          {view.type === "watchlist" && (
            <WatchlistView onSelect={(id) => setView({ type: "playerDetail", id })} />
          )}
          {view.type === "compare" && <CompareView />}
          {view.type === "map" && <MapView />}
        </main>
      </div>
    </div>
  );
}
