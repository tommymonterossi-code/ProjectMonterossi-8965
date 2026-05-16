import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { api } from "../../lib/api";
import { C, ratingColor } from "../../lib/colors";

const MACRO_AREAS = [
  { key: "tecnica", label: "TECNICA" },
  { key: "tattica", label: "TATTICA" },
  { key: "fisica", label: "FISICA" },
  { key: "mentale", label: "MENTALE" },
];

function RatingBar({ label, value }: { label: string; value: number | null }) {
  const v = value ?? 0;
  return (
    <View style={rb.wrap}>
      <Text style={rb.label}>{label}</Text>
      <View style={rb.track}>
        <View style={[rb.fill, { width: `${(v / 10) * 100}%`, backgroundColor: ratingColor(v) }]} />
      </View>
      <Text style={[rb.val, { color: v ? ratingColor(v) : C.textMuted }]}>{v || "—"}</Text>
    </View>
  );
}

const rb = StyleSheet.create({
  wrap: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 8 },
  label: { width: 70, fontSize: 10, fontWeight: "700", color: C.textMuted, letterSpacing: 1 },
  track: { flex: 1, height: 6, backgroundColor: C.bg600, borderRadius: 3, overflow: "hidden" },
  fill: { height: "100%", borderRadius: 3 },
  val: { width: 24, fontSize: 13, fontWeight: "800", textAlign: "right" },
});

export default function PlayerDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const { data, isLoading } = useQuery({
    queryKey: ["player", id],
    queryFn: async () => {
      const r = await api.players[":id"].$get({ param: { id } });
      return r.ok ? r.json() : null;
    },
    enabled: !!id,
  });

  const player: any = (data as any)?.player;
  const evals: any[] = (data as any)?.evaluations || [];
  const latest = evals[0];

  if (isLoading) return (
    <SafeAreaView style={s.safe}>
      <ActivityIndicator color={C.lime} style={{ marginTop: 60 }} />
    </SafeAreaView>
  );

  if (!player) return (
    <SafeAreaView style={s.safe}>
      <Text style={s.empty}>Giocatore non trovato.</Text>
    </SafeAreaView>
  );

  const fullName = `${player.firstName} ${player.lastName}`;

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView contentContainerStyle={s.scroll}>
        {/* Back */}
        <TouchableOpacity onPress={() => router.back()} style={s.back}>
          <Text style={s.backTxt}>← Indietro</Text>
        </TouchableOpacity>

        {/* Hero */}
        <View style={s.hero}>
          <View style={s.avatar}>
            <Text style={s.avatarTxt}>{player.firstName?.[0]?.toUpperCase() || "?"}</Text>
          </View>
          <View style={s.heroInfo}>
            <Text style={s.heroName}>{fullName}</Text>
            <Text style={s.heroSub}>{player.primaryPosition} · {player.currentClub || "—"}</Text>
            {player.nationality && <Text style={s.heroNat}>{player.nationality}</Text>}
          </View>
          {player.overallRating ? (
            <View style={s.overallWrap}>
              <Text style={[s.overall, { color: ratingColor(player.overallRating) }]}>{player.overallRating}</Text>
              <Text style={s.overallLbl}>OVR</Text>
            </View>
          ) : null}
        </View>

        {/* Info grid */}
        <View style={s.infoGrid}>
          {[
            { label: "ETÀ", value: player.dateOfBirth ? `${new Date().getFullYear() - new Date(player.dateOfBirth).getFullYear()} anni` : "—" },
            { label: "PIEDE", value: player.preferredFoot || "—" },
            { label: "ALTEZZA", value: player.height ? `${player.height} cm` : "—" },
            { label: "PESO", value: player.weight ? `${player.weight} kg` : "—" },
          ].map((item) => (
            <View key={item.label} style={s.infoItem}>
              <Text style={s.infoLabel}>{item.label}</Text>
              <Text style={s.infoValue}>{item.value}</Text>
            </View>
          ))}
        </View>

        {/* Latest evaluation */}
        {latest && (
          <View style={s.section}>
            <Text style={s.sectionTitle}>ULTIMA VALUTAZIONE</Text>
            <View style={s.card}>
              <View style={s.evalHeader}>
                <Text style={s.evalDate}>{new Date(latest.createdAt).toLocaleDateString("it")}</Text>
                {latest.recommendation && (
                  <View style={[s.recoBadge, { backgroundColor: latest.recommendation === "firma" ? C.lime + "22" : C.cyan + "22" }]}>
                    <Text style={[s.recoTxt, { color: latest.recommendation === "firma" ? C.lime : C.cyan }]}>
                      {latest.recommendation.toUpperCase()}
                    </Text>
                  </View>
                )}
              </View>
              <View style={s.bars}>
                {MACRO_AREAS.map((area) => (
                  <RatingBar key={area.key} label={area.label} value={latest[area.key] ?? null} />
                ))}
              </View>
              {latest.notes && <Text style={s.notes}>{latest.notes}</Text>}
            </View>
          </View>
        )}

        {/* All evaluations count */}
        {evals.length > 0 && (
          <View style={s.section}>
            <Text style={s.sectionTitle}>STORICO</Text>
            <View style={s.card}>
              <Text style={s.evalCount}>{evals.length} valutazion{evals.length === 1 ? "e" : "i"} totali</Text>
              <Text style={s.evalHint}>Apri la webapp per vedere lo storico completo</Text>
            </View>
          </View>
        )}

        {evals.length === 0 && (
          <View style={s.section}>
            <View style={s.card}>
              <Text style={s.empty}>Nessuna valutazione ancora.</Text>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg900 },
  scroll: { paddingBottom: 40 },
  back: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 4 },
  backTxt: { color: C.lime, fontSize: 13, fontWeight: "700" },
  hero: { flexDirection: "row", alignItems: "center", paddingHorizontal: 20, paddingVertical: 16 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: C.lime, alignItems: "center", justifyContent: "center", marginRight: 14 },
  avatarTxt: { fontSize: 24, fontWeight: "800", color: "#000" },
  heroInfo: { flex: 1 },
  heroName: { fontSize: 20, fontWeight: "800", color: C.text },
  heroSub: { fontSize: 13, color: C.textSub, marginTop: 2 },
  heroNat: { fontSize: 11, color: C.textMuted, marginTop: 2 },
  overallWrap: { alignItems: "center" },
  overall: { fontSize: 36, fontWeight: "800" },
  overallLbl: { fontSize: 9, color: C.textMuted, letterSpacing: 1, fontWeight: "700" },
  infoGrid: { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 20, gap: 10, marginBottom: 4 },
  infoItem: { width: "47%", backgroundColor: C.bg800, borderRadius: 12, borderWidth: 1, borderColor: C.bg600, padding: 12 },
  infoLabel: { fontSize: 9, fontWeight: "700", color: C.textMuted, letterSpacing: 1.5, marginBottom: 4 },
  infoValue: { fontSize: 15, fontWeight: "700", color: C.text },
  section: { paddingHorizontal: 20, marginTop: 16 },
  sectionTitle: { fontSize: 10, fontWeight: "700", color: C.textMuted, letterSpacing: 2, marginBottom: 8 },
  card: { backgroundColor: C.bg800, borderRadius: 14, borderWidth: 1, borderColor: C.bg600, padding: 16 },
  evalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  evalDate: { fontSize: 12, color: C.textMuted },
  recoBadge: { borderRadius: 6, paddingHorizontal: 10, paddingVertical: 4 },
  recoTxt: { fontSize: 10, fontWeight: "800", letterSpacing: 1 },
  bars: { gap: 2 },
  notes: { marginTop: 12, fontSize: 13, color: C.textSub, lineHeight: 18 },
  evalCount: { fontSize: 16, fontWeight: "700", color: C.text, marginBottom: 4 },
  evalHint: { fontSize: 12, color: C.textMuted },
  empty: { color: C.textMuted, textAlign: "center", fontSize: 13, padding: 8 },
});
