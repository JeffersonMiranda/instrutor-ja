import { useReservaCart } from "@/components/reserva-cart-context";
import { ScreenContainer } from "@/components/screen-container";
import { StatusPill } from "@/components/status-pill";
import { ThemedText } from "@/components/themed-text";
import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";

export default function AulasFiltrosScreen() {
  const { reservas } = useReservaCart();
  const params = useLocalSearchParams<{
    status?: string;
    instrutores?: string;
  }>();

  const [filtroStatus, setFiltroStatus] = useState<string[]>(
    params.status ? params.status.split(",") : []
  );
  const [filtroInstrutores, setFiltroInstrutores] = useState<string[]>(
    params.instrutores ? params.instrutores.split(",") : []
  );

  const statusDisponiveis = [
    "PENDENTE_CONFIRMACAO",
    "CONFIRMADA",
    "CONCLUIDA",
    "CANCELADA",
    "RECUSADA",
  ];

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

  // Obtém instrutores únicos das reservas com suas fotos
  const instrutoresDisponiveis = useMemo(() => {
    const instrutoresMap = new Map<string, string>();
    reservas.forEach((reserva) => {
      if (!instrutoresMap.has(reserva.instrutorNome)) {
        instrutoresMap.set(
          reserva.instrutorNome,
          reserva.instrutorFoto || getAdultImageUrl(reserva.instrutorNome)
        );
      }
    });
    return Array.from(instrutoresMap.entries())
      .map(([nome, foto]) => ({ nome, foto }))
      .sort((a, b) => a.nome.localeCompare(b.nome));
  }, [reservas]);

  const clearAllFilters = () => {
    setFiltroStatus([]);
    setFiltroInstrutores([]);
  };

  const toggleStatus = (status: string) => {
    setFiltroStatus((prev) =>
      prev.includes(status)
        ? prev.filter((s) => s !== status)
        : [...prev, status]
    );
  };

  const toggleInstrutor = (instrutor: string) => {
    setFiltroInstrutores((prev) =>
      prev.includes(instrutor)
        ? prev.filter((i) => i !== instrutor)
        : [...prev, instrutor]
    );
  };

  const handleVoltar = () => {
    router.replace("/(tabs)/aulas");
  };

  const handleAplicarFiltros = () => {
    router.replace({
      pathname: "/(tabs)/aulas",
      params: {
        status: filtroStatus.join(","),
        instrutores: filtroInstrutores.join(","),
      },
    });
  };

  return (
    <ScreenContainer
      title="Filtros"
      scrollable={false}
      showBackButton
      onBack={handleVoltar}
    >
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={clearAllFilters} style={styles.clearButton}>
          <ThemedText style={styles.clearButtonText}>Limpar</ThemedText>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.filtrosContainer}>
          {/* Filtro por Instrutores */}
          <View style={styles.filtroSection}>
            <ThemedText style={styles.filtroLabel}>Instrutores</ThemedText>
            <View style={styles.instrutoresGrid}>
              {instrutoresDisponiveis.map((instrutor) => {
                const isSelected = filtroInstrutores.includes(instrutor.nome);
                return (
                  <TouchableOpacity
                    key={instrutor.nome}
                    style={[
                      styles.instrutorCard,
                      isSelected && styles.instrutorCardActive,
                    ]}
                    onPress={() => toggleInstrutor(instrutor.nome)}
                  >
                    <View style={styles.instrutorImageContainer}>
                      <Image
                        source={{ uri: instrutor.foto }}
                        style={styles.instrutorImage}
                      />
                      {isSelected && (
                        <View style={styles.instrutorCheckmark}>
                          <View style={styles.instrutorCheckmarkInner} />
                        </View>
                      )}
                    </View>
                    <ThemedText
                      style={[
                        styles.instrutorName,
                        isSelected && styles.instrutorNameActive,
                      ]}
                      numberOfLines={1}
                    >
                      {instrutor.nome}
                    </ThemedText>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Filtro por Status */}
          <View style={styles.filtroSection}>
            <ThemedText style={styles.filtroLabel}>Status</ThemedText>
            <View style={styles.statusGrid}>
              {statusDisponiveis.map((status) => {
                const isSelected = filtroStatus.includes(status);
                return (
                  <TouchableOpacity
                    key={status}
                    style={[
                      styles.statusCard,
                      isSelected && styles.statusCardActive,
                    ]}
                    onPress={() => toggleStatus(status)}
                  >
                    <StatusPill status={status as any} />
                    {isSelected && (
                      <View style={styles.statusCheckmark}>
                        <View style={styles.statusCheckmarkInner} />
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.applyButton}
          onPress={handleAplicarFiltros}
        >
          <ThemedText style={styles.applyButtonText}>
            Aplicar Filtros
          </ThemedText>
        </TouchableOpacity>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },
  clearButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#F5F5F5",
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  clearButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#000000",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 16,
  },
  filtrosContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  filtroSection: {
    marginBottom: 24,
  },
  filtroLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000000",
    marginBottom: 12,
  },
  filtroButtons: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  filtroButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: "#F5F5F5",
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  filtroButtonActive: {
    backgroundColor: "#111111",
    borderColor: "#111111",
  },
  filtroButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#999999",
  },
  filtroButtonTextActive: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  statusGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  statusCard: {
    position: "relative",
  },
  statusCardActive: {
    opacity: 1,
  },
  statusCheckmark: {
    position: "absolute",
    top: -4,
    right: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#FFD700",
    borderWidth: 2,
    borderColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },
  statusCheckmarkInner: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#000000",
  },
  instrutoresGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  instrutorCard: {
    alignItems: "center",
    width: 100,
  },
  instrutorCardActive: {
    opacity: 1,
  },
  instrutorImageContainer: {
    position: "relative",
    marginBottom: 8,
  },
  instrutorImage: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "#F5F5F5",
  },
  instrutorCheckmark: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#FFD700",
    borderWidth: 2,
    borderColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },
  instrutorCheckmarkInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#000000",
  },
  instrutorName: {
    fontSize: 12,
    fontWeight: "600",
    color: "#999999",
    textAlign: "center",
  },
  instrutorNameActive: {
    color: "#000000",
    fontWeight: "700",
  },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: "#FFFFFF",
  },
  applyButton: {
    backgroundColor: "#111111",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});
