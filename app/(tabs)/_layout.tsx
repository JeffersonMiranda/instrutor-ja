import { FavoritesProvider } from "@/components/favorites-context";
import { NotificationsProvider } from "@/components/notifications-context";
import { ReservaCartProvider } from "@/components/reserva-cart-context";
import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <ReservaCartProvider>
      <NotificationsProvider>
        <FavoritesProvider>
          <Tabs
            screenOptions={{
              tabBarActiveTintColor: "#FFC300",
              tabBarInactiveTintColor: "#666666",
              headerShown: false,
              tabBarStyle: {
                backgroundColor: "#FFFFFF",
                borderTopWidth: 1,
                borderTopColor: "#E0E0E0",
                elevation: 4,
                shadowColor: "#000",
                shadowOffset: {
                  width: 0,
                  height: -1,
                },
                shadowOpacity: 0.05,
                shadowRadius: 8,
                height: 65 + insets.bottom,
                paddingBottom: Math.max(insets.bottom, 8),
                paddingTop: 8,
                paddingLeft: Math.max(insets.left, 4),
                paddingRight: Math.max(insets.right, 4),
              },
              tabBarLabelStyle: {
                fontSize: 11,
                fontWeight: "600",
                marginTop: 0,
                marginBottom: 0,
                paddingBottom: 0,
                lineHeight: 14,
              },
              tabBarItemStyle: {
                paddingVertical: 4,
                justifyContent: "center",
                alignItems: "center",
              },
              tabBarIconStyle: {
                marginBottom: 2,
              },
            }}
          >
            <Tabs.Screen
              name="index"
              options={{
                title: "Home",
                tabBarIcon: ({ color, size }) => (
                  <Ionicons name="home" size={size} color={color} />
                ),
              }}
            />
            <Tabs.Screen
              name="instrutores"
              options={{
                title: "Instrutores",
                tabBarIcon: ({ color, size }) => (
                  <Ionicons name="people" size={size} color={color} />
                ),
              }}
            />
            <Tabs.Screen
              name="carrinho"
              options={{
                title: "Carrinho",
                tabBarIcon: ({ color, size }) => (
                  <Ionicons name="cart" size={size} color={color} />
                ),
              }}
            />
            <Tabs.Screen
              name="aulas"
              options={{
                title: "Minhas Aulas",
                tabBarIcon: ({ color, size }) => (
                  <Ionicons name="book" size={size} color={color} />
                ),
              }}
            />
            <Tabs.Screen
              name="perfil"
              options={{
                title: "Perfil",
                tabBarIcon: ({ color, size }) => (
                  <Ionicons name="person" size={size} color={color} />
                ),
              }}
            />
            <Tabs.Screen
              name="instrutor/[id]"
              options={{
                href: null, // Oculta do menu inferior
              }}
            />
            <Tabs.Screen
              name="reserva"
              options={{
                href: null, // Oculta do menu inferior
              }}
            />
            <Tabs.Screen
              name="reserva/confirmacao"
              options={{
                href: null, // Oculta do menu inferior
              }}
            />
            <Tabs.Screen
              name="reserva/sucesso"
              options={{
                href: null, // Oculta do menu inferior
              }}
            />
            <Tabs.Screen
              name="instrutores-filtros"
              options={{
                href: null, // Oculta do menu inferior
              }}
            />
            <Tabs.Screen
              name="aulas-filtros"
              options={{
                href: null, // Oculta do menu inferior
              }}
            />
            <Tabs.Screen
              name="notificacoes"
              options={{
                href: null, // Oculta do menu inferior (acessível apenas pelo header)
              }}
            />
          </Tabs>
        </FavoritesProvider>
      </NotificationsProvider>
    </ReservaCartProvider>
  );
}
