import { useAuth } from "@clerk/clerk-expo";
import type { ApiResponse } from "@vigut/shared";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export class ApiError extends Error {}

export function useApi() {
  const { getToken } = useAuth();

  async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
    const token = await getToken();
    const res = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });

    const json = (await res.json()) as ApiResponse<T>;
    if (!res.ok || json.error) {
      throw new ApiError(json.error ?? `Error ${res.status}`);
    }
    return json.data as T;
  }

  async function uploadEvidence(deliveryId: string, photoUri: string) {
    const token = await getToken();
    const formData = new FormData();
    formData.append("photo", {
      uri: photoUri,
      name: "evidencia.jpg",
      type: "image/jpeg",
    } as unknown as Blob);

    const res = await fetch(`${API_URL}/api/entregas/${deliveryId}/evidencia`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    const json = (await res.json()) as ApiResponse<{ photoUrl: string }>;
    if (!res.ok || json.error) {
      throw new ApiError(json.error ?? `Error ${res.status}`);
    }
    return json.data;
  }

  return { apiFetch, uploadEvidence };
}
