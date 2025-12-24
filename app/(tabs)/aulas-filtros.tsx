import { useReservaCart } from "@/components/reserva-cart-context";
import { ScreenContainer } from "@/components/screen-container";
import { ThemedText } from "@/components/themed-text";
import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";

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

  const statusLabels: Record<string, string> = {
    PENDENTE_CONFIRMACAO: "Pendente",
    CONFIRMADA: "Confirmada",
    CONCLUIDA: "Concluída",
    CANCELADA: "Cancelada",
    RECUSADA: "Recusada",
  };

  // Obtém instrutores únicos das reservas
  const instrutoresDisponiveis = useMemo(() => {
    const instrutores = new Set<string>();
    reservas.forEach((reserva) => {
      instrutores.add(reserva.instrutorNome);
    });
    return Array.from(instrutores).sort();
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
          {/* Filtro por Status */}
          <View style={styles.filtroSection}>
            <ThemedText style={styles.filtroLabel}>Status</ThemedText>
            <View style={styles.filtroButtons}>
              {statusDisponiveis.map((status) => (
                <TouchableOpacity
                  key={status}
                  style={[
                    styles.filtroButton,
                    filtroStatus.includes(status) && styles.filtroButtonActive,
                  ]}
                  onPress={() => toggleStatus(status)}
                >
                  <ThemedText
                    style={[
                      styles.filtroButtonText,
                      filtroStatus.includes(status) &&
                        styles.filtroButtonTextActive,
                    ]}
                  >
                    {statusLabels[status]}
                  </ThemedText>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Filtro por Instrutores */}
          <View style={styles.filtroSection}>
            <ThemedText style={styles.filtroLabel}>Instrutores</ThemedText>
            <View style={styles.filtroButtons}>
              {instrutoresDisponiveis.map((instrutor) => (
                <TouchableOpacity
                  key={instrutor}
                  style={[
                    styles.filtroButton,
                    filtroInstrutores.includes(instrutor) &&
                      styles.filtroButtonActive,
                  ]}
                  onPress={() => toggleInstrutor(instrutor)}
                >
                  <ThemedText
                    style={[
                      styles.filtroButtonText,
                      filtroInstrutores.includes(instrutor) &&
                        styles.filtroButtonTextActive,
                    ]}
                  >
                    {instrutor}
                  </ThemedText>
                </TouchableOpacity>
              ))}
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
