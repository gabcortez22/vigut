import { Tabs } from "expo-router";
import { Truck, User } from "lucide-react-native";
import { SyncBanner } from "@/components/SyncBanner";

export default function TabsLayout() {
  return (
    <>
      <SyncBanner />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: "#0EA5E9",
        }}
      >
        <Tabs.Screen
          name="rutas"
          options={{ title: "Rutas", tabBarIcon: ({ color, size }) => <Truck color={color} size={size} /> }}
        />
        <Tabs.Screen
          name="perfil"
          options={{ title: "Perfil", tabBarIcon: ({ color, size }) => <User color={color} size={size} /> }}
        />
        <Tabs.Screen name="entrega/[pedidoId]" options={{ href: null, headerShown: true, title: "Entrega" }} />
      </Tabs>
    </>
  );
}
