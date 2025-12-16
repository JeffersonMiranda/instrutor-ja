import { ThemedText } from "@/components/themed-text";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import {
  Alert,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";

export default function PerfilScreen() {
  const handleLogout = () => {
    Alert.alert("Sair", "Tem certeza que deseja sair?", [
      {
        text: "Cancelar",
        style: "cancel",
      },
      {
        text: "Sair",
        style: "destructive",
        onPress: () => router.replace("/login"),
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.avatarContainer}>
            <Ionicons name="person" size={48} color="#000000" />
          </View>
          <ThemedText style={styles.title}>Perfil</ThemedText>
          <ThemedText style={styles.subtitle}>
            Gerencie suas informações pessoais
          </ThemedText>
        </View>

        <View style={styles.content}>
          <View style={styles.menuItem}>
            <Ionicons name="person-outline" size={24} color="#000000" />
            <ThemedText style={styles.menuText}>Editar Perfil</ThemedText>
            <Ionicons name="chevron-forward" size={24} color="#9E9E9E" />
          </View>

          <View style={styles.menuItem}>
            <Ionicons name="settings-outline" size={24} color="#000000" />
            <ThemedText style={styles.menuText}>Configurações</ThemedText>
            <Ionicons name="chevron-forward" size={24} color="#9E9E9E" />
          </View>

          <View style={styles.menuItem}>
            <Ionicons name="help-circle-outline" size={24} color="#000000" />
            <ThemedText style={styles.menuText}>Ajuda</ThemedText>
            <Ionicons name="chevron-forward" size={24} color="#9E9E9E" />
          </View>

          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={24} color="#FFFFFF" />
            <ThemedText style={styles.logoutText}>Sair</ThemedText>
          </TouchableOpacity>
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
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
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
    gap: 16,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 12,
    gap: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  menuText: {
    flex: 1,
    fontSize: 16,
    color: "#000000",
    fontWeight: "500",
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#000000",
    padding: 16,
    borderRadius: 12,
    gap: 12,
    marginTop: 8,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  logoutText: {
    fontSize: 16,
    color: "#FFFFFF",
    fontWeight: "700",
  },
});
