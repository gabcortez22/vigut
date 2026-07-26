import { View, Text, FlatList, Pressable, ActivityIndicator, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/lib/api";
import type { RouteDto } from "@/lib/types";

function todayIso() {
  const d = new Date();
  const offset = d.getTimezoneOffset();
  return new Date(d.getTime() - offset * 60_000).toISOString().slice(0, 10);
}

export default function RutasScreen() {
  const router = useRouter();
  const { apiFetch } = useApi();

  const { data: routes, isLoading, isRefetching, refetch, error } = useQuery({
    queryKey: ["rutas", todayIso()],
    queryFn: () => apiFetch<RouteDto[]>(`/api/rutas?date=${todayIso()}`),
  });

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="border-b border-border px-4 py-3">
        <Text className="text-xl font-bold text-foreground">Mis rutas de hoy</Text>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#0EA5E9" />
        </View>
      ) : error ? (
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-center text-destructive">{(error as Error).message}</Text>
        </View>
      ) : (
        <FlatList
          data={routes ?? []}
          keyExtractor={(item) => item.id}
          contentContainerClassName="p-4 gap-3"
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
          ListEmptyComponent={
            <Text className="mt-8 text-center text-muted">No tienes rutas asignadas hoy.</Text>
          }
          renderItem={({ item }) => {
            const pending = item.routeOrders.filter((ro) => ro.stopStatus === "pendiente").length;
            return (
              <Pressable
                onPress={() => router.push(`/(tabs)/rutas/${item.id}`)}
                className="rounded-lg border border-border bg-surface p-4"
              >
                <View className="flex-row items-center justify-between">
                  <Text className="text-base font-semibold text-foreground">{item.zone ?? "Ruta"}</Text>
                  <Text className="text-sm text-muted">{item.routeOrders.length} paradas</Text>
                </View>
                <Text className="mt-1 text-sm text-primary">{pending} pendientes de entregar</Text>
              </Pressable>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}
