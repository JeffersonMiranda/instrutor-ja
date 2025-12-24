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
        bg: "#E8F5E9",
        border: "#2E7D32",
        text: "#2E7D32",
      };
    case "CONCLUIDA":
      return {
        label: "Concluída",
        description: "Aula já foi realizada",
        bg: "#E3F2FD",
        border: "#1565C0",
        text: "#1565C0",
      };
    case "CANCELADA":
      return {
        label: "Cancelada",
        description: "Aula foi cancelada pelo instrutor",
        bg: "#FFEBEE",
        border: "#C62828",
        text: "#C62828",
      };
    case "RECUSADA":
      return {
        label: "Recusada",
        description: "Aula foi recusada pelo instrutor",
        bg: "#FFEBEE",
        border: "#C62828",
        text: "#C62828",
      };
    case "PENDENTE_CONFIRMACAO":
    default:
      return {
        label: "Pendente",
        description: "Aguardando confirmação do instrutor",
        bg: "#FFF8E1",
        border: "#F9A825",
        text: "#8D6E00",
      };
  }
};

export function StatusPill({ status }: StatusPillProps) {
  const ui = getStatusUI(status);

  return (
    <View
      style={[
        styles.pill,
        {
          backgroundColor: ui.bg,
          borderColor: ui.border,
        },
      ]}
    >
      <ThemedText style={[styles.text, { color: ui.text }]}>
        {ui.label}
      </ThemedText>
    </View>
  );
}

export function getStatusUIHelper(status?: StatusType) {
  return getStatusUI(status);
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  text: {
    fontSize: 12,
    fontWeight: "900",
  },
});
