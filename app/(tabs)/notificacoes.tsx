import { useNotifications } from "@/components/notifications-context";
import { ScreenContainer } from "@/components/screen-container";
import { ThemedText } from "@/components/themed-text";
import {
  getNotificationColor,
  getNotificationIcon,
} from "@/components/notifications-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { StyleSheet, TouchableOpacity, View, ScrollView } from "react-native";

export default function NotificacoesScreen() {
  const { notifications, markAsRead, markAllAsRead, unreadCount } =
    useNotifications();

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Agora";
    if (diffMins < 60) return `${diffMins}min atrás`;
    if (diffHours < 24) return `${diffHours}h atrás`;
    if (diffDays === 1) return "Ontem";
    if (diffDays < 7) return `${diffDays}d atrás`;
    return date.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  return (
    <ScreenContainer title="Notificações">
      <View style={styles.content}>
        {notifications.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons
              name="notifications-off-outline"
              size={48}
              color="#CCCCCC"
            />
            <ThemedText style={styles.emptyText}>
              Nenhuma notificação
            </ThemedText>
          </View>
        ) : (
          <>
            {unreadCount > 0 && (
              <View style={styles.headerActions}>
                <TouchableOpacity
                  style={styles.markAllButton}
                  onPress={markAllAsRead}
                >
                  <ThemedText style={styles.markAllText}>
                    Marcar todas como lidas
                  </ThemedText>
                </TouchableOpacity>
              </View>
            )}
            <ScrollView
              style={styles.notificationsList}
              showsVerticalScrollIndicator={false}
            >
              {notifications.map((notification) => {
                const icon = getNotificationIcon(notification.type);
                const color = getNotificationColor(notification.type);

                return (
                  <TouchableOpacity
                    key={notification.id}
                    style={[
                      styles.notificationItem,
                      !notification.read && styles.notificationItemUnread,
                    ]}
                    onPress={() => {
                      markAsRead(notification.id);
                      // Se tiver informações de aula, pode navegar para detalhes
                      if (notification.dateISO && notification.time) {
                        // router.push(`/(tabs)/aulas`);
                      }
                    }}
                    activeOpacity={0.7}
                  >
                    <View
                      style={[
                        styles.notificationIconContainer,
                        { backgroundColor: `${color}15` },
                      ]}
                    >
                      <Ionicons
                        name={icon as keyof typeof Ionicons.glyphMap}
                        size={24}
                        color={color}
                      />
                    </View>
                    <View style={styles.notificationContent}>
                      <ThemedText style={styles.notificationTitle}>
                        {notification.title}
                      </ThemedText>
                      <ThemedText style={styles.notificationMessage}>
                        {notification.message}
                      </ThemedText>
                      <ThemedText style={styles.notificationDate}>
                        {formatDate(notification.date)}
                      </ThemedText>
                    </View>
                    {!notification.read && <View style={styles.unreadDot} />}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </>
        )}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
  headerActions: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  markAllButton: {
    alignSelf: "flex-end",
  },
  markAllText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFD700",
  },
  notificationsList: {
    flex: 1,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    paddingHorizontal: 16,
  },
  emptyText: {
    fontSize: 16,
    color: "#999999",
    textAlign: "center",
    marginTop: 16,
  },
  notificationItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F5F5F5",
    position: "relative",
    backgroundColor: "#FFFFFF",
  },
  notificationItemUnread: {
    backgroundColor: "#F9F9F9",
  },
  notificationIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  notificationContent: {
    flex: 1,
    gap: 4,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#000000",
    marginBottom: 4,
  },
  notificationMessage: {
    fontSize: 14,
    fontWeight: "400",
    color: "#666666",
    lineHeight: 20,
    marginBottom: 4,
  },
  notificationDate: {
    fontSize: 12,
    fontWeight: "500",
    color: "#999999",
    marginTop: 4,
  },
  unreadDot: {
    position: "absolute",
    top: 20,
    right: 16,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#FFD700",
  },
});

