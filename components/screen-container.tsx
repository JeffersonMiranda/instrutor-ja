import { UserHeader } from "@/components/user-header";
import { ReactNode } from "react";
import { ScrollView, StyleSheet, View } from "react-native";

interface ScreenContainerProps {
  children: ReactNode;
  nome?: string;
  foto?: string;
  scrollable?: boolean;
}

export function ScreenContainer({
  children,
  nome = "Usuário",
  foto,
  scrollable = true,
}: ScreenContainerProps) {
  const content = <View style={styles.content}>{children}</View>;

  if (scrollable) {
    return (
      <View style={styles.container}>
        <UserHeader nome={nome} foto={foto} />
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {content}
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <UserHeader nome={nome} foto={foto} />
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  scrollContent: {
    paddingTop: 16,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  content: {
    flex: 1,
  },
});
