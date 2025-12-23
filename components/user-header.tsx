import { useReservaCart } from "@/components/reserva-cart-context";
import { ThemedText } from "@/components/themed-text";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { StyleSheet, TouchableOpacity, View } from "react-native";

interface UserHeaderProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  showBackButton?: boolean;
  onBack?: () => void;
}

export function UserHeader({
  icon,
  title,
  showBackButton = false,
  onBack,
}: UserHeaderProps) {
  const { count } = useReservaCart();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      router.back();
    }
  };

  return (
    <View style={styles.container}>
      {showBackButton && (
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Ionicons name="arrow-back" size={24} color="#000000" />
        </TouchableOpacity>
      )}
      <Ionicons name={icon} size={20} color="#000000" />
      <ThemedText style={styles.title}>{title}</ThemedText>
      <View style={styles.spacer} />
      <TouchableOpacity
        style={styles.cartButton}
        onPress={() => router.push("/(tabs)/carrinho")}
      >
        <Ionicons name="cart-outline" size={24} color="#111111" />
        {count > 0 && (
          <View style={styles.badge}>
            <ThemedText style={styles.badgeText}>
              {count > 9 ? "9+" : count}
            </ThemedText>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: "#FFD700",
    gap: 8,
    alignSelf: "flex-start",
    width: "100%",
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#000000",
    letterSpacing: 0.3,
  },
  spacer: {
    flex: 1,
  },
  backButton: {
    padding: 4,
    marginRight: 4,
  },
  cartButton: {
    position: "relative",
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    position: "absolute",
    top: -2,
    right: -2,
    backgroundColor: "#111111",
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "900",
    color: "#FFFFFF",
  },
});
