import { useReservaCart } from "@/components/reserva-cart-context";
import { ScreenContainer } from "@/components/screen-container";
import { ThemedText } from "@/components/themed-text";
import { formatBRL } from "@/utils/format";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Image, StyleSheet, TouchableOpacity, View } from "react-native";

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

  return (
    <ScreenContainer icon="home-outline" title="Home" scrollable={true}>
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
      </View>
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
    fontSize: 18,
    fontWeight: "900",
    color: "#111111",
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
});
