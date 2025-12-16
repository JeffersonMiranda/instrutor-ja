import { ThemedText } from "@/components/themed-text";
import { UserHeader } from "@/components/user-header";
import { Ionicons } from "@expo/vector-icons";
import { ScrollView, StyleSheet, View } from "react-native";

export default function PagamentosScreen() {
  return (
    <View style={styles.container}>
      <UserHeader nome="Usuário" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Ionicons name="card" size={64} color="#000000" />
          <ThemedText style={styles.title}>Pagamentos</ThemedText>
          <ThemedText style={styles.subtitle}>
            Gerencie seus pagamentos e métodos de pagamento
          </ThemedText>
        </View>

        <View style={styles.content}>
          <ThemedText style={styles.sectionTitle}>
            Nenhum pagamento registrado ainda
          </ThemedText>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  scrollContent: {
    padding: 24,
    paddingTop: 0,
  },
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
});
