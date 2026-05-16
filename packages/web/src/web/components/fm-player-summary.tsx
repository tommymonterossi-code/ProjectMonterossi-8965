import { Star, Shield, Zap, Brain, Activity, Footprints, MapPin } from "lucide-react";

function Chip({ label, value, accent }: { label: string; value?: string | number | null; accent: string }) {
  if (value === null || value === undefined || value === "") return null;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4, padding: "10px 12px", borderRadius: 14, background: "#101018", border: `1px solid ${accent}33` }}>
      <span style={{ fontSize: 10, letterSpacing: "0.16em", textTransform: "uppercase", color: "#64748b", fontFamily: "'Barlow Condensed', sans-serif" }}>{label}</span>
      <span style={{ fontSize: 14, fontWeight: 700, color: "#f8fafc" }}>{value}</span>
    </div>
  );
}

function ScorePill({ label, value, accent }: { label: string; value?: number | null; accent: string }) {
  if (value === null || value === undefined) return null;
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 12px", borderRadius: 14, background: `${accent}10`, border: `1px solid ${accent}33` }}>
      <span style={{ fontSize: 11, letterSpacing: "0.14em", textTransform: "uppercase", color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>{label}</span>
      <span style={{ fontFamily: "JetBrains Mono, monospace", fontWeight: 700, color: accent }}>{value.toFixed(1)}</span>
    </div>
  );
}

export function FMPlayerSummary({ player, latestReport }: { player: any; latestReport?: any }) {
  const overall = latestReport?.globalRating ?? player?.overallRating ?? null;
  const role = player?.primaryPosition || latestReport?.matchRole || "N/A";
  const foot = player?.foot === "right" ? "Destro" : player?.foot === "left" ? "Sinistro" : player?.foot === "both" ? "Ambidestro" : player?.foot;

  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div style={{ display: "flex", alignItems: "stretch", gap: 14, flexWrap: "wrap" }}>
        <div style={{ minWidth: 160, padding: 16, borderRadius: 18, background: "linear-gradient(180deg, #14141d 0%, #0e0e16 100%)", border: "1px solid #252532" }}>
          <div style={{ fontSize: 10, letterSpacing: "0.16em", textTransform: "uppercase", color: "#64748b", fontFamily: "'Barlow Condensed', sans-serif" }}>Player Rating</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 6 }}>
            <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 44, lineHeight: 1, fontWeight: 700, color: overall != null ? (overall >= 8 ? "#a3e635" : overall >= 6 ? "#06b6d4" : overall >= 4 ? "#fb923c" : "#ef4444") : "#334155" }}>
              {overall != null ? overall.toFixed(1) : "—"}
            </div>
            <Star size={16} style={{ color: "#a3e635" }} />
          </div>
          <div style={{ marginTop: 8, fontSize: 12, color: "#94a3b8" }}>Executive summary style</div>
        </div>

        <div style={{ flex: 1, minWidth: 240, display: "grid", gap: 10, gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}>
          <Chip label="Ruolo" value={role} accent="#a3e635" />
          <Chip label="Piede" value={foot} accent="#06b6d4" />
          <Chip label="Club" value={player?.currentClub} accent="#fb923c" />
          <Chip label="Campionato" value={player?.league} accent="#a855f7" />
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 10 }}>
        <ScorePill label="Tecnica" value={latestReport?.techScore ?? player?.techScore} accent="#a3e635" />
        <ScorePill label="Tattica" value={latestReport?.tactScore ?? player?.tactScore} accent="#06b6d4" />
        <ScorePill label="Fisica" value={latestReport?.physScore ?? player?.physScore} accent="#fb923c" />
        <ScorePill label="Mentale" value={latestReport?.mentScore ?? player?.mentScore} accent="#a855f7" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 10 }}>
        <Chip label="Nazionalità" value={player?.nationality} accent="#a3e635" />
        <Chip label="Altezza / Peso" value={player?.height ? `${player.height} cm` : null || player?.weight ? `${player.weight} kg` : null} accent="#06b6d4" />
        <Chip label="Scadenza" value={player?.contractExpiry ? new Date(player.contractExpiry).toLocaleDateString("it-IT") : null} accent="#fb923c" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 10 }}>
        <Chip label="Focus" value={player?.notes || latestReport?.summary || "Nessuna nota chiave"} accent="#475569" />
        <Chip label="Somatotipo" value={player?.somatotipo || "Non classificato"} accent="#a3e635" />
        <Chip label="Stato scouting" value={latestReport?.recommendation || player?.recommendation || "Osservato"} accent="#fb923c" />
      </div>
    </div>
  );
}
