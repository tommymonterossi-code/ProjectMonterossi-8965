import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";

export function OfflineBanner() {
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  if (online) return null;

  return (
    <div style={{ position: "sticky", top: 0, zIndex: 50, background: "#fb923c", color: "#0a0a0f", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "10px 24px", display: "flex", alignItems: "center", gap: 10, fontSize: 13, fontWeight: 700 }}>
        <WifiOff size={16} />
        Modalità offline attiva: i nuovi report vengono salvati localmente e sincronizzati quando torni online.
      </div>
    </div>
  );
}
