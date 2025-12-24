import { ThemedText } from "@/components/themed-text";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, TouchableOpacity } from "react-native";

interface FiltrosButtonProps {
  count: number;
  onPress: () => void;
}

export function FiltrosButton({ count, onPress }: FiltrosButtonProps) {
  return (
    <TouchableOpacity
      style={styles.button}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Ionicons name="filter" size={16} color="#111111" />
      <ThemedText style={styles.text}>Filtros ({count})</ThemedText>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: "#F2F2F2",
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    alignSelf: "flex-start",
  },
  text: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111111",
  },
});

