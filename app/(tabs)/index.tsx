import LogoCarroEstrada from "@/components/logo-carro-estrada";
import { ThemedText } from "@/components/themed-text";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import {
  FlatList,
  Image,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";

interface Instrutor {
  id: string;
  nome: string;
  preco_hora: number; // preço base/geral
  precos_categoria: Record<string, number>; // preços por categoria de CNH
  nota_media: number;
  verificado: boolean;
  imagem: string;
  tipo_carteira: string[];
  distancia: number; // em km
  telefone?: string; // telefone para WhatsApp
}

// Função helper para gerar URL de imagem de adulto (25-50 anos) baseado no nome
// Usa um serviço que retorna fotos de adultos profissionais
const getAdultImageUrl = (
  nome: string,
  genero: "male" | "female" = "male"
): string => {
  // Usa o nome como seed para garantir consistência
  const seed = nome.toLowerCase().replace(/\s+/g, "");
  const hash = Math.abs(
    seed.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0)
  );

  // Usa um serviço que retorna fotos de adultos profissionais
  // Os IDs são limitados a 50 para garantir que sejam fotos de adultos
  const id = (hash % 50) + 1;

  if (genero === "female") {
    return `https://randomuser.me/api/portraits/women/${id}.jpg`;
  }
  return `https://randomuser.me/api/portraits/men/${id}.jpg`;
};

const instrutoresMockados: Instrutor[] = [
  {
    id: "1",
    nome: "João Silva",
    preco_hora: 80,
    precos_categoria: {
      B: 80,
      C: 90,
    },
    nota_media: 4.8,
    verificado: true,
    imagem: getAdultImageUrl("João Silva"),
    tipo_carteira: ["B", "C"],
    distancia: 2.5,
    telefone: "5511999999999",
  },
  {
    id: "2",
    nome: "Maria Santos",
    preco_hora: 75,
    precos_categoria: {
      A: 70,
      B: 75,
      ACC: 65,
    },
    nota_media: 4.9,
    verificado: true,
    imagem: getAdultImageUrl("Maria Santos", "female"),
    tipo_carteira: ["A", "B", "ACC"],
    distancia: 5.2,
    telefone: "5511888888888",
  },
  {
    id: "3",
    nome: "Carlos Oliveira",
    preco_hora: 90,
    precos_categoria: {
      B: 90,
      D: 100,
      E: 110,
    },
    nota_media: 4.7,
    verificado: false,
    imagem: getAdultImageUrl("Carlos Oliveira"),
    tipo_carteira: ["B", "D", "E"],
    distancia: 1.8,
    telefone: "5511777777777",
  },
  {
    id: "4",
    nome: "Ana Costa",
    preco_hora: 85,
    precos_categoria: {
      A: 80,
      B: 85,
    },
    nota_media: 4.6,
    verificado: true,
    imagem: getAdultImageUrl("Ana Costa", "female"),
    tipo_carteira: ["A", "B"],
    distancia: 3.7,
    telefone: "5511666666666",
  },
  {
    id: "5",
    nome: "Pedro Alves",
    preco_hora: 70,
    precos_categoria: {
      B: 70,
      C: 80,
      D: 85,
    },
    nota_media: 4.5,
    verificado: false,
    imagem: getAdultImageUrl("Pedro Alves"),
    tipo_carteira: ["B", "C", "D"],
    distancia: 8.1,
    telefone: "5511555555555",
  },
];

// Componente Slider customizado
const CustomSlider = ({
  value,
  onValueChange,
  minimumValue,
  maximumValue,
  style,
}: {
  value: number;
  onValueChange: (value: number) => void;
  minimumValue: number;
  maximumValue: number;
  style?: any;
}) => {
  const [sliderWidth, setSliderWidth] = useState(0);
  const percentage =
    ((value - minimumValue) / (maximumValue - minimumValue)) * 100;

  const handleLayout = (event: any) => {
    setSliderWidth(event.nativeEvent.layout.width);
  };

  const handlePress = (event: any) => {
    const x = event.nativeEvent.locationX;
    const newValue =
      minimumValue + (x / sliderWidth) * (maximumValue - minimumValue);
    const clampedValue = Math.max(
      minimumValue,
      Math.min(maximumValue, newValue)
    );
    onValueChange(clampedValue);
  };

  return (
    <View style={[styles.sliderContainer, style]} onLayout={handleLayout}>
      <View style={styles.sliderTrack}>
        <View style={[styles.sliderFill, { width: `${percentage}%` }]} />
        <TouchableOpacity
          style={[styles.sliderThumb, { left: `${percentage}%` }]}
          onPress={handlePress}
          activeOpacity={1}
        />
      </View>
    </View>
  );
};

export default function InstrutoresScreen() {
  const [mostrarFiltros, setMostrarFiltros] = useState(false);
  const [filtroDistancia, setFiltroDistancia] = useState<number>(20);
  const [filtroDistanciaAtivo, setFiltroDistanciaAtivo] = useState(false);
  const [filtroReview, setFiltroReview] = useState<number | null>(null);
  const [filtroPreco, setFiltroPreco] = useState<number>(100);
  const [filtroPrecoAtivo, setFiltroPrecoAtivo] = useState(false);

  const filtrarInstrutores = () => {
    return instrutoresMockados.filter((instrutor) => {
      // Filtro por distância
      if (filtroDistanciaAtivo && instrutor.distancia > filtroDistancia) {
        return false;
      }

      // Filtro por review (nota mínima)
      if (filtroReview !== null && instrutor.nota_media < filtroReview) {
        return false;
      }

      // Filtro por preço (preço máximo)
      if (filtroPrecoAtivo && instrutor.preco_hora > filtroPreco) {
        return false;
      }

      return true;
    });
  };

  const instrutoresFiltrados = filtrarInstrutores();

  const renderStars = (nota: number) => {
    const stars = [];
    const fullStars = Math.floor(nota);
    const hasHalfStar = nota % 1 >= 0.5;

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        // Estrela cheia
        stars.push(<Ionicons key={i} name="star" size={16} color="#FFC300" />);
      } else if (i === fullStars && hasHalfStar) {
        // Meia estrela
        stars.push(
          <Ionicons key={i} name="star-half" size={16} color="#FFC300" />
        );
      } else {
        // Estrela vazia
        stars.push(
          <Ionicons key={i} name="star-outline" size={16} color="#FFC300" />
        );
      }
    }
    return stars;
  };

  const renderInstrutorCard = ({ item }: { item: Instrutor }) => {
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push(`/(tabs)/instrutor/${item.id}`)}
      >
        <View style={styles.cardContent}>
          <View style={styles.imageContainer}>
            <Image source={{ uri: item.imagem }} style={styles.image} />
          </View>

          <View style={styles.cardInfo}>
            <View style={styles.nameRow}>
              <ThemedText style={styles.nome} numberOfLines={1}>
                {item.nome}
              </ThemedText>
              {item.verificado && (
                <Ionicons name="shield-checkmark" size={16} color="#3498db" />
              )}
            </View>

            <View style={styles.ratingRow}>
              <View style={styles.starsContainer}>
                {renderStars(item.nota_media)}
              </View>
              <ThemedText style={styles.nota}>{item.nota_media}</ThemedText>
            </View>

            <View style={styles.distanciaRow}>
              <Ionicons name="location" size={16} color="#000000" />
              <ThemedText style={styles.distancia}>
                {item.distancia.toFixed(1)} km
              </ThemedText>
            </View>

            <View style={styles.carteiraRow}>
              <ThemedText style={styles.carteiraLabel}>Carteiras: </ThemedText>
              <View style={styles.carteiraBadges}>
                {item.tipo_carteira.map((tipo, index) => (
                  <View key={index} style={styles.carteiraBadge}>
                    <ThemedText style={styles.carteiraText}>{tipo}</ThemedText>
                  </View>
                ))}
              </View>
            </View>

            <ThemedText style={styles.preco}>
              R$ {item.preco_hora.toFixed(2)}/hora
            </ThemedText>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderFiltros = () => {
    if (!mostrarFiltros) return null;

    return (
      <View style={styles.filtrosContainer}>
        <ThemedText style={styles.filtrosTitle}>Filtros</ThemedText>

        {/* Filtro por Distância */}
        <View style={styles.filtroSection}>
          <View style={styles.filtroHeader}>
            <ThemedText style={styles.filtroLabel}>
              Distância: {filtroDistancia.toFixed(1)} km
            </ThemedText>
            <TouchableOpacity
              style={[
                styles.toggleSwitch,
                filtroDistanciaAtivo && styles.toggleSwitchActive,
              ]}
              onPress={() => setFiltroDistanciaAtivo(!filtroDistanciaAtivo)}
            >
              <View
                style={[
                  styles.toggleCircle,
                  filtroDistanciaAtivo && styles.toggleCircleActive,
                ]}
              />
            </TouchableOpacity>
          </View>
          <CustomSlider
            value={filtroDistancia}
            onValueChange={setFiltroDistancia}
            minimumValue={1}
            maximumValue={20}
            style={styles.slider}
          />
        </View>

        {/* Filtro por Review */}
        <View style={styles.filtroSection}>
          <ThemedText style={styles.filtroLabel}>Avaliação Mínima</ThemedText>
          <View style={styles.filtroButtons}>
            {[
              { label: "Todos", value: null },
              { label: "4.5+", value: 4.5 },
              { label: "4.0+", value: 4.0 },
              { label: "3.5+", value: 3.5 },
            ].map((opcao) => (
              <TouchableOpacity
                key={opcao.label}
                style={[
                  styles.filtroButton,
                  filtroReview === opcao.value && styles.filtroButtonActive,
                ]}
                onPress={() => setFiltroReview(opcao.value)}
              >
                <ThemedText
                  style={[
                    styles.filtroButtonText,
                    filtroReview === opcao.value &&
                      styles.filtroButtonTextActive,
                  ]}
                >
                  {opcao.label}
                </ThemedText>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Filtro por Preço */}
        <View style={styles.filtroSection}>
          <View style={styles.filtroHeader}>
            <ThemedText style={styles.filtroLabel}>
              Preço Máximo: R$ {filtroPreco.toFixed(0)}/hora
            </ThemedText>
            <TouchableOpacity
              style={[
                styles.toggleSwitch,
                filtroPrecoAtivo && styles.toggleSwitchActive,
              ]}
              onPress={() => setFiltroPrecoAtivo(!filtroPrecoAtivo)}
            >
              <View
                style={[
                  styles.toggleCircle,
                  filtroPrecoAtivo && styles.toggleCircleActive,
                ]}
              />
            </TouchableOpacity>
          </View>
          <CustomSlider
            value={filtroPreco}
            onValueChange={setFiltroPreco}
            minimumValue={50}
            maximumValue={120}
            style={styles.slider}
          />
        </View>

        {/* Botão Limpar Filtros */}
        {(filtroDistanciaAtivo ||
          filtroReview !== null ||
          filtroPrecoAtivo) && (
          <TouchableOpacity
            style={styles.limparFiltrosButton}
            onPress={() => {
              setFiltroDistancia(20);
              setFiltroDistanciaAtivo(false);
              setFiltroReview(null);
              setFiltroPreco(100);
              setFiltroPrecoAtivo(false);
            }}
          >
            <Ionicons name="close-circle" size={18} color="#000000" />
            <ThemedText style={styles.limparFiltrosText}>
              Limpar Filtros
            </ThemedText>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <LogoCarroEstrada width={80} height={80} color="#FFC300" />
      <ThemedText style={styles.title}>Instrutores</ThemedText>

      {/* Botão Toggle Filtros */}
      <TouchableOpacity
        style={styles.toggleFiltrosButton}
        onPress={() => setMostrarFiltros(!mostrarFiltros)}
      >
        <Ionicons
          name={mostrarFiltros ? "filter" : "filter-outline"}
          size={20}
          color="#000000"
        />
        <ThemedText style={styles.toggleFiltrosText}>
          {mostrarFiltros ? "Ocultar Filtros" : "Mostrar Filtros"}
        </ThemedText>
      </TouchableOpacity>

      {renderFiltros()}
      <ThemedText style={styles.sectionTitle}>
        Instrutores Disponíveis ({instrutoresFiltrados.length})
      </ThemedText>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={instrutoresFiltrados}
        renderItem={renderInstrutorCard}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="search-outline" size={48} color="#CCCCCC" />
            <ThemedText style={styles.emptyText}>
              Nenhum instrutor encontrado com os filtros selecionados
            </ThemedText>
          </View>
        }
      />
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
    paddingBottom: 24,
  },
  header: {
    alignItems: "center",
    marginBottom: 24,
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
  sectionTitle: {
    fontSize: 18,
    color: "#000000",
    fontWeight: "700",
    marginTop: 16,
    marginBottom: 16,
    paddingHorizontal: 4,
    alignSelf: "flex-start",
    width: "100%",
  },
  card: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  cardContent: {
    flexDirection: "row",
    gap: 16,
  },
  imageContainer: {
    position: "relative",
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#F5F5F5",
  },
  cardInfo: {
    flex: 1,
    justifyContent: "space-between",
    paddingVertical: 4,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  nome: {
    fontSize: 18,
    fontWeight: "700",
    color: "#000000",
    flex: 1,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  starsContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  nota: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000000",
  },
  distanciaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  distancia: {
    fontSize: 14,
    fontWeight: "500",
    color: "#666666",
  },
  carteiraRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    flexWrap: "wrap",
    gap: 6,
  },
  carteiraLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000000",
  },
  carteiraBadges: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  carteiraBadge: {
    backgroundColor: "#FFC300",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#000000",
  },
  carteiraText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#000000",
  },
  preco: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFC300",
  },
  separator: {
    height: 16,
  },
  toggleFiltrosButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    marginTop: 16,
    marginBottom: 8,
    backgroundColor: "#FFC300",
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#000000",
  },
  toggleFiltrosText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#000000",
  },
  filtrosContainer: {
    width: "100%",
    marginTop: 12,
    marginBottom: 16,
    padding: 16,
    backgroundColor: "#F9F9F9",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  filtrosTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#000000",
    marginBottom: 16,
  },
  filtroSection: {
    marginBottom: 20,
  },
  filtroHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  filtroLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000000",
    flex: 1,
  },
  sliderContainer: {
    width: "100%",
    height: 40,
    justifyContent: "center",
    paddingVertical: 10,
  },
  sliderTrack: {
    width: "100%",
    height: 4,
    backgroundColor: "#E0E0E0",
    borderRadius: 2,
    position: "relative",
  },
  sliderFill: {
    height: "100%",
    backgroundColor: "#FFC300",
    borderRadius: 2,
    position: "absolute",
    left: 0,
  },
  sliderThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#FFC300",
    borderWidth: 2,
    borderColor: "#000000",
    position: "absolute",
    top: -8,
    marginLeft: -10,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  slider: {
    width: "100%",
  },
  toggleSwitch: {
    width: 50,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#E0E0E0",
    justifyContent: "center",
    paddingHorizontal: 2,
  },
  toggleSwitchActive: {
    backgroundColor: "#FFC300",
  },
  toggleCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
  },
  toggleCircleActive: {
    transform: [{ translateX: 22 }],
  },
  filtroButtons: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  filtroButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  filtroButtonActive: {
    backgroundColor: "#FFC300",
    borderColor: "#000000",
    borderWidth: 2,
  },
  filtroButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#666666",
  },
  filtroButtonTextActive: {
    color: "#000000",
    fontWeight: "700",
  },
  limparFiltrosButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    marginTop: 8,
  },
  limparFiltrosText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000000",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    paddingHorizontal: 24,
  },
  emptyText: {
    fontSize: 16,
    color: "#999999",
    textAlign: "center",
    marginTop: 16,
  },
});
