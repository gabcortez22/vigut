import { useMemo, useState } from "react";
import { View, Text, ScrollView, Pressable, ActivityIndicator, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import * as FileSystem from "expo-file-system/legacy";
import * as Crypto from "expo-crypto";
import { MapPin } from "lucide-react-native";
import { useApi, ApiError } from "@/lib/api";
import { getCurrentLocation } from "@/lib/location";
import { enqueueDelivery } from "@/lib/offlineQueue";
import { EvidenciaCapture } from "@/components/EvidenciaCapture";
import { FirmaCanvas } from "@/components/FirmaCanvas";
import { CobroForm, type CobroValue } from "@/components/CobroForm";
import type { RouteDto } from "@/lib/types";

export default function EntregaScreen() {
  const { pedidoId, routeId } = useLocalSearchParams<{ pedidoId: string; routeId: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { apiFetch, uploadEvidence } = useApi();

  const { data: route } = useQuery({
    queryKey: ["ruta", routeId],
    queryFn: () => apiFetch<RouteDto>(`/api/rutas/${routeId}`),
  });

  const routeOrder = useMemo(() => route?.routeOrders.find((ro) => ro.order.id === pedidoId), [route, pedidoId]);
  const hasReturnable = routeOrder?.order.items.some((i) => i.product.returnable) ?? false;

  const [photoUris, setPhotoUris] = useState<string[]>([]);
  const [signature, setSignature] = useState<string | null>(null);
  const [cobro, setCobro] = useState<CobroValue>({
    paymentMethod: routeOrder?.order.paymentType === "credito" ? "credito" : "efectivo",
    paymentCollected: 0,
    envasesRetornados: 0,
  });
  const [submitting, setSubmitting] = useState(false);

  async function handleConfirm() {
    if (photoUris.length === 0) {
      Alert.alert("Falta evidencia", "Toma al menos una foto de la entrega.");
      return;
    }
    if (!routeOrder) return;

    setSubmitting(true);
    try {
      const location = await getCurrentLocation();
      const idempotencyKey = Crypto.randomUUID();

      // La firma se guarda como una evidencia mas (mismo flujo de subida que las fotos).
      let signatureFileUri: string | null = null;
      if (signature) {
        const path = `${FileSystem.cacheDirectory}firma-${idempotencyKey}.png`;
        await FileSystem.writeAsStringAsync(path, signature.replace(/^data:image\/png;base64,/, ""), {
          encoding: "base64",
        });
        signatureFileUri = path;
      }
      const allPhotos = signatureFileUri ? [...photoUris, signatureFileUri] : photoUris;

      const payload = {
        orderId: routeOrder.order.id,
        routeId: routeId!,
        lat: location?.lat ?? 0,
        lng: location?.lng ?? 0,
        paymentCollected: cobro.paymentCollected,
        paymentMethod: cobro.paymentMethod,
        envasesRetornados: cobro.envasesRetornados,
        idempotencyKey,
      };

      try {
        const { id } = await apiFetch<{ id: string }>("/api/entregas", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        for (const uri of allPhotos) {
          await uploadEvidence(id, uri).catch(() => undefined);
        }
        queryClient.invalidateQueries({ queryKey: ["ruta", routeId] });
        queryClient.invalidateQueries({ queryKey: ["rutas"] });
        router.back();
      } catch (err) {
        if (err instanceof ApiError) {
          Alert.alert("No se pudo confirmar la entrega", err.message);
        } else {
          // Sin conexion: se guarda para sincronizar despues.
          await enqueueDelivery({ idempotencyKey, payload, photoUris: allPhotos });
          Alert.alert("Guardado sin conexión", "La entrega se sincronizará cuando vuelva la señal.");
          router.back();
        }
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (!routeOrder) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator color="#0EA5E9" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["bottom"]}>
      <ScrollView contentContainerClassName="gap-5 p-4">
        <View>
          <Text className="text-lg font-bold text-foreground">{routeOrder.order.client.name}</Text>
          {routeOrder.order.client.address && (
            <View className="mt-1 flex-row items-center gap-1">
              <MapPin size={14} color="#64748B" />
              <Text className="text-sm text-muted">{routeOrder.order.client.address}</Text>
            </View>
          )}
        </View>

        <View className="gap-1 rounded-md border border-border bg-surface p-3">
          {routeOrder.order.items.map((item) => (
            <Text key={item.id} className="text-sm text-foreground">
              {item.quantity}x {item.product.name}
            </Text>
          ))}
        </View>

        <EvidenciaCapture uris={photoUris} onChange={setPhotoUris} />
        <FirmaCanvas value={signature} onChange={setSignature} />
        <CobroForm value={cobro} onChange={setCobro} hasReturnable={hasReturnable} />

        <Pressable
          onPress={handleConfirm}
          disabled={submitting}
          className="items-center rounded-md bg-primary py-3 disabled:opacity-60"
        >
          {submitting ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="font-semibold text-white">Confirmar entrega</Text>
          )}
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
