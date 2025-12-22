import type { ReservaSlot } from "@/components/reserva-cart-context";
import { useReservaCart } from "@/components/reserva-cart-context";
import { ScreenContainer } from "@/components/screen-container";
import { ThemedText } from "@/components/themed-text";
import { formatBRL, formatDateExtenso } from "@/utils/format";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  Alert,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";

// Função helper para gerar URL de imagem de adulto baseado no nome
const getAdultImageUrl = (
  nome: string,
  genero: "male" | "female" = "male"
): string => {
  const seed = nome.toLowerCase().replace(/\s+/g, "");
  const hash = Math.abs(
    seed.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0)
  );
  const id = (hash % 50) + 1;

  if (genero === "female") {
    return `https://randomuser.me/api/portraits/women/${id}.jpg`;
  }
  return `https://randomuser.me/api/portraits/men/${id}.jpg`;
};

export default function AulasScreen() {
  const { reservas, removeItem, formatItemSubtitle } = useReservaCart();
  const [selectedItem, setSelectedItem] = useState<ReservaSlot | null>(null);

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
                        <TouchableOpacity
                          key={item.id}
                          style={styles.card}
                          onPress={() => setSelectedItem(item)}
                          activeOpacity={0.7}
                        >
                          <Image
                            source={{
                              uri:
                                item.instrutorFoto ||
                                getAdultImageUrl(item.instrutorNome),
                            }}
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
                              onPress={(e) => {
                                e.stopPropagation();
                                handleDelete(item.id, item.instrutorNome);
                              }}
                              style={styles.removeButton}
                            >
                              <Ionicons
                                name="trash-outline"
                                size={18}
                                color="#111111"
                              />
                            </TouchableOpacity>
                          )}
                        </TouchableOpacity>
                      );
                    })()
                  )}
                </View>
              </View>
            ))}
          </View>
        )}
      </View>

      <Modal
        visible={selectedItem !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedItem(null)}
      >
        <TouchableWithoutFeedback onPress={() => setSelectedItem(null)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.modalContent}>
                {selectedItem && (
                  <>
                    <View style={styles.modalHeader}>
                      <ThemedText style={styles.modalTitle}>
                        Detalhes da Aula
                      </ThemedText>
                      <TouchableOpacity
                        onPress={() => setSelectedItem(null)}
                        style={styles.modalCloseButton}
                      >
                        <Ionicons name="close" size={24} color="#111111" />
                      </TouchableOpacity>
                    </View>

                    <ScrollView style={styles.modalBody}>
                      <View style={styles.modalInstrutorSection}>
                        <Image
                          source={{ uri: selectedItem.instrutorFoto }}
                          style={styles.modalAvatar}
                        />
                        <ThemedText style={styles.modalInstrutorName}>
                          {selectedItem.instrutorNome}
                        </ThemedText>
                      </View>

                      <View style={styles.modalInfoSection}>
                        <View style={styles.modalInfoRow}>
                          <Ionicons
                            name="calendar-outline"
                            size={20}
                            color="#666666"
                          />
                          <View style={styles.modalInfoText}>
                            <ThemedText style={styles.modalInfoLabel}>
                              Data
                            </ThemedText>
                            <ThemedText style={styles.modalInfoValue}>
                              {formatDateExtenso(selectedItem.dateISO)}
                            </ThemedText>
                          </View>
                        </View>

                        <View style={styles.modalInfoRow}>
                          <Ionicons
                            name="time-outline"
                            size={20}
                            color="#666666"
                          />
                          <View style={styles.modalInfoText}>
                            <ThemedText style={styles.modalInfoLabel}>
                              Horário
                            </ThemedText>
                            <ThemedText style={styles.modalInfoValue}>
                              {selectedItem.time}
                            </ThemedText>
                          </View>
                        </View>

                        <View style={styles.modalInfoRow}>
                          <Ionicons
                            name="cash-outline"
                            size={20}
                            color="#666666"
                          />
                          <View style={styles.modalInfoText}>
                            <ThemedText style={styles.modalInfoLabel}>
                              Preço
                            </ThemedText>
                            <ThemedText style={styles.modalInfoValue}>
                              {formatBRL(selectedItem.precoHora)}
                            </ThemedText>
                          </View>
                        </View>

                        <View style={styles.modalInfoRow}>
                          <Ionicons
                            name="information-circle-outline"
                            size={20}
                            color="#666666"
                          />
                          <View style={styles.modalInfoText}>
                            <ThemedText style={styles.modalInfoLabel}>
                              Status
                            </ThemedText>
                            <View style={styles.modalStatusContainer}>
                              {(() => {
                                const ui = getStatusUI(selectedItem.status);
                                return (
                                  <>
                                    <View
                                      style={[
                                        styles.modalStatusPill,
                                        {
                                          backgroundColor: ui.bg,
                                          borderColor: ui.border,
                                        },
                                      ]}
                                    >
                                      <ThemedText
                                        style={[
                                          styles.modalStatusText,
                                          { color: ui.text },
                                        ]}
                                      >
                                        {ui.label}
                                      </ThemedText>
                                    </View>
                                    <ThemedText
                                      style={styles.modalStatusDescription}
                                    >
                                      {ui.description}
                                    </ThemedText>
                                  </>
                                );
                              })()}
                            </View>
                          </View>
                        </View>

                        {selectedItem.detalhes && (
                          <View style={styles.modalDetalhesSection}>
                            <ThemedText style={styles.modalDetalhesTitle}>
                              Detalhes
                            </ThemedText>
                            <ThemedText style={styles.modalDetalhesText}>
                              {selectedItem.detalhes}
                            </ThemedText>
                          </View>
                        )}
                      </View>
                    </ScrollView>
                  </>
                )}
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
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
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  modalContent: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    width: "100%",
    maxWidth: 500,
    maxHeight: "80%",
    overflow: "hidden",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: "#111111",
  },
  modalCloseButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F5F5F5",
  },
  modalBody: {
    padding: 20,
  },
  modalInstrutorSection: {
    alignItems: "center",
    marginBottom: 24,
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  modalAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#F5F5F5",
    marginBottom: 12,
  },
  modalInstrutorName: {
    fontSize: 18,
    fontWeight: "900",
    color: "#111111",
  },
  modalInfoSection: {
    gap: 20,
  },
  modalInfoRow: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
  },
  modalInfoText: {
    flex: 1,
  },
  modalInfoLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#666666",
    marginBottom: 4,
  },
  modalInfoValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111111",
  },
  modalStatusContainer: {
    gap: 8,
  },
  modalStatusPill: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  modalStatusText: {
    fontSize: 12,
    fontWeight: "900",
  },
  modalStatusDescription: {
    fontSize: 12,
    fontWeight: "500",
    color: "#666666",
    lineHeight: 18,
  },
  modalDetalhesSection: {
    marginTop: 8,
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#F5F5F5",
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  modalDetalhesTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111111",
    marginBottom: 8,
  },
  modalDetalhesText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#666666",
    lineHeight: 20,
  },
});
