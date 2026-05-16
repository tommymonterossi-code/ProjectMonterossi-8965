// Componente Somatotipo con SVG silhouette stilizzate

const SOMATOTIPI = [
  {
    key: "ectomorfo",
    label: "Ectomorfo",
    desc: "Magrezza, ossatura fine, difficoltà ad aumentare massa",
    color: "#06b6d4",
  },
  {
    key: "ecto-meso",
    label: "Ecto-Meso",
    desc: "Magro ma atletico, buona muscolatura senza eccesso di massa",
    color: "#a3e635",
  },
  {
    key: "mesomorfo",
    label: "Mesomorfo",
    desc: "Atletico, muscoloso, spalle larghe, vita stretta",
    color: "#a3e635",
  },
  {
    key: "meso-endo",
    label: "Meso-Endo",
    desc: "Corporatura robusta, muscoloso ma tendente alla massa",
    color: "#fb923c",
  },
  {
    key: "endomorfo",
    label: "Endomorfo",
    desc: "Corporatura larga, tendenza ad accumulare massa",
    color: "#fb923c",
  },
] as const;

type SomatotipoKey = "ectomorfo" | "ecto-meso" | "mesomorfo" | "meso-endo" | "endomorfo" | null | undefined;

// SVG silhouette per ogni somatotipo
function SilhouetteEctomorfo({ active }: { active: boolean }) {
  const c = active ? "#06b6d4" : "#334155";
  return (
    <svg viewBox="0 0 60 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
      {/* Testa */}
      <ellipse cx="30" cy="12" rx="8" ry="9" fill={c} opacity={active ? 1 : 0.4} />
      {/* Collo */}
      <rect x="27" y="20" width="6" height="5" fill={c} opacity={active ? 1 : 0.4} />
      {/* Busto stretto */}
      <path d="M19 25 L41 25 L38 62 L22 62 Z" fill={c} opacity={active ? 0.9 : 0.35} />
      {/* Spalle strette */}
      <ellipse cx="17" cy="27" rx="5" ry="4" fill={c} opacity={active ? 0.8 : 0.3} />
      <ellipse cx="43" cy="27" rx="5" ry="4" fill={c} opacity={active ? 0.8 : 0.3} />
      {/* Braccia sottili */}
      <path d="M16 28 L11 58 L14 58 L18 30" fill={c} opacity={active ? 0.7 : 0.3} />
      <path d="M44 28 L49 58 L46 58 L42 30" fill={c} opacity={active ? 0.7 : 0.3} />
      {/* Bacino stretto */}
      <path d="M22 62 L38 62 L36 75 L24 75 Z" fill={c} opacity={active ? 0.9 : 0.35} />
      {/* Gambe sottili */}
      <path d="M24 75 L22 110 L27 110 L29 75" fill={c} opacity={active ? 0.8 : 0.3} />
      <path d="M36 75 L38 110 L33 110 L31 75" fill={c} opacity={active ? 0.8 : 0.3} />
    </svg>
  );
}

function SilhouetteEctoMeso({ active }: { active: boolean }) {
  const c = active ? "#a3e635" : "#334155";
  return (
    <svg viewBox="0 0 60 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
      {/* Testa */}
      <ellipse cx="30" cy="12" rx="9" ry="9.5" fill={c} opacity={active ? 1 : 0.4} />
      {/* Collo */}
      <rect x="26" y="20" width="8" height="5" fill={c} opacity={active ? 1 : 0.4} />
      {/* Busto leggermente più largo */}
      <path d="M16 25 L44 25 L40 62 L20 62 Z" fill={c} opacity={active ? 0.9 : 0.35} />
      {/* Spalle */}
      <ellipse cx="14" cy="27" rx="6" ry="4.5" fill={c} opacity={active ? 0.8 : 0.3} />
      <ellipse cx="46" cy="27" rx="6" ry="4.5" fill={c} opacity={active ? 0.8 : 0.3} />
      {/* Braccia */}
      <path d="M14 28 L9 57 L13 57 L17 30" fill={c} opacity={active ? 0.7 : 0.3} />
      <path d="M46 28 L51 57 L47 57 L43 30" fill={c} opacity={active ? 0.7 : 0.3} />
      {/* Bacino */}
      <path d="M20 62 L40 62 L38 75 L22 75 Z" fill={c} opacity={active ? 0.9 : 0.35} />
      {/* Gambe */}
      <path d="M22 75 L20 110 L25 110 L27 75" fill={c} opacity={active ? 0.8 : 0.3} />
      <path d="M38 75 L40 110 L35 110 L33 75" fill={c} opacity={active ? 0.8 : 0.3} />
    </svg>
  );
}

function SilhouetteMesomorfo({ active }: { active: boolean }) {
  const c = active ? "#a3e635" : "#334155";
  return (
    <svg viewBox="0 0 60 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
      {/* Testa */}
      <ellipse cx="30" cy="11" rx="10" ry="10" fill={c} opacity={active ? 1 : 0.4} />
      {/* Collo tozzo */}
      <rect x="25" y="20" width="10" height="6" fill={c} opacity={active ? 1 : 0.4} />
      {/* Busto a V — spalle larghe, vita stretta */}
      <path d="M12 26 L48 26 L38 63 L22 63 Z" fill={c} opacity={active ? 0.9 : 0.35} />
      {/* Spalle molto larghe */}
      <ellipse cx="10" cy="28" rx="7" ry="5" fill={c} opacity={active ? 0.85 : 0.3} />
      <ellipse cx="50" cy="28" rx="7" ry="5" fill={c} opacity={active ? 0.85 : 0.3} />
      {/* Braccia muscolose */}
      <path d="M11 29 L6 58 L11 58 L16 30" fill={c} opacity={active ? 0.75 : 0.3} />
      <path d="M49 29 L54 58 L49 58 L44 30" fill={c} opacity={active ? 0.75 : 0.3} />
      {/* Bacino */}
      <path d="M22 63 L38 63 L37 76 L23 76 Z" fill={c} opacity={active ? 0.9 : 0.35} />
      {/* Gambe muscolose */}
      <path d="M23 76 L21 111 L27 111 L28 76" fill={c} opacity={active ? 0.8 : 0.3} />
      <path d="M37 76 L39 111 L33 111 L32 76" fill={c} opacity={active ? 0.8 : 0.3} />
    </svg>
  );
}

function SilhouetteMesoEndo({ active }: { active: boolean }) {
  const c = active ? "#fb923c" : "#334155";
  return (
    <svg viewBox="0 0 60 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
      {/* Testa */}
      <ellipse cx="30" cy="11" rx="10" ry="10" fill={c} opacity={active ? 1 : 0.4} />
      {/* Collo */}
      <rect x="24" y="20" width="12" height="6" fill={c} opacity={active ? 1 : 0.4} />
      {/* Busto più largo, meno V */}
      <path d="M10 26 L50 26 L44 64 L16 64 Z" fill={c} opacity={active ? 0.9 : 0.35} />
      {/* Spalle */}
      <ellipse cx="8" cy="28" rx="7" ry="5" fill={c} opacity={active ? 0.85 : 0.3} />
      <ellipse cx="52" cy="28" rx="7" ry="5" fill={c} opacity={active ? 0.85 : 0.3} />
      {/* Braccia robuste */}
      <path d="M10 29 L5 59 L11 59 L15 31" fill={c} opacity={active ? 0.75 : 0.3} />
      <path d="M50 29 L55 59 L49 59 L45 31" fill={c} opacity={active ? 0.75 : 0.3} />
      {/* Bacino largo */}
      <path d="M16 64 L44 64 L43 77 L17 77 Z" fill={c} opacity={active ? 0.9 : 0.35} />
      {/* Gambe */}
      <path d="M17 77 L15 111 L22 111 L25 77" fill={c} opacity={active ? 0.8 : 0.3} />
      <path d="M43 77 L45 111 L38 111 L35 77" fill={c} opacity={active ? 0.8 : 0.3} />
    </svg>
  );
}

function SilhouetteEndomorfo({ active }: { active: boolean }) {
  const c = active ? "#fb923c" : "#334155";
  return (
    <svg viewBox="0 0 60 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
      {/* Testa più larga */}
      <ellipse cx="30" cy="11" rx="11" ry="11" fill={c} opacity={active ? 1 : 0.4} />
      {/* Collo corto */}
      <rect x="23" y="21" width="14" height="5" fill={c} opacity={active ? 1 : 0.4} />
      {/* Busto largo e rotondo */}
      <path d="M8 26 L52 26 L50 65 L10 65 Z" fill={c} opacity={active ? 0.9 : 0.35} />
      {/* Spalle */}
      <ellipse cx="7" cy="28" rx="6" ry="5" fill={c} opacity={active ? 0.8 : 0.3} />
      <ellipse cx="53" cy="28" rx="6" ry="5" fill={c} opacity={active ? 0.8 : 0.3} />
      {/* Braccia robuste */}
      <path d="M9 29 L5 60 L12 60 L15 31" fill={c} opacity={active ? 0.75 : 0.3} />
      <path d="M51 29 L55 60 L48 60 L45 31" fill={c} opacity={active ? 0.75 : 0.3} />
      {/* Bacino molto largo */}
      <path d="M10 65 L50 65 L48 78 L12 78 Z" fill={c} opacity={active ? 0.9 : 0.35} />
      {/* Gambe robuste */}
      <path d="M12 78 L10 112 L18 112 L22 78" fill={c} opacity={active ? 0.8 : 0.3} />
      <path d="M48 78 L50 112 L42 112 L38 78" fill={c} opacity={active ? 0.8 : 0.3} />
    </svg>
  );
}

const SILHOUETTES = {
  ectomorfo: SilhouetteEctomorfo,
  "ecto-meso": SilhouetteEctoMeso,
  mesomorfo: SilhouetteMesomorfo,
  "meso-endo": SilhouetteMesoEndo,
  endomorfo: SilhouetteEndomorfo,
};

interface SomatotipoCardProps {
  value?: SomatotipoKey;
  onChange?: (v: string) => void;
  readonly?: boolean;
}

export function SomatotipoCard({ value, onChange, readonly = false }: SomatotipoCardProps) {
  return (
    <div>
      <div className="flex gap-3 flex-wrap">
        {SOMATOTIPI.map((s) => {
          const isActive = value === s.key;
          const SilComp = SILHOUETTES[s.key];
          return (
            <div
              key={s.key}
              onClick={() => !readonly && onChange?.(s.key)}
              className="flex flex-col items-center gap-2 rounded-xl p-3 transition-all"
              style={{
                background: isActive ? s.color + "15" : "#0e0e18",
                border: `1px solid ${isActive ? s.color : "#252532"}`,
                cursor: readonly ? "default" : "pointer",
                minWidth: 72,
                flex: "1 1 72px",
                boxShadow: isActive ? `0 0 16px ${s.color}44` : "none",
              }}
              onMouseEnter={(e) => {
                if (!readonly && !isActive) (e.currentTarget as HTMLElement).style.borderColor = s.color + "66";
              }}
              onMouseLeave={(e) => {
                if (!readonly && !isActive) (e.currentTarget as HTMLElement).style.borderColor = "#252532";
              }}
            >
              {/* Silhouette */}
              <div className="w-10 h-20">
                <SilComp active={isActive} />
              </div>
              {/* Label */}
              <span
                className="text-xs font-mono text-center leading-tight"
                style={{ color: isActive ? s.color : "#475569", letterSpacing: "0.04em" }}
              >
                {s.label.toUpperCase()}
              </span>
              {/* Dot active indicator */}
              {isActive && (
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: s.color }} />
              )}
            </div>
          );
        })}
      </div>
      {/* Description of selected */}
      {value && (
        <p className="text-xs mt-3 px-1" style={{ color: "#64748b", fontFamily: "Inter, sans-serif" }}>
          {SOMATOTIPI.find((s) => s.key === value)?.desc}
        </p>
      )}
    </div>
  );
}
