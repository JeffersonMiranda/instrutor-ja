import { ThemedText } from "@/components/themed-text";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, View } from "react-native";

type StatusType =
  | "PENDENTE_CONFIRMACAO"
  | "CONFIRMADA"
  | "CONCLUIDA"
  | "RECUSADA"
  | "CANCELADA";

interface StatusTimelineProps {
  currentStatus?: StatusType;
}

const statusOrder: StatusType[] = [
  "PENDENTE_CONFIRMACAO",
  "CONFIRMADA",
  "CONCLUIDA",
];

const statusLabels: Record<StatusType, string> = {
  PENDENTE_CONFIRMACAO: "Aguardando confirmação",
  CONFIRMADA: "Confirmada",
  CONCLUIDA: "Concluída",
  RECUSADA: "Recusada",
  CANCELADA: "Cancelada",
};

const getStatusIndex = (status?: StatusType): number => {
  if (!status) return 0;
  if (status === "RECUSADA") return 0; // Recusada é alternativa a confirmada, fica no mesmo nível
  if (status === "CANCELADA") return 1; // Cancelada vem após confirmada
  const index = statusOrder.indexOf(status);
  return index >= 0 ? index : 0;
};

export function StatusTimeline({ currentStatus }: StatusTimelineProps) {
  const currentIndex = getStatusIndex(currentStatus);
  const isRejected = currentStatus === "RECUSADA";
  const isCancelled = currentStatus === "CANCELADA";

  return (
    <View style={styles.container}>
      {/* Primeiro passo: Aguardando confirmação */}
      <View style={styles.stepContainer}>
        <View style={styles.stepContent}>
          <View style={styles.stepIndicator}>
            <View
              style={[
                styles.indicator,
                isRejected && styles.indicatorRejected,
                !isRejected && currentIndex >= 0 && styles.indicatorCompleted,
                !isRejected && currentIndex < 0 && styles.indicatorPending,
              ]}
            >
              {isRejected && (
                <Ionicons name="close" size={16} color="#FFFFFF" />
              )}
              {!isRejected && currentIndex >= 0 && (
                <Ionicons name="checkmark" size={16} color="#FFFFFF" />
              )}
            </View>
            <View
              style={[
                styles.line,
                currentIndex > 0 ? styles.lineCompleted : styles.linePending,
              ]}
            />
          </View>
          <View style={styles.stepInfo}>
            <View style={styles.stepTitleRow}>
              <ThemedText
                style={[
                  styles.stepTitle,
                  isRejected && styles.stepTitleRejected,
                  !isRejected && currentIndex < 0 && styles.stepTitlePending,
                ]}
              >
                {statusLabels["PENDENTE_CONFIRMACAO"]}
              </ThemedText>
              {!isRejected && currentIndex < 0 && (
                <ThemedText style={styles.stepSubtitleInline}>
                  Status atual
                </ThemedText>
              )}
            </View>
            {isRejected && (
              <ThemedText style={styles.stepSubtitle}>
                Aula recusada pelo instrutor
              </ThemedText>
            )}
          </View>
        </View>
      </View>

      {/* Segundo passo: Confirmada ou Recusada */}
      {!isRejected && (
        <View style={styles.stepContainer}>
          <View style={styles.stepContent}>
            <View style={styles.stepIndicator}>
              <View
                style={[
                  styles.indicator,
                  isCancelled && styles.indicatorRejected,
                  !isCancelled &&
                    currentIndex >= 1 &&
                    styles.indicatorCompleted,
                  !isCancelled && currentIndex < 1 && styles.indicatorPending,
                ]}
              >
                {isCancelled && (
                  <Ionicons name="close" size={16} color="#FFFFFF" />
                )}
                {!isCancelled && currentIndex >= 1 && (
                  <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                )}
              </View>
              {currentIndex >= 2 && (
                <View style={[styles.line, styles.lineCompleted]} />
              )}
              {currentIndex < 2 && !isCancelled && (
                <View style={[styles.line, styles.linePending]} />
              )}
            </View>
            <View style={styles.stepInfo}>
              <View style={styles.stepTitleRow}>
                <ThemedText
                  style={[
                    styles.stepTitle,
                    isCancelled && styles.stepTitleRejected,
                    !isCancelled &&
                      currentIndex === 1 &&
                      styles.stepTitleCurrent,
                    !isCancelled && currentIndex < 1 && styles.stepTitlePending,
                  ]}
                >
                  {isCancelled
                    ? statusLabels["CANCELADA"]
                    : statusLabels["CONFIRMADA"]}
                </ThemedText>
                {!isCancelled && currentIndex === 1 && (
                  <ThemedText style={styles.stepSubtitleInline}>
                    Status atual
                  </ThemedText>
                )}
              </View>
              {isCancelled && (
                <ThemedText style={styles.stepSubtitle}>
                  Aula cancelada após confirmação
                </ThemedText>
              )}
              {!isCancelled && currentIndex < 1 && (
                <ThemedText style={styles.stepSubtitle}>Pendente</ThemedText>
              )}
            </View>
          </View>
        </View>
      )}

      {/* Terceiro passo: Concluída (só aparece se não foi recusada ou cancelada) */}
      {!isRejected && !isCancelled && (
        <View style={styles.stepContainer}>
          <View style={styles.stepContent}>
            <View style={styles.stepIndicator}>
              <View
                style={[
                  styles.indicator,
                  currentIndex >= 2 && styles.indicatorCompleted,
                  currentIndex < 2 && styles.indicatorPending,
                ]}
              >
                {currentIndex >= 2 && (
                  <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                )}
              </View>
            </View>
            <View style={styles.stepInfo}>
              <View style={styles.stepTitleRow}>
                <ThemedText
                  style={[
                    styles.stepTitle,
                    currentIndex === 2 && styles.stepTitleCurrent,
                    currentIndex < 2 && styles.stepTitlePending,
                  ]}
                >
                  {statusLabels["CONCLUIDA"]}
                </ThemedText>
                {currentIndex === 2 && (
                  <ThemedText style={styles.stepSubtitleInline}>
                    Status atual
                  </ThemedText>
                )}
              </View>
              {currentIndex < 2 && (
                <ThemedText style={styles.stepSubtitle}>Pendente</ThemedText>
              )}
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 8,
  },
  stepContainer: {
    marginBottom: 16,
  },
  stepContent: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  stepIndicator: {
    alignItems: "center",
    marginRight: 16,
    position: "relative",
  },
  line: {
    width: 2,
    position: "absolute",
    left: 11,
  },
  lineCompleted: {
    backgroundColor: "#2E7D32",
    height: 52,
    top: 20,
  },
  linePending: {
    backgroundColor: "#E0E0E0",
    height: 52,
    top: 20,
  },
  indicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
    zIndex: 1,
  },
  indicatorCompleted: {
    backgroundColor: "#2E7D32",
    borderColor: "#2E7D32",
  },
  indicatorCurrent: {
    backgroundColor: "#1565C0",
    borderColor: "#1565C0",
  },
  indicatorPending: {
    backgroundColor: "#FFFFFF",
    borderColor: "#E0E0E0",
  },
  indicatorRejected: {
    backgroundColor: "#C62828",
    borderColor: "#C62828",
  },
  currentDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#FFFFFF",
  },
  stepInfo: {
    flex: 1,
    paddingTop: 2,
  },
  stepTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  stepTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111111",
  },
  stepTitleCurrent: {
    fontWeight: "700",
    color: "#1565C0",
  },
  stepTitlePending: {
    color: "#999999",
  },
  stepSubtitleInline: {
    fontSize: 12,
    fontWeight: "500",
    color: "#666666",
  },
  stepTitleRejected: {
    fontWeight: "700",
    color: "#C62828",
  },
  stepSubtitle: {
    fontSize: 12,
    fontWeight: "500",
    color: "#666666",
  },
});
