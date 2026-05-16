import { useState } from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { api } from "../../lib/api";
import { C, ratingColor } from "../../lib/colors";

const POSITIONS = ["", "GK", "CB", "RB", "LB", "DMF", "CMF", "AMF", "RW", "LW", "CF", "SS"];

export default function PlayersScreen() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [pos, setPos] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["players"],
    queryFn: async () => { const r = await api.players.$get(); return r.ok ? r.json() : { players: [] }; },
  });

  const players: any[] = (data as any)?.players || [];
  const filtered = players.filter((p: any) => {
    const name = `${p.firstName} ${p.lastName}`.toLowerCase();
    const matchSearch = !search || name.includes(search.toLowerCase()) || (p.currentClub || "").toLowerCase().includes(search.toLowerCase());
    const matchPos = !pos || p.primaryPosition === pos;
    return matchSearch && matchPos;
  });

  return (
    <SafeAreaView style={s.safe}>
      {/* Header */}
      <View style={s.header}>
        <Text style={s.title}>GIOCATORI</Text>
        <Text style={s.count}>{filtered.length} / {players.length}</Text>
      </View>

      {/* Search */}
      <View style={s.searchWrap}>
        <TextInput
          style={s.search}
          value={search}
          onChangeText={setSearch}
          placeholder="Cerca nome, club..."
          placeholderTextColor={C.textMuted}
        />
      </View>

      {/* Position filter */}
      <FlatList
        horizontal
        data={POSITIONS}
        keyExtractor={(item) => item || "all"}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.filterRow}
        style={{ maxHeight: 44, flexGrow: 0 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[s.filterChip, pos === item && s.filterChipActive]}
            onPress={() => setPos(item)}
          >
            <Text style={[s.filterChipTxt, pos === item && s.filterChipTxtActive]}>
              {item || "TUTTI"}
            </Text>
          </TouchableOpacity>
        )}
      />

      {/* List */}
      {isLoading ? (
        <ActivityIndicator color={C.lime} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerStyle={s.list}
          ListEmptyComponent={<Text style={s.empty}>Nessun giocatore trovato.</Text>}
          renderItem={({ item }) => (
            <TouchableOpacity style={s.card} onPress={() => router.push(`/players/${item.id}`)}>
              <View style={s.avatar}>
                <Text style={s.avatarTxt}>{item.firstName?.[0]?.toUpperCase() || "?"}</Text>
              </View>
              <View style={s.info}>
                <Text style={s.name}>{item.firstName} {item.lastName}</Text>
                <Text style={s.sub}>{item.primaryPosition} · {item.currentClub || "—"}</Text>
                {item.nationality && <Text style={s.nationality}>{item.nationality}</Text>}
              </View>
              <View style={s.right}>
                {item.overallRating ? (
                  <Text style={[s.rating, { color: ratingColor(item.overallRating) }]}>{item.overallRating}</Text>
                ) : (
                  <Text style={s.noRating}>—</Text>
                )}
                <Text style={s.arrow}>›</Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg900 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingTop: 20, paddingBottom: 12 },
  title: { fontSize: 26, fontWeight: "800", color: C.text, letterSpacing: 1 },
  count: { fontSize: 12, color: C.textMuted },
  searchWrap: { paddingHorizontal: 20, marginBottom: 8 },
  search: {
    backgroundColor: C.bg700, borderRadius: 12, borderWidth: 1, borderColor: C.bg600,
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: C.text,
  },
  filterRow: { paddingHorizontal: 20, gap: 8, paddingBottom: 8 },
  filterChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: C.bg600, backgroundColor: C.bg800 },
  filterChipActive: { backgroundColor: C.lime, borderColor: C.lime },
  filterChipTxt: { fontSize: 10, fontWeight: "700", color: C.textMuted, letterSpacing: 1 },
  filterChipTxtActive: { color: "#000" },
  list: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 40, gap: 8 },
  card: { flexDirection: "row", alignItems: "center", backgroundColor: C.bg800, borderRadius: 14, borderWidth: 1, borderColor: C.bg600, padding: 14 },
  avatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: C.bg600, alignItems: "center", justifyContent: "center", marginRight: 12 },
  avatarTxt: { color: C.lime, fontWeight: "800", fontSize: 16 },
  info: { flex: 1 },
  name: { color: C.text, fontSize: 15, fontWeight: "700" },
  sub: { color: C.textSub, fontSize: 12, marginTop: 2 },
  nationality: { color: C.textMuted, fontSize: 11, marginTop: 1 },
  right: { alignItems: "flex-end", gap: 2 },
  rating: { fontSize: 22, fontWeight: "800" },
  noRating: { fontSize: 18, color: C.textMuted },
  arrow: { fontSize: 18, color: C.textMuted },
  empty: { color: C.textMuted, textAlign: "center", marginTop: 60, fontSize: 14 },
});
