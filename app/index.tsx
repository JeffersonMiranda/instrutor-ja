import { Redirect } from "expo-router";

export default function Index() {
  // Sempre redireciona para onboarding ao iniciar
  return <Redirect href="/onboarding" />;
}
