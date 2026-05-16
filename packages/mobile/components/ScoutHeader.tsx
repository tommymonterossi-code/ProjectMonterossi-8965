import { View, Text, StyleSheet } from "react-native";
import { C } from "../lib/colors";

export function ScoutHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={s.wrap}>
      <View style={s.logoRow}>
        <View style={s.logoIcon}>
          <Text style={s.logoIconText}>⊕</Text>
        </View>
        <Text style={s.logo}>
          SCOUT<Text style={{ color: C.lime }}>ID</Text>
        </Text>
      </View>
      <Text style={s.title}>{title}</Text>
      {subtitle && <Text style={s.sub}>{subtitle}</Text>}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 12 },
  logoRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 },
  logoIcon: { width: 28, height: 28, borderRadius: 7, backgroundColor: C.lime, alignItems: "center", justifyContent: "center" },
  logoIconText: { fontSize: 14, fontWeight: "800", color: "#000" },
  logo: { fontSize: 18, fontWeight: "800", color: C.text, letterSpacing: 3 },
  title: { fontSize: 28, fontWeight: "800", color: C.text, letterSpacing: 1 },
  sub: { fontSize: 12, color: C.textMuted, letterSpacing: 1, marginTop: 2, textTransform: "uppercase" },
});
