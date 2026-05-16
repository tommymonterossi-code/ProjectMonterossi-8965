import { Layout } from "../components/layout";
import { Bot, Mic, Sparkles, MessageSquareText, Upload, FileAudio } from "lucide-react";
import { useState } from "react";

export default function AssistantPage() {
  const [text, setText] = useState("");
  const [transcript, setTranscript] = useState("");
  const [loading, setLoading] = useState(false);

  const uploadAudio = async (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    setLoading(true);
    try {
      const res = await fetch("/api/transcribe/audio", { method: "POST", body: fd });
      const data = await res.json();
      setTranscript(data.text || "");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-6 py-10">
        <p className="text-xs font-mono mb-1" style={{ color: "#a3e635", letterSpacing: "0.1em" }}>ASSISTANT</p>
        <h1 className="text-4xl font-bold mb-3" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc" }}>Scout Assistant</h1>
        <p className="max-w-2xl text-sm mb-8" style={{ color: "#94a3b8" }}>
          Consigli, trascrizione audio e supporto operativo per relazioni, report e osservazioni sul campo.
        </p>

        <div className="grid lg:grid-cols-3 gap-5">
          <Card icon={Bot} title="AI consigli" desc="Suggerimenti rapidi su giocatori, coach e squadre." />
          <Card icon={Mic} title="Trascrizione" desc="Carica un audio e trasformalo in testo." />
          <Card icon={Sparkles} title="Assistenza" desc="Supporto contestuale per compilare relazioni." />
        </div>

        <div className="mt-6 grid lg:grid-cols-2 gap-5">
          <div className="rounded-2xl p-5" style={{ background: "#12121a", border: "1px solid #252532" }}>
            <div className="flex items-center gap-2 mb-4">
              <MessageSquareText size={14} style={{ color: "#a3e635" }} />
              <p className="text-xs uppercase tracking-widest" style={{ color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>Chat assistente</p>
            </div>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Scrivi una domanda, un dubbio tattico o una nota da sviluppare..."
              className="w-full min-h-40 rounded-xl p-4 outline-none resize-none"
              style={{ background: "#0f0f17", border: "1px solid #252532", color: "#f8fafc" }}
            />
          </div>

          <div className="rounded-2xl p-5" style={{ background: "#12121a", border: "1px solid #252532" }}>
            <div className="flex items-center gap-2 mb-4">
              <FileAudio size={14} style={{ color: "#a3e635" }} />
              <p className="text-xs uppercase tracking-widest" style={{ color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>Trascrizione audio</p>
            </div>
            <label className="flex flex-col items-center justify-center gap-3 rounded-xl p-6 cursor-pointer" style={{ background: "#0f0f17", border: "1px dashed #252532" }}>
              <Upload size={18} style={{ color: "#a3e635" }} />
              <span className="text-sm" style={{ color: "#cbd5e1" }}>{loading ? "Trascrizione in corso..." : "Carica audio (mp3, wav, m4a)"}</span>
              <input type="file" accept="audio/*" className="hidden" onChange={(e) => e.target.files?.[0] && uploadAudio(e.target.files[0])} />
            </label>
            <div className="mt-4 rounded-xl p-4 min-h-32" style={{ background: "#0f0f17", border: "1px solid #252532" }}>
              <p className="text-xs uppercase tracking-widest mb-2" style={{ color: "#94a3b8", fontFamily: "'Barlow Condensed', sans-serif" }}>Output</p>
              <p className="text-sm leading-relaxed" style={{ color: "#cbd5e1" }}>{transcript || "Qui appare la trascrizione."}</p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

function Card({ icon: Icon, title, desc }: { icon: any; title: string; desc: string }) {
  return (
    <div className="rounded-2xl p-5" style={{ background: "#12121a", border: "1px solid #252532" }}>
      <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4" style={{ background: "#a3e63522" }}>
        <Icon size={18} style={{ color: "#a3e635" }} />
      </div>
      <h3 className="text-lg font-bold mb-2" style={{ color: "#f8fafc", fontFamily: "'Barlow Condensed', sans-serif" }}>{title}</h3>
      <p className="text-sm" style={{ color: "#94a3b8" }}>{desc}</p>
    </div>
  );
}
