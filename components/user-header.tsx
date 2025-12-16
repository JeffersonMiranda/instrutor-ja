import { ThemedText } from "@/components/themed-text";
import { Image, StyleSheet, View } from "react-native";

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

export function UserHeader({ nome, foto }: UserHeaderProps) {
  const fotoUrl = foto || getAdultImageUrl(nome);

  return (
    <View style={styles.container}>
      <Image source={{ uri: fotoUrl }} style={styles.avatar} />
      <ThemedText style={styles.greeting}>Olá, {nome}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 0,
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
  },
});
