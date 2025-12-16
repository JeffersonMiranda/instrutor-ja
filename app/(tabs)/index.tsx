import LogoCarroEstrada from "@/components/logo-carro-estrada";
import { ThemedText } from "@/components/themed-text";
import { ScrollView, StyleSheet, View } from "react-native";

export default function InstrutoresScreen() {
  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <LogoCarroEstrada width={80} height={80} color="#FFC300" />
          <ThemedText style={styles.title}>Instrutores</ThemedText>
          <ThemedText style={styles.subtitle}>
            Encontre os melhores instrutores para você
          </ThemedText>
        </View>

        <View style={styles.content}>
          <ThemedText style={styles.sectionTitle}>
            Em breve você poderá ver os instrutores disponíveis aqui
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
    paddingTop: 60,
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
