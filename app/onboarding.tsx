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
    title: "Instrutores Verificados",
    description:
      "Encontre apenas instrutores credenciados pelo DETRAN. Profissionais verificados e confiáveis.",
    icon: "shield-checkmark",
  },
  {
    key: "2",
    title: "Agende no Seu Ritmo",
    description:
      "Escolha o instrutor, local e horário que funcionam para você. Economize até 50% em relação à autoescola.",
    icon: "calendar",
  },
  {
    key: "3",
    title: "Pagamento Simples",
    description:
      "Pague diretamente ao instrutor no início da aula. Aceitamos Pix, dinheiro ou cartão.",
    icon: "card",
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
          <Text style={styles.description}>{item.description}</Text>
        </View>

        {/* Botões no último slide */}
        {isLastSlide && (
          <View style={styles.buttonsContainer}>
            <TouchableOpacity
              style={styles.signUpButton}
              onPress={() => router.replace("/register")}
            >
              <Text style={styles.signUpButtonText}>Cadastre-se</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.loginButton}
              onPress={() => router.replace("/login")}
            >
              <Text style={styles.loginButtonText}>Login</Text>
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
  buttonsContainer: {
    width: "100%",
    maxWidth: 320,
    gap: 16,
    marginTop: 24,
  },
  signUpButton: {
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
  signUpButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#000000",
  },
  loginButton: {
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  loginButtonText: {
    fontSize: 16,
    fontWeight: "600",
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
