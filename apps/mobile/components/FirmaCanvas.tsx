import { useRef } from "react";
import { View, Text } from "react-native";
import SignatureScreen, { type SignatureViewRef } from "react-native-signature-canvas";
import { CheckCircle2 } from "lucide-react-native";

export function FirmaCanvas({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (signatureBase64: string | null) => void;
}) {
  const ref = useRef<SignatureViewRef>(null);

  return (
    <View className="gap-2">
      <View className="flex-row items-center justify-between">
        <Text className="text-sm font-medium text-foreground">Firma del cliente</Text>
        {value && (
          <View className="flex-row items-center gap-1">
            <CheckCircle2 size={14} color="#16A34A" />
            <Text className="text-xs text-success">Capturada</Text>
          </View>
        )}
      </View>
      <View className="h-48 overflow-hidden rounded-md border border-border bg-white">
        <SignatureScreen
          ref={ref}
          onOK={(sig) => onChange(sig)}
          onClear={() => onChange(null)}
          descriptionText=""
          clearText="Limpiar"
          confirmText="Guardar firma"
          webStyle=".m-signature-pad--footer { margin: 8px; }"
        />
      </View>
    </View>
  );
}
