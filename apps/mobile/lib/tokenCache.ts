import * as SecureStore from "expo-secure-store";
import type { TokenCache } from "@clerk/clerk-expo";

// Clerk necesita persistir el token de sesion entre aperturas de la app;
// SecureStore es el almacenamiento cifrado nativo recomendado por Clerk para Expo.
export const tokenCache: TokenCache = {
  async getToken(key) {
    try {
      return await SecureStore.getItemAsync(key);
    } catch {
      return null;
    }
  },
  async saveToken(key, value) {
    try {
      await SecureStore.setItemAsync(key, value);
    } catch {
      // Si falla el guardado (ej. dispositivo sin soporte), Clerk vuelve a pedir login.
    }
  },
};
