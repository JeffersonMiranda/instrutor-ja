import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, View } from "react-native";

interface ReviewStarProps {
  nota: number;
  size?: number;
}

export function ReviewStar({ nota, size = 16 }: ReviewStarProps) {
  return (
    <View style={styles.starContainer}>
      <Ionicons name="star" size={size} color="#FFD700" />
    </View>
  );
}

const styles = StyleSheet.create({
  starContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
});
