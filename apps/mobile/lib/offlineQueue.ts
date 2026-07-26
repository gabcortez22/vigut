import AsyncStorage from "@react-native-async-storage/async-storage";
import type { CreateDeliveryInput } from "@vigut/shared";

const QUEUE_KEY = "vigut:pending-deliveries";

export type PendingDelivery = {
  idempotencyKey: string;
  payload: CreateDeliveryInput;
  photoUris: string[];
};

export async function getQueue(): Promise<PendingDelivery[]> {
  const raw = await AsyncStorage.getItem(QUEUE_KEY);
  return raw ? (JSON.parse(raw) as PendingDelivery[]) : [];
}

async function saveQueue(queue: PendingDelivery[]) {
  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
}

export async function enqueueDelivery(item: PendingDelivery) {
  const queue = await getQueue();
  queue.push(item);
  await saveQueue(queue);
}

export async function removeFromQueue(idempotencyKey: string) {
  const queue = await getQueue();
  await saveQueue(queue.filter((q) => q.idempotencyKey !== idempotencyKey));
}
