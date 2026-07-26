import { useCallback, useEffect, useState } from "react";
import NetInfo from "@react-native-community/netinfo";
import { useQueryClient } from "@tanstack/react-query";
import { useApi, ApiError } from "@/lib/api";
import { getQueue, removeFromQueue } from "@/lib/offlineQueue";

export function useSyncQueue() {
  const { apiFetch, uploadEvidence } = useApi();
  const queryClient = useQueryClient();
  const [pendingCount, setPendingCount] = useState(0);
  const [syncing, setSyncing] = useState(false);

  const refreshCount = useCallback(async () => {
    const queue = await getQueue();
    setPendingCount(queue.length);
  }, []);

  const sync = useCallback(async () => {
    setSyncing(true);
    try {
      const queue = await getQueue();
      for (const item of queue) {
        try {
          const { id } = await apiFetch<{ id: string }>("/api/entregas", {
            method: "POST",
            body: JSON.stringify(item.payload),
          });
          for (const uri of item.photoUris) {
            await uploadEvidence(id, uri).catch(() => undefined);
          }
          await removeFromQueue(item.idempotencyKey);
        } catch (err) {
          if (err instanceof ApiError) {
            // El servidor rechazo la entrega (no es un problema de red) -
            // la sacamos de la cola para no reintentar algo que nunca va a pasar.
            await removeFromQueue(item.idempotencyKey);
          }
          // Si es un error de red, la dejamos en la cola para el proximo intento.
        }
      }
      queryClient.invalidateQueries({ queryKey: ["rutas"] });
      queryClient.invalidateQueries({ queryKey: ["ruta"] });
    } finally {
      await refreshCount();
      setSyncing(false);
    }
  }, [apiFetch, uploadEvidence, queryClient, refreshCount]);

  useEffect(() => {
    refreshCount();
    const unsubscribe = NetInfo.addEventListener((state) => {
      if (state.isConnected) sync();
    });
    return unsubscribe;
  }, [refreshCount, sync]);

  return { pendingCount, syncing, sync };
}
