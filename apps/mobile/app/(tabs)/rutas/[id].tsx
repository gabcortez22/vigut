import { View, Text, FlatList, Pressable, ActivityIndicator, Linking } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { MapPin, Phone, CheckCircle2 } from "lucide-react-native";
import { useApi } from "@/lib/api";
import type { RouteDto } from "@/lib/types";

const STOP_LABELS = { pendiente: "Pendiente", entregado: "Entregado", no_entregado: "No entregado" };

export default function RutaDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { apiFetch } = useApi();

  const { data: route, isLoading } = useQuery({
    queryKey: ["ruta", id],
    queryFn: () => apiFetch<RouteDto>(`/api/rutas/${id}`),
  });

  if (isLoading || !route) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator color="#0EA5E9" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["bottom"]}>
      <FlatList
        data={route.routeOrders}
        keyExtractor={(item) => item.id}
        contentContainerClassName="p-4 gap-3"
        renderItem={({ item }) => {
          const delivered = item.stopStatus !== "pendiente";
          return (
            <Pressable
              disabled={delivered}
              onPress={() => router.push(`/(tabs)/entrega/${item.order.id}?routeId=${route.id}`)}
              className="rounded-lg border border-border bg-surface p-4"
            >
              <View className="flex-row items-center justify-between">
                <Text className="w-6 text-center font-bold text-muted">{item.sequence}</Text>
                <Text className="flex-1 px-2 text-base font-semibold text-foreground">{item.order.client.name}</Text>
                {delivered && <CheckCircle2 color="#16A34A" size={18} />}
              </View>
              {item.order.client.address && (
                <View className="mt-1 flex-row items-center gap-1 px-8">
                  <MapPin size={14} color="#64748B" />
                  <Text className="text-sm text-muted">{item.order.client.address}</Text>
                </View>
              )}
              {item.order.client.phone && (
                <Pressable
                  className="mt-1 flex-row items-center gap-1 px-8"
                  onPress={() => Linking.openURL(`tel:${item.order.client.phone}`)}
                >
                  <Phone size={14} color="#64748B" />
                  <Text className="text-sm text-muted">{item.order.client.phone}</Text>
                </Pressable>
              )}
              <Text className="mt-2 px-8 text-xs font-medium text-primary">{STOP_LABELS[item.stopStatus]}</Text>
            </Pressable>
          );
        }}
      />
    </SafeAreaView>
  );
}
