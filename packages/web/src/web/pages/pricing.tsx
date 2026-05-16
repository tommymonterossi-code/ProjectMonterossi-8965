import { Layout } from "../components/layout";
import { CheckCircle, Crown, Zap, Mail } from "lucide-react";

const FREE_FEATURES = [
  "10 giocatori",
  "5 partite",
  "Tutte le macro aree di valutazione",
  "Export PDF report",
  "App mobile",
];

const PRO_FEATURES = [
  "Giocatori illimitati",
  "Partite illimitate",
  "Tutte le macro aree di valutazione",
  "App mobile + desktop",
  "Export PDF report",
  "Priorità supporto",
];

export default function Pricing() {
  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        <p className="text-xs font-mono mb-1" style={{ color: "#a3e635", letterSpacing: "0.1em" }}>UPGRADE</p>
        <h1
          className="text-4xl font-bold tracking-wider mb-2"
          style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}
        >
          Piani
        </h1>
        <p className="text-sm mb-8" style={{ color: "#94a3b8", fontFamily: "Inter, sans-serif" }}>
          T-ScoutID è attualmente in fase di sviluppo. Il piano Pro sarà disponibile a breve.
        </p>

        <div className="grid sm:grid-cols-2 gap-4">
          {/* Free */}
          <div
            className="rounded-2xl p-7 flex flex-col"
            style={{ background: "#12121a", border: "1px solid #252532" }}
          >
            <div className="flex items-center gap-2 mb-1">
              <Zap size={16} style={{ color: "#94a3b8" }} />
              <span className="font-bold tracking-wider text-lg" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}>
                Free
              </span>
            </div>
            <p className="text-xs mb-5" style={{ color: "#94a3b8", fontFamily: "Inter, sans-serif" }}>
              Per iniziare — sempre gratuito
            </p>
            <ul className="space-y-2.5 flex-1 mb-6">
              {FREE_FEATURES.map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm" style={{ fontFamily: "Inter, sans-serif", color: "#94a3b8" }}>
                  <CheckCircle size={13} style={{ color: "#475569", flexShrink: 0 }} />
                  {f}
                </li>
              ))}
            </ul>
            <div
              className="w-full py-3 rounded-xl text-sm font-bold text-center"
              style={{ background: "#252532", color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.05em" }}
            >
              Piano attuale
            </div>
          </div>

          {/* Pro */}
          <div
            className="rounded-2xl p-7 flex flex-col relative overflow-hidden"
            style={{ background: "#12121a", border: "2px solid #a3e635" }}
          >
            <div
              className="absolute top-4 right-4 text-xs font-bold px-2.5 py-1 rounded-full"
              style={{ background: "#a3e635", color: "#000", fontFamily: "'Barlow Condensed', sans-serif" }}
            >
              PROSSIMAMENTE
            </div>

            <div className="flex items-center gap-2 mb-1">
              <Crown size={16} style={{ color: "#a3e635" }} />
              <span className="font-bold tracking-wider text-lg" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#a3e635" }}>
                Pro
              </span>
            </div>
            <p className="text-xs mb-5" style={{ color: "#94a3b8", fontFamily: "Inter, sans-serif" }}>
              Per scout professionisti
            </p>
            <ul className="space-y-2.5 flex-1 mb-6">
              {PRO_FEATURES.map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm" style={{ fontFamily: "Inter, sans-serif", color: "#f8fafc" }}>
                  <CheckCircle size={13} style={{ color: "#a3e635", flexShrink: 0 }} />
                  {f}
                </li>
              ))}
            </ul>
            <a
              href="mailto:info@t-scoutid.app?subject=Interesse piano Pro"
              className="w-full py-3 rounded-xl text-sm font-bold text-center flex items-center justify-center gap-2 transition-all"
              style={{ background: "#a3e635", color: "#000", fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.05em" }}
            >
              <Mail size={14} /> Contattaci per il Pro
            </a>
          </div>
        </div>

        {/* Note */}
        <div
          className="rounded-2xl p-6 mt-6"
          style={{ background: "#12121a", border: "1px solid #252532" }}
        >
          <h2 className="font-bold tracking-wider mb-4 text-sm uppercase" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc", letterSpacing: "0.1em" }}>
            Note
          </h2>
          <div className="space-y-3 text-sm" style={{ fontFamily: "Inter, sans-serif" }}>
            <div>
              <p className="font-medium mb-1" style={{ color: "#f8fafc" }}>I dati del piano Free rimangono al momento dell'upgrade?</p>
              <p style={{ color: "#94a3b8" }}>Sì. Tutti i tuoi giocatori, report e partite vengono mantenuti.</p>
            </div>
            <div className="border-t pt-3" style={{ borderColor: "#252532" }}>
              <p className="font-medium mb-1" style={{ color: "#f8fafc" }}>Quando sarà disponibile il piano Pro?</p>
              <p style={{ color: "#94a3b8" }}>Stiamo lavorando per renderlo disponibile il prima possibile. Scrivici per essere tra i primi a saperlo.</p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
