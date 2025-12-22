import { useReservaCart } from "@/components/reserva-cart-context";
import { ThemedText } from "@/components/themed-text";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Image, StyleSheet, TouchableOpacity, View } from "react-native";

interface UserHeaderProps {
  nome: string;
  foto?: string;
}

// Função helper para gerar URL de imagem de adulto baseado no nome
const getAdultImageUrl = (nome: string): string => {
  const seed = nome.toLowerCase().replace(/\s+/g, "");
  const hash = Math.abs(
    seed.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0)
  );
  const id = (hash % 50) + 1;
  return `https://randomuser.me/api/portraits/women/${id}.jpg`;
};

// Função para obter saudação baseada no horário
const getSaudacao = (): string => {
  const hora = new Date().getHours();
  if (hora >= 5 && hora < 12) {
    return "Bom dia";
  } else if (hora >= 12 && hora < 18) {
    return "Boa tarde";
  } else {
    return "Boa noite";
  }
};

export function UserHeader({ nome, foto }: UserHeaderProps) {
  const fotoUrl = foto || getAdultImageUrl(nome);
  const saudacao = getSaudacao();
  const { count } = useReservaCart();

  return (
    <View style={styles.container}>
      <Image source={{ uri: fotoUrl }} style={styles.avatar} />
      <ThemedText style={styles.greeting}>
        {saudacao}, {nome}
      </ThemedText>
      <View style={styles.spacer} />
      <TouchableOpacity
        style={styles.cartButton}
        onPress={() => router.push("/(tabs)/carrinho")}
      >
        <Ionicons name="cart-outline" size={24} color="#111111" />
        {count > 0 && (
          <View style={styles.badge}>
            <ThemedText style={styles.badgeText}>
              {count > 9 ? "9+" : count}
            </ThemedText>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: "#FFFFFF",
    gap: 12,
    alignSelf: "flex-start",
    width: "100%",
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#F5F5F5",
  },
  greeting: {
    fontSize: 20,
    fontWeight: "600",
    color: "#000000",
    flex: 1,
  },
  spacer: {
    flex: 1,
  },
  cartButton: {
    position: "relative",
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    position: "absolute",
    top: -2,
    right: -2,
    backgroundColor: "#111111",
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "900",
    color: "#FFFFFF",
  },
});
