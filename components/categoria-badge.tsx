import { ThemedText } from "@/components/themed-text";
import { StyleSheet, View } from "react-native";

interface CategoriaBadgeProps {
  categoria: string;
}

export function CategoriaBadge({ categoria }: CategoriaBadgeProps) {
  return (
    <View style={styles.badge}>
      <ThemedText style={styles.text}>{categoria}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: "#FFD700",
  },
  text: {
    fontSize: 11,
    fontWeight: "700",
    color: "#000000",
  },
});
