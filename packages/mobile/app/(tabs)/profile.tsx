import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { getMe, signOut } from "../../lib/auth";
import { C } from "../../lib/colors";

export default function ProfileScreen() {
  const router = useRouter();
  const qc = useQueryClient();
  const { data: me } = useQuery({ queryKey: ["me"], queryFn: getMe });

  const user = (me as any)?.user;
  const plan = user?.plan || "free";

  function handleSignOut() {
    Alert.alert("Esci", "Vuoi uscire dall'account?", [
      { text: "Annulla", style: "cancel" },
      {
        text: "Esci", style: "destructive", onPress: async () => {
          await signOut();
          qc.clear();
          router.replace("/(auth)/sign-in");
        }
      },
    ]);
  }

  const initials = user?.name?.split(" ").map((w: string) => w[0]).join("").toUpperCase().slice(0, 2) || "?";

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView contentContainerStyle={s.scroll}>
        <Text style={s.title}>PROFILO</Text>

        {/* Avatar */}
        <View style={s.avatarWrap}>
          <View style={s.avatar}>
            <Text style={s.avatarTxt}>{initials}</Text>
          </View>
          <Text style={s.name}>{user?.name || "—"}</Text>
          <Text style={s.email}>{user?.email || "—"}</Text>
        </View>

        {/* Plan badge */}
        <View style={s.planCard}>
          <View>
            <Text style={s.planLabel}>PIANO ATTUALE</Text>
            <Text style={[s.planName, { color: plan === "pro" ? C.lime : C.textSub }]}>
              {plan === "pro" ? "PRO ✦" : "GRATUITO"}
            </Text>
          </View>
          {plan !== "pro" && (
            <TouchableOpacity style={s.upgradeBtn}>
              <Text style={s.upgradeTxt}>UPGRADE</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Info */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>ACCOUNT</Text>
          <View style={s.infoCard}>
            <View style={s.infoRow}>
              <Text style={s.infoLabel}>Nome</Text>
              <Text style={s.infoValue}>{user?.name || "—"}</Text>
            </View>
            <View style={[s.infoRow, { borderBottomWidth: 0 }]}>
              <Text style={s.infoLabel}>Email</Text>
              <Text style={s.infoValue}>{user?.email || "—"}</Text>
            </View>
          </View>
        </View>

        {/* Sign out */}
        <View style={s.section}>
          <TouchableOpacity style={s.signOutBtn} onPress={handleSignOut}>
            <Text style={s.signOutTxt}>ESCI DALL'ACCOUNT</Text>
          </TouchableOpacity>
        </View>

        <Text style={s.footer}>ScoutIT · v1.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg900 },
  scroll: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 40 },
  title: { fontSize: 26, fontWeight: "800", color: C.text, letterSpacing: 1, marginBottom: 28 },
  avatarWrap: { alignItems: "center", marginBottom: 28 },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: C.lime, alignItems: "center", justifyContent: "center", marginBottom: 12 },
  avatarTxt: { fontSize: 28, fontWeight: "800", color: "#000" },
  name: { fontSize: 20, fontWeight: "700", color: C.text, marginBottom: 4 },
  email: { fontSize: 13, color: C.textSub },
  planCard: {
    backgroundColor: C.bg800, borderRadius: 14, borderWidth: 1, borderColor: C.bg600,
    padding: 16, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 24,
  },
  planLabel: { fontSize: 10, fontWeight: "700", color: C.textMuted, letterSpacing: 1.5, marginBottom: 4 },
  planName: { fontSize: 18, fontWeight: "800", letterSpacing: 1 },
  upgradeBtn: { backgroundColor: C.lime, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8 },
  upgradeTxt: { fontSize: 11, fontWeight: "800", color: "#000", letterSpacing: 1 },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 10, fontWeight: "700", color: C.textMuted, letterSpacing: 2, marginBottom: 8 },
  infoCard: { backgroundColor: C.bg800, borderRadius: 14, borderWidth: 1, borderColor: C.bg600 },
  infoRow: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.bg700 },
  infoLabel: { fontSize: 13, color: C.textSub },
  infoValue: { fontSize: 13, color: C.text, fontWeight: "600" },
  signOutBtn: { borderRadius: 14, borderWidth: 1, borderColor: C.red + "44", backgroundColor: C.red + "11", paddingVertical: 16, alignItems: "center" },
  signOutTxt: { fontSize: 13, fontWeight: "800", color: C.red, letterSpacing: 1.5 },
  footer: { textAlign: "center", color: C.textMuted, fontSize: 11, marginTop: 16 },
});
