import { Stack } from "expo-router";

export default function ReservaLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        presentation: "card",
      }}
    >
      <Stack.Screen name="confirmacao" />
      <Stack.Screen name="sucesso" />
    </Stack>
  );
}
