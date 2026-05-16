import { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator, Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, Link } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { signIn } from "../../lib/auth";
import { C } from "../../lib/colors";

export default function SignIn() {
  const router = useRouter();
  const qc = useQueryClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignIn() {
    if (!email || !password) {
      Alert.alert("Campi obbligatori", "Inserisci email e password.");
      return;
    }
    setLoading(true);
    try {
      await signIn(email, password);
      await qc.invalidateQueries({ queryKey: ["me"] });
      router.replace("/(tabs)");
    } catch (e: any) {
      Alert.alert("Errore", e.message || "Credenziali non valide.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
          {/* Logo */}
          <View style={s.logoWrap}>
            <View style={s.logoIcon}>
              <Text style={s.logoIconText}>⊕</Text>
            </View>
            <Text style={s.logo}>SCOUT<Text style={{ color: C.lime }}>ID</Text></Text>
          </View>
          <Text style={s.title}>Accedi</Text>
          <Text style={s.sub}>La tua piattaforma di scouting professionale</Text>

          {/* Form */}
          <View style={s.form}>
            <View style={s.field}>
              <Text style={s.label}>EMAIL</Text>
              <TextInput
                style={s.input}
                value={email}
                onChangeText={setEmail}
                placeholder="scout@club.com"
                placeholderTextColor={C.textMuted}
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
              />
            </View>
            <View style={s.field}>
              <Text style={s.label}>PASSWORD</Text>
              <TextInput
                style={s.input}
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor={C.textMuted}
                secureTextEntry
                autoComplete="password"
              />
            </View>
            <TouchableOpacity style={[s.btn, loading && { opacity: 0.6 }]} onPress={handleSignIn} disabled={loading}>
              {loading ? <ActivityIndicator color="#000" /> : <Text style={s.btnText}>ACCEDI</Text>}
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <View style={s.footer}>
            <Text style={s.footerText}>Non hai un account? </Text>
            <Link href="/(auth)/sign-up" asChild>
              <TouchableOpacity><Text style={[s.footerText, { color: C.lime }]}>Registrati</Text></TouchableOpacity>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg900 },
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 60, paddingBottom: 40 },
  logoWrap: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 32 },
  logoIcon: { width: 36, height: 36, borderRadius: 9, backgroundColor: C.lime, alignItems: "center", justifyContent: "center" },
  logoIconText: { fontSize: 18, fontWeight: "800", color: "#000" },
  logo: { fontSize: 24, fontWeight: "800", color: C.text, letterSpacing: 3 },
  title: { fontSize: 32, fontWeight: "800", color: C.text, letterSpacing: 1, marginBottom: 6 },
  sub: { fontSize: 13, color: C.textSub, marginBottom: 40 },
  form: { gap: 16 },
  field: { gap: 6 },
  label: { fontSize: 10, fontWeight: "700", color: C.textMuted, letterSpacing: 2 },
  input: {
    backgroundColor: C.bg700, borderWidth: 1, borderColor: C.bg600,
    borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14,
    fontSize: 15, color: C.text,
  },
  btn: {
    backgroundColor: C.lime, borderRadius: 12, paddingVertical: 16,
    alignItems: "center", marginTop: 8,
  },
  btnText: { fontSize: 14, fontWeight: "800", color: "#000", letterSpacing: 2 },
  footer: { flexDirection: "row", justifyContent: "center", marginTop: 32 },
  footerText: { fontSize: 13, color: C.textSub },
});
