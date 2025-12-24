import { CategoriaBadge } from "@/components/categoria-badge";
import { FiltrosButton } from "@/components/filtros-button";
import type { ReservaSlot } from "@/components/reserva-cart-context";
import { useReservaCart } from "@/components/reserva-cart-context";
import { ScreenContainer } from "@/components/screen-container";
import { StatusPill } from "@/components/status-pill";
import { StatusTimeline } from "@/components/status-timeline";
import { ThemedText } from "@/components/themed-text";
import { formatBRL, formatDateExtenso, formatTimeRange } from "@/utils/format";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useState } from "react";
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
  const { reservas, removeItem, updateReservaStatus } = useReservaCart();
  const params = useLocalSearchParams<{
    status?: string;
    instrutores?: string;
  }>();
  const [selectedItem, setSelectedItem] = useState<ReservaSlot | null>(null);
  const [itemToDelete, setItemToDelete] = useState<{
    id: string;
    nome: string;
  } | null>(null);
  const [itemToCancel, setItemToCancel] = useState<{
    id: string;
    nome: string;
  } | null>(null);
  const [filtroStatus, setFiltroStatus] = useState<string[]>(
    params.status ? params.status.split(",") : []
  );
  const [filtroInstrutores, setFiltroInstrutores] = useState<string[]>(
    params.instrutores ? params.instrutores.split(",") : []
  );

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

  const confirmCancel = () => {
    if (itemToCancel) {
      updateReservaStatus(
        itemToCancel.id,
        "CANCELADA",
        "Aula cancelada pelo aluno."
      );
      // Atualiza o selectedItem se estiver aberto
      if (selectedItem && selectedItem.id === itemToCancel.id) {
        setSelectedItem({
          ...selectedItem,
          status: "CANCELADA",
          detalhes: "Aula cancelada pelo aluno.",
        });
      }
      setItemToCancel(null);
    }
  };

  const cancelCancel = () => {
    setItemToCancel(null);
  };

  // Atualiza filtros quando volta da tela de filtros
  useFocusEffect(
    useCallback(() => {
      if (params.status !== undefined) {
        setFiltroStatus(params.status ? params.status.split(",") : []);
      }
      if (params.instrutores !== undefined) {
        setFiltroInstrutores(
          params.instrutores ? params.instrutores.split(",") : []
        );
      }
    }, [params.status, params.instrutores])
  );

  const navigateToFiltros = () => {
    router.push({
      pathname: "/(tabs)/aulas-filtros",
      params: {
        status: filtroStatus.join(","),
        instrutores: filtroInstrutores.join(","),
      },
    });
  };

  const filtrarReservas = () => {
    return reservas.filter((reserva) => {
      // Filtro por status
      if (filtroStatus.length > 0) {
        if (!filtroStatus.includes(reserva.status || "PENDENTE_CONFIRMACAO")) {
          return false;
        }
      }

      // Filtro por instrutores
      if (filtroInstrutores.length > 0) {
        if (!filtroInstrutores.includes(reserva.instrutorNome)) {
          return false;
        }
      }

      return true;
    });
  };

  const reservasFiltradas = filtrarReservas();

  const filtrosAtivosCount = (() => {
    let count = 0;
    if (filtroStatus.length > 0) count += 1;
    if (filtroInstrutores.length > 0) count += 1;
    return count;
  })();

  const groupedByDay = reservasFiltradas.reduce<
    Record<string, typeof reservasFiltradas>
  >((acc, item) => {
    if (!acc[item.dateISO]) acc[item.dateISO] = [];
    acc[item.dateISO].push(item);
    return acc;
  }, {});

  // Ordena os dias por data (mais recente primeiro)
  const sortedDays = Object.keys(groupedByDay).sort((a, b) => {
    // Compara diretamente as strings ISO (YYYY-MM-DD)
    // Para datas mais recentes primeiro: inverte a comparação
    return b.localeCompare(a);
  });

  // Ordena as reservas dentro de cada dia por horário
  sortedDays.forEach((day) => {
    groupedByDay[day].sort((a, b) => {
      return a.time.localeCompare(b.time);
    });
  });

  return (
    <ScreenContainer title="Minhas Aulas">
      <View style={styles.content}>
        {reservas.length === 0 ? (
          <ThemedText style={styles.sectionTitle}>
            Você ainda não possui aulas agendadas
          </ThemedText>
        ) : (
          <>
            <View style={styles.header}>
              <View style={styles.headerRow}>
                <ThemedText style={styles.sectionTitle}>
                  Aulas ({reservasFiltradas.length})
                </ThemedText>
                <FiltrosButton
                  count={filtrosAtivosCount}
                  onPress={navigateToFiltros}
                />
              </View>
            </View>
            {reservasFiltradas.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons name="search-outline" size={48} color="#CCCCCC" />
                <ThemedText style={styles.emptyText}>
                  Nenhuma aula encontrada com os filtros selecionados
                </ThemedText>
              </View>
            ) : (
              <View style={styles.list}>
                {sortedDays.map((day) => (
                  <View key={day} style={styles.dayGroup}>
                    <View style={styles.dayHeader}>
                      <ThemedText style={styles.dayTitle}>
                        {formatDateExtenso(day)}
                      </ThemedText>
                    </View>

                    <View style={styles.dayList}>
                      {groupedByDay[day].map((item) => (
                        <TouchableOpacity
                          key={item.id}
                          style={styles.card}
                          onPress={() => setSelectedItem(item)}
                          activeOpacity={0.7}
                        >
                          <View style={styles.cardContent}>
                            <View style={styles.imageContainer}>
                              {item.status === "PENDENTE_CONFIRMACAO" && (
                                <TouchableOpacity
                                  onPress={(e) => {
                                    e.stopPropagation();
                                    handleDeleteClick(
                                      item.id,
                                      item.instrutorNome
                                    );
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
                                style={styles.image}
                              />
                            </View>
                            <View style={styles.cardInfo}>
                              <ThemedText style={styles.cardTitle}>
                                {item.instrutorNome}
                              </ThemedText>
                              {item.bairro && item.cidade && (
                                <View style={styles.locationRow}>
                                  <Ionicons
                                    name="location-outline"
                                    size={12}
                                    color="#666666"
                                  />
                                  <ThemedText style={styles.locationText}>
                                    {item.bairro}, {item.cidade}
                                  </ThemedText>
                                </View>
                              )}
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
                                <View style={styles.statusCategoriaRow}>
                                  <StatusPill status={item.status} />
                                  {item.categoria ? (
                                    <CategoriaBadge
                                      categoria={item.categoria}
                                    />
                                  ) : null}
                                </View>
                                <ThemedText style={styles.cardPrice}>
                                  {formatBRL(item.precoHora)}
                                </ThemedText>
                              </View>
                            </View>
                          </View>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                ))}
              </View>
            )}
          </>
        )}
      </View>

      <Modal
        visible={selectedItem !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedItem(null)}
      >
        <TouchableWithoutFeedback onPress={() => setSelectedItem(null)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.modalContent}>
                <View style={styles.modalHandle} />
                {selectedItem && (
                  <>
                    <View style={styles.modalHeader}>
                      <View style={styles.modalHeaderLeft}>
                        <Image
                          source={{ uri: selectedItem.instrutorFoto }}
                          style={styles.modalHeaderAvatar}
                        />
                        <View style={styles.modalHeaderNameRow}>
                          <ThemedText style={styles.modalInstrutorName}>
                            {selectedItem.instrutorNome}
                          </ThemedText>
                          {selectedItem.verificado && (
                            <Ionicons
                              name="shield-checkmark"
                              size={18}
                              color="#3498db"
                              style={styles.modalHeaderVerifiedIcon}
                            />
                          )}
                        </View>
                      </View>
                      <TouchableOpacity
                        onPress={() => setSelectedItem(null)}
                        style={styles.modalCloseButton}
                      >
                        <Ionicons name="close" size={24} color="#111111" />
                      </TouchableOpacity>
                    </View>

                    <ScrollView style={styles.modalBody}>
                      <View style={styles.modalInfoSection}>
                        <View style={styles.modalInfoItem}>
                          <ThemedText style={styles.modalInfoLabel}>
                            Data
                          </ThemedText>
                          <ThemedText style={styles.modalInfoValue}>
                            {formatDateExtenso(selectedItem.dateISO)}
                          </ThemedText>
                        </View>
                        {selectedItem.bairro && selectedItem.cidade && (
                          <View style={styles.modalInfoItem}>
                            <ThemedText style={styles.modalInfoLabel}>
                              Localidade
                            </ThemedText>
                            <ThemedText style={styles.modalInfoValue}>
                              {selectedItem.bairro}, {selectedItem.cidade}
                            </ThemedText>
                          </View>
                        )}
                        <View style={styles.modalInfoItem}>
                          <ThemedText style={styles.modalInfoLabel}>
                            Horário
                          </ThemedText>
                          <ThemedText style={styles.modalInfoValue}>
                            {formatTimeRange(selectedItem.time)}
                          </ThemedText>
                        </View>
                        <View style={styles.modalInfoItem}>
                          <ThemedText style={styles.modalInfoLabel}>
                            Preço
                          </ThemedText>
                          <ThemedText style={styles.modalInfoValue}>
                            {formatBRL(selectedItem.precoHora)}
                          </ThemedText>
                        </View>
                        <View style={styles.modalInfoItem}>
                          <ThemedText style={styles.modalInfoLabel}>
                            Status
                          </ThemedText>
                          <StatusPill status={selectedItem.status} />
                        </View>
                        {selectedItem.categoria && (
                          <View style={styles.modalInfoItem}>
                            <ThemedText style={styles.modalInfoLabel}>
                              Categoria
                            </ThemedText>
                            <View style={styles.modalCategoriaContainer}>
                              <CategoriaBadge
                                categoria={selectedItem.categoria}
                              />
                            </View>
                          </View>
                        )}
                        {selectedItem.renach && (
                          <View style={styles.modalInfoItem}>
                            <ThemedText style={styles.modalInfoLabel}>
                              RENACH
                            </ThemedText>
                            <ThemedText style={styles.modalInfoValue}>
                              {selectedItem.renach}
                            </ThemedText>
                          </View>
                        )}
                        {(selectedItem.status === "PENDENTE_CONFIRMACAO" ||
                          selectedItem.status === "CONFIRMADA") && (
                          <TouchableOpacity
                            style={styles.modalCancelButton}
                            onPress={() =>
                              setItemToCancel({
                                id: selectedItem.id,
                                nome: selectedItem.instrutorNome,
                              })
                            }
                          >
                            <Ionicons
                              name="close-circle-outline"
                              size={18}
                              color="#C62828"
                            />
                            <ThemedText style={styles.modalCancelButtonText}>
                              Cancelar Aula
                            </ThemedText>
                          </TouchableOpacity>
                        )}
                      </View>

                      {/* Timeline de Status */}
                      <View style={styles.modalTimelineSection}>
                        <ThemedText style={styles.modalTimelineTitle}>
                          Histórico
                        </ThemedText>
                        <StatusTimeline currentStatus={selectedItem.status} />
                      </View>

                      {selectedItem.detalhes && (
                        <View style={styles.modalDetalhesContainer}>
                          <Ionicons
                            name="information-circle"
                            size={14}
                            color="#666666"
                          />
                          <ThemedText style={styles.modalDetalhesText}>
                            {selectedItem.detalhes}
                          </ThemedText>
                        </View>
                      )}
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

      {/* Modal de confirmação de cancelamento de aula */}
      <Modal
        visible={itemToCancel !== null}
        transparent
        animationType="fade"
        onRequestClose={cancelCancel}
      >
        <TouchableWithoutFeedback onPress={cancelCancel}>
          <View style={styles.deleteModalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.deleteModalContent}>
                <View style={styles.deleteModalHeader}>
                  <Ionicons name="warning-outline" size={32} color="#C62828" />
                  <ThemedText style={styles.deleteModalTitle}>
                    Cancelar aula
                  </ThemedText>
                </View>

                <ThemedText style={styles.deleteModalMessage}>
                  Deseja cancelar essa aula? Esta ação não pode ser desfeita.
                </ThemedText>

                <View style={styles.deleteModalActions}>
                  <TouchableOpacity
                    onPress={cancelCancel}
                    style={styles.deleteModalCancelButton}
                  >
                    <ThemedText style={styles.deleteModalCancelText}>
                      Não
                    </ThemedText>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={confirmCancel}
                    style={styles.deleteModalConfirmButton}
                  >
                    <ThemedText style={styles.deleteModalConfirmText}>
                      Sim, cancelar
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
  content: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  sectionTitle: {
    fontSize: 18,
    color: "#000000",
    fontWeight: "700",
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
  list: {
    gap: 24,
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
    fontSize: 16,
    fontWeight: "700",
    color: "#111111",
  },
  dayList: {
    gap: 10,
  },
  card: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    paddingVertical: 12,
  },
  cardContent: {
    flexDirection: "row",
    gap: 16,
    alignItems: "stretch",
  },
  imageContainer: {
    position: "relative",
  },
  image: {
    width: 100,
    height: 100,
    borderRadius: 12,
    backgroundColor: "#F5F5F5",
  },
  cardInfo: {
    flex: 1,
    gap: 4,
    justifyContent: "space-between",
    paddingTop: 0,
    marginTop: 0,
    paddingBottom: 0,
    marginBottom: 0,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#000000",
    flex: 1,
    marginBottom: 4,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 8,
  },
  locationText: {
    fontSize: 13,
    fontWeight: "500",
    color: "#666666",
  },
  cardTimeContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  cardTime: {
    fontSize: 14,
    fontWeight: "500",
    color: "#111111",
    letterSpacing: 0.3,
  },
  statusPriceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  statusCategoriaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  cardPrice: {
    fontSize: 14,
    fontWeight: "500",
    color: "#000000",
    marginTop: 0,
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
    top: 4,
    right: 4,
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
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "90%",
    overflow: "hidden",
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: "#E0E0E0",
    borderRadius: 2,
    alignSelf: "center",
    marginTop: 8,
    marginBottom: 8,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  modalHeaderLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  modalHeaderAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#F5F5F5",
  },
  modalHeaderNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flex: 1,
  },
  modalHeaderVerifiedIcon: {
    marginLeft: 4,
    alignSelf: "center",
  },
  modalHeaderDate: {
    fontSize: 13,
    fontWeight: "400",
    color: "#333333",
  },
  modalHeaderLocationText: {
    fontSize: 12,
    fontWeight: "400",
    color: "#666666",
    marginTop: 0,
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
  modalInfoSection: {
    gap: 16,
    alignItems: "flex-start",
    marginBottom: 16,
  },
  modalInfoItem: {
    width: "100%",
    gap: 4,
  },
  modalInfoLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#666666",
    letterSpacing: 0.3,
  },
  modalInstrutorName: {
    fontSize: 20,
    fontWeight: "600",
    color: "#111111",
  },
  modalInfoValue: {
    fontSize: 14,
    fontWeight: "500",
    color: "#111111",
  },
  modalStatusContainer: {
    alignItems: "flex-start",
  },
  modalVerifiedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },
  modalVerifiedText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#3498db",
  },
  modalCategoriaRow: {
    alignItems: "flex-start",
  },
  modalCategoriaContainer: {
    alignSelf: "flex-start",
  },
  modalCancelButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: "#FFEBEE",
    borderWidth: 1,
    borderColor: "#C62828",
    width: "100%",
    justifyContent: "center",
  },
  modalCancelButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#C62828",
  },
  modalStatusDescription: {
    fontSize: 12,
    fontWeight: "500",
    color: "#666666",
    lineHeight: 14,
  },
  modalTimelineSection: {
    marginTop: 8,
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#F9F9F9",
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  modalTimelineTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111111",
    marginBottom: 16,
  },
  modalDetalhesContainer: {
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
  modalDetalhesText: {
    flex: 1,
    fontSize: 12,
    fontWeight: "500",
    color: "#666666",
    lineHeight: 16,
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
