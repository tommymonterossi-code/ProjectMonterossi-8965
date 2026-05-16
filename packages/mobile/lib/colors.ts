export const C = {
  bg900: "#0a0a0f",
  bg800: "#12121a",
  bg700: "#1a1a24",
  bg600: "#252532",
  lime: "#a3e635",
  cyan: "#06b6d4",
  orange: "#fb923c",
  red: "#ef4444",
  text: "#f8fafc",
  textSub: "#94a3b8",
  textMuted: "#475569",
} as const;

export function ratingColor(v: number) {
  if (v >= 8) return C.lime;
  if (v >= 6) return C.cyan;
  if (v === 5) return C.orange;
  return C.red;
}
