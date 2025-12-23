import { useReservaCart } from "@/components/reserva-cart-context";
import { ScreenContainer } from "@/components/screen-container";
import { ThemedText } from "@/components/themed-text";
import { formatBRL, formatDatePtBR } from "@/utils/format";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Image, StyleSheet, TouchableOpacity, View } from "react-native";

export default function ConfirmacaoReservaScreen() {
  const {
    items,
    removeItem,
    clear,
    confirmar,
    total,
    count,
    formatItemSubtitle,
  } = useReservaCart();

  const groupedByDay = items.reduce<Record<string, typeof items>>(
    (acc, item) => {
      if (!acc[item.dateISO]) acc[item.dateISO] = [];
      acc[item.dateISO].push(item);
      return acc;
    },
    {}
  );

  const sortedDays = Object.keys(groupedByDay).sort(); // YYYY-MM-DD

  const handleConfirmar = () => {
    if (count === 0) return;
    confirmar();
    router.replace("/(tabs)/reserva/sucesso");
  };

  return (
    <ScreenContainer
      icon="document-text-outline"
      title="Confirmar Reserva"
      scrollable={true}
    >
      <View style={styles.headerRow}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={22} color="#111111" />
        </TouchableOpacity>
        <ThemedText style={styles.title}>Confirmação</ThemedText>
        <View style={{ width: 40 }} />
      </View>

      {count === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="calendar-outline" size={44} color="#CCCCCC" />
          <ThemedText style={styles.emptyText}>
            Seu carrinho de aulas está vazio.
          </ThemedText>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => router.back()}
          >
            <ThemedText style={styles.primaryButtonText}>
              Voltar para o instrutor
            </ThemedText>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <View style={styles.summaryRow}>
            <ThemedText style={styles.summaryText}>
              {count} {count === 1 ? "aula" : "aulas"} no carrinho
            </ThemedText>
            <TouchableOpacity onPress={clear} style={styles.clearAll}>
              <ThemedText style={styles.clearAllText}>Limpar</ThemedText>
            </TouchableOpacity>
          </View>

          <View style={styles.list}>
            {sortedDays.map((day) => (
              <View key={day} style={styles.dayGroup}>
                <View style={styles.dayHeader}>
                  <Ionicons name="calendar" size={16} color="#111111" />
                  <ThemedText style={styles.dayTitle}>
                    {formatDatePtBR(day)}
                  </ThemedText>
                </View>

                <View style={styles.dayList}>
                  {groupedByDay[day].map((item) => (
                    <View key={item.id} style={styles.itemCard}>
                      <Image
                        source={{ uri: item.instrutorFoto }}
                        style={styles.avatar}
                      />
                      <View style={styles.itemLeft}>
                        <ThemedText style={styles.itemTitle}>
                          {item.instrutorNome}
                        </ThemedText>
                        <ThemedText style={styles.itemSubtitle}>
                          {formatItemSubtitle(item)}
                        </ThemedText>
                      </View>
                      <TouchableOpacity
                        onPress={() => removeItem(item.id)}
                        style={styles.removeButton}
                      >
                        <Ionicons
                          name="trash-outline"
                          size={18}
                          color="#111111"
                        />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </View>

          <View style={styles.footer}>
            <View style={styles.totalRow}>
              <ThemedText style={styles.totalLabel}>Total</ThemedText>
              <ThemedText style={styles.totalValue}>
                {formatBRL(total)}
              </ThemedText>
            </View>
            <TouchableOpacity
              style={styles.confirmButton}
              onPress={handleConfirmar}
            >
              <ThemedText style={styles.confirmButtonText}>
                Confirmar reserva
              </ThemedText>
            </TouchableOpacity>
          </View>
        </>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F5F5F5",
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
    color: "#111111",
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
    marginBottom: 12,
  },
  summaryText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111111",
  },
  clearAll: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#F5F5F5",
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  clearAllText: {
    fontSize: 13,
    fontWeight: "800",
    color: "#111111",
  },
  list: {
    gap: 12,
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
    gap: 12,
  },
  itemCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    backgroundColor: "#FFFFFF",
    padding: 14,
    gap: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#F5F5F5",
  },
  itemLeft: {
    flex: 1,
    paddingRight: 10,
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#111111",
  },
  itemSubtitle: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: "600",
    color: "#666666",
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
  footer: {
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#E0E0E0",
  },
  totalRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: "800",
    color: "#111111",
  },
  totalValue: {
    fontSize: 16,
    fontWeight: "900",
    color: "#111111",
  },
  confirmButton: {
    backgroundColor: "#111111",
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  confirmButtonText: {
    fontSize: 15,
    fontWeight: "900",
    color: "#FFFFFF",
  },
  empty: {
    marginTop: 24,
    alignItems: "center",
    gap: 12,
  },
  emptyText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#666666",
    textAlign: "center",
  },
  primaryButton: {
    marginTop: 10,
    backgroundColor: "#FFD700",
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  primaryButtonText: {
    color: "#000000",
    fontWeight: "900",
  },
});
