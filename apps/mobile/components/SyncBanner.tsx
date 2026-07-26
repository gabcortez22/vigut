import { View, Text, Pressable, ActivityIndicator } from "react-native";
import { CloudOff } from "lucide-react-native";
import { useSyncQueue } from "@/lib/useSyncQueue";

export function SyncBanner() {
  const { pendingCount, syncing, sync } = useSyncQueue();

  if (pendingCount === 0) return null;

  return (
    <View className="flex-row items-center justify-between bg-warning px-4 py-2">
      <View className="flex-row items-center gap-2">
        <CloudOff size={16} color="white" />
        <Text className="text-sm font-medium text-white">
          {pendingCount} entrega{pendingCount > 1 ? "s" : ""} sin sincronizar
        </Text>
      </View>
      <Pressable onPress={sync} disabled={syncing}>
        {syncing ? <ActivityIndicator color="white" /> : <Text className="text-sm font-semibold text-white">Reintentar</Text>}
      </Pressable>
    </View>
  );
}
