// RatingSlider — slider 1-10 con colori semantici per valutazione scout
// 1-4 = ROSSO (insufficiente), 5-7 = GIALLO (sufficiente), 8-10 = VERDE (eccellente)
import React from "react";

export function ratingColor(v: number | null | undefined): string {
  if (!v) return "#334155";
  if (v >= 8) return "#a3e635";
  if (v >= 5) return "#fbbf24";
  return "#ef4444";
}

export function ratingLabel(v: number | null | undefined): string {
  if (!v) return "—";
  if (v >= 9) return "ELITE";
  if (v >= 8) return "OTTIMO";
  if (v >= 7) return "BUONO";
  if (v >= 5) return "SUFFICIENTE";
  if (v >= 3) return "INSUFFICIENTE";
  return "SCARSO";
}

interface RatingSliderProps {
  label: string;
  value: number | null | undefined;
  onChange?: (v: number) => void;
  readonly?: boolean;
  description?: string;
}

export function RatingSlider({ label, value, onChange, readonly = false, description }: RatingSliderProps) {
  const v = value ?? 0;
  const color = ratingColor(v || null);

  return (
    <div style={{ marginBottom: 2 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
        <div>
          <span style={{ fontSize: 11, fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#94a3b8" }}>
            {label}
          </span>
          {description && (
            <span style={{ fontSize: 10, color: "#475569", marginLeft: 6, fontFamily: "Inter, sans-serif" }}>{description}</span>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {v > 0 && (
            <span style={{ fontSize: 10, fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700, letterSpacing: "0.1em", color, background: color + "22", padding: "2px 8px", borderRadius: 6 }}>
              {ratingLabel(v)}
            </span>
          )}
          <span style={{ fontSize: 18, fontFamily: "monospace", fontWeight: 700, color: v > 0 ? color : "#334155", minWidth: 28, textAlign: "right" }}>
            {v > 0 ? v.toFixed(1) : "—"}
          </span>
        </div>
      </div>

      {!readonly ? (
        <div style={{ position: "relative" }}>
          <input
            type="range"
            className="rating-slider"
            min={0} max={10} step={0.5}
            value={v}
            onChange={(e) => onChange?.(parseFloat(e.target.value))}
            style={{
              background: v > 0
                ? `linear-gradient(to right, ${color} 0%, ${color} ${v * 10}%, #1e1e2a ${v * 10}%, #1e1e2a 100%)`
                : "#1e1e2a",
              ["--thumb-color" as string]: v > 0 ? color : "#334155",
            } as React.CSSProperties}
          />
          {/* Tick markers */}
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 2 }}>
            {[1,2,3,4,5,6,7,8,9,10].map(n => (
              <span key={n} style={{ fontSize: 8, color: n <= v ? color + "88" : "#252532", fontFamily: "monospace" }}>{n}</span>
            ))}
          </div>
        </div>
      ) : (
        <div style={{ height: 6, borderRadius: 3, background: "#1e1e2a", overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${v * 10}%`, background: color, borderRadius: 3, transition: "width 0.3s" }} />
        </div>
      )}
    </div>
  );
}

// Leggenda da mostrare sopra ogni sezione con rating
export function RatingLegend() {
  return (
    <div style={{
      display: "flex", gap: 16, alignItems: "center", padding: "10px 14px",
      background: "#0e0e18", border: "1px solid #1e1e2a", borderRadius: 10, marginBottom: 16
    }}>
      <span style={{ fontSize: 10, color: "#475569", fontFamily: "Inter, sans-serif", marginRight: 4 }}>SCALA:</span>
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#ef4444" }} />
        <span style={{ fontSize: 10, color: "#ef4444", fontFamily: "Inter, sans-serif" }}>1–4 Insufficiente</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#fbbf24" }} />
        <span style={{ fontSize: 10, color: "#fbbf24", fontFamily: "Inter, sans-serif" }}>5–7 Sufficiente</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#a3e635" }} />
        <span style={{ fontSize: 10, color: "#a3e635", fontFamily: "Inter, sans-serif" }}>8–10 Eccellente</span>
      </div>
      <span style={{ fontSize: 9, color: "#334155", fontFamily: "Inter, sans-serif", marginLeft: "auto", maxWidth: 200, lineHeight: 1.3 }}>
        La valutazione riflette il rendimento atteso in contesti competitivi di alto livello
      </span>
    </div>
  );
}
