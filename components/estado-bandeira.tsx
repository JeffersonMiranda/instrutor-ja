import { ESTADOS_BANDEIRAS } from "@/constants/estados-bandeiras";
import { Image, StyleSheet, View } from "react-native";

interface EstadoBandeiraProps {
  estado: string;
  size?: number;
}

export function EstadoBandeira({ estado, size = 24 }: EstadoBandeiraProps) {
  const bandeiraUrl = ESTADOS_BANDEIRAS[estado];

  if (!bandeiraUrl) {
    return null;
  }

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Image
        source={{ uri: bandeiraUrl }}
        style={[styles.flag, { width: size, height: size }]}
        resizeMode="cover"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 4,
    overflow: "hidden",
    backgroundColor: "#F5F5F5",
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  flag: {
    borderRadius: 4,
  },
});
