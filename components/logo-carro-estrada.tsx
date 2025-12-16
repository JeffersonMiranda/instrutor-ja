import * as React from "react";
import Svg, { Circle, Line, Path } from "react-native-svg";

const LogoCarroEstrada = ({ width = 100, height = 100, color = "#FFC300" }) => (
  <Svg width={width} height={height} viewBox="0 0 100 100" fill="none">
    {/* 1. Estrutura da Estrada (Linha) - Cinza Profundo ou Neutro */}
    <Line
      x1="10"
      y1="90"
      x2="90"
      y2="90"
      stroke="#34495e" // Usando o Cinza Profundo da sua paleta
      strokeWidth="5"
      strokeLinecap="round"
    />

    {/* 2. Carro Estilizado - Usando sua cor Amarela Destaque */}
    <Path
      d="M 15 65 L 20 50 H 80 L 85 65 H 15 Z" // Corpo principal do carro (forma básica)
      fill={color} // Cor primária do seu Brand
    />

    {/* 3. Cabine/Vidro - Cinza Claro */}
    <Path
      d="M 30 50 L 35 40 H 65 L 70 50 H 30 Z"
      fill="#ECF0F1" // Cinza Suave
    />

    {/* 4. Rodas (Pretas) */}
    <Circle cx="25" cy="70" r="5" fill="#333333" />
    <Circle cx="75" cy="70" r="5" fill="#333333" />

    {/* 5. Traço de Movimento (Opcional, para dar sensação de velocidade) */}
    <Line
      x1="85"
      y1="90"
      x2="95"
      y2="90"
      stroke="#FFC300"
      strokeWidth="3"
      strokeLinecap="round"
      strokeDasharray="2 4"
    />
  </Svg>
);

export default LogoCarroEstrada;
