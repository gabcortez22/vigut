import { View, Text, TextInput, Pressable } from "react-native";
import { cn } from "@/lib/cn";

const METHODS = [
  { value: "efectivo", label: "Efectivo" },
  { value: "transferencia", label: "Transferencia" },
  { value: "credito", label: "Crédito" },
] as const;

export type CobroValue = {
  paymentMethod: (typeof METHODS)[number]["value"];
  paymentCollected: number;
  envasesRetornados: number;
};

export function CobroForm({
  value,
  onChange,
  hasReturnable,
}: {
  value: CobroValue;
  onChange: (value: CobroValue) => void;
  hasReturnable: boolean;
}) {
  return (
    <View className="gap-3">
      <Text className="text-sm font-medium text-foreground">Cobro</Text>
      <View className="flex-row gap-2">
        {METHODS.map((m) => (
          <Pressable
            key={m.value}
            onPress={() => onChange({ ...value, paymentMethod: m.value })}
            className={cn(
              "rounded-full border px-3 py-1.5",
              value.paymentMethod === m.value ? "border-primary bg-primary" : "border-border bg-surface"
            )}
          >
            <Text className={value.paymentMethod === m.value ? "text-white" : "text-foreground"}>{m.label}</Text>
          </Pressable>
        ))}
      </View>

      {value.paymentMethod !== "credito" && (
        <View>
          <Text className="mb-1 text-xs text-muted">Monto cobrado</Text>
          <TextInput
            keyboardType="decimal-pad"
            value={value.paymentCollected ? String(value.paymentCollected) : ""}
            onChangeText={(t) => onChange({ ...value, paymentCollected: Number(t) || 0 })}
            className="rounded-md border border-border bg-surface px-3 py-2 text-foreground"
          />
        </View>
      )}

      {hasReturnable && (
        <View>
          <Text className="mb-1 text-xs text-muted">Envases retornados</Text>
          <TextInput
            keyboardType="number-pad"
            value={value.envasesRetornados ? String(value.envasesRetornados) : ""}
            onChangeText={(t) => onChange({ ...value, envasesRetornados: Number(t) || 0 })}
            className="rounded-md border border-border bg-surface px-3 py-2 text-foreground"
          />
        </View>
      )}
    </View>
  );
}
