import { useReservaCart } from "@/components/reserva-cart-context";
import { ScreenContainer } from "@/components/screen-container";
import { ThemedText } from "@/components/themed-text";
import { formatDateExtenso } from "@/utils/format";
import { Ionicons } from "@expo/vector-icons";
import { Alert, Image, StyleSheet, TouchableOpacity, View } from "react-native";

export default function AulasScreen() {
  const { reservas, removeItem, formatItemSubtitle } = useReservaCart();

  const handleDelete = (itemId: string, instrutorNome: string) => {
    Alert.alert(
      "Cancelar aula",
      `Tem certeza que deseja cancelar a aula com ${instrutorNome}?`,
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Confirmar",
          style: "destructive",
          onPress: () => removeItem(itemId),
        },
      ]
    );
  };

  const getStatusUI = (
    status?: "PENDENTE_CONFIRMACAO" | "CONFIRMADA" | "CONCLUIDA" | "RECUSADA"
  ) => {
    switch (status) {
      case "CONFIRMADA":
        return {
          label: "Confirmada",
          description: "Aula confirmada pelo instrutor",
          bg: "#E8F5E9",
          border: "#2E7D32",
          text: "#2E7D32",
        };
      case "CONCLUIDA":
        return {
          label: "Concluída",
          description: "Aula já foi realizada",
          bg: "#E3F2FD",
          border: "#1565C0",
          text: "#1565C0",
        };
      case "RECUSADA":
        return {
          label: "Recusada",
          description: "Aula foi recusada pelo instrutor",
          bg: "#FFEBEE",
          border: "#C62828",
          text: "#C62828",
        };
      case "PENDENTE_CONFIRMACAO":
      default:
        return {
          label: "Pendente",
          description: "Aguardando confirmação do instrutor",
          bg: "#FFF8E1",
          border: "#F9A825",
          text: "#8D6E00",
        };
    }
  };

  const groupedByDay = reservas.reduce<Record<string, typeof reservas>>(
    (acc, item) => {
      if (!acc[item.dateISO]) acc[item.dateISO] = [];
      acc[item.dateISO].push(item);
      return acc;
    },
    {}
  );

  const sortedDays = Object.keys(groupedByDay).sort();

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Ionicons name="book" size={64} color="#000000" />
        <ThemedText style={styles.title}>Minhas Aulas</ThemedText>
        <ThemedText style={styles.subtitle}>
          Gerencie suas aulas e agendamentos
        </ThemedText>
      </View>

      <View style={styles.content}>
        {reservas.length === 0 ? (
          <ThemedText style={styles.sectionTitle}>
            Você ainda não possui aulas agendadas
          </ThemedText>
        ) : (
          <View style={styles.list}>
            {sortedDays.map((day) => (
              <View key={day} style={styles.dayGroup}>
                <View style={styles.dayHeader}>
                  <Ionicons name="calendar" size={16} color="#111111" />
                  <ThemedText style={styles.dayTitle}>
                    {formatDateExtenso(day)}
                  </ThemedText>
                </View>

                <View style={styles.dayList}>
                  {groupedByDay[day].map((item) =>
                    (() => {
                      const ui = getStatusUI(item.status);
                      return (
                        <View key={item.id} style={styles.card}>
                          <Image
                            source={{ uri: item.instrutorFoto }}
                            style={styles.avatar}
                          />
                          <View style={styles.cardInfo}>
                            <ThemedText style={styles.cardTitle}>
                              {item.instrutorNome}
                            </ThemedText>
                            <ThemedText style={styles.cardSubtitle}>
                              {formatItemSubtitle(item)}
                            </ThemedText>
                            <View style={styles.statusContainer}>
                              <View
                                style={[
                                  styles.statusPill,
                                  {
                                    backgroundColor: ui.bg,
                                    borderColor: ui.border,
                                  },
                                ]}
                              >
                                <ThemedText
                                  style={[
                                    styles.statusText,
                                    { color: ui.text },
                                  ]}
                                >
                                  {ui.label}
                                </ThemedText>
                              </View>
                              <ThemedText style={styles.statusDescription}>
                                {ui.description}
                              </ThemedText>
                              {item.detalhes && (
                                <View style={styles.detalhesContainer}>
                                  <Ionicons
                                    name="information-circle"
                                    size={14}
                                    color="#666666"
                                  />
                                  <ThemedText style={styles.detalhesText}>
                                    {item.detalhes}
                                  </ThemedText>
                                </View>
                              )}
                            </View>
                          </View>
                          {item.status === "PENDENTE_CONFIRMACAO" && (
                            <TouchableOpacity
                              onPress={() =>
                                handleDelete(item.id, item.instrutorNome)
                              }
                              style={styles.removeButton}
                            >
                              <Ionicons
                                name="trash-outline"
                                size={18}
                                color="#111111"
                              />
                            </TouchableOpacity>
                          )}
                        </View>
                      );
                    })()
                  )}
                </View>
              </View>
            ))}
          </View>
        )}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: "center",
    marginBottom: 32,
    gap: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#000000",
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 15,
    color: "#333333",
    fontWeight: "400",
    textAlign: "center",
  },
  content: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 16,
    color: "#1A1A1A",
    fontWeight: "500",
    textAlign: "center",
    marginTop: 20,
  },
  list: {
    gap: 16,
  },
  dayGroup: {
    gap: 10,
  },
  dayHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 4,
  },
  dayTitle: {
    fontSize: 14,
    fontWeight: "900",
    color: "#111111",
  },
  dayList: {
    gap: 10,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    backgroundColor: "#FFFFFF",
    paddingVertical: 10,
    paddingHorizontal: 12,
    gap: 12,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#F5F5F5",
  },
  cardInfo: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: "900",
    color: "#111111",
  },
  cardSubtitle: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: "600",
    color: "#666666",
  },
  statusContainer: {
    marginTop: 8,
    gap: 4,
  },
  statusPill: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "900",
  },
  statusDescription: {
    fontSize: 11,
    fontWeight: "500",
    color: "#666666",
  },
  detalhesContainer: {
    marginTop: 8,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#F5F5F5",
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  detalhesText: {
    flex: 1,
    fontSize: 12,
    fontWeight: "500",
    color: "#666666",
    lineHeight: 16,
  },
  removeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F5F5F5",
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
});
