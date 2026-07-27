import { useCallback, useEffect, useState } from "react";
import { View, Text, TextInput, Pressable, ActivityIndicator, Alert } from "react-native";
import { useSignIn, useSSO } from "@clerk/clerk-expo";
import { SafeAreaView } from "react-native-safe-area-context";
import * as WebBrowser from "expo-web-browser";
import * as AuthSession from "expo-auth-session";

// Requerido por Clerk para cerrar el navegador del flujo OAuth y volver a la app.
WebBrowser.maybeCompleteAuthSession();

export default function LoginScreen() {
  const { signIn, setActive, isLoaded } = useSignIn();
  const { startSSOFlow } = useSSO();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    void WebBrowser.warmUpAsync();
    return () => {
      void WebBrowser.coolDownAsync();
    };
  }, []);

  async function handleSignIn() {
    if (!isLoaded) return;
    setLoading(true);
    try {
      const attempt = await signIn.create({ identifier: email, password });
      if (attempt.status === "complete") {
        await setActive({ session: attempt.createdSessionId });
      } else {
        Alert.alert("No se pudo iniciar sesión", "Verifica tus datos e intenta de nuevo.");
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Revisa tu email y contraseña.";
      Alert.alert("Error al iniciar sesión", message);
    } finally {
      setLoading(false);
    }
  }

  const handleGoogleSignIn = useCallback(async () => {
    setGoogleLoading(true);
    try {
      const { createdSessionId, setActive: setActiveSSO } = await startSSOFlow({
        strategy: "oauth_google",
        redirectUrl: AuthSession.makeRedirectUri(),
      });
      if (createdSessionId && setActiveSSO) {
        await setActiveSSO({ session: createdSessionId });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "No se pudo iniciar sesión con Google.";
      Alert.alert("Error con Google", message);
    } finally {
      setGoogleLoading(false);
    }
  }, [startSSOFlow]);

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-1 justify-center px-6">
        <Text className="mb-1 text-2xl font-bold text-foreground">Vigut</Text>
        <Text className="mb-8 text-sm text-muted">Inicia sesión para ver tus rutas del día.</Text>

        <Pressable
          onPress={handleGoogleSignIn}
          disabled={googleLoading}
          className="mb-6 items-center rounded-md border border-border bg-surface py-3 disabled:opacity-60"
        >
          {googleLoading ? (
            <ActivityIndicator color="#0EA5E9" />
          ) : (
            <Text className="font-semibold text-foreground">Continuar con Google</Text>
          )}
        </Pressable>

        <View className="mb-6 flex-row items-center gap-3">
          <View className="h-px flex-1 bg-border" />
          <Text className="text-xs text-muted">o</Text>
          <View className="h-px flex-1 bg-border" />
        </View>

        <Text className="mb-1 text-sm text-foreground">Email</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          className="mb-4 rounded-md border border-border bg-surface px-3 py-3 text-foreground"
        />

        <Text className="mb-1 text-sm text-foreground">Contraseña</Text>
        <TextInput
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          className="mb-6 rounded-md border border-border bg-surface px-3 py-3 text-foreground"
        />

        <Pressable
          onPress={handleSignIn}
          disabled={loading}
          className="items-center rounded-md bg-primary py-3 disabled:opacity-60"
        >
          {loading ? <ActivityIndicator color="white" /> : <Text className="font-semibold text-white">Entrar</Text>}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
