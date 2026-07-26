import { View, Text, Image, Pressable, ScrollView, Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Camera, X } from "lucide-react-native";

export function EvidenciaCapture({ uris, onChange }: { uris: string[]; onChange: (uris: string[]) => void }) {
  async function takePhoto() {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permiso requerido", "Necesitamos acceso a la cámara para la evidencia de entrega.");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.6 });
    if (!result.canceled && result.assets[0]) {
      onChange([...uris, result.assets[0].uri]);
    }
  }

  function removePhoto(index: number) {
    onChange(uris.filter((_, i) => i !== index));
  }

  return (
    <View className="gap-2">
      <Text className="text-sm font-medium text-foreground">Evidencia de entrega ({uris.length})</Text>
      <ScrollView horizontal className="gap-2" contentContainerClassName="gap-2">
        {uris.map((uri, index) => (
          <View key={uri} className="relative">
            <Image source={{ uri }} className="h-24 w-24 rounded-md" />
            <Pressable
              onPress={() => removePhoto(index)}
              className="absolute -right-1 -top-1 rounded-full bg-destructive p-1"
            >
              <X size={12} color="white" />
            </Pressable>
          </View>
        ))}
        <Pressable
          onPress={takePhoto}
          className="h-24 w-24 items-center justify-center rounded-md border border-dashed border-border"
        >
          <Camera size={22} color="#64748B" />
          <Text className="mt-1 text-xs text-muted">Agregar</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}
