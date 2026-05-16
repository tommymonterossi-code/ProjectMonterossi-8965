import { Component, useEffect, useState, type ReactNode } from "react";

class WidgetErrorBoundary extends Component<{ children: ReactNode }, { error: boolean }> {
  state = { error: false };
  static getDerivedStateFromError() { return { error: true }; }
  render() { return this.state.error ? null : this.props.children; }
}

const COLORS = {
  bg: "#0a0a0f",
  card: "rgba(20,20,30,0.96)",
  border: "rgba(163,230,53,0.22)",
  lime: "#a3e635",
  text: "#f8fafc",
  muted: "#94a3b8",
};

type Msg = { role: "assistant" | "user"; text: string };

export function AIChatWidget() {
  return <WidgetErrorBoundary><AIChatWidgetInner /></WidgetErrorBoundary>;
}

function AIChatWidgetInner() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", text: "Ciao, sono T-ScoutID. Scrivimi una richiesta o un dubbio sullo scouting." },
  ]);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("tscout_chat_open");
    if (saved === "1") setOpen(true);
  }, []);

  useEffect(() => {
    localStorage.setItem("tscout_chat_open", open ? "1" : "0");
  }, [open]);

  async function send() {
    const text = input.trim();
    if (!text || sending) return;
    setSending(true);
    setMessages((m) => [...m, { role: "user", text }]);
    setInput("");
    try {
      const res = await fetch("/api/agent/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, messages }),
      });
      const data = await res.json();
      const reply = data.reply ?? "Messaggio ricevuto. Ti rispondo a breve.";
      setMessages((m) => [...m, { role: "assistant", text: reply }]);
    } catch {
      setMessages((m) => [...m, { role: "assistant", text: "Connessione non disponibile. Riprova tra poco." }]);
    } finally {
      setSending(false);
    }
  }

  return (
    <div style={{ position: "fixed", right: 16, bottom: 16, zIndex: 80, width: open ? 340 : 68 }}>
      {open ? (
        <div style={{
          background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 18,
          boxShadow: "0 18px 50px rgba(0,0,0,0.45)", overflow: "hidden",
          backdropFilter: "blur(12px)",
        }}>
          <div style={{ padding: "12px 14px", borderBottom: `1px solid rgba(255,255,255,0.06)`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ color: COLORS.lime, fontSize: 12, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase" }}>T-ScoutID AI</div>
              <div style={{ color: COLORS.muted, fontSize: 11 }}>Italiano + English</div>
            </div>
            <button onClick={() => setOpen(false)} style={{ background: "transparent", border: 0, color: COLORS.muted, cursor: "pointer", fontSize: 18 }}>×</button>
          </div>
          <div style={{ padding: 12, maxHeight: 300, overflowY: "auto", display: "flex", flexDirection: "column", gap: 10 }}>
            {messages.map((m, i) => (
              <div key={i} style={{
                alignSelf: m.role === "user" ? "flex-end" : "flex-start",
                maxWidth: "88%",
                padding: "10px 12px",
                borderRadius: 14,
                background: m.role === "user" ? "rgba(163,230,53,0.12)" : "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.05)",
                color: COLORS.text,
                fontSize: 13,
                lineHeight: 1.5,
              }}>{m.text}</div>
            ))}
          </div>
          <div style={{ padding: 12, borderTop: `1px solid rgba(255,255,255,0.06)`, display: "grid", gap: 8 }}>
            <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={3} placeholder="Scrivi qui..." style={{ width: "100%", resize: "none", background: COLORS.bg, color: COLORS.text, border: `1px solid rgba(163,230,53,0.18)`, borderRadius: 12, padding: 10, fontFamily: "inherit", outline: "none" }} />
            <button onClick={send} disabled={sending} style={{ background: COLORS.lime, color: COLORS.bg, border: 0, borderRadius: 12, padding: "10px 12px", fontWeight: 800, cursor: "pointer" }}>{sending ? "Invio..." : "Invia"}</button>
          </div>
        </div>
      ) : (
        <button onClick={() => setOpen(true)} style={{ width: 56, height: 56, borderRadius: 18, border: `1px solid ${COLORS.border}`, background: COLORS.card, color: COLORS.lime, cursor: "pointer", boxShadow: "0 18px 40px rgba(0,0,0,0.45)" }} title="Apri T-ScoutID AI">
          AI
        </button>
      )}
    </div>
  );
}
