import { useEffect } from "react";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { View, ActivityIndicator } from "react-native";
import { getMe } from "../lib/auth";
import { C } from "../lib/colors";

export default function Root() {
  const router = useRouter();
  const { data: me, isLoading } = useQuery({
    queryKey: ["me"],
    queryFn: getMe,
    retry: false,
  });

  useEffect(() => {
    if (isLoading) return;
    if (me) {
      router.replace("/(tabs)");
    } else {
      router.replace("/(auth)/sign-in");
    }
  }, [me, isLoading]);

  return (
    <View style={{ flex: 1, backgroundColor: C.bg900, alignItems: "center", justifyContent: "center" }}>
      <ActivityIndicator color={C.lime} size="large" />
    </View>
  );
}
