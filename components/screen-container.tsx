import { UserHeader } from "@/components/user-header";
import type { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import { ReactNode, useCallback, useRef } from "react";
import { ScrollView, StyleSheet, View } from "react-native";

interface ScreenContainerProps {
  children: ReactNode;
  icon?: keyof typeof Ionicons.glyphMap;
  title?: string;
  scrollable?: boolean;
}

export function ScreenContainer({
  children,
  icon = "home-outline",
  title = "Instrutores",
  scrollable = true,
}: ScreenContainerProps) {
  const scrollViewRef = useRef<ScrollView>(null);

  // Resetar scroll para o topo quando a tela ganha foco
  useFocusEffect(
    useCallback(() => {
      scrollViewRef.current?.scrollTo({ y: 0, animated: false });
    }, [])
  );

  const content = <View style={styles.content}>{children}</View>;

  if (scrollable) {
    return (
      <View style={styles.container}>
        <UserHeader icon={icon} title={title} />
        <ScrollView
          ref={scrollViewRef}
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
      <UserHeader icon={icon} title={title} />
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
