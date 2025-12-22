import { ScreenContainer } from "@/components/screen-container";
import { ThemedText } from "@/components/themed-text";
import { formatBRL } from "@/utils/format";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import {
  FlatList,
  Image,
  Modal,
  PanResponder,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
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
  possui_veiculo: boolean;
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
    possui_veiculo: true,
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
    possui_veiculo: true,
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
    possui_veiculo: false,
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
    possui_veiculo: true,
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
    possui_veiculo: false,
    telefone: "5511555555555",
  },
];

// Componente Range Slider (min e max)
const RangeSlider = ({
  minValue,
  maxValue,
  onMinChange,
  onMaxChange,
  minimumValue,
  maximumValue,
  style,
}: {
  minValue: number;
  maxValue: number;
  onMinChange: (value: number) => void;
  onMaxChange: (value: number) => void;
  minimumValue: number;
  maximumValue: number;
  style?: any;
}) => {
  const [sliderWidth, setSliderWidth] = useState(0);
  const minPercentage =
    ((minValue - minimumValue) / (maximumValue - minimumValue)) * 100;
  const maxPercentage =
    ((maxValue - minimumValue) / (maximumValue - minimumValue)) * 100;
  const fillLeft = minPercentage;
  const fillWidth = maxPercentage - minPercentage;

  const handleLayout = (event: any) => {
    setSliderWidth(event.nativeEvent.layout.width);
  };

  const handlePress = (event: any) => {
    if (sliderWidth === 0) return;
    const x = event.nativeEvent.locationX;
    const newValue =
      minimumValue + (x / sliderWidth) * (maximumValue - minimumValue);
    const clampedValue = Math.max(
      minimumValue,
      Math.min(maximumValue, newValue)
    );
    const roundedValue = Math.round(clampedValue);

    // Determina qual thumb mover baseado na proximidade
    const distanceToMin = Math.abs(newValue - minValue);
    const distanceToMax = Math.abs(newValue - maxValue);

    if (distanceToMin < distanceToMax) {
      if (roundedValue < maxValue) {
        onMinChange(roundedValue);
      }
    } else {
      if (roundedValue > minValue) {
        onMaxChange(roundedValue);
      }
    }
  };

  const updateMinValue = (x: number) => {
    if (sliderWidth === 0) return;
    const newValue =
      minimumValue + (x / sliderWidth) * (maximumValue - minimumValue);
    const clampedValue = Math.max(
      minimumValue,
      Math.min(maxValue - 1, newValue)
    );
    onMinChange(Math.round(clampedValue));
  };

  const updateMaxValue = (x: number) => {
    if (sliderWidth === 0) return;
    const newValue =
      minimumValue + (x / sliderWidth) * (maximumValue - minimumValue);
    const clampedValue = Math.max(
      minValue + 1,
      Math.min(maximumValue, newValue)
    );
    onMaxChange(Math.round(clampedValue));
  };

  const minPanResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: (evt) => {
      updateMinValue(evt.nativeEvent.locationX);
    },
    onPanResponderMove: (evt) => {
      updateMinValue(evt.nativeEvent.locationX);
    },
  });

  const maxPanResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: (evt) => {
      updateMaxValue(evt.nativeEvent.locationX);
    },
    onPanResponderMove: (evt) => {
      updateMaxValue(evt.nativeEvent.locationX);
    },
  });

  const trackPanResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: (evt) => {
      handlePress(evt);
    },
    onPanResponderMove: (evt) => {
      handlePress(evt);
    },
  });

  return (
    <View style={[styles.sliderContainer, style]} onLayout={handleLayout}>
      <View style={styles.sliderTrack} {...trackPanResponder.panHandlers}>
        <View
          style={[
            styles.sliderFill,
            { left: `${fillLeft}%`, width: `${fillWidth}%` },
          ]}
        />
        <View
          style={[
            styles.sliderThumb,
            { left: `${minPercentage}%`, marginLeft: -10 },
          ]}
          {...minPanResponder.panHandlers}
        />
        <View
          style={[
            styles.sliderThumb,
            { left: `${maxPercentage}%`, marginLeft: -10 },
          ]}
          {...maxPanResponder.panHandlers}
        />
      </View>
    </View>
  );
};

export default function InstrutoresScreen() {
  const [mostrarFiltros, setMostrarFiltros] = useState(false);
  const [filtroDistanciaMin, setFiltroDistanciaMin] = useState<number>(1);
  const [filtroDistanciaMax, setFiltroDistanciaMax] = useState<number>(50);
  const [filtroDistanciaAtivo, setFiltroDistanciaAtivo] = useState(false);
  const [filtroReview, setFiltroReview] = useState<number | null>(null);
  const [filtroPrecoMin, setFiltroPrecoMin] = useState<number>(50);
  const [filtroPrecoMax, setFiltroPrecoMax] = useState<number>(120);
  const [filtroCategorias, setFiltroCategorias] = useState<string[]>([]);

  const categoriasDisponiveis = ["A", "B", "C", "D", "E", "ACC"];

  const filtrosAtivosCount = (() => {
    let count = 0;
    if (filtroDistanciaAtivo) count += 1;
    if (filtroReview !== null) count += 1;
    // considera preço ativo quando não está no default
    if (filtroPrecoMin !== 50 || filtroPrecoMax !== 120) count += 1;
    if (filtroCategorias.length > 0) count += 1;
    return count;
  })();

  const clearAllFilters = () => {
    setFiltroDistanciaMin(1);
    setFiltroDistanciaMax(50);
    setFiltroDistanciaAtivo(false);
    setFiltroReview(null);
    setFiltroPrecoMin(50);
    setFiltroPrecoMax(120);
    setFiltroCategorias([]);
    setMostrarFiltros(false);
  };

  const toggleCategoria = (categoria: string) => {
    setFiltroCategorias((prev) =>
      prev.includes(categoria)
        ? prev.filter((c) => c !== categoria)
        : [...prev, categoria]
    );
  };

  const filtrarInstrutores = () => {
    return instrutoresMockados.filter((instrutor) => {
      // Filtro por distância (range)
      if (
        filtroDistanciaAtivo &&
        (instrutor.distancia < filtroDistanciaMin ||
          instrutor.distancia > filtroDistanciaMax)
      ) {
        return false;
      }

      // Filtro por review (nota mínima)
      if (filtroReview !== null && instrutor.nota_media < filtroReview) {
        return false;
      }

      // Filtro por preço (faixa de preço)
      if (
        instrutor.preco_hora < filtroPrecoMin ||
        instrutor.preco_hora > filtroPrecoMax
      ) {
        return false;
      }

      // Filtro por categorias
      if (filtroCategorias.length > 0) {
        const temCategoriaSelecionada = filtroCategorias.some((cat) =>
          instrutor.tipo_carteira.includes(cat)
        );
        if (!temCategoriaSelecionada) {
          return false;
        }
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

            <View style={styles.distanciaLinha}>
              <View style={styles.distanciaLeft}>
                <Ionicons name="location" size={16} color="#000000" />
                <ThemedText style={styles.distancia}>
                  {item.distancia.toFixed(1)} km
                </ThemedText>
              </View>

              {item.possui_veiculo && (
                <View style={styles.veiculoBadgeInline}>
                  <Ionicons name="car" size={16} color="#111111" />
                  <ThemedText style={styles.veiculoText}>
                    Possui veículo
                  </ThemedText>
                </View>
              )}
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

            <View style={styles.precoPill}>
              <ThemedText style={styles.preco}>
                {formatBRL(item.preco_hora)}/hora
              </ThemedText>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderFiltros = () => {
    return (
      <Modal
        visible={mostrarFiltros}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setMostrarFiltros(false)}
      >
        <TouchableWithoutFeedback onPress={() => setMostrarFiltros(false)}>
          <View style={styles.modalOverlay}>
            <View
              style={styles.modalContent}
              onStartShouldSetResponder={() => true}
              onResponderTerminationRequest={() => false}
            >
              {/* Header do Modal */}
              <View style={styles.modalHeader}>
                <ThemedText style={styles.modalTitle}>Filtros</ThemedText>
                <View style={styles.modalHeaderActions}>
                  <TouchableOpacity
                    onPress={clearAllFilters}
                    style={styles.clearButton}
                    accessibilityRole="button"
                  >
                    <ThemedText style={styles.clearButtonText}>
                      Limpar
                    </ThemedText>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => setMostrarFiltros(false)}
                    style={styles.closeButton}
                    accessibilityRole="button"
                  >
                    <Ionicons name="close" size={24} color="#000000" />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.filtrosContainer}>
                {/* Filtro por Distância */}
                <View style={styles.filtroSection}>
                  <ThemedText style={styles.filtroLabel}>Distância</ThemedText>
                  <View style={styles.distanciaContainer}>
                    <ThemedText style={styles.distanciaText}>
                      {filtroDistanciaMin}km
                    </ThemedText>
                    <View style={styles.sliderWrapper}>
                      <RangeSlider
                        minValue={filtroDistanciaMin}
                        maxValue={filtroDistanciaMax}
                        onMinChange={(value) => {
                          setFiltroDistanciaMin(value);
                          setFiltroDistanciaAtivo(true);
                        }}
                        onMaxChange={(value) => {
                          setFiltroDistanciaMax(value);
                          setFiltroDistanciaAtivo(true);
                        }}
                        minimumValue={1}
                        maximumValue={50}
                        style={styles.slider}
                      />
                    </View>
                    <ThemedText style={styles.distanciaText}>
                      {filtroDistanciaMax}km
                    </ThemedText>
                  </View>
                </View>

                {/* Filtro por Review */}
                <View style={styles.filtroSection}>
                  <ThemedText style={styles.filtroLabel}>
                    Avaliação Mínima
                  </ThemedText>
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
                          filtroReview === opcao.value &&
                            styles.filtroButtonActive,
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
                  <ThemedText style={styles.filtroLabel}>
                    Faixa de Preço
                  </ThemedText>
                  <View style={styles.precoRangeContainer}>
                    <ThemedText style={styles.precoRangeText}>
                      {formatBRL(filtroPrecoMin)}
                    </ThemedText>
                    <View style={styles.sliderWrapper}>
                      <RangeSlider
                        minValue={filtroPrecoMin}
                        maxValue={filtroPrecoMax}
                        onMinChange={setFiltroPrecoMin}
                        onMaxChange={setFiltroPrecoMax}
                        minimumValue={50}
                        maximumValue={120}
                        style={styles.slider}
                      />
                    </View>
                    <ThemedText style={styles.precoRangeText}>
                      {formatBRL(filtroPrecoMax)}
                    </ThemedText>
                  </View>
                </View>

                {/* Filtro por Categorias */}
                <View style={styles.filtroSection}>
                  <ThemedText style={styles.filtroLabel}>
                    Categorias de CNH
                  </ThemedText>
                  <View style={styles.filtroButtons}>
                    {categoriasDisponiveis.map((categoria) => (
                      <TouchableOpacity
                        key={categoria}
                        style={[
                          styles.filtroButton,
                          filtroCategorias.includes(categoria) &&
                            styles.filtroButtonActive,
                        ]}
                        onPress={() => toggleCategoria(categoria)}
                      >
                        <ThemedText
                          style={[
                            styles.filtroButtonText,
                            filtroCategorias.includes(categoria) &&
                              styles.filtroButtonTextActive,
                          ]}
                        >
                          {categoria}
                        </ThemedText>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </View>

              {/* Botão Aplicar Filtros */}
              <TouchableOpacity
                style={styles.applyButton}
                onPress={() => setMostrarFiltros(false)}
              >
                <ThemedText style={styles.applyButtonText}>
                  Aplicar Filtros
                </ThemedText>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    );
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.headerRow}>
        <ThemedText style={styles.sectionTitle}>
          Instrutores Disponíveis ({instrutoresFiltrados.length})
        </ThemedText>

        <TouchableOpacity
          style={styles.toggleFiltrosButton}
          onPress={() => setMostrarFiltros(true)}
        >
          <Ionicons name="filter" size={16} color="#111111" />
          <ThemedText style={styles.toggleFiltrosText}>
            Filtros ({filtrosAtivosCount})
          </ThemedText>
        </TouchableOpacity>
      </View>

      {renderFiltros()}
    </View>
  );

  return (
    <ScreenContainer scrollable={false}>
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
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingTop: 16,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  header: {
    alignItems: "stretch",
    marginBottom: 24,
    gap: 12,
    width: "100%",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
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
    marginTop: 8,
    marginBottom: 8,
    flex: 1,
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
  distanciaLinha: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 8,
  },
  distanciaLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexShrink: 1,
  },
  distancia: {
    fontSize: 14,
    fontWeight: "500",
    color: "#666666",
  },
  veiculoBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#F5F5F5",
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  veiculoText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#111111",
  },
  veiculoBadgeInline: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 0,
    flexShrink: 0,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#F5F5F5",
    borderWidth: 1,
    borderColor: "#E0E0E0",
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
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#CCCCCC",
    backgroundColor: "transparent",
  },
  carteiraText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#666666",
  },
  preco: {
    fontSize: 16,
    fontWeight: "700",
    color: "#333333",
  },
  precoPill: {
    alignSelf: "flex-start",
    marginTop: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#F5F5F5",
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  separator: {
    height: 16,
  },
  toggleFiltrosButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginTop: 8,
    marginBottom: 8,
    backgroundColor: "#F2F2F2",
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    alignSelf: "flex-start",
  },
  toggleFiltrosText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111111",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "90%",
    paddingBottom: 32,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  modalHeaderActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#000000",
  },
  clearButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#F5F5F5",
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  clearButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#000000",
  },
  closeButton: {
    padding: 4,
  },
  filtrosContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  filtrosTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#000000",
    marginBottom: 16,
  },
  filtroSection: {
    marginBottom: 24,
  },
  filtroLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000000",
    marginBottom: 12,
  },
  distanciaButtons: {
    flexDirection: "row",
    gap: 12,
  },
  distanciaContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  distanciaText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000000",
    minWidth: 50,
  },
  filtroOptionButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: "#F5F5F5",
    borderWidth: 1,
    borderColor: "#E0E0E0",
    alignItems: "center",
    justifyContent: "center",
  },
  filtroOptionButtonActive: {
    backgroundColor: "#111111",
    borderColor: "#111111",
  },
  filtroOptionText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#999999",
  },
  filtroOptionTextActive: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  precoRangeContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  precoRangeText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000000",
    minWidth: 50,
  },
  sliderWrapper: {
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
    backgroundColor: "#111111",
    borderRadius: 2,
    position: "absolute",
    left: 0,
  },
  sliderThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#111111",
    borderWidth: 2,
    borderColor: "#111111",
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
    backgroundColor: "#111111",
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
    gap: 12,
  },
  filtroButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: "#F5F5F5",
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  filtroButtonActive: {
    backgroundColor: "#111111",
    borderColor: "#111111",
  },
  filtroButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#999999",
  },
  filtroButtonTextActive: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  applyButton: {
    backgroundColor: "#111111",
    paddingVertical: 16,
    marginHorizontal: 16,
    marginTop: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    paddingHorizontal: 16,
  },
  emptyText: {
    fontSize: 16,
    color: "#999999",
    textAlign: "center",
    marginTop: 16,
  },
});
