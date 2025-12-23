import { ScreenContainer } from "@/components/screen-container";
import { ThemedText } from "@/components/themed-text";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { StyleSheet, TouchableOpacity, View } from "react-native";

export default function ReservaSucessoScreen() {
  return (
    <ScreenContainer
      icon="checkmark-circle"
      title="Solicitação Enviada"
      scrollable={false}
    >
      <View style={styles.container}>
        <View style={styles.iconCircle}>
          <Ionicons name="checkmark" size={44} color="#FFFFFF" />
        </View>
        <ThemedText style={styles.title}>Solicitação enviada</ThemedText>
        <ThemedText style={styles.subtitle}>
          Sua solicitação foi enviada. Você pode acompanhar em “Minhas Aulas”.
        </ThemedText>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => router.replace("/(tabs)/aulas")}
        >
          <ThemedText style={styles.primaryButtonText}>
            Ir para Minhas Aulas
          </ThemedText>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => router.replace("/(tabs)/instrutores")}
        >
          <ThemedText style={styles.secondaryButtonText}>
            Voltar para Instrutores
          </ThemedText>
        </TouchableOpacity>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  iconCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: "#2E7D32",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "900",
    color: "#111111",
    textAlign: "center",
  },
  subtitle: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: "600",
    color: "#666666",
    textAlign: "center",
    lineHeight: 20,
  },
  primaryButton: {
    marginTop: 18,
    backgroundColor: "#FFD700",
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 18,
    width: "100%",
    alignItems: "center",
  },
  primaryButtonText: {
    color: "#000000",
    fontWeight: "900",
  },
  secondaryButton: {
    marginTop: 10,
    backgroundColor: "#F5F5F5",
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 18,
    width: "100%",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  secondaryButtonText: {
    color: "#111111",
    fontWeight: "900",
  },
});
