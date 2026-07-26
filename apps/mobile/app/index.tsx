import { View, ActivityIndicator } from "react-native";

// La raiz "/" no tiene pantalla propia: RootLayout redirige a /(auth)/login
// o /(tabs)/rutas segun el estado de sesion apenas carga Clerk. Esta pantalla
// solo evita el "Unmatched Route" de expo-router mientras eso pasa.
export default function Index() {
  return (
    <View className="flex-1 items-center justify-center bg-background">
      <ActivityIndicator color="#0EA5E9" />
    </View>
  );
}
