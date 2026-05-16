import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Layout } from "../components/layout";
import { useT } from "../lib/i18n";
import { api } from "../lib/api";
import { Link } from "wouter";
import { StarOff, ArrowRight, Star, Users, Clock, ArrowUpDown, Download } from "lucide-react";

function exportCSV(items: any[]) {
  const headers = ["Nome", "Posizione", "Club", "Campionato", "Rating", "Potenziale", "Scadenza Contratto", "Priorità", "Note"];
  const rows = items.map((w) => {
    const p = w.player || {};
    return [
      `${p.firstName || ""} ${p.lastName || ""}`.trim(),
      p.primaryPosition || "",
      p.currentClub || "",
      p.league || "",
      p.overallRating ?? "",
      p.potentialRating ?? "",
      p.contractExpiry || "",
      w.priority || "",
      (w.notes || "").replace(/,/g, ";"),
    ];
  });
  const csv = [headers, ...rows].map((r) => r.map((v) => `"${v}"`).join(",")).join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `ScoutID_Watchlist_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function getPriorityStyle(p: string) {
  const map: Record<string, { color: string; bg: string }> = {
    high: { color: "#ef4444", bg: "#ef444422" },
    medium: { color: "#fb923c", bg: "#fb923c22" },
    low: { color: "#06b6d4", bg: "#06b6d422" },
  };
  return map[p] || { color: "#94a3b8", bg: "#ffffff11" };
}

type SortMode = "priority" | "expiry";

function WatchlistRow({ w, contractStatus, pStyle, onPriority, onRemove, t }: {
  w: any; contractStatus: { label: string; color: string; daysLeft: number | null };
  pStyle: { color: string; bg: string };
  onPriority: (p: string) => void; onRemove: () => void; t: any;
}) {
  return (
    <div className="flex items-center justify-between px-5 py-4">
      <Link href={`/players/${w.playerId}`} className="flex items-center gap-3 flex-1 min-w-0">
        <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0" style={{ background: "#252532", color: "#a3e635" }}>
          {w.player?.firstName?.[0]?.toUpperCase() || "?"}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="font-bold text-sm tracking-wide" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}>
              {w.player ? `${w.player.firstName} ${w.player.lastName}` : w.playerId}
            </p>
            {contractStatus.label && (
              <span className="hidden sm:inline text-[10px] font-bold px-1.5 py-0.5 rounded"
                style={{ background: contractStatus.color + "22", color: contractStatus.color, fontFamily: "'Barlow Condensed', sans-serif" }}>
                {contractStatus.label}
              </span>
            )}
          </div>
          <p className="text-xs" style={{ color: "#94a3b8" }}>
            {w.player?.primaryPosition} · {w.player?.currentClub || "—"}
          </p>
        </div>
      </Link>
      <div className="flex items-center gap-2 flex-shrink-0">
        {contractStatus.label && (
          <span className="sm:hidden text-[10px] font-bold px-1.5 py-0.5 rounded"
            style={{ background: contractStatus.color + "22", color: contractStatus.color, fontFamily: "'Barlow Condensed', sans-serif" }}>
            {contractStatus.label}
          </span>
        )}
        <select
          value={w.priority}
          onChange={(e) => onPriority(e.target.value)}
          className="text-xs px-2 py-1.5 rounded-lg outline-none"
          style={{ background: "#1a1a24", border: "1px solid #252532", color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}
        >
          <option value="high">{t.high}</option>
          <option value="medium">{t.medium}</option>
          <option value="low">{t.low}</option>
        </select>
        <button onClick={onRemove} className="p-1.5 rounded-lg" style={{ color: "#475569" }}
          onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.color = "#ef4444")}
          onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = "#475569")}>
          <StarOff size={14} />
        </button>
      </div>
    </div>
  );
}

function getContractStatus(contractExpiry?: string): { label: string; color: string; daysLeft: number | null } {
  if (!contractExpiry) return { label: "", color: "#475569", daysLeft: null };
  const now = new Date();
  const exp = new Date(contractExpiry);
  const daysLeft = Math.ceil((exp.getTime() - now.getTime()) / 86400000);
  if (daysLeft < 0) return { label: `SCADUTO`, color: "#ef4444", daysLeft };
  if (daysLeft <= 30) return { label: `${daysLeft}gg`, color: "#ef4444", daysLeft };
  if (daysLeft <= 90) return { label: `${daysLeft}gg`, color: "#fb923c", daysLeft };
  if (daysLeft <= 180) return { label: `${daysLeft}gg`, color: "#f59e0b", daysLeft };
  return { label: exp.toLocaleDateString("it-IT", { month: "short", year: "numeric" }), color: "#94a3b8", daysLeft };
}

export default function Watchlist() {
  const { t } = useT();
  const qc = useQueryClient();
  const [sortMode, setSortMode] = React.useState<SortMode>("priority");

  const { data: raw = {}, isLoading } = useQuery({
    queryKey: ["watchlist"],
    queryFn: async () => {
      const res = await api.watchlist.$get();
      if (!res.ok) return {};
      return res.json();
    },
  });

  const rawItems: any[] = (raw as any)?.watchlist || [];

  // Sort items
  const items = sortMode === "expiry"
    ? [...rawItems].sort((a, b) => {
        const aExp = a.player?.contractExpiry ? new Date(a.player.contractExpiry).getTime() : Infinity;
        const bExp = b.player?.contractExpiry ? new Date(b.player.contractExpiry).getTime() : Infinity;
        return aExp - bExp;
      })
    : rawItems;

  const removeMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.watchlist[":id"].$delete({ param: { id } });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["watchlist"] }),
  });

  const updatePriorityMutation = useMutation({
    mutationFn: async ({ id, priority }: { id: string; priority: string }) => {
      await api.watchlist[":id"].$patch({ param: { id }, json: { priority } });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["watchlist"] }),
  });

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-xs font-mono mb-1" style={{ color: "#a3e635", letterSpacing: "0.1em" }}>MONITORAGGIO</p>
          <h1 className="text-4xl font-bold tracking-wider" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}>{t.watchlist}</h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSortMode(sortMode === "priority" ? "expiry" : "priority")}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold"
            style={{ background: sortMode === "expiry" ? "#fb923c22" : "#1a1a24", color: sortMode === "expiry" ? "#fb923c" : "#94a3b8", border: `1px solid ${sortMode === "expiry" ? "#fb923c44" : "#252532"}`, fontFamily: "'Barlow Condensed', sans-serif", cursor: "pointer" }}
          >
            <Clock size={12} /> {sortMode === "expiry" ? "SCADENZA ↑" : "ORDINA SCADENZA"}
          </button>
          <button
            onClick={() => exportCSV(items)}
            disabled={items.length === 0}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold"
            style={{ background: "#1a1a24", color: "#94a3b8", border: "1px solid #252532", fontFamily: "'Barlow Condensed', sans-serif", cursor: items.length === 0 ? "not-allowed" : "pointer", opacity: items.length === 0 ? 0.4 : 1 }}
          >
            <Download size={12} /> ESPORTA CSV
          </button>
          <Link href="/players" className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm" style={{ background: "#1a1a24", color: "#94a3b8", border: "1px solid #252532", fontFamily: "'Barlow Condensed', sans-serif" }}>
            <Users size={14} /> {t.players}
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-6 h-6 border-2 border-lime-400 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl p-12 text-center" style={{ background: "#12121a", border: "1px solid #252532" }}>
          <Star size={40} className="mx-auto mb-3" style={{ color: "#252532" }} />
          <p className="text-sm mb-4" style={{ color: "#475569" }}>{t.watchlistEmpty}</p>
          <Link href="/players" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold" style={{ background: "#a3e635", color: "#000", fontFamily: "'Barlow Condensed', sans-serif" }}>
            {t.players} <ArrowRight size={14} />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {sortMode === "expiry" ? (
            // Flat list sorted by contract expiry
            <div className="rounded-2xl overflow-hidden" style={{ background: "#12121a", border: "1px solid #252532" }}>
              <div className="divide-y" style={{ borderColor: "#1a1a24" }}>
                {items.map((w: any) => {
                  const contractStatus = getContractStatus(w.player?.contractExpiry);
                  const pStyle = getPriorityStyle(w.priority);
                  return (
                    <WatchlistRow key={w.id} w={w} contractStatus={contractStatus} pStyle={pStyle}
                      onPriority={(priority) => updatePriorityMutation.mutate({ id: w.id, priority })}
                      onRemove={() => removeMutation.mutate(w.id)} t={t} />
                  );
                })}
              </div>
            </div>
          ) : (
            ["high", "medium", "low"].map((priority) => {
              const group = items.filter((w) => w.priority === priority);
              if (group.length === 0) return null;
              const style = getPriorityStyle(priority);
              return (
                <div key={priority}>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-bold uppercase tracking-widest px-2 py-0.5 rounded" style={{ background: style.bg, color: style.color, fontFamily: "'Barlow Condensed', sans-serif" }}>
                      {t[priority as "high" | "medium" | "low"]}
                    </span>
                    <span className="text-xs font-mono" style={{ color: "#475569" }}>{group.length}</span>
                  </div>
                  <div className="rounded-2xl overflow-hidden" style={{ background: "#12121a", border: "1px solid #252532" }}>
                    <div className="divide-y" style={{ borderColor: "#1a1a24" }}>
                      {group.map((w: any) => {
                        const contractStatus = getContractStatus(w.player?.contractExpiry);
                        return (
                          <WatchlistRow key={w.id} w={w} contractStatus={contractStatus} pStyle={style}
                            onPriority={(p) => updatePriorityMutation.mutate({ id: w.id, priority: p })}
                            onRemove={() => removeMutation.mutate(w.id)} t={t} />
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </Layout>
  );
}
