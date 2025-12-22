import { ScreenContainer } from "@/components/screen-container";
import { ThemedText } from "@/components/themed-text";
import { formatBRL } from "@/utils/format";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  PanResponder,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";

// Componente Range Slider (min e max) - copiado do index.tsx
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

export default function FiltrosScreen() {
  const params = useLocalSearchParams<{
    distanciaMin?: string;
    distanciaMax?: string;
    distanciaAtivo?: string;
    review?: string;
    precoMin?: string;
    precoMax?: string;
    categorias?: string;
  }>();

  const [filtroDistanciaMin, setFiltroDistanciaMin] = useState<number>(
    params.distanciaMin ? parseInt(params.distanciaMin) : 1
  );
  const [filtroDistanciaMax, setFiltroDistanciaMax] = useState<number>(
    params.distanciaMax ? parseInt(params.distanciaMax) : 50
  );
  const [filtroDistanciaAtivo, setFiltroDistanciaAtivo] = useState<boolean>(
    params.distanciaAtivo === "true"
  );
  const [filtroReview, setFiltroReview] = useState<number | null>(
    params.review ? parseFloat(params.review) : null
  );
  const [filtroPrecoMin, setFiltroPrecoMin] = useState<number>(
    params.precoMin ? parseInt(params.precoMin) : 50
  );
  const [filtroPrecoMax, setFiltroPrecoMax] = useState<number>(
    params.precoMax ? parseInt(params.precoMax) : 120
  );
  const [filtroCategorias, setFiltroCategorias] = useState<string[]>(
    params.categorias ? params.categorias.split(",") : []
  );

  const categoriasDisponiveis = ["A", "B", "C", "D", "E", "ACC"];

  const clearAllFilters = () => {
    setFiltroDistanciaMin(1);
    setFiltroDistanciaMax(50);
    setFiltroDistanciaAtivo(false);
    setFiltroReview(null);
    setFiltroPrecoMin(50);
    setFiltroPrecoMax(120);
    setFiltroCategorias([]);
  };

  const toggleCategoria = (categoria: string) => {
    setFiltroCategorias((prev) =>
      prev.includes(categoria)
        ? prev.filter((c) => c !== categoria)
        : [...prev, categoria]
    );
  };

  const handleVoltar = () => {
    router.back();
  };

  const handleAplicarFiltros = () => {
    // Navega de volta passando os filtros atualizados
    router.replace({
      pathname: "/(tabs)",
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

  return (
    <ScreenContainer icon="filter-outline" title="Filtros" scrollable={false}>
      <View style={styles.headerRow}>
        <TouchableOpacity style={styles.backButton} onPress={handleVoltar}>
          <Ionicons name="arrow-back" size={22} color="#111111" />
        </TouchableOpacity>
        <ThemedText style={styles.title}>Filtros</ThemedText>
        <TouchableOpacity onPress={clearAllFilters} style={styles.clearButton}>
          <ThemedText style={styles.clearButtonText}>Limpar</ThemedText>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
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
            <ThemedText style={styles.filtroLabel}>Faixa de Preço</ThemedText>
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
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.applyButton}
          onPress={handleAplicarFiltros}
        >
          <ThemedText style={styles.applyButtonText}>
            Aplicar Filtros
          </ThemedText>
        </TouchableOpacity>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F5F5F5",
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
    color: "#111111",
    flex: 1,
    textAlign: "center",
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 16,
  },
  filtrosContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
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
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: "#E0E0E0",
    backgroundColor: "#FFFFFF",
  },
  applyButton: {
    backgroundColor: "#111111",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});
