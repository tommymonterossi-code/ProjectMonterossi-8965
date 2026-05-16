import { Tabs, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { ActivityIndicator, View, Text } from "react-native";
import { getMe } from "../../lib/auth";
import { C } from "../../lib/colors";
import { useEffect } from "react";

function TabIcon({ label, color }: { label: string; color: string }) {
  return <Text style={{ fontSize: 18, color }}>{label}</Text>;
}

export default function TabsLayout() {
  const router = useRouter();
  const { data: me, isLoading } = useQuery({
    queryKey: ["me"],
    queryFn: getMe,
    retry: false,
  });

  useEffect(() => {
    if (!isLoading && !me) {
      router.replace("/(auth)/sign-in");
    }
  }, [me, isLoading]);

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: C.bg900, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator color={C.lime} size="large" />
      </View>
    );
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: C.bg800,
          borderTopColor: C.bg600,
          borderTopWidth: 1,
          paddingBottom: 4,
          height: 60,
        },
        tabBarActiveTintColor: C.lime,
        tabBarInactiveTintColor: C.textMuted,
        tabBarLabelStyle: { fontSize: 10, fontWeight: "700", letterSpacing: 1 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "DASHBOARD", tabBarIcon: ({ color }) => <TabIcon label="◎" color={color} /> }} />
      <Tabs.Screen name="players" options={{ title: "GIOCATORI", tabBarIcon: ({ color }) => <TabIcon label="⊞" color={color} /> }} />
      <Tabs.Screen name="matches" options={{ title: "PARTITE", tabBarIcon: ({ color }) => <TabIcon label="⊡" color={color} /> }} />
      <Tabs.Screen name="profile" options={{ title: "PROFILO", tabBarIcon: ({ color }) => <TabIcon label="◉" color={color} /> }} />
    </Tabs>
  );
}
