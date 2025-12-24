import { CategoriaBadge } from "@/components/categoria-badge";
import { useFavorites } from "@/components/favorites-context";
import { FiltrosButton } from "@/components/filtros-button";
import { ReviewStar } from "@/components/review-star";
import { ScreenContainer } from "@/components/screen-container";
import { ThemedText } from "@/components/themed-text";
import { formatBRL } from "@/utils/format";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  FlatList,
  Image,
  PanResponder,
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
  possui_veiculo: boolean;
  telefone?: string; // telefone para WhatsApp
  cidade: string;
  estado: string;
  bairro: string;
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
  // Usa IDs de 1 a 50 que são garantidamente adultos no randomuser.me
  const id = (hash % 50) + 1;

  // Usa randomuser.me que retorna imagens de adultos (25-50 anos)
  // As imagens são de 128x128, mas são confiáveis e sempre carregam
  // Para melhor qualidade visual, o React Native pode fazer upscale
  if (genero === "female") {
    return `https://randomuser.me/api/portraits/women/${id}.jpg`;
  }
  return `https://randomuser.me/api/portraits/men/${id}.jpg`;
};

// Mock completo de instrutores (simula um banco de dados maior)
const todosInstrutoresMockados: Instrutor[] = [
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
    cidade: "São Paulo",
    estado: "SP",
    bairro: "Vila Madalena",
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
    cidade: "Rio de Janeiro",
    estado: "RJ",
    bairro: "Copacabana",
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
    verificado: true,
    imagem: getAdultImageUrl("Carlos Oliveira"),
    tipo_carteira: ["B", "D", "E"],
    distancia: 1.8,
    possui_veiculo: false,
    telefone: "5511777777777",
    cidade: "Belo Horizonte",
    estado: "MG",
    bairro: "Savassi",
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
    cidade: "Curitiba",
    estado: "PR",
    bairro: "Batel",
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
    verificado: true,
    imagem: getAdultImageUrl("Pedro Alves"),
    tipo_carteira: ["B", "C", "D"],
    distancia: 8.1,
    possui_veiculo: false,
    telefone: "5511555555555",
    cidade: "Porto Alegre",
    estado: "RS",
    bairro: "Moinhos de Vento",
  },
  {
    id: "6",
    nome: "Fernanda Lima",
    preco_hora: 88,
    precos_categoria: {
      A: 85,
      B: 88,
      ACC: 80,
    },
    nota_media: 4.9,
    verificado: true,
    imagem: getAdultImageUrl("Fernanda Lima", "female"),
    tipo_carteira: ["A", "B", "ACC"],
    distancia: 4.3,
    possui_veiculo: true,
    telefone: "5511444444444",
    cidade: "São Paulo",
    estado: "SP",
    bairro: "Pinheiros",
  },
  {
    id: "7",
    nome: "Roberto Souza",
    preco_hora: 95,
    precos_categoria: {
      B: 95,
      C: 100,
      D: 105,
    },
    nota_media: 4.8,
    verificado: true,
    imagem: getAdultImageUrl("Roberto Souza"),
    tipo_carteira: ["B", "C", "D"],
    distancia: 2.1,
    possui_veiculo: true,
    telefone: "5511333333333",
    cidade: "Rio de Janeiro",
    estado: "RJ",
    bairro: "Ipanema",
  },
  {
    id: "8",
    nome: "Juliana Martins",
    preco_hora: 82,
    precos_categoria: {
      A: 78,
      B: 82,
    },
    nota_media: 4.7,
    verificado: true,
    imagem: getAdultImageUrl("Juliana Martins", "female"),
    tipo_carteira: ["A", "B"],
    distancia: 6.5,
    possui_veiculo: false,
    telefone: "5511222222222",
    cidade: "Belo Horizonte",
    estado: "MG",
    bairro: "Lourdes",
  },
  {
    id: "9",
    nome: "Marcos Ferreira",
    preco_hora: 72,
    precos_categoria: {
      B: 72,
      C: 78,
    },
    nota_media: 4.6,
    verificado: true,
    imagem: getAdultImageUrl("Marcos Ferreira"),
    tipo_carteira: ["B", "C"],
    distancia: 3.2,
    possui_veiculo: true,
    telefone: "5511111111111",
    cidade: "Curitiba",
    estado: "PR",
    bairro: "Centro",
  },
  {
    id: "10",
    nome: "Patricia Almeida",
    preco_hora: 79,
    precos_categoria: {
      A: 75,
      B: 79,
      ACC: 70,
    },
    nota_media: 4.8,
    verificado: true,
    imagem: getAdultImageUrl("Patricia Almeida", "female"),
    tipo_carteira: ["A", "B", "ACC"],
    distancia: 5.8,
    possui_veiculo: true,
    telefone: "5511000000000",
    cidade: "Porto Alegre",
    estado: "RS",
    bairro: "Centro Histórico",
  },
  {
    id: "11",
    nome: "Ricardo Barbosa",
    preco_hora: 92,
    precos_categoria: {
      B: 92,
      D: 98,
      E: 105,
    },
    nota_media: 4.7,
    verificado: true,
    imagem: getAdultImageUrl("Ricardo Barbosa"),
    tipo_carteira: ["B", "D", "E"],
    distancia: 1.5,
    possui_veiculo: true,
    telefone: "5511999888777",
    cidade: "São Paulo",
    estado: "SP",
    bairro: "Jardins",
  },
  {
    id: "12",
    nome: "Camila Rodrigues",
    preco_hora: 76,
    precos_categoria: {
      A: 72,
      B: 76,
    },
    nota_media: 4.5,
    verificado: true,
    imagem: getAdultImageUrl("Camila Rodrigues", "female"),
    tipo_carteira: ["A", "B"],
    distancia: 7.2,
    possui_veiculo: false,
    telefone: "5511888777666",
    cidade: "Rio de Janeiro",
    estado: "RJ",
    bairro: "Barra da Tijuca",
  },
  {
    id: "13",
    nome: "Lucas Mendes",
    preco_hora: 84,
    precos_categoria: {
      B: 84,
      C: 89,
      D: 94,
    },
    nota_media: 4.9,
    verificado: true,
    imagem: getAdultImageUrl("Lucas Mendes"),
    tipo_carteira: ["B", "C", "D"],
    distancia: 2.9,
    possui_veiculo: true,
    telefone: "5511777666555",
    cidade: "Belo Horizonte",
    estado: "MG",
    bairro: "Funcionários",
  },
  {
    id: "14",
    nome: "Amanda Silva",
    preco_hora: 81,
    precos_categoria: {
      A: 77,
      B: 81,
      ACC: 73,
    },
    nota_media: 4.6,
    verificado: true,
    imagem: getAdultImageUrl("Amanda Silva", "female"),
    tipo_carteira: ["A", "B", "ACC"],
    distancia: 4.7,
    possui_veiculo: true,
    telefone: "5511666555444",
    cidade: "Curitiba",
    estado: "PR",
    bairro: "Água Verde",
  },
  {
    id: "15",
    nome: "Thiago Costa",
    preco_hora: 73,
    precos_categoria: {
      B: 73,
      C: 79,
    },
    nota_media: 4.4,
    verificado: true,
    imagem: getAdultImageUrl("Thiago Costa"),
    tipo_carteira: ["B", "C"],
    distancia: 9.3,
    possui_veiculo: false,
    telefone: "5511555444333",
    cidade: "Porto Alegre",
    estado: "RS",
    bairro: "Boa Vista",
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
  const params = useLocalSearchParams<{
    distanciaMin?: string;
    distanciaMax?: string;
    distanciaAtivo?: string;
    review?: string;
    precoMin?: string;
    precoMax?: string;
    categorias?: string;
  }>();

  const [filtroDistanciaMin, setFiltroDistanciaMin] = useState<number>(1);
  const [filtroDistanciaMax, setFiltroDistanciaMax] = useState<number>(50);
  const [filtroDistanciaAtivo, setFiltroDistanciaAtivo] = useState(false);
  const [filtroReview, setFiltroReview] = useState<number | null>(null);
  const [filtroPrecoMin, setFiltroPrecoMin] = useState<number>(50);
  const [filtroPrecoMax, setFiltroPrecoMax] = useState<number>(120);
  const [filtroCategorias, setFiltroCategorias] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [activeTab, setActiveTab] = useState<"todos" | "favoritos">("todos");
  const { favoritos } = useFavorites();
  const flatListRef = useRef<FlatList>(null);

  const ITEMS_PER_PAGE = 5;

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

  // Atualiza filtros quando volta da tela de filtros
  useFocusEffect(
    useCallback(() => {
      if (params.distanciaMin) {
        setFiltroDistanciaMin(parseInt(params.distanciaMin));
      }
      if (params.distanciaMax) {
        setFiltroDistanciaMax(parseInt(params.distanciaMax));
      }
      if (params.distanciaAtivo !== undefined) {
        setFiltroDistanciaAtivo(params.distanciaAtivo === "true");
      }
      if (params.review !== undefined) {
        setFiltroReview(params.review ? parseFloat(params.review) : null);
      }
      if (params.precoMin) {
        setFiltroPrecoMin(parseInt(params.precoMin));
      }
      if (params.precoMax) {
        setFiltroPrecoMax(parseInt(params.precoMax));
      }
      if (params.categorias !== undefined) {
        setFiltroCategorias(
          params.categorias ? params.categorias.split(",") : []
        );
      }
    }, [
      params.distanciaMin,
      params.distanciaMax,
      params.distanciaAtivo,
      params.review,
      params.precoMin,
      params.precoMax,
      params.categorias,
    ])
  );

  // Resetar scroll para o topo quando a tela ganha foco
  useFocusEffect(
    useCallback(() => {
      flatListRef.current?.scrollToOffset({ offset: 0, animated: false });
    }, [])
  );

  const navigateToFiltros = () => {
    router.push({
      pathname: "/(tabs)/instrutores-filtros",
      params: {
        distanciaMin: filtroDistanciaMin.toString(),
        distanciaMax: filtroDistanciaMax.toString(),
        distanciaAtivo: filtroDistanciaAtivo.toString(),
        review: filtroReview?.toString() || "",
        precoMin: filtroPrecoMin.toString(),
        precoMax: filtroPrecoMax.toString(),
        categorias: filtroCategorias.join(","),
      },
    });
  };

  const filtrarInstrutores = () => {
    let instrutores = todosInstrutoresMockados;

    // Filtro por aba (todos ou favoritos)
    if (activeTab === "favoritos") {
      instrutores = instrutores.filter((instrutor) =>
        favoritos.includes(instrutor.id)
      );
    }

    // Aplica os outros filtros
    return instrutores.filter((instrutor) => {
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

  const todosInstrutoresFiltrados = filtrarInstrutores();
  const instrutoresFiltrados = todosInstrutoresFiltrados.slice(
    0,
    page * ITEMS_PER_PAGE
  );

  const loadMoreInstrutores = async () => {
    if (loading || !hasMore) return;

    const totalFiltrados = todosInstrutoresFiltrados.length;
    const currentLoaded = instrutoresFiltrados.length;

    if (currentLoaded >= totalFiltrados) {
      setHasMore(false);
      return;
    }

    setLoading(true);

    // Simula delay de carregamento
    await new Promise((resolve) => setTimeout(resolve, 1000));

    setPage((prev) => prev + 1);
    setLoading(false);

    // Verifica se ainda há mais itens para carregar
    const nextLoaded = (page + 1) * ITEMS_PER_PAGE;
    if (nextLoaded >= totalFiltrados) {
      setHasMore(false);
    }
  };

  // Reset paginação quando filtros ou aba mudam
  useEffect(() => {
    setPage(1);
    setHasMore(true);
  }, [
    filtroDistanciaMin,
    filtroDistanciaMax,
    filtroDistanciaAtivo,
    filtroReview,
    filtroPrecoMin,
    filtroPrecoMax,
    filtroCategorias,
    activeTab,
    favoritos,
  ]);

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
              <View style={styles.nameLeft}>
                <ThemedText style={styles.nome} numberOfLines={1}>
                  {item.nome}
                </ThemedText>
                {item.verificado && (
                  <Ionicons
                    name="shield-checkmark"
                    size={16}
                    color="#3498db"
                    style={styles.verifiedIcon}
                  />
                )}
              </View>
              <View style={styles.ratingContainer}>
                <ReviewStar nota={item.nota_media} size={16} />
                <ThemedText style={styles.nota}>{item.nota_media}</ThemedText>
              </View>
            </View>

            <View style={styles.locationRow}>
              <Ionicons name="location-outline" size={12} color="#666666" />
              <ThemedText style={styles.locationText}>
                {item.bairro}, {item.cidade}
              </ThemedText>
            </View>

            <View style={styles.carteiraPriceRow}>
              <View style={styles.carteiraRow}>
                {item.tipo_carteira.map((tipo, index) => (
                  <CategoriaBadge key={index} categoria={tipo} />
                ))}
              </View>
              <ThemedText style={styles.preco}>
                {formatBRL(item.preco_hora)}/hora
              </ThemedText>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "todos" && styles.tabActive]}
          onPress={() => setActiveTab("todos")}
        >
          <ThemedText
            style={[
              styles.tabText,
              activeTab === "todos" && styles.tabTextActive,
            ]}
          >
            Todos
          </ThemedText>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === "favoritos" && styles.tabActive]}
          onPress={() => setActiveTab("favoritos")}
        >
          <Ionicons
            name={activeTab === "favoritos" ? "heart" : "heart-outline"}
            size={16}
            color={activeTab === "favoritos" ? "#FFD700" : "#666666"}
          />
          <ThemedText
            style={[
              styles.tabText,
              activeTab === "favoritos" && styles.tabTextActive,
            ]}
          >
            Favoritos
          </ThemedText>
        </TouchableOpacity>
      </View>
      <View style={styles.headerRow}>
        <ThemedText style={styles.sectionTitle}>
          Disponíveis ({todosInstrutoresFiltrados.length})
        </ThemedText>

        <FiltrosButton count={filtrosAtivosCount} onPress={navigateToFiltros} />
      </View>
    </View>
  );

  const renderFooter = () => {
    if (!loading) return null;

    return (
      <View style={styles.loadingFooter}>
        <Ionicons name="hourglass-outline" size={24} color="#666666" />
        <ThemedText style={styles.loadingText}>Carregando mais...</ThemedText>
      </View>
    );
  };

  return (
    <ScreenContainer title="Instrutores" scrollable={false}>
      <FlatList
        ref={flatListRef}
        data={instrutoresFiltrados}
        renderItem={renderInstrutorCard}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        ListFooterComponent={renderFooter}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        onEndReached={loadMoreInstrutores}
        onEndReachedThreshold={0.5}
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
  tabsContainer: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: "#F5F5F5",
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  tabActive: {
    backgroundColor: "#FFD700",
    borderColor: "#FFD700",
  },
  tabText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666666",
  },
  tabTextActive: {
    color: "#000000",
    fontWeight: "700",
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
    paddingVertical: 12,
  },
  cardContent: {
    flexDirection: "row",
    gap: 16,
    alignItems: "stretch",
  },
  imageContainer: {
    position: "relative",
  },
  image: {
    width: 100,
    height: 100,
    borderRadius: 12,
    backgroundColor: "#F5F5F5",
  },
  nameLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    flex: 1,
    minWidth: 0,
  },
  verifiedIcon: {
    marginLeft: 0,
  },
  onlineIndicator: {
    position: "absolute",
    top: 2,
    right: 2,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#4CAF50",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  cardInfo: {
    flex: 1,
    gap: 0,
    justifyContent: "space-between",
    paddingTop: 0,
    marginTop: 0,
    paddingBottom: 0,
    marginBottom: 0,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  nome: {
    fontSize: 18,
    fontWeight: "700",
    color: "#000000",
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  starContainer: {
    width: 18,
    height: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  nota: {
    fontSize: 13,
    fontWeight: "600",
    color: "#000000",
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: -4,
  },
  locationText: {
    fontSize: 13,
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
  carteiraPriceRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 12,
    marginTop: 0,
    paddingTop: 0,
    marginBottom: 0,
    paddingBottom: 0,
  },
  carteiraRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 4,
    flex: 1,
  },
  preco: {
    fontSize: 14,
    fontWeight: "500",
    color: "#000000",
    marginTop: 0,
  },
  separator: {
    height: 16,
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
  loadingFooter: {
    paddingVertical: 20,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  loadingText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#666666",
  },
});
