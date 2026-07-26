import { View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth, useUser } from "@clerk/clerk-expo";

export default function PerfilScreen() {
  const { signOut } = useAuth();
  const { user } = useUser();

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-1 px-6 py-8">
        <Text className="text-xl font-bold text-foreground">
          {user?.fullName ?? user?.primaryEmailAddress?.emailAddress}
        </Text>
        <Text className="mt-1 text-sm text-muted">{user?.primaryEmailAddress?.emailAddress}</Text>

        <Pressable
          onPress={() => signOut()}
          className="mt-8 items-center rounded-md border border-destructive py-3"
        >
          <Text className="font-semibold text-destructive">Cerrar sesión</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
