import { ThemedText } from "@/components/themed-text";
import { StyleSheet, View } from "react-native";

type StatusType =
  | "PENDENTE_CONFIRMACAO"
  | "CONFIRMADA"
  | "CONCLUIDA"
  | "RECUSADA"
  | "CANCELADA";

interface StatusPillProps {
  status?: StatusType;
}

const getStatusUI = (status?: StatusType) => {
  switch (status) {
    case "CONFIRMADA":
      return {
        label: "Confirmada",
        description: "Aula confirmada pelo instrutor",
        color: "#2E7D32",
      };
    case "CONCLUIDA":
      return {
        label: "Concluída",
        description: "Aula já foi realizada",
        color: "#1565C0",
      };
    case "CANCELADA":
      return {
        label: "Cancelada",
        description: "Aula foi cancelada pelo instrutor",
        color: "#C62828",
      };
    case "RECUSADA":
      return {
        label: "Recusada",
        description: "Aula foi recusada pelo instrutor",
        color: "#C62828",
      };
    case "PENDENTE_CONFIRMACAO":
    default:
      return {
        label: "Pendente",
        description: "Aguardando confirmação do instrutor",
        color: "#F9A825",
      };
  }
};

export function StatusPill({ status }: StatusPillProps) {
  const ui = getStatusUI(status);

  return (
    <View style={styles.container}>
      <ThemedText style={styles.text}>{ui.label}</ThemedText>
      <View style={[styles.bullet, { backgroundColor: ui.color }]} />
    </View>
  );
}

export function getStatusUIHelper(status?: StatusType) {
  return getStatusUI(status);
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 6,
  },
  text: {
    fontSize: 12,
    fontWeight: "600",
    color: "#111111",
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});
