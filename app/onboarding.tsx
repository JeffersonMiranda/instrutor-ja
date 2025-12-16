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
              <Text style={styles.highlight}> {item.highlightText} </Text>
              {afterHighlight}
            </Text>
          )}
        </View>
      </View>
    );
  };

  const renderNextButton = () => {
    return <Ionicons name="arrow-forward" size={28} color="#000000" />;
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
    return <Ionicons name="arrow-back" size={28} color="#000000" />;
  };

  return (
    <View style={styles.container}>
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
        bottomButton
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFC300",
  },
  slide: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFC300",
    paddingHorizontal: 32,
    paddingVertical: 20,
  },
  iconContainer: {
    marginBottom: 24,
    alignItems: "center",
    justifyContent: "center",
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: "#FFFFFF",
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#000000",
    textAlign: "center",
    marginBottom: 16,
    paddingHorizontal: 20,
    lineHeight: 32,
  },
  textContainer: {
    paddingHorizontal: 20,
    alignItems: "center",
    maxWidth: "100%",
  },
  text: {
    fontSize: 16,
    color: "#000000",
    textAlign: "center",
    lineHeight: 22,
    marginTop: 0,
  },
  highlight: {
    color: "#000000",
    fontWeight: "700",
    textDecorationLine: "underline",
  },
  alertBox: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    width: "100%",
    borderWidth: 2,
    borderColor: "#000000",
  },
  alertText: {
    fontSize: 16,
    color: "#000000",
    fontWeight: "700",
    textAlign: "center",
    lineHeight: 22,
  },
  doneButton: {
    backgroundColor: "#FFFFFF",
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 25,
    marginHorizontal: 8,
    borderWidth: 2,
    borderColor: "#000000",
  },
  doneButtonText: {
    color: "#000000",
    fontSize: 16,
    fontWeight: "700",
  },
  activeDot: {
    backgroundColor: "#000000",
    width: 10,
    height: 10,
  },
  dot: {
    backgroundColor: "#000000",
    width: 8,
    height: 8,
    opacity: 0.3,
  },
});
