import { ScreenContainer } from "@/components/screen-container";
import { ThemedText } from "@/components/themed-text";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, View } from "react-native";

export default function AulasScreen() {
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
        <ThemedText style={styles.sectionTitle}>
          Você ainda não possui aulas agendadas
        </ThemedText>
      </View>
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
});
