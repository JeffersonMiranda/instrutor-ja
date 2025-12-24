import { useNotifications } from "@/components/notifications-context";
import { ThemedText } from "@/components/themed-text";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface UserHeaderProps {
  title: string;
  showBackButton?: boolean;
  onBack?: () => void;
}

export function UserHeader({
  title,
  showBackButton = false,
  onBack,
}: UserHeaderProps) {
  const { unreadCount } = useNotifications();
  const insets = useSafeAreaInsets();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      router.back();
    }
  };

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: Math.max(insets.top, 16),
          paddingLeft: Math.max(insets.left, 16),
          paddingRight: Math.max(insets.right, 16),
        },
      ]}
    >
      {showBackButton && (
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Ionicons name="arrow-back" size={24} color="#000000" />
        </TouchableOpacity>
      )}
      <ThemedText style={styles.title}>{title}</ThemedText>
      <View style={styles.spacer} />
      <TouchableOpacity
        style={styles.notificationButton}
        onPress={() => router.push("/(tabs)/notificacoes")}
      >
        <Ionicons name="notifications-outline" size={24} color="#111111" />
        {unreadCount > 0 && (
          <View style={styles.badge}>
            <ThemedText style={styles.badgeText}>
              {unreadCount > 9 ? "9+" : unreadCount}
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
  notificationButton: {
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
