import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import { api } from "../../lib/api";
import { C } from "../../lib/colors";

export default function MatchesScreen() {
  const { data, isLoading } = useQuery({
    queryKey: ["matches"],
    queryFn: async () => { const r = await api.matches.$get(); return r.ok ? r.json() : { matches: [] }; },
  });

  const matches: any[] = (data as any)?.matches || [];

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <Text style={s.title}>PARTITE</Text>
        <Text style={s.count}>{matches.length}</Text>
      </View>

      {isLoading ? (
        <ActivityIndicator color={C.lime} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={matches}
          keyExtractor={(item) => item.id}
          contentContainerStyle={s.list}
          ListEmptyComponent={<Text style={s.empty}>Nessuna partita. Aggiungila dalla webapp.</Text>}
          renderItem={({ item }) => {
            const hasScore = item.homeScore != null && item.awayScore != null;
            return (
              <View style={s.card}>
                <View style={s.cardTop}>
                  <View style={s.teamsRow}>
                    <Text style={s.team}>{item.homeTeam}</Text>
                    {hasScore ? (
                      <Text style={s.score}>{item.homeScore} – {item.awayScore}</Text>
                    ) : (
                      <Text style={s.scorePending}>vs</Text>
                    )}
                    <Text style={s.team}>{item.awayTeam}</Text>
                  </View>
                </View>
                <View style={s.cardBottom}>
                  <Text style={s.meta}>{item.competition || "—"}</Text>
                  {item.venue ? <Text style={s.meta}>· {item.venue}</Text> : null}
                  {item.date ? <Text style={s.meta}>· {new Date(item.date).toLocaleDateString("it")}</Text> : null}
                </View>
                {item.weather && (
                  <View style={s.tags}>
                    <Text style={s.tag}>{item.weather}</Text>
                    {item.fieldCondition && <Text style={s.tag}>{item.fieldCondition}</Text>}
                  </View>
                )}
              </View>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg900 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingTop: 20, paddingBottom: 16 },
  title: { fontSize: 26, fontWeight: "800", color: C.text, letterSpacing: 1 },
  count: { fontSize: 12, color: C.textMuted },
  list: { paddingHorizontal: 20, paddingBottom: 40, gap: 10 },
  card: { backgroundColor: C.bg800, borderRadius: 14, borderWidth: 1, borderColor: C.bg600, overflow: "hidden" },
  cardTop: { padding: 16 },
  teamsRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  team: { fontSize: 15, fontWeight: "700", color: C.text, flex: 1 },
  score: { fontSize: 22, fontWeight: "800", color: C.lime, paddingHorizontal: 12 },
  scorePending: { fontSize: 14, color: C.textMuted, paddingHorizontal: 12, fontWeight: "700" },
  cardBottom: { flexDirection: "row", flexWrap: "wrap", gap: 4, paddingHorizontal: 16, paddingBottom: 12 },
  meta: { fontSize: 11, color: C.textMuted },
  tags: { flexDirection: "row", gap: 6, paddingHorizontal: 16, paddingBottom: 12 },
  tag: { fontSize: 10, color: C.textSub, backgroundColor: C.bg700, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, letterSpacing: 0.5 },
  empty: { color: C.textMuted, textAlign: "center", marginTop: 60, fontSize: 14 },
});
