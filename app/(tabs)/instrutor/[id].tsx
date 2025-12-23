import { useReservaCart } from "@/components/reserva-cart-context";
import { ThemedText } from "@/components/themed-text";
import { UserHeader } from "@/components/user-header";
import { formatBRL, formatDateExtenso, formatTimeRange } from "@/utils/format";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { Calendar, DateData, LocaleConfig } from "react-native-calendars";

// Locale pt-BR para o calendário (meses/dias em português)
LocaleConfig.locales["pt-br"] = {
  monthNames: [
    "Janeiro",
    "Fevereiro",
    "Março",
    "Abril",
    "Maio",
    "Junho",
    "Julho",
    "Agosto",
    "Setembro",
    "Outubro",
    "Novembro",
    "Dezembro",
  ],
  monthNamesShort: [
    "Jan",
    "Fev",
    "Mar",
    "Abr",
    "Mai",
    "Jun",
    "Jul",
    "Ago",
    "Set",
    "Out",
    "Nov",
    "Dez",
  ],
  dayNames: [
    "Domingo",
    "Segunda-feira",
    "Terça-feira",
    "Quarta-feira",
    "Quinta-feira",
    "Sexta-feira",
    "Sábado",
  ],
  dayNamesShort: ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"],
  today: "Hoje",
};
LocaleConfig.defaultLocale = "pt-br";

interface Instrutor {
  id: string;
  nome: string;
  preco_hora: number;
  precos_categoria: Record<string, number>;
  nota_media: number;
  verificado: boolean;
  imagem: string;
  tipo_carteira: string[];
  distancia: number;
  possui_veiculo: boolean; // mantido para compatibilidade
  veiculo_por_categoria: Record<string, boolean>; // disponibilidade de veículo por categoria
  disponibilidade: Record<string, string[]>;
  telefone?: string;
  cidade: string;
  estado: string;
  cadastradoDesde: string; // formato: "YYYY-MM-DD"
  numeroAlunos: number;
  numeroAulas: number;
  renach: string; // RENACH - as duas primeiras letras são do estado
  descricao: string; // descrição pessoal do instrutor
}

// Gera um mock novo por instrutor (não compartilhado entre instâncias)
const makeDisponibilidadeMock = (seed: string): Record<string, string[]> => {
  // Gera um hash mais robusto baseado no seed
  const hash = Math.abs(
    seed
      .split("")
      .reduce((acc, char, idx) => acc + char.charCodeAt(0) * (idx + 1), 0)
  );

  // Função para pegar múltiplos itens únicos
  const pickMultiple = <T,>(
    arr: T[],
    count: number,
    offset: number = 0
  ): T[] => {
    const result: T[] = [];
    const used = new Set<number>();
    for (let i = 0; i < count && result.length < arr.length; i++) {
      const idx = (hash + offset + i * 7) % arr.length;
      if (!used.has(idx)) {
        result.push(arr[idx]);
        used.add(idx);
      }
    }
    return result;
  };

  // Todas as datas possíveis
  const allDates = [
    "2025-12-18",
    "2025-12-19",
    "2025-12-20",
    "2025-12-21",
    "2025-12-22",
    "2025-12-23",
    "2025-12-24",
    "2025-12-26",
    "2025-12-27",
    "2025-12-28",
  ];

  // Todos os horários possíveis
  const allTimes = [
    "07:00",
    "08:00",
    "09:00",
    "10:00",
    "11:00",
    "12:00",
    "13:00",
    "14:00",
    "15:00",
    "16:00",
    "17:00",
    "18:00",
  ];

  // Seleciona 4-5 datas únicas para este instrutor
  const selectedDates = pickMultiple(allDates, 4 + (hash % 2), 0);

  // Gera disponibilidade para cada data selecionada
  const disponibilidade: Record<string, string[]> = {};

  selectedDates.forEach((date, dateIdx) => {
    // Cada data tem um número diferente de horários (2-4 horários)
    const numHorarios = 2 + ((hash + dateIdx * 3) % 3);
    const horarios = pickMultiple(allTimes, numHorarios, dateIdx * 13);
    disponibilidade[date] = horarios.sort();
  });

  return disponibilidade;
};

// Função helper para gerar URL de imagem de adulto (25-50 anos) baseado no nome
const getAdultImageUrl = (
  nome: string,
  genero: "male" | "female" = "male"
): string => {
  const seed = nome.toLowerCase().replace(/\s+/g, "");
  const hash = Math.abs(
    seed.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0)
  );
  // Usa IDs de 1 a 50 que são garantidamente adultos no randomuser.me
  const id = (hash % 50) + 1;

  // Usa randomuser.me - os IDs de 1-50 são garantidamente de adultos (25-50 anos)
  // Para melhor qualidade, podemos usar o endpoint 'large' mas ele não está disponível diretamente
  // As imagens do randomuser.me são de adultos profissionais
  if (genero === "female") {
    return `https://randomuser.me/api/portraits/women/${id}.jpg`;
  }
  return `https://randomuser.me/api/portraits/men/${id}.jpg`;
};

const instrutoresMockados: Instrutor[] = [
  {
    id: "1",
    nome: "João Silva",
    preco_hora: 80,
    precos_categoria: {
      B: 80,
      C: 90,
    },
    nota_media: 4.8,
    verificado: true,
    imagem: getAdultImageUrl("João Silva"),
    tipo_carteira: ["B", "C"],
    distancia: 2.5,
    possui_veiculo: true,
    veiculo_por_categoria: {
      B: true,
      C: true,
    },
    disponibilidade: makeDisponibilidadeMock("João Silva"),
    telefone: "5511999999999",
    cidade: "São Paulo",
    estado: "SP",
    cadastradoDesde: "2020-03-15",
    numeroAlunos: 127,
    numeroAulas: 342,
    renach: "SP123456789",
    descricao:
      "Instrutor experiente com mais de 10 anos de experiência. Apaixonado por automobilismo e futebol. Gosto de tornar as aulas dinâmicas e descontraídas, sempre com paciência e dedicação para ajudar meus alunos a conquistarem sua CNH com segurança e confiança.",
  },
  {
    id: "2",
    nome: "Maria Santos",
    preco_hora: 75,
    precos_categoria: {
      A: 70,
      B: 75,
      ACC: 65,
    },
    nota_media: 4.9,
    verificado: true,
    imagem: getAdultImageUrl("Maria Santos", "female"),
    tipo_carteira: ["A", "B", "ACC"],
    distancia: 5.2,
    possui_veiculo: true,
    veiculo_por_categoria: {
      A: true,
      B: true,
      ACC: false,
    },
    disponibilidade: makeDisponibilidadeMock("Maria Santos"),
    telefone: "5511888888888",
    cidade: "Rio de Janeiro",
    estado: "RJ",
    cadastradoDesde: "2019-08-22",
    numeroAlunos: 203,
    numeroAulas: 521,
    renach: "RJ987654321",
    descricao:
      "Instrutora dedicada e paciente, especializada em motocicletas. Nas horas livres, adoro praticar ciclismo e ler. Acredito que cada aluno tem seu ritmo de aprendizado e trabalho para criar um ambiente acolhedor e seguro durante as aulas.",
  },
  {
    id: "3",
    nome: "Carlos Oliveira",
    preco_hora: 90,
    precos_categoria: {
      B: 90,
      D: 100,
      E: 110,
    },
    nota_media: 4.7,
    verificado: false,
    imagem: getAdultImageUrl("Carlos Oliveira"),
    tipo_carteira: ["B", "D", "E"],
    distancia: 1.8,
    possui_veiculo: false,
    veiculo_por_categoria: {
      B: false,
      D: false,
      E: false,
    },
    disponibilidade: makeDisponibilidadeMock("Carlos Oliveira"),
    telefone: "5511777777777",
    cidade: "Belo Horizonte",
    estado: "MG",
    cadastradoDesde: "2021-11-10",
    numeroAlunos: 89,
    numeroAulas: 198,
    renach: "MG456789123",
    descricao:
      "Instrutor técnico e detalhista, com formação em engenharia. Gosto de explicar não apenas como dirigir, mas também o funcionamento do veículo. Nas horas vagas, pratico esportes e assisto documentários sobre tecnologia automotiva.",
  },
  {
    id: "4",
    nome: "Ana Costa",
    preco_hora: 85,
    precos_categoria: {
      A: 80,
      B: 85,
    },
    nota_media: 4.6,
    verificado: true,
    imagem: getAdultImageUrl("Ana Costa", "female"),
    tipo_carteira: ["A", "B"],
    distancia: 3.7,
    possui_veiculo: true,
    veiculo_por_categoria: {
      A: false,
      B: true,
    },
    disponibilidade: makeDisponibilidadeMock("Ana Costa"),
    telefone: "5511666666666",
    cidade: "Curitiba",
    estado: "PR",
    cadastradoDesde: "2022-01-05",
    numeroAlunos: 156,
    numeroAulas: 287,
    renach: "PR789123456",
    descricao:
      "Instrutora comunicativa e empática, com experiência em diferentes perfis de alunos. Adoro música, especialmente rock nacional, e sempre trago uma playlist para tornar as aulas mais agradáveis. Meu objetivo é fazer você se sentir confiante ao volante.",
  },
  {
    id: "5",
    nome: "Pedro Alves",
    preco_hora: 70,
    precos_categoria: {
      B: 70,
      C: 80,
      D: 85,
    },
    nota_media: 4.5,
    verificado: false,
    imagem: getAdultImageUrl("Pedro Alves"),
    tipo_carteira: ["B", "C", "D"],
    distancia: 8.1,
    possui_veiculo: false,
    veiculo_por_categoria: {
      B: true,
      C: false,
      D: false,
    },
    disponibilidade: makeDisponibilidadeMock("Pedro Alves"),
    telefone: "5511555555555",
    cidade: "Porto Alegre",
    estado: "RS",
    cadastradoDesde: "2023-05-20",
    numeroAlunos: 74,
    numeroAulas: 145,
    renach: "RS321654987",
    descricao:
      "Instrutor jovem e dinâmico, sempre atualizado com as melhores técnicas de ensino. Sou fã de esportes radicais e adoro viajar nas férias. Minha abordagem é prática e direta, focando na segurança e na confiança do aluno ao volante.",
  },
];

export default function InstrutorDetalhesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const instrutor = instrutoresMockados.find((i) => i.id === id);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showAlert, setShowAlert] = useState(false);
  const [itemToRemove, setItemToRemove] = useState<{
    categoria: string;
    time: string;
  } | null>(null);
  const [isFavorited, setIsFavorited] = useState(false);
  const [showFloatingButton, setShowFloatingButton] = useState(true);
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const cart = useReservaCart();
  const scrollViewRef = useRef<ScrollView>(null);
  const disponibilidadeSectionRef = useRef<View>(null);
  const scrollViewContentRef = useRef<View>(null);

  // Resetar scroll para o topo quando a tela ganha foco
  useFocusEffect(
    useCallback(() => {
      scrollViewRef.current?.scrollTo({ y: 0, animated: false });
      setShowFloatingButton(true); // Mostra o botão novamente quando a tela é aberta
    }, [])
  );

  // Ao trocar de instrutor, resetar seleção e garantir que o calendário volte ao mês atual
  useEffect(() => {
    setSelectedDate(null);
    setSelectedCategory(null);
    setShowFloatingButton(true); // Mostra o botão novamente quando a tela é aberta
  }, [id]);

  // Quando uma data é selecionada, seleciona automaticamente a primeira categoria disponível
  useEffect(() => {
    if (selectedDate && instrutor) {
      const categorias = Object.keys(instrutor.precos_categoria);
      if (categorias.length > 0) {
        // Sempre seleciona a primeira categoria quando uma nova data é escolhida
        setSelectedCategory(categorias[0]);
      }
    } else {
      setSelectedCategory(null);
    }
  }, [selectedDate, instrutor]);

  // Esconder alerta após 3 segundos
  useEffect(() => {
    if (showAlert) {
      const timer = setTimeout(() => {
        setShowAlert(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [showAlert]);

  // Função para fazer scroll até o calendário
  const scrollToDisponibilidade = () => {
    setShowFloatingButton(false); // Esconde o botão imediatamente ao clicar
    if (disponibilidadeSectionRef.current && scrollViewContentRef.current) {
      disponibilidadeSectionRef.current.measureLayout(
        scrollViewContentRef.current,
        (x, y, width, height) => {
          scrollViewRef.current?.scrollTo({
            y: Math.max(0, y - 20),
            animated: true,
          });
        },
        () => {
          // Fallback: usa scrollToEnd se measureLayout falhar
        }
      );
    }
  };

  const markedDates = useMemo(() => {
    const disponibilidade = instrutor?.disponibilidade || {};
    const marks: Record<string, any> = {};

    // Marca os dias com disponibilidade
    Object.keys(disponibilidade).forEach((date) => {
      const horarios = disponibilidade[date];
      // Apenas marca se tiver horários disponíveis
      if (horarios && horarios.length > 0) {
        marks[date] = {
          marked: true,
          dotColor: "#111111",
          disabled: false,
        };
      }
    });

    if (selectedDate) {
      marks[selectedDate] = {
        ...(marks[selectedDate] || {}),
        selected: true,
        selectedColor: "#FFD700",
      };
    }

    return marks;
  }, [instrutor?.disponibilidade, selectedDate]);

  // Agrupa horários por categoria
  const horariosPorCategoria = useMemo(() => {
    if (!selectedDate || !instrutor) return {};

    const horarios = instrutor.disponibilidade?.[selectedDate] || [];
    const agrupados: Record<string, string[]> = {};

    // Para cada categoria disponível, mostra os mesmos horários
    Object.keys(instrutor.precos_categoria).forEach((categoria) => {
      agrupados[categoria] = horarios;
    });

    return agrupados;
  }, [selectedDate, instrutor]);

  if (!instrutor) {
    return (
      <View style={styles.container}>
        <ThemedText>Instrutor não encontrado</ThemedText>
      </View>
    );
  }

  const renderStars = (nota: number) => {
    const stars = [];
    const fullStars = Math.floor(nota);
    const hasHalfStar = nota % 1 >= 0.5;

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(<Ionicons key={i} name="star" size={20} color="#FFD700" />);
      } else if (i === fullStars && hasHalfStar) {
        stars.push(
          <Ionicons key={i} name="star-half" size={20} color="#FFD700" />
        );
      } else {
        stars.push(
          <Ionicons key={i} name="star-outline" size={20} color="#FFD700" />
        );
      }
    }
    return stars;
  };

  // Retorna o ícone do veículo baseado na categoria
  const getVeiculoIcon = (categoria: string): "bicycle-outline" | "car" => {
    // A e ACC são motos
    if (categoria === "A" || categoria === "ACC") {
      return "bicycle-outline";
    }
    // B, C, D, E são carros
    return "car";
  };

  // Componente customizado para renderizar dias do calendário
  const renderDay = (props: { date?: DateData }) => {
    const day = props.date;
    if (!day) return null;

    const dateString = day.dateString;
    const hasAvailability =
      instrutor?.disponibilidade?.[dateString] &&
      instrutor.disponibilidade[dateString].length > 0;
    const isSelected = selectedDate === dateString;
    const isToday = dateString === today;
    const isDisabled = !hasAvailability;

    return (
      <TouchableOpacity
        style={[
          styles.customDayContainer,
          isSelected && styles.customDaySelected,
          isDisabled && styles.customDayDisabled,
        ]}
        disabled={isDisabled}
        onPress={() => {
          if (hasAvailability) {
            setSelectedDate(dateString);
          }
        }}
      >
        <Text
          style={[
            styles.customDayText,
            isSelected && styles.customDayTextSelected,
            isToday && !isSelected && styles.customDayTextToday,
            isDisabled && styles.customDayTextDisabled,
          ]}
        >
          {day.day}
        </Text>
        {hasAvailability && <View style={styles.customDayDot} />}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <UserHeader icon="person-outline" title="Detalhes do Instrutor" />
      <ScrollView
        ref={scrollViewRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        onScrollBeginDrag={() => setShowFloatingButton(false)}
        onScroll={() => setShowFloatingButton(false)}
        scrollEventThrottle={16}
      >
        <View ref={scrollViewContentRef}>
          {/* Header com botão voltar e conteúdo */}
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.replace("/(tabs)/instrutores")}
            >
              <Ionicons name="arrow-back" size={24} color="#000000" />
            </TouchableOpacity>
          </View>

          {/* Foto e informações principais */}
          <View style={styles.profileSection}>
            <View style={styles.imageContainer}>
              <Image source={{ uri: instrutor.imagem }} style={styles.image} />
            </View>

            <View style={styles.nameRow}>
              <ThemedText style={styles.nome}>{instrutor.nome}</ThemedText>
              {instrutor.verificado && (
                <Ionicons name="shield-checkmark" size={20} color="#3498db" />
              )}
              <TouchableOpacity
                style={styles.favoriteButton}
                onPress={() => setIsFavorited(!isFavorited)}
              >
                <Ionicons
                  name={isFavorited ? "heart" : "heart-outline"}
                  size={28}
                  color={isFavorited ? "#FFD700" : "#666666"}
                />
              </TouchableOpacity>
            </View>

            <View style={styles.ratingRow}>
              <View style={styles.starsContainer}>
                {renderStars(instrutor.nota_media)}
              </View>
              <ThemedText style={styles.nota}>
                {instrutor.nota_media}
              </ThemedText>
            </View>

            {/* Badge de experiência */}
            <View style={styles.experienceBadge}>
              <Ionicons name="ribbon-outline" size={18} color="#FFD700" />
              <ThemedText style={styles.experienceText}>
                Instrutor Credenciado desde{" "}
                {new Date(instrutor.cadastradoDesde).getFullYear()}
              </ThemedText>
            </View>

            {/* Informações adicionais */}
            <View style={styles.infoSection}>
              <View style={styles.infoRow}>
                <Ionicons name="location-outline" size={18} color="#666666" />
                <ThemedText style={styles.infoText}>
                  {instrutor.cidade}
                </ThemedText>
              </View>
              <View style={styles.infoRow}>
                <Ionicons name="people-outline" size={18} color="#666666" />
                <ThemedText style={styles.infoText}>
                  {instrutor.numeroAlunos}{" "}
                  {instrutor.numeroAlunos === 1 ? "aluno" : "alunos"}
                </ThemedText>
              </View>
              <View style={styles.infoRow}>
                <Ionicons name="book-outline" size={18} color="#666666" />
                <ThemedText style={styles.infoText}>
                  {instrutor.numeroAulas}{" "}
                  {instrutor.numeroAulas === 1 ? "aula" : "aulas"}
                </ThemedText>
              </View>
              <View style={styles.infoRow}>
                <Ionicons name="card-outline" size={18} color="#666666" />
                <ThemedText style={styles.infoText}>
                  RENACH: {instrutor.renach}
                </ThemedText>
              </View>
            </View>
          </View>

          {/* Descrição pessoal */}
          <View style={styles.section}>
            <ThemedText style={styles.sectionTitle}>
              Sobre o Instrutor
            </ThemedText>
            <ThemedText style={styles.descricaoText}>
              {instrutor.descricao}
            </ThemedText>
          </View>

          {/* Preços por categoria */}
          <View style={styles.section}>
            <ThemedText style={styles.sectionTitle}>
              Preços por Categoria
            </ThemedText>
            {Object.entries(instrutor.precos_categoria).map(
              ([categoria, preco]) => {
                const temVeiculo =
                  instrutor.veiculo_por_categoria?.[categoria] || false;
                const veiculoIcon = getVeiculoIcon(categoria);
                return (
                  <View key={categoria} style={styles.precoRow}>
                    <View style={styles.precoRowLeft}>
                      <View style={styles.categoriaBadge}>
                        <ThemedText style={styles.categoriaText}>
                          {categoria}
                        </ThemedText>
                      </View>
                      {temVeiculo && (
                        <View style={styles.veiculoBadgeInline}>
                          <Ionicons
                            name={veiculoIcon}
                            size={14}
                            color="#111111"
                          />
                          <ThemedText style={styles.veiculoTextInline}>
                            Possui veículo
                          </ThemedText>
                          <Ionicons
                            name="checkmark-circle"
                            size={14}
                            color="#2E7D32"
                          />
                        </View>
                      )}
                    </View>
                    <View style={styles.precoPill}>
                      <ThemedText style={styles.preco}>
                        {formatBRL(preco)}/hora
                      </ThemedText>
                    </View>
                  </View>
                );
              }
            )}
          </View>

          {/* Calendário / Disponibilidade */}
          <View ref={disponibilidadeSectionRef} style={styles.section}>
            <ThemedText style={styles.sectionTitle}>Disponibilidade</ThemedText>

            <View style={styles.calendarContainer}>
              <Calendar
                key={instrutor.id} // força reset de estado interno ao mudar de instrutor
                current={today}
                markedDates={markedDates}
                dayComponent={renderDay}
                onDayPress={(day: DateData) => {
                  // Apenas permite selecionar dias que têm horários disponíveis
                  const hasAvailability =
                    instrutor?.disponibilidade?.[day.dateString] &&
                    instrutor.disponibilidade[day.dateString].length > 0;
                  if (hasAvailability) {
                    setSelectedDate(day.dateString);
                  }
                }}
                disableAllTouchEventsForDisabledDays={true}
                enableSwipeMonths={true}
                theme={{
                  backgroundColor: "#FFFFFF",
                  calendarBackground: "#FFFFFF",
                  textSectionTitleColor: "#666666",
                  selectedDayBackgroundColor: "#FFD700",
                  selectedDayTextColor: "#000000",
                  todayTextColor: "#111111",
                  dayTextColor: "#111111",
                  textDisabledColor: "#CCCCCC",
                  dotColor: "#111111",
                  selectedDotColor: "#000000",
                  arrowColor: "#111111",
                  monthTextColor: "#111111",
                }}
              />
            </View>

            <View style={styles.horariosHeader}>
              <ThemedText style={styles.horariosTitle}>Horários</ThemedText>
              <ThemedText style={styles.horariosSubtitle}>
                {selectedDate
                  ? formatDateExtenso(selectedDate)
                  : "Selecione uma data no calendário"}
              </ThemedText>
            </View>

            {selectedDate && Object.keys(horariosPorCategoria).length === 0 && (
              <ThemedText style={styles.horariosEmpty}>
                Nenhum horário disponível para esta data
              </ThemedText>
            )}

            {selectedDate && Object.keys(horariosPorCategoria).length > 0 && (
              <>
                <ThemedText style={styles.categoryLabel}>
                  Escolha uma categoria
                </ThemedText>

                <View style={styles.segmentContainer}>
                  {Object.keys(horariosPorCategoria).map((categoria) => {
                    const isSelected = selectedCategory === categoria;
                    return (
                      <TouchableOpacity
                        key={categoria}
                        style={[
                          styles.segmentButton,
                          isSelected && styles.segmentButtonActive,
                          categoria === Object.keys(horariosPorCategoria)[0] &&
                            styles.segmentButtonFirst,
                          categoria ===
                            Object.keys(horariosPorCategoria)[
                              Object.keys(horariosPorCategoria).length - 1
                            ] && styles.segmentButtonLast,
                        ]}
                        onPress={() => setSelectedCategory(categoria)}
                      >
                        <ThemedText
                          style={[
                            styles.segmentButtonText,
                            isSelected && styles.segmentButtonTextActive,
                          ]}
                        >
                          {categoria}
                        </ThemedText>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Mostra apenas os horários da categoria selecionada */}
                {selectedCategory && horariosPorCategoria[selectedCategory] && (
                  <View style={styles.categoriaSection}>
                    <View style={styles.categoriaHeader}>
                      <View style={styles.categoriaHeaderLeft}>
                        <ThemedText style={styles.categoriaPrice}>
                          {formatBRL(
                            instrutor?.precos_categoria[selectedCategory] || 0
                          )}
                          /hora
                        </ThemedText>
                        {instrutor?.veiculo_por_categoria?.[
                          selectedCategory
                        ] && (
                          <View style={styles.veiculoBadgeInline}>
                            <Ionicons
                              name={getVeiculoIcon(selectedCategory)}
                              size={14}
                              color="#111111"
                            />
                            <ThemedText style={styles.veiculoTextInline}>
                              Possui veículo
                            </ThemedText>
                            <Ionicons
                              name="checkmark-circle"
                              size={14}
                              color="#2E7D32"
                            />
                          </View>
                        )}
                      </View>
                    </View>

                    <View style={styles.horariosList}>
                      {horariosPorCategoria[selectedCategory].map((hora) => {
                        // Verifica se o horário está no carrinho em qualquer categoria
                        const cartItem =
                          !!instrutor &&
                          !!selectedDate &&
                          cart.items.find(
                            (x) =>
                              x.instrutorId === instrutor.id &&
                              x.dateISO === selectedDate &&
                              x.time === hora
                          );
                        const inCart = !!cartItem;
                        const inCartThisCategory =
                          inCart && cartItem?.categoria === selectedCategory;
                        const reservedInOtherCategory =
                          inCart && cartItem?.categoria !== selectedCategory;

                        const preco =
                          instrutor?.precos_categoria[selectedCategory] || 0;

                        return (
                          <View
                            key={`${selectedCategory}-${hora}`}
                            style={[
                              styles.horarioRow,
                              reservedInOtherCategory &&
                                styles.horarioRowDisabled,
                            ]}
                          >
                            <View style={styles.horarioRowLeft}>
                              <Ionicons
                                name="time-outline"
                                size={16}
                                color={
                                  reservedInOtherCategory
                                    ? "#999999"
                                    : "#111111"
                                }
                              />
                              <ThemedText
                                style={[
                                  styles.horarioRowText,
                                  reservedInOtherCategory &&
                                    styles.horarioRowTextDisabled,
                                ]}
                              >
                                {formatTimeRange(hora)}
                              </ThemedText>
                            </View>
                            {reservedInOtherCategory ? (
                              <View style={styles.horarioReservedBadge}>
                                <Ionicons
                                  name="lock-closed-outline"
                                  size={14}
                                  color="#666666"
                                />
                                <ThemedText style={styles.horarioReservedText}>
                                  Reservado para categoria {cartItem?.categoria}
                                </ThemedText>
                              </View>
                            ) : (
                              <TouchableOpacity
                                style={[
                                  styles.horarioActionButton,
                                  inCartThisCategory &&
                                    styles.horarioActionButtonRemove,
                                ]}
                                onPress={() => {
                                  if (inCartThisCategory) {
                                    // Se está no carrinho nesta categoria, mostra modal de confirmação
                                    setItemToRemove({
                                      categoria: selectedCategory,
                                      time: hora,
                                    });
                                  } else {
                                    // Adiciona ao carrinho
                                    if (!instrutor || !selectedDate) return;
                                    cart.addItem({
                                      instrutorId: instrutor.id,
                                      instrutorNome: instrutor.nome,
                                      instrutorFoto: instrutor.imagem,
                                      dateISO: selectedDate,
                                      time: hora,
                                      precoHora: preco,
                                      categoria: selectedCategory,
                                    });
                                    setShowAlert(true);
                                  }
                                }}
                              >
                                <Ionicons
                                  name={
                                    inCartThisCategory
                                      ? "trash-outline"
                                      : "add-circle-outline"
                                  }
                                  size={16}
                                  color={
                                    inCartThisCategory ? "#C62828" : "#000000"
                                  }
                                />
                                <ThemedText
                                  style={[
                                    styles.horarioActionButtonText,
                                    inCartThisCategory &&
                                      styles.horarioActionButtonTextRemove,
                                  ]}
                                >
                                  {inCartThisCategory ? "Remover" : "Adicionar"}
                                </ThemedText>
                              </TouchableOpacity>
                            )}
                          </View>
                        );
                      })}
                    </View>
                  </View>
                )}
              </>
            )}
          </View>
        </View>
      </ScrollView>

      {showAlert && (
        <View style={styles.alertContainer}>
          <View style={styles.alert}>
            <Ionicons name="checkmark-circle" size={20} color="#2E7D32" />
            <ThemedText style={styles.alertText}>
              Aula adicionada ao carrinho
            </ThemedText>
          </View>
        </View>
      )}

      {/* Modal de confirmação para remover do carrinho */}
      <Modal
        visible={itemToRemove !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setItemToRemove(null)}
      >
        <TouchableWithoutFeedback onPress={() => setItemToRemove(null)}>
          <View style={styles.removeModalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.removeModalContent}>
                <View style={styles.removeModalHeader}>
                  <Ionicons name="warning-outline" size={32} color="#C62828" />
                  <ThemedText style={styles.removeModalTitle}>
                    Remover do carrinho
                  </ThemedText>
                </View>

                <ThemedText style={styles.removeModalMessage}>
                  Deseja remover este horário do carrinho?
                </ThemedText>

                {itemToRemove && instrutor && selectedDate && (
                  <View style={styles.removeModalInfo}>
                    <ThemedText style={styles.removeModalInfoText}>
                      {formatDateExtenso(selectedDate)} •{" "}
                      {formatTimeRange(itemToRemove.time)}
                    </ThemedText>
                    <ThemedText style={styles.removeModalInfoText}>
                      Categoria {itemToRemove.categoria} •{" "}
                      {formatBRL(
                        instrutor.precos_categoria[itemToRemove.categoria]
                      )}
                    </ThemedText>
                  </View>
                )}

                <View style={styles.removeModalActions}>
                  <TouchableOpacity
                    onPress={() => setItemToRemove(null)}
                    style={styles.removeModalCancelButton}
                  >
                    <ThemedText style={styles.removeModalCancelText}>
                      Cancelar
                    </ThemedText>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => {
                      if (!itemToRemove || !instrutor || !selectedDate) return;

                      // Encontra o item no carrinho e remove
                      const itemId = cart.items.find(
                        (x) =>
                          x.instrutorId === instrutor.id &&
                          x.dateISO === selectedDate &&
                          x.time === itemToRemove.time
                      )?.id;

                      if (itemId) {
                        cart.removeItem(itemId);
                      }

                      setItemToRemove(null);
                    }}
                    style={styles.removeModalConfirmButton}
                  >
                    <ThemedText style={styles.removeModalConfirmText}>
                      Remover
                    </ThemedText>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* Botão flutuante para verificar disponibilidade */}
      {showFloatingButton && (
        <TouchableOpacity
          style={styles.floatingButton}
          onPress={scrollToDisponibilidade}
          activeOpacity={0.8}
        >
          <Ionicons name="calendar-outline" size={20} color="#000000" />
          <ThemedText style={styles.floatingButtonText}>
            Verificar disponibilidade
          </ThemedText>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingHorizontal: 16,
    paddingTop: 0,
    paddingBottom: 0,
  },
  backButton: {
    padding: 8,
  },
  profileSection: {
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 0,
    paddingBottom: 16,
    marginTop: 0,
  },
  imageContainer: {
    position: "relative",
    marginBottom: 16,
    width: "100%",
    alignItems: "center",
  },
  image: {
    width: "95%",
    aspectRatio: 1,
    borderRadius: 12,
    backgroundColor: "#F5F5F5",
  },
  favoriteButton: {
    padding: 8,
    marginLeft: "auto",
  },
  verifiedBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    width: 32,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  nome: {
    fontSize: 24,
    fontWeight: "700",
    color: "#000000",
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  starsContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  nota: {
    fontSize: 18,
    fontWeight: "600",
    color: "#000000",
  },
  experienceBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    alignSelf: "center",
    marginTop: 8,
    marginBottom: 16,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: "#FFF9E6",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#FFD700",
  },
  experienceText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333333",
  },
  distanciaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  distancia: {
    fontSize: 16,
    fontWeight: "500",
    color: "#666666",
  },
  infoSection: {
    marginTop: 20,
    gap: 12,
    width: "100%",
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  infoText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#666666",
    flex: 1,
  },
  descricaoText: {
    fontSize: 15,
    fontWeight: "400",
    color: "#333333",
    lineHeight: 24,
    textAlign: "left",
  },
  veiculoBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 12,
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "#F5F5F5",
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  veiculoText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111111",
  },
  section: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#000000",
    marginBottom: 16,
  },
  carteiraBadges: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  carteiraBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#CCCCCC",
    backgroundColor: "transparent",
  },
  carteiraText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666666",
  },
  precoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
  },
  precoRowLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  categoriaBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#CCCCCC",
    backgroundColor: "transparent",
  },
  categoriaText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666666",
  },
  veiculoBadgeInline: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "#F5F5F5",
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  veiculoTextInline: {
    fontSize: 11,
    fontWeight: "700",
    color: "#111111",
  },
  categoriaSection: {
    marginBottom: 28,
  },
  categoriaHeader: {
    marginBottom: 12,
  },
  categoriaHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  categoriaPrice: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111111",
  },
  preco: {
    fontSize: 16,
    fontWeight: "700",
    color: "#333333",
  },
  precoPill: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#F5F5F5",
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  calendarContainer: {
    marginTop: 8,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  customDayContainer: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
  },
  customDaySelected: {
    backgroundColor: "#FFD700",
  },
  customDayDisabled: {
    opacity: 0.6,
  },
  customDayText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111111",
  },
  customDayTextSelected: {
    color: "#000000",
    fontWeight: "700",
  },
  customDayTextToday: {
    color: "#111111",
    fontWeight: "700",
  },
  customDayTextDisabled: {
    color: "#666666",
    opacity: 0.9,
  },
  customDayDot: {
    position: "absolute",
    bottom: 2,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#111111",
  },
  horariosHeader: {
    marginTop: 24,
    marginBottom: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  horariosTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111111",
  },
  horariosSubtitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#666666",
  },
  horariosEmpty: {
    marginTop: 12,
    fontSize: 14,
    fontWeight: "600",
    color: "#999999",
  },
  categoryLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111111",
    marginTop: 16,
    marginBottom: 12,
  },
  segmentContainer: {
    flexDirection: "row",
    marginTop: 16,
    marginBottom: 20,
    backgroundColor: "#F5F5F5",
    borderRadius: 6,
    padding: 3,
    gap: 3,
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  segmentButtonActive: {
    backgroundColor: "#FFD700",
  },
  segmentButtonFirst: {
    borderTopLeftRadius: 4,
    borderBottomLeftRadius: 4,
  },
  segmentButtonLast: {
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4,
  },
  segmentButtonText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#666666",
  },
  segmentButtonTextActive: {
    color: "#000000",
  },
  horariosList: {
    marginTop: 12,
    gap: 8,
  },
  horarioRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: "#F9F9F9",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  horarioRowLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  horarioRowText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111111",
  },
  horarioActionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#FFD700",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  horarioActionButtonRemove: {
    backgroundColor: "#FFEBEE",
    borderWidth: 1,
    borderColor: "#C62828",
  },
  horarioActionButtonText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#000000",
  },
  horarioActionButtonTextRemove: {
    color: "#C62828",
  },
  horarioRowDisabled: {
    opacity: 0.6,
  },
  horarioRowTextDisabled: {
    color: "#999999",
  },
  horarioReservedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 10,
    backgroundColor: "#F5F5F5",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  horarioReservedText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#666666",
  },
  alertContainer: {
    position: "absolute",
    left: 16,
    right: 16,
    top: 80,
    alignItems: "center",
    zIndex: 1000,
  },
  alert: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#E8F5E9",
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "#2E7D32",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  alertText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#2E7D32",
  },
  removeModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  removeModalContent: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    width: "100%",
    maxWidth: 400,
    padding: 24,
    gap: 20,
  },
  removeModalHeader: {
    alignItems: "center",
    gap: 12,
  },
  removeModalTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: "#111111",
  },
  removeModalMessage: {
    fontSize: 16,
    fontWeight: "500",
    color: "#666666",
    textAlign: "center",
    lineHeight: 24,
  },
  removeModalInfo: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#F5F5F5",
    borderWidth: 1,
    borderColor: "#E0E0E0",
    gap: 8,
  },
  removeModalInfoText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111111",
  },
  removeModalActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
  },
  removeModalCancelButton: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: "#F5F5F5",
    borderWidth: 1,
    borderColor: "#E0E0E0",
    alignItems: "center",
    justifyContent: "center",
  },
  removeModalCancelText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#666666",
  },
  removeModalConfirmButton: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: "#C62828",
    alignItems: "center",
    justifyContent: "center",
  },
  removeModalConfirmText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  floatingButton: {
    position: "absolute",
    bottom: 20,
    left: 16,
    right: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#FFD700",
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  floatingButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#000000",
  },
});
