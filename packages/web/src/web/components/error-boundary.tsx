import React from "react";
import { Target } from "lucide-react";

interface State { hasError: boolean; error?: Error }

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("[T-ScoutID Error]", error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center gap-4 p-8"
        style={{ background: "#0a0a0f", color: "#f8fafc" }}
      >
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center"
          style={{ background: "#ef444422", border: "1px solid #ef444444" }}
        >
          <Target size={24} style={{ color: "#ef4444" }} />
        </div>
        <h1
          className="text-3xl font-bold tracking-wider"
          style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
        >
          Qualcosa è andato storto
        </h1>
        <p className="text-sm text-center max-w-sm" style={{ color: "#94a3b8", fontFamily: "Inter, sans-serif" }}>
          {this.state.error?.message || "Errore imprevisto. Ricarica la pagina."}
        </p>
        <button
          onClick={() => window.location.reload()}
          className="px-6 py-3 rounded-xl text-sm font-bold"
          style={{ background: "#a3e635", color: "#000", fontFamily: "'Barlow Condensed', sans-serif" }}
        >
          Ricarica
        </button>
      </div>
    );
  }
}
