import { useState } from "react";
import { Layout } from "../components/layout";
import { useT } from "../lib/i18n";
import { useSession } from "../lib/auth";
import { User, Globe, Shield, Save, CheckCircle } from "lucide-react";

export default function Settings() {
  const { t, lang, setLang } = useT();
  const { data: session } = useSession();
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <p className="text-xs font-mono mb-1" style={{ color: "#a3e635", letterSpacing: "0.1em" }}>CONFIG</p>
        <h1
          className="text-4xl font-bold tracking-wider mb-6"
          style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}
        >
          {t.settings}
        </h1>

        {/* Profile */}
        <div
          className="rounded-2xl p-6 mb-4"
          style={{ background: "#12121a", border: "1px solid #252532" }}
        >
          <div className="flex items-center gap-2 mb-4">
            <User size={14} style={{ color: "#a3e635" }} />
            <h2
              className="font-bold tracking-wider text-sm uppercase"
              style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc", letterSpacing: "0.1em" }}
            >
              Profilo
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-bold"
              style={{ background: "#252532", color: "#a3e635", fontFamily: "'Barlow Condensed', sans-serif" }}
            >
              {session?.user.name?.[0]?.toUpperCase() || "S"}
            </div>
            <div>
              <p
                className="font-bold text-lg tracking-wide"
                style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}
              >
                {session?.user.name || "—"}
              </p>
              <p className="text-sm" style={{ color: "#94a3b8", fontFamily: "Inter, sans-serif" }}>
                {session?.user.email}
              </p>
            </div>
          </div>
        </div>

        {/* Language */}
        <div
          className="rounded-2xl p-6 mb-4"
          style={{ background: "#12121a", border: "1px solid #252532" }}
        >
          <div className="flex items-center gap-2 mb-4">
            <Globe size={14} style={{ color: "#06b6d4" }} />
            <h2
              className="font-bold tracking-wider text-sm uppercase"
              style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc", letterSpacing: "0.1em" }}
            >
              Lingua / Language
            </h2>
          </div>
          <div className="flex gap-2">
            {([
              { code: "it", label: "Italiano" },
              { code: "en", label: "English" },
              { code: "es", label: "Español" },
            ] as const).map((l) => (
              <button
                key={l.code}
                onClick={() => setLang(l.code)}
                className="px-4 py-2.5 rounded-xl text-sm font-bold transition-all"
                style={{
                  background: lang === l.code ? "#a3e635" : "#1a1a24",
                  color: lang === l.code ? "#000" : "#94a3b8",
                  border: lang === l.code ? "none" : "1px solid #252532",
                  fontFamily: "'Barlow Condensed', sans-serif",
                  letterSpacing: "0.05em",
                }}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        {/* Plan */}
        <div
          className="rounded-2xl p-6 mb-4"
          style={{ background: "#12121a", border: "1px solid #252532" }}
        >
          <div className="flex items-center gap-2 mb-4">
            <Shield size={14} style={{ color: "#a855f7" }} />
            <h2
              className="font-bold tracking-wider text-sm uppercase"
              style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc", letterSpacing: "0.1em" }}
            >
              {t.currentPlan}
            </h2>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p
                className="font-bold text-lg"
                style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}
              >
                Free
              </p>
              <p className="text-xs" style={{ color: "#94a3b8", fontFamily: "Inter, sans-serif" }}>
                10 giocatori · 5 partite
              </p>
            </div>
            <a
              href="/pricing"
              className="px-4 py-2 rounded-xl text-sm font-bold"
              style={{
                background: "#a855f722",
                color: "#a855f7",
                border: "1px solid #a855f733",
                fontFamily: "'Barlow Condensed', sans-serif",
                letterSpacing: "0.05em",
              }}
            >
              {t.upgrade}
            </a>
          </div>
        </div>

        {saved && (
          <div
            className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm mb-3"
            style={{ background: "#a3e63522", border: "1px solid #a3e63544", color: "#a3e635" }}
          >
            <CheckCircle size={14} /> Salvato!
          </div>
        )}

        <button
          onClick={handleSave}
          className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold"
          style={{
            background: "#a3e635",
            color: "#000",
            fontFamily: "'Barlow Condensed', sans-serif",
            letterSpacing: "0.05em",
          }}
        >
          <Save size={14} /> {t.save}
        </button>
      </div>
    </Layout>
  );
}
