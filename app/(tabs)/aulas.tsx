import type { ReservaSlot } from "@/components/reserva-cart-context";
import { useReservaCart } from "@/components/reserva-cart-context";
import { ScreenContainer } from "@/components/screen-container";
import { ThemedText } from "@/components/themed-text";
import { formatBRL, formatDateExtenso, formatTimeRange } from "@/utils/format";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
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
  const { reservas, removeItem } = useReservaCart();
  const [selectedItem, setSelectedItem] = useState<ReservaSlot | null>(null);
  const [itemToDelete, setItemToDelete] = useState<{
    id: string;
    nome: string;
  } | null>(null);

  const handleDeleteClick = (itemId: string, instrutorNome: string) => {
    setItemToDelete({ id: itemId, nome: instrutorNome });
  };

  const confirmDelete = () => {
    if (itemToDelete) {
      removeItem(itemToDelete.id);
      setItemToDelete(null);
    }
  };

  const cancelDelete = () => {
    setItemToDelete(null);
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
                          {item.status === "PENDENTE_CONFIRMACAO" && (
                            <TouchableOpacity
                              onPress={(e) => {
                                e.stopPropagation();
                                handleDeleteClick(item.id, item.instrutorNome);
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
                            <View style={styles.cardTimeContainer}>
                              <Ionicons
                                name="time-outline"
                                size={14}
                                color="#111111"
                              />
                              <ThemedText style={styles.cardTime}>
                                {formatTimeRange(item.time)}
                              </ThemedText>
                            </View>
                            <View style={styles.statusPriceRow}>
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
                              <ThemedText style={styles.cardPrice}>
                                {formatBRL(item.precoHora)}
                              </ThemedText>
                            </View>
                          </View>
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
                              {formatTimeRange(selectedItem.time)}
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

      {/* Modal de confirmação de exclusão */}
      <Modal
        visible={itemToDelete !== null}
        transparent
        animationType="fade"
        onRequestClose={cancelDelete}
      >
        <TouchableWithoutFeedback onPress={cancelDelete}>
          <View style={styles.deleteModalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.deleteModalContent}>
                <View style={styles.deleteModalHeader}>
                  <Ionicons name="warning-outline" size={32} color="#C62828" />
                  <ThemedText style={styles.deleteModalTitle}>
                    Cancelar reserva
                  </ThemedText>
                </View>

                <ThemedText style={styles.deleteModalMessage}>
                  Deseja cancelar essa reserva?
                </ThemedText>

                <View style={styles.deleteModalActions}>
                  <TouchableOpacity
                    onPress={cancelDelete}
                    style={styles.deleteModalCancelButton}
                  >
                    <ThemedText style={styles.deleteModalCancelText}>
                      Cancelar
                    </ThemedText>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={confirmDelete}
                    style={styles.deleteModalConfirmButton}
                  >
                    <ThemedText style={styles.deleteModalConfirmText}>
                      Confirmar
                    </ThemedText>
                  </TouchableOpacity>
                </View>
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
    alignItems: "flex-start",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    backgroundColor: "#FFFFFF",
    paddingVertical: 10,
    paddingHorizontal: 12,
    gap: 12,
    position: "relative",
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
    marginBottom: 8,
  },
  cardTimeContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  cardTime: {
    fontSize: 14,
    fontWeight: "800",
    color: "#111111",
    letterSpacing: 0.3,
  },
  statusPriceRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  statusContainer: {
    flex: 1,
    gap: 4,
  },
  cardPrice: {
    fontSize: 14,
    fontWeight: "900",
    color: "#111111",
    letterSpacing: 0.3,
    alignSelf: "flex-start",
    marginTop: 4,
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
    position: "absolute",
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E0E0E0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
    zIndex: 10,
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
    width: 120,
    height: 120,
    borderRadius: 60,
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
  deleteModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  deleteModalContent: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    width: "100%",
    maxWidth: 400,
    padding: 24,
    gap: 20,
  },
  deleteModalHeader: {
    alignItems: "center",
    gap: 12,
  },
  deleteModalTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: "#111111",
  },
  deleteModalMessage: {
    fontSize: 16,
    fontWeight: "500",
    color: "#666666",
    textAlign: "center",
    lineHeight: 24,
  },
  deleteModalActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
  },
  deleteModalCancelButton: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: "#F5F5F5",
    borderWidth: 1,
    borderColor: "#E0E0E0",
    alignItems: "center",
    justifyContent: "center",
  },
  deleteModalCancelText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#666666",
  },
  deleteModalConfirmButton: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: "#C62828",
    alignItems: "center",
    justifyContent: "center",
  },
  deleteModalConfirmText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});
