import { useLocation } from "wouter";
import { Layout } from "../components/layout";
import { useT } from "../lib/i18n";
import { Home, ArrowLeft } from "lucide-react";

export default function NotFound() {
  const { t } = useT();
  const [, navigate] = useLocation();

  return (
    <Layout>
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <p className="text-xs font-mono mb-2" style={{ color: "#a3e635", letterSpacing: "0.15em" }}>404</p>
        <h1
          className="text-6xl font-black tracking-wider mb-4"
          style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}
        >
          NON TROVATO
        </h1>
        <p className="text-base mb-8 max-w-sm" style={{ color: "#94a3b8" }}>
          La pagina che cerchi non esiste o è stata spostata.
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold"
            style={{
              background: "#a3e635",
              color: "#000",
              fontFamily: "'Barlow Condensed', sans-serif",
            }}
          >
            <Home size={14} /> Dashboard
          </button>
          <button
            onClick={() => window.history.back()}
            className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm"
            style={{
              background: "transparent",
              border: "1px solid #252532",
              color: "#94a3b8",
              fontFamily: "'Barlow Condensed', sans-serif",
            }}
          >
            <ArrowLeft size={14} /> {t.back}
          </button>
        </div>
      </div>
    </Layout>
  );
}
