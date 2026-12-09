import { Text } from "react-native";
import { Tabs } from "expo-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 0 } } });

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <Tabs
        screenOptions={{
          headerStyle: { backgroundColor: "#1e3a5f" },
          headerTintColor: "#ffffff",
          tabBarActiveTintColor: "#1e3a5f",
        }}
      >
        <Tabs.Screen name="index" options={{ title: "Objets", tabBarIcon: () => <Text>📦</Text> }} />
        <Tabs.Screen name="mes-prets" options={{ title: "Mes prêts", tabBarIcon: () => <Text>📋</Text> }} />
        <Tabs.Screen name="connexion" options={{ title: "Compte", tabBarIcon: () => <Text>👤</Text> }} />
      </Tabs>
    </QueryClientProvider>
  );
}