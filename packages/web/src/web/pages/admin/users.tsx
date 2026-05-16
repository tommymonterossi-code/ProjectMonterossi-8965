import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Layout } from "../../components/layout";
import { useState } from "react";
import { Shield, Users, FileText, User, Crown, Trash2, ChevronDown } from "lucide-react";

const PLAN_LABELS: Record<string, string> = {
  free: "Free",
  pro: "Pro",
  elite: "Elite",
};

const PLAN_COLORS: Record<string, string> = {
  free: "#475569",
  pro: "#a3e635",
  elite: "#a855f7",
};

async function apiFetch(path: string, options?: RequestInit) {
  const res = await fetch(`/api${path}`, {
    ...options,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(options?.headers ?? {}) },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export default function AdminUsers() {
  const qc = useQueryClient();
  const [planOpen, setPlanOpen] = useState<string | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-users"],
    queryFn: () => apiFetch("/admin/users"),
  });

  const changePlan = useMutation({
    mutationFn: ({ userId, plan }: { userId: string; plan: string }) =>
      apiFetch(`/admin/users/${userId}/plan`, {
        method: "PATCH",
        body: JSON.stringify({ plan }),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-users"] });
      setPlanOpen(null);
    },
  });

  if (error) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center" style={{ background: "#080810" }}>
          <div className="text-center">
            <Shield size={48} className="mx-auto mb-4" style={{ color: "#ef4444" }} />
            <p style={{ color: "#ef4444", fontFamily: "'Barlow Condensed', sans-serif", fontSize: 20, letterSpacing: 2 }}>
              ACCESSO NEGATO
            </p>
            <p className="mt-2 text-sm" style={{ color: "#475569" }}>Solo l'admin può vedere questa pagina.</p>
          </div>
        </div>
      </Layout>
    );
  }

  const users = data?.users ?? [];

  return (
    <Layout>
      <div className="min-h-screen px-4 py-8 max-w-6xl mx-auto" style={{ background: "#080810" }}>
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: "#a3e63514", border: "1px solid #a3e63530" }}>
            <Shield size={22} style={{ color: "#a3e635" }} />
          </div>
          <div>
            <p className="text-xs font-mono uppercase tracking-widest" style={{ color: "#a3e635" }}>Admin Panel</p>
            <h1 className="text-3xl font-bold tracking-tight" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}>
              Gestione Utenti
            </h1>
          </div>
          <div className="ml-auto flex items-center gap-2 px-4 py-2 rounded-xl" style={{ background: "#1a1a2e", border: "1px solid #252532" }}>
            <Users size={16} style={{ color: "#a3e635" }} />
            <span className="text-sm font-bold" style={{ color: "#f8fafc" }}>{users.length} utenti</span>
          </div>
        </div>

        {/* Stats row */}
        {!isLoading && (
          <div className="grid grid-cols-3 gap-4 mb-8">
            {[
              { label: "Totale utenti", value: users.length, color: "#a3e635" },
              { label: "Piano Pro/Elite", value: users.filter((u: any) => u.profile?.plan !== "free").length, color: "#a855f7" },
              { label: "Report totali", value: users.reduce((s: number, u: any) => s + (u.reportCount ?? 0), 0), color: "#06b6d4" },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl p-5" style={{ background: "#0d0d1a", border: "1px solid #1e1e30" }}>
                <p className="text-xs uppercase tracking-widest mb-1" style={{ color: "#475569", fontFamily: "'Barlow Condensed', sans-serif" }}>{s.label}</p>
                <p className="text-3xl font-bold font-mono" style={{ color: s.color }}>{s.value}</p>
              </div>
            ))}
          </div>
        )}

        {/* Table */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: "#a3e635", borderTopColor: "transparent" }} />
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-20">
            <p style={{ color: "#475569" }}>Nessun utente registrato.</p>
          </div>
        ) : (
          <div className="rounded-2xl overflow-hidden" style={{ border: "1px solid #1e1e30" }}>
            {/* Table header */}
            <div className="grid grid-cols-[1fr_1fr_80px_80px_120px] gap-4 px-6 py-3" style={{ background: "#0d0d1a", borderBottom: "1px solid #1e1e30" }}>
              {["UTENTE", "EMAIL", "REPORT", "GIOCATORI", "PIANO"].map((h) => (
                <p key={h} className="text-xs font-bold uppercase tracking-widest" style={{ color: "#334155", fontFamily: "'Barlow Condensed', sans-serif" }}>{h}</p>
              ))}
            </div>

            {users.map((u: any, i: number) => {
              const plan = u.profile?.plan ?? "free";
              return (
                <div
                  key={u.profile?.userId ?? i}
                  className="grid grid-cols-[1fr_1fr_80px_80px_120px] gap-4 px-6 py-4 items-center transition-colors hover:bg-white/[0.02]"
                  style={{ borderBottom: i < users.length - 1 ? "1px solid #1e1e30" : "none" }}
                >
                  {/* Nome */}
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "#1a1a2e" }}>
                      <User size={15} style={{ color: "#475569" }} />
                    </div>
                    <span className="font-semibold truncate" style={{ color: "#f8fafc", fontSize: 14 }}>{u.user?.name ?? "—"}</span>
                  </div>

                  {/* Email */}
                  <span className="text-sm truncate" style={{ color: "#64748b" }}>{u.user?.email ?? "—"}</span>

                  {/* Report */}
                  <div className="flex items-center gap-1.5">
                    <FileText size={13} style={{ color: "#334155" }} />
                    <span className="font-mono text-sm font-bold" style={{ color: "#94a3b8" }}>{u.reportCount ?? 0}</span>
                  </div>

                  {/* Giocatori */}
                  <div className="flex items-center gap-1.5">
                    <Users size={13} style={{ color: "#334155" }} />
                    <span className="font-mono text-sm font-bold" style={{ color: "#94a3b8" }}>{u.playerCount ?? 0}</span>
                  </div>

                  {/* Piano + dropdown */}
                  <div className="relative">
                    <button
                      onClick={() => setPlanOpen(planOpen === u.profile?.userId ? null : u.profile?.userId)}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all"
                      style={{
                        background: `${PLAN_COLORS[plan]}18`,
                        border: `1px solid ${PLAN_COLORS[plan]}40`,
                        color: PLAN_COLORS[plan],
                        fontFamily: "'Barlow Condensed', sans-serif",
                      }}
                    >
                      {plan === "pro" || plan === "elite" ? <Crown size={11} /> : null}
                      {PLAN_LABELS[plan]}
                      <ChevronDown size={11} />
                    </button>

                    {planOpen === u.profile?.userId && (
                      <div className="absolute right-0 top-full mt-1 z-50 rounded-xl overflow-hidden shadow-2xl" style={{ background: "#1a1a2e", border: "1px solid #252532", minWidth: 120 }}>
                        {["free", "pro", "elite"].map((p) => (
                          <button
                            key={p}
                            onClick={() => changePlan.mutate({ userId: u.profile.userId, plan: p })}
                            className="w-full text-left px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition-colors hover:bg-white/5"
                            style={{
                              color: PLAN_COLORS[p],
                              fontFamily: "'Barlow Condensed', sans-serif",
                              background: p === plan ? `${PLAN_COLORS[p]}10` : "transparent",
                            }}
                          >
                            {PLAN_LABELS[p]}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Close dropdown on outside click */}
        {planOpen && (
          <div className="fixed inset-0 z-40" onClick={() => setPlanOpen(null)} />
        )}
      </div>
    </Layout>
  );
}
