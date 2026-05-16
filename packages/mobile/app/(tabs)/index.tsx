import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { api } from "../../lib/api";
import { getMe } from "../../lib/auth";
import { C, ratingColor } from "../../lib/colors";

export default function Dashboard() {
  const router = useRouter();

  const { data: me } = useQuery({ queryKey: ["me"], queryFn: getMe });
  const { data: pData, isLoading: lP } = useQuery({
    queryKey: ["players"],
    queryFn: async () => { const r = await api.players.$get(); return r.ok ? r.json() : {}; },
  });
  const { data: mData, isLoading: lM } = useQuery({
    queryKey: ["matches"],
    queryFn: async () => { const r = await api.matches.$get(); return r.ok ? r.json() : {}; },
  });

  const players: any[] = (pData as any)?.players || [];
  const matches: any[] = (mData as any)?.matches || [];
  const firstName = (me as any)?.user?.name?.split(" ")[0] || "Scout";

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView contentContainerStyle={s.scroll}>
        {/* Header */}
        <View style={s.header}>
          <View style={s.logoRow}>
            <View style={s.logoIcon}><Text style={s.logoIconTxt}>⊕</Text></View>
            <Text style={s.logo}>SCOUT<Text style={{ color: C.lime }}>ID</Text></Text>
          </View>
          <Text style={s.greeting}>Ciao, {firstName} 👋</Text>
          <Text style={s.sub}>DASHBOARD</Text>
        </View>

        {/* Stats */}
        <View style={s.statsRow}>
          <TouchableOpacity style={s.stat} onPress={() => router.push("/(tabs)/players")}>
            <Text style={[s.statVal, { color: C.lime }]}>{lP ? "—" : players.length}</Text>
            <Text style={s.statLbl}>GIOCATORI</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.stat} onPress={() => router.push("/(tabs)/matches")}>
            <Text style={[s.statVal, { color: C.cyan }]}>{lM ? "—" : matches.length}</Text>
            <Text style={s.statLbl}>PARTITE</Text>
          </TouchableOpacity>
          <View style={s.stat}>
            <Text style={[s.statVal, { color: C.orange }]}>
              {players.filter((p: any) => p.overallRating >= 7).length}
            </Text>
            <Text style={s.statLbl}>PROSPETTI</Text>
          </View>
        </View>

        {/* Recent players */}
        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={s.sectionTitle}>GIOCATORI RECENTI</Text>
            <TouchableOpacity onPress={() => router.push("/(tabs)/players")}>
              <Text style={s.sectionLink}>Vedi tutti →</Text>
            </TouchableOpacity>
          </View>
          {lP ? <ActivityIndicator color={C.lime} style={{ marginTop: 8 }} /> : (
            <View style={s.card}>
              {players.length === 0 ? (
                <Text style={s.empty}>Nessun giocatore. Aggiungine uno dalla webapp.</Text>
              ) : players.slice(0, 5).map((p: any) => (
                <TouchableOpacity key={p.id} style={s.row} onPress={() => router.push(`/players/${p.id}`)}>
                  <View style={s.avatar}>
                    <Text style={s.avatarTxt}>{p.firstName?.[0]?.toUpperCase() || "?"}</Text>
                  </View>
                  <View style={s.rowInfo}>
                    <Text style={s.rowTitle}>{p.firstName} {p.lastName}</Text>
                    <Text style={s.rowSub}>{p.primaryPosition} · {p.currentClub || "—"}</Text>
                  </View>
                  {p.overallRating ? (
                    <Text style={[s.rating, { color: ratingColor(p.overallRating) }]}>{p.overallRating}</Text>
                  ) : null}
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* Recent matches */}
        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={s.sectionTitle}>PARTITE RECENTI</Text>
            <TouchableOpacity onPress={() => router.push("/(tabs)/matches")}>
              <Text style={s.sectionLink}>Vedi tutte →</Text>
            </TouchableOpacity>
          </View>
          {lM ? <ActivityIndicator color={C.lime} style={{ marginTop: 8 }} /> : (
            <View style={s.card}>
              {matches.length === 0 ? (
                <Text style={s.empty}>Nessuna partita ancora.</Text>
              ) : matches.slice(0, 4).map((m: any) => (
                <View key={m.id} style={s.row}>
                  <View style={s.rowInfo}>
                    <Text style={s.rowTitle}>{m.homeTeam} vs {m.awayTeam}</Text>
                    <Text style={s.rowSub}>{m.competition || "—"} · {m.date ? new Date(m.date).toLocaleDateString("it") : ""}</Text>
                  </View>
                  {m.homeScore != null && m.awayScore != null && (
                    <Text style={[s.rating, { color: C.lime }]}>{m.homeScore}–{m.awayScore}</Text>
                  )}
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg900 },
  scroll: { paddingBottom: 40 },
  header: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 12 },
  logoRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 10 },
  logoIcon: { width: 28, height: 28, borderRadius: 7, backgroundColor: C.lime, alignItems: "center", justifyContent: "center" },
  logoIconTxt: { fontSize: 14, fontWeight: "800", color: "#000" },
  logo: { fontSize: 18, fontWeight: "800", color: C.text, letterSpacing: 3 },
  greeting: { fontSize: 26, fontWeight: "800", color: C.text },
  sub: { fontSize: 10, color: C.textMuted, letterSpacing: 2, marginTop: 2 },
  statsRow: { flexDirection: "row", paddingHorizontal: 20, gap: 10, marginBottom: 4 },
  stat: { flex: 1, backgroundColor: C.bg800, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: C.bg600, alignItems: "center" },
  statVal: { fontSize: 32, fontWeight: "800" },
  statLbl: { fontSize: 9, color: C.textMuted, letterSpacing: 1.5, marginTop: 2, fontWeight: "700" },
  section: { paddingHorizontal: 20, marginTop: 20 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  sectionTitle: { fontSize: 10, fontWeight: "700", color: C.textMuted, letterSpacing: 2 },
  sectionLink: { fontSize: 11, color: C.lime },
  card: { backgroundColor: C.bg800, borderRadius: 14, borderWidth: 1, borderColor: C.bg600, overflow: "hidden" },
  row: { flexDirection: "row", alignItems: "center", paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.bg700 },
  avatar: { width: 34, height: 34, borderRadius: 17, backgroundColor: C.bg600, alignItems: "center", justifyContent: "center", marginRight: 10 },
  avatarTxt: { color: C.lime, fontWeight: "700", fontSize: 13 },
  rowInfo: { flex: 1 },
  rowTitle: { color: C.text, fontSize: 14, fontWeight: "700" },
  rowSub: { color: C.textSub, fontSize: 11, marginTop: 1 },
  rating: { fontSize: 18, fontWeight: "800" },
  empty: { color: C.textMuted, fontSize: 13, padding: 16, textAlign: "center" },
});
