import { CategoriaBadge } from "@/components/categoria-badge";
import type { ReservaSlot } from "@/components/reserva-cart-context";
import { useReservaCart } from "@/components/reserva-cart-context";
import { ScreenContainer } from "@/components/screen-container";
import { ThemedText } from "@/components/themed-text";
import { formatBRL, formatDateExtenso, formatTimeRange } from "@/utils/format";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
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

// Mock do usuário
const usuarioMock = {
  nome: "João Silva",
  foto: getAdultImageUrl("João Silva"),
  email: "joao.silva@email.com",
};

export default function HomeScreen() {
  const { reservas } = useReservaCart();
  const [selectedItem, setSelectedItem] = useState<ReservaSlot | null>(null);

  // Calcula estatísticas das aulas
  const aulasPendentes = reservas.filter(
    (r) => r.status === "PENDENTE_CONFIRMACAO"
  ).length;
  const aulasConfirmadas = reservas.filter(
    (r) => r.status === "CONFIRMADA"
  ).length;
  const aulasConcluidas = reservas.filter(
    (r) => r.status === "CONCLUIDA"
  ).length;
  const totalGasto = reservas.reduce((acc, r) => acc + (r.precoHora || 0), 0);

  // Filtra e ordena próximas aulas confirmadas (limitado a 3)
  const proximasAulasConfirmadas = reservas
    .filter((r) => r.status === "CONFIRMADA")
    .sort((a, b) => {
      // Ordena por data (mais próximas primeiro)
      const dateCompare = a.dateISO.localeCompare(b.dateISO);
      if (dateCompare !== 0) return dateCompare;
      // Se mesma data, ordena por horário
      return a.time.localeCompare(b.time);
    })
    .slice(0, 3);

  // Filtra e ordena aulas pendentes (limitado a 3)
  const aulasPendentesList = reservas
    .filter((r) => r.status === "PENDENTE_CONFIRMACAO")
    .sort((a, b) => {
      // Ordena por data (mais próximas primeiro)
      const dateCompare = a.dateISO.localeCompare(b.dateISO);
      if (dateCompare !== 0) return dateCompare;
      // Se mesma data, ordena por horário
      return a.time.localeCompare(b.time);
    })
    .slice(0, 3);

  return (
    <ScreenContainer title="Home" scrollable={true}>
      <View style={styles.content}>
        {/* Seção do usuário */}
        <View style={styles.userSection}>
          <Image source={{ uri: usuarioMock.foto }} style={styles.userAvatar} />
          <View style={styles.userInfo}>
            <ThemedText style={styles.userName}>{usuarioMock.nome}</ThemedText>
            <ThemedText style={styles.userEmail}>
              {usuarioMock.email}
            </ThemedText>
          </View>
        </View>

        {/* Botão de pesquisar instrutores */}
        <TouchableOpacity
          style={styles.searchButton}
          onPress={() => router.push("/(tabs)/instrutores")}
        >
          <Ionicons name="search-outline" size={24} color="#000000" />
          <ThemedText style={styles.searchButtonText}>
            Pesquisar Instrutores
        </ThemedText>
          <Ionicons name="arrow-forward" size={20} color="#000000" />
        </TouchableOpacity>

        {/* Resumo das aulas */}
        <View style={styles.summarySection}>
          <ThemedText style={styles.sectionTitle}>Resumo das Aulas</ThemedText>

          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Ionicons name="time-outline" size={24} color="#F9A825" />
              <ThemedText style={styles.statValue}>{aulasPendentes}</ThemedText>
              <ThemedText style={styles.statLabel}>Pendentes</ThemedText>
            </View>

            <View style={styles.statCard}>
              <Ionicons
                name="checkmark-circle-outline"
                size={24}
                color="#2E7D32"
              />
              <ThemedText style={styles.statValue}>
                {aulasConfirmadas}
        </ThemedText>
              <ThemedText style={styles.statLabel}>Confirmadas</ThemedText>
            </View>

            <View style={styles.statCard}>
              <Ionicons
                name="checkmark-done-outline"
                size={24}
                color="#1565C0"
              />
              <ThemedText style={styles.statValue}>
                {aulasConcluidas}
              </ThemedText>
              <ThemedText style={styles.statLabel}>Concluídas</ThemedText>
            </View>
          </View>

          <View style={styles.totalCard}>
            <View style={styles.totalRow}>
              <Ionicons name="cash-outline" size={20} color="#111111" />
              <ThemedText style={styles.totalLabel}>Total Investido</ThemedText>
            </View>
            <ThemedText style={styles.totalValue}>
              {formatBRL(totalGasto)}
        </ThemedText>
          </View>
        </View>

        {/* Seção: Próximas Aulas Confirmadas */}
        {proximasAulasConfirmadas.length > 0 && (
          <View style={styles.aulasSection}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <Ionicons
                  name="checkmark-circle"
                  size={18}
                  color="#2E7D32"
                />
                <ThemedText style={styles.sectionTitle}>
                  Próximas Aulas Confirmadas
                </ThemedText>
              </View>
              <TouchableOpacity
                onPress={() => router.push("/(tabs)/aulas")}
                style={styles.verTodasButton}
              >
                <ThemedText style={styles.verTodasText}>Ver todas</ThemedText>
                <Ionicons name="arrow-forward" size={16} color="#111111" />
              </TouchableOpacity>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.aulasListContent}
              style={styles.aulasListContainer}
            >
              {proximasAulasConfirmadas.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.aulaCard}
                  onPress={() => setSelectedItem(item)}
                  activeOpacity={0.7}
                >
                  <View style={styles.aulaImageContainer}>
                    <Image
                      source={{
                        uri:
                          item.instrutorFoto ||
                          getAdultImageUrl(item.instrutorNome),
                      }}
                      style={styles.aulaImage}
                    />
                  </View>
                  <View style={styles.aulaCardInfo}>
                    <View style={styles.aulaCardTitleRow}>
                      <ThemedText style={styles.aulaCardTitle}>
                        {item.instrutorNome}
                      </ThemedText>
                      {item.verificado && (
                        <Ionicons
                          name="shield-checkmark"
                          size={16}
                          color="#3498db"
                          style={styles.aulaCardVerifiedIcon}
                        />
                      )}
                    </View>
                    <View style={styles.aulaDetailsRow}>
                      {item.bairro && item.cidade && (
                        <View style={styles.aulaLocationRow}>
                          <Ionicons
                            name="location-outline"
                            size={12}
                            color="#666666"
                          />
                          <ThemedText style={styles.aulaLocationText}>
                            {item.bairro}, {item.cidade}
                          </ThemedText>
                        </View>
                      )}
                      <View style={styles.aulaTimeCategoriaRow}>
                        {item.categoria ? (
                          <CategoriaBadge categoria={item.categoria} />
                        ) : null}
                        <View style={styles.aulaCardTimeContainer}>
                          <Ionicons
                            name="time-outline"
                            size={14}
                            color="#111111"
                          />
                          <ThemedText style={styles.aulaCardTime}>
                            {formatTimeRange(item.time)}
                          </ThemedText>
                        </View>
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Seção: Aulas Pendentes */}
        {aulasPendentesList.length > 0 && (
          <View style={styles.aulasSection}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <Ionicons
                  name="time-outline"
                  size={18}
                  color="#F9A825"
                />
                <ThemedText style={styles.sectionTitle}>
                  Aulas Pendentes
                </ThemedText>
              </View>
              <TouchableOpacity
                onPress={() => router.push("/(tabs)/aulas")}
                style={styles.verTodasButton}
              >
                <ThemedText style={styles.verTodasText}>Ver todas</ThemedText>
                <Ionicons name="arrow-forward" size={16} color="#111111" />
              </TouchableOpacity>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.aulasListContent}
              style={styles.aulasListContainer}
            >
              {aulasPendentesList.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.aulaCard}
                  onPress={() => setSelectedItem(item)}
                  activeOpacity={0.7}
                >
                  <View style={styles.aulaImageContainer}>
                    <Image
                      source={{
                        uri:
                          item.instrutorFoto ||
                          getAdultImageUrl(item.instrutorNome),
                      }}
                      style={styles.aulaImage}
                    />
                  </View>
                  <View style={styles.aulaCardInfo}>
                    <View style={styles.aulaCardTitleRow}>
                      <ThemedText style={styles.aulaCardTitle}>
                        {item.instrutorNome}
                      </ThemedText>
                      {item.verificado && (
                        <Ionicons
                          name="shield-checkmark"
                          size={16}
                          color="#3498db"
                          style={styles.aulaCardVerifiedIcon}
                        />
                      )}
                    </View>
                    <View style={styles.aulaDetailsRow}>
                      {item.bairro && item.cidade && (
                        <View style={styles.aulaLocationRow}>
                          <Ionicons
                            name="location-outline"
                            size={12}
                            color="#666666"
                          />
                          <ThemedText style={styles.aulaLocationText}>
                            {item.bairro}, {item.cidade}
                          </ThemedText>
                        </View>
                      )}
                      <View style={styles.aulaTimeCategoriaRow}>
                        {item.categoria ? (
                          <CategoriaBadge categoria={item.categoria} />
                        ) : null}
                        <View style={styles.aulaCardTimeContainer}>
                          <Ionicons
                            name="time-outline"
                            size={14}
                            color="#111111"
                          />
                          <ThemedText style={styles.aulaCardTime}>
                            {formatTimeRange(item.time)}
                          </ThemedText>
                        </View>
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}
      </View>

      {/* Modal de detalhes da aula */}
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
                          source={{
                            uri:
                              selectedItem.instrutorFoto ||
                              getAdultImageUrl(selectedItem.instrutorNome),
                          }}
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
                        {selectedItem.categoria && (
                          <View style={styles.modalInfoItem}>
                            <ThemedText style={styles.modalInfoLabel}>
                              Categoria
                            </ThemedText>
                            <View style={styles.modalCategoriaContainer}>
                              <CategoriaBadge categoria={selectedItem.categoria} />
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
  content: {
    flex: 1,
    gap: 24,
  },
  userSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    padding: 16,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  userAvatar: {
    width: 64,
    height: 64,
    borderRadius: 12,
    backgroundColor: "#F5F5F5",
  },
  userInfo: {
    flex: 1,
    gap: 4,
  },
  userName: {
    fontSize: 18,
    fontWeight: "900",
    color: "#111111",
  },
  userEmail: {
    fontSize: 14,
    fontWeight: "500",
    color: "#666666",
  },
  summarySection: {
    gap: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111111",
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: "47%",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    gap: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "900",
    color: "#111111",
  },
  statLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#666666",
    textAlign: "center",
  },
  totalCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  totalRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111111",
  },
  totalValue: {
    fontSize: 20,
    fontWeight: "900",
    color: "#111111",
  },
  searchButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    backgroundColor: "#FFD700",
    borderRadius: 14,
    gap: 12,
  },
  searchButtonText: {
    flex: 1,
    fontSize: 16,
    fontWeight: "900",
    color: "#000000",
  },
  aulasSection: {
    gap: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  verTodasButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  verTodasText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111111",
  },
  aulasListContainer: {
    marginHorizontal: -16,
  },
  aulasListContent: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingRight: 56,
  },
  aulaCard: {
    width: 280,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 10,
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    marginRight: 12,
  },
  aulaImageContainer: {
    position: "relative",
  },
  aulaImage: {
    width: 100,
    height: 100,
    borderRadius: 12,
    backgroundColor: "#F5F5F5",
  },
  aulaCardInfo: {
    flex: 1,
    gap: 4,
  },
  aulaCardTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  aulaCardTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#000000",
    flex: 1,
  },
  aulaCardVerifiedIcon: {
    marginLeft: 0,
  },
  aulaDetailsRow: {
    gap: 4,
  },
  aulaTimeCategoriaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  aulaLocationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  aulaLocationText: {
    fontSize: 13,
    fontWeight: "500",
    color: "#666666",
  },
  aulaCardTimeContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  aulaCardTime: {
    fontSize: 14,
    fontWeight: "500",
    color: "#111111",
    letterSpacing: 0.3,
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
  modalCategoriaContainer: {
    alignSelf: "flex-start",
  },
});
