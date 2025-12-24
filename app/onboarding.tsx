import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useRef, useState } from "react";
import {
  Dimensions,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const slides = [
  {
    key: "1",
    title: "Sua CNH, Suas Regras.",
    description:
      "Esqueça a burocracia. Encontre instrutores avaliados perto de você, compare os preços por hora e escolha quem melhor se adapta à sua agenda.",
    icon: "map",
  },
  {
    key: "2",
    title: "Instrutores Credenciados.",
    description:
      "Segurança não é opcional. Aceitamos apenas profissionais com credencial ativa no DETRAN e documentação do veículo verificada pela nossa equipe.",
    icon: "shield-checkmark",
  },
  {
    key: "3",
    title: "Zero Cartão no App.",
    description:
      "Não pedimos seu cartão de crédito. O pagamento é feito diretamente ao instrutor (Pix, Dinheiro ou Maquininha) no início da aula. Sem taxas escondidas.",
    icon: "cash",
  },
];

export default function OnboardingScreen() {
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const renderItem = ({ item, index }: { item: (typeof slides)[0]; index: number }) => {
    const isLastSlide = index === slides.length - 1;

    return (
      <View style={styles.slide}>
        {/* Card central com ícone */}
        <View style={styles.card}>
          <Ionicons name={item.icon as any} size={100} color="#FFD700" />
        </View>

        {/* Título e descrição */}
        <View style={styles.textContainer}>
          <Text style={styles.title}>{item.title}</Text>
          {item.key === "3" ? (
            <Text style={styles.description}>
              Não pedimos seu cartão de crédito. O pagamento é feito{" "}
              <Text style={styles.highlight}>diretamente ao instrutor</Text>{" "}
              (Pix, Dinheiro ou Maquininha) no início da aula. Sem taxas
              escondidas.
            </Text>
          ) : (
            <Text style={styles.description}>{item.description}</Text>
          )}
        </View>

        {/* Botão no último slide */}
        {isLastSlide && (
          <View style={styles.buttonsContainer}>
            <TouchableOpacity
              style={styles.startButton}
              onPress={() => router.replace("/login")}
            >
              <Text style={styles.startButtonText}>Entendi, quero começar!</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  const handleNext = () => {
    if (activeIndex < slides.length - 1) {
      const nextIndex = activeIndex + 1;
      flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
      setActiveIndex(nextIndex);
    }
  };

  const handlePrev = () => {
    if (activeIndex > 0) {
      const prevIndex = activeIndex - 1;
      flatListRef.current?.scrollToIndex({ index: prevIndex, animated: true });
      setActiveIndex(prevIndex);
    }
  };

  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      const index = viewableItems[0].index;
      if (index !== null && index !== undefined) {
        setActiveIndex(index);
      }
    }
  }).current;

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50,
  }).current;

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={slides}
        renderItem={renderItem}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.key}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        scrollEnabled={true}
        getItemLayout={(_, index) => ({
          length: SCREEN_WIDTH,
          offset: SCREEN_WIDTH * index,
          index,
        })}
      />

      {/* Navegação abaixo do conteúdo */}
      <View style={styles.navigationContainer}>
        <TouchableOpacity
          style={styles.navButton}
          onPress={handlePrev}
          disabled={activeIndex === 0}
        >
          <Ionicons
            name="arrow-back"
            size={28}
            color={activeIndex === 0 ? "#CCCCCC" : "#000000"}
          />
        </TouchableOpacity>

        <View style={styles.dotsContainer}>
          {slides.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                index === activeIndex && styles.activeDot,
              ]}
            />
          ))}
        </View>

        {activeIndex < slides.length - 1 ? (
          <TouchableOpacity style={styles.navButton} onPress={handleNext}>
            <Ionicons name="arrow-forward" size={28} color="#000000" />
          </TouchableOpacity>
        ) : (
          <View style={styles.navButton} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFD700",
  },
  slide: {
    width: SCREEN_WIDTH,
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    paddingTop: 60,
    paddingBottom: 100,
  },
  card: {
    width: 280,
    height: 280,
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 48,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  textContainer: {
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#000000",
    textAlign: "center",
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    color: "#333333",
    textAlign: "center",
    lineHeight: 24,
  },
  highlight: {
    fontWeight: "700",
    color: "#000000",
  },
  buttonsContainer: {
    width: "100%",
    maxWidth: 320,
    marginTop: 24,
  },
  startButton: {
    backgroundColor: "#FFFFFF",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  startButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#000000",
  },
  navigationContainer: {
    position: "absolute",
    bottom: 40,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 32,
  },
  navButton: {
    width: 50,
    height: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  dotsContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  activeDot: {
    backgroundColor: "#000000",
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  dot: {
    backgroundColor: "#000000",
    width: 8,
    height: 8,
    borderRadius: 4,
    opacity: 0.3,
  },
});
