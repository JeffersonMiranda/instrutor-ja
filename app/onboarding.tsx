import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import AppIntroSlider from "react-native-app-intro-slider";

const slides = [
  {
    key: "1",
    title: "Aprenda a Dirigir com Segurança e Legalidade",
    text: "Encontre apenas Instrutores de Trânsito credenciados pelo DETRAN. Chega de improviso: só profissionais com credencial verificada.",
    icon: "shield-checkmark",
    highlightText: "credenciados pelo DETRAN",
  },
  {
    key: "2",
    title: "Você no Controle: Agenda e Preço Justo",
    text: "Escolha o instrutor, o local e a hora que funcionam para você. Compare preços e economize até 50% em relação à autoescola tradicional.",
    icon: "calendar",
    highlightText: "economize até 50%",
  },
  {
    key: "3",
    title: "Pagamento Simples, sem Complicações",
    text: "Você paga o valor total diretamente ao instrutor no início da aula. Aceitamos Pix, dinheiro ou cartão (conforme o instrutor).",
    icon: "card",
    highlightText:
      "Você paga o valor total diretamente ao instrutor no início da aula",
    isAlert: true,
  },
];

export default function OnboardingScreen() {
  const renderItem = ({ item }: { item: (typeof slides)[0] }) => {
    // Destacar o texto específico
    const parts = item.text.split(item.highlightText);
    const beforeHighlight = parts[0];
    const afterHighlight = parts[1] || "";

    return (
      <View style={styles.slide}>
        <View style={styles.iconContainer}>
          <Ionicons
            name={item.icon as any}
            size={80}
            color={item.key === "2" ? "#FFC300" : "#34495e"}
          />
        </View>

        <Text style={styles.title}>{item.title}</Text>

        <View style={styles.textContainer}>
          {item.isAlert ? (
            <>
              <View style={styles.alertBox}>
                <Text style={styles.alertText}>{item.highlightText}</Text>
              </View>
              <Text style={styles.text}>
                {item.text.split(item.highlightText)[1]?.trim()}
              </Text>
            </>
          ) : (
            <Text style={styles.text}>
              {beforeHighlight}
              <Text style={styles.highlight}>{item.highlightText}</Text>
              {afterHighlight}
            </Text>
          )}
        </View>
      </View>
    );
  };

  const renderNextButton = () => {
    return (
      <View style={styles.buttonContainer}>
        <Ionicons name="arrow-forward" size={24} color="#FFFFFF" />
      </View>
    );
  };

  const renderDoneButton = () => {
    return (
      <TouchableOpacity
        style={styles.doneButton}
        onPress={() => router.replace("/login")}
      >
        <Text style={styles.doneButtonText}>Começar a Economizar</Text>
      </TouchableOpacity>
    );
  };

  const renderPrevButton = () => {
    return (
      <View style={styles.buttonContainer}>
        <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
      </View>
    );
  };

  return (
    <AppIntroSlider
      data={slides}
      renderItem={renderItem}
      renderNextButton={renderNextButton}
      renderDoneButton={renderDoneButton}
      renderPrevButton={renderPrevButton}
      activeDotStyle={styles.activeDot}
      dotStyle={styles.dot}
      showPrevButton
      onDone={() => router.replace("/login")}
    />
  );
}

const styles = StyleSheet.create({
  slide: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 32,
    paddingTop: 60,
    paddingBottom: 100,
  },
  iconContainer: {
    marginBottom: 48,
    alignItems: "center",
    justifyContent: "center",
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: "#F5F5F5",
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#34495e",
    textAlign: "center",
    marginBottom: 24,
    paddingHorizontal: 20,
    lineHeight: 32,
  },
  textContainer: {
    paddingHorizontal: 20,
    alignItems: "center",
  },
  text: {
    fontSize: 16,
    color: "#34495e",
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 12,
  },
  highlight: {
    color: "#FFC300",
    fontWeight: "700",
  },
  alertBox: {
    backgroundColor: "#FFC300",
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    width: "100%",
  },
  alertText: {
    fontSize: 16,
    color: "#000000",
    fontWeight: "600",
    textAlign: "center",
    lineHeight: 24,
  },
  buttonContainer: {
    width: 44,
    height: 44,
    backgroundColor: "#FFC300",
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 8,
  },
  doneButton: {
    backgroundColor: "#FFC300",
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 25,
    marginHorizontal: 8,
  },
  doneButtonText: {
    color: "#000000",
    fontSize: 16,
    fontWeight: "700",
  },
  activeDot: {
    backgroundColor: "#FFC300",
    width: 10,
    height: 10,
  },
  dot: {
    backgroundColor: "#E0E0E0",
    width: 8,
    height: 8,
  },
});
