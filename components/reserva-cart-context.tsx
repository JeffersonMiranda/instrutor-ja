import { formatBRL, formatTimeRange } from "@/utils/format";
import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

export type ReservaSlot = {
  id: string; // instrutorId|date|time
  instrutorId: string;
  instrutorNome: string;
  instrutorFoto?: string;
  bairro?: string;
  cidade?: string;
  renach?: string;
  verificado?: boolean;
  dateISO: string; // YYYY-MM-DD
  time: string; // HH:mm
  precoHora: number;
  categoria?: string; // CNH category (A, B, C, etc.)
  status?:
    | "PENDENTE_CONFIRMACAO"
    | "CONFIRMADA"
    | "CONCLUIDA"
    | "RECUSADA"
    | "CANCELADA";
  detalhes?: string; // Campo de detalhes (obrigatório para RECUSADA, opcional para outros)
};

type ReservaCartContextValue = {
  items: ReservaSlot[];
  reservas: ReservaSlot[];
  addItem: (item: Omit<ReservaSlot, "id">) => void;
  removeItem: (id: string) => void;
  updateReservaStatus: (
    id: string,
    status: ReservaSlot["status"],
    detalhes?: string
  ) => void;
  clear: () => void;
  confirmar: () => void;
  total: number;
  count: number;
  formatItemSubtitle: (item: ReservaSlot) => string;
};

const ReservaCartContext = createContext<ReservaCartContextValue | null>(null);

// Função helper para gerar URL de imagem de adulto baseado no nome
const getAdultImageUrl = (
  nome: string,
  genero: "male" | "female" = "male"
): string => {
  const seed = nome.toLowerCase().replace(/\s+/g, "");
  const hash = Math.abs(
    seed.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0)
  );
  const id = (hash % 50) + 1;

  if (genero === "female") {
    return `https://randomuser.me/api/portraits/women/${id}.jpg`;
  }
  return `https://randomuser.me/api/portraits/men/${id}.jpg`;
};

// Mock de reservas com todos os status
const mockReservas: ReservaSlot[] = [
  // 2025-12-15 - Múltiplas aulas no mesmo dia
  {
    id: "1|2025-12-15|08:00",
    instrutorId: "1",
    instrutorNome: "João Silva",
    instrutorFoto: getAdultImageUrl("João Silva"),
    bairro: "Vila Madalena",
    cidade: "São Paulo",
    renach: "SP123456789",
    verificado: true,
    categoria: "B",
    dateISO: "2025-12-15",
    time: "08:00",
    precoHora: 80,
    status: "PENDENTE_CONFIRMACAO",
  },
  {
    id: "2|2025-12-15|10:00",
    instrutorId: "2",
    instrutorNome: "Maria Santos",
    instrutorFoto: getAdultImageUrl("Maria Santos", "female"),
    bairro: "Copacabana",
    cidade: "Rio de Janeiro",
    renach: "RJ987654321",
    verificado: true,
    categoria: "A",
    dateISO: "2025-12-15",
    time: "10:00",
    precoHora: 75,
    status: "CONFIRMADA",
  },
  {
    id: "3|2025-12-15|14:00",
    instrutorId: "3",
    instrutorNome: "Carlos Oliveira",
    instrutorFoto: getAdultImageUrl("Carlos Oliveira"),
    bairro: "Savassi",
    cidade: "Belo Horizonte",
    renach: "MG456789123",
    verificado: true,
    categoria: "B",
    dateISO: "2025-12-15",
    time: "14:00",
    precoHora: 90,
    status: "CONCLUIDA",
  },
  {
    id: "4|2025-12-15|16:00",
    instrutorId: "4",
    instrutorNome: "Ana Costa",
    instrutorFoto: getAdultImageUrl("Ana Costa", "female"),
    bairro: "Batel",
    cidade: "Curitiba",
    renach: "PR789123456",
    verificado: true,
    categoria: "B",
    dateISO: "2025-12-15",
    time: "16:00",
    precoHora: 85,
    status: "CONFIRMADA",
  },
  {
    id: "5|2025-12-15|18:00",
    instrutorId: "5",
    instrutorNome: "Pedro Alves",
    instrutorFoto: getAdultImageUrl("Pedro Alves"),
    bairro: "Moinhos de Vento",
    cidade: "Porto Alegre",
    renach: "RS321654987",
    verificado: true,
    categoria: "B",
    dateISO: "2025-12-15",
    time: "18:00",
    precoHora: 70,
    status: "PENDENTE_CONFIRMACAO",
  },
  // 2025-12-16 - Múltiplas aulas no mesmo dia
  {
    id: "1|2025-12-16|09:00",
    instrutorId: "1",
    instrutorNome: "João Silva",
    instrutorFoto: getAdultImageUrl("João Silva"),
    bairro: "Vila Madalena",
    cidade: "São Paulo",
    renach: "SP123456789",
    verificado: true,
    categoria: "B",
    dateISO: "2025-12-16",
    time: "09:00",
    precoHora: 80,
    status: "CONFIRMADA",
  },
  {
    id: "2|2025-12-16|11:00",
    instrutorId: "2",
    instrutorNome: "Maria Santos",
    instrutorFoto: getAdultImageUrl("Maria Santos", "female"),
    bairro: "Copacabana",
    cidade: "Rio de Janeiro",
    renach: "RJ987654321",
    verificado: true,
    categoria: "A",
    dateISO: "2025-12-16",
    time: "11:00",
    precoHora: 75,
    status: "PENDENTE_CONFIRMACAO",
  },
  {
    id: "3|2025-12-16|15:00",
    instrutorId: "3",
    instrutorNome: "Carlos Oliveira",
    instrutorFoto: getAdultImageUrl("Carlos Oliveira"),
    bairro: "Savassi",
    cidade: "Belo Horizonte",
    renach: "MG456789123",
    verificado: true,
    categoria: "B",
    dateISO: "2025-12-16",
    time: "15:00",
    precoHora: 90,
    status: "CONCLUIDA",
  },
  // 2025-12-17
  {
    id: "4|2025-12-17|08:00",
    instrutorId: "4",
    instrutorNome: "Ana Costa",
    instrutorFoto: getAdultImageUrl("Ana Costa", "female"),
    bairro: "Batel",
    cidade: "Curitiba",
    renach: "PR789123456",
    verificado: true,
    categoria: "B",
    dateISO: "2025-12-17",
    time: "08:00",
    precoHora: 85,
    status: "RECUSADA",
    detalhes:
      "Instrutor não disponível neste horário. Por favor, escolha outro horário.",
  },
  {
    id: "1|2025-12-17|14:00",
    instrutorId: "1",
    instrutorNome: "João Silva",
    instrutorFoto: getAdultImageUrl("João Silva"),
    bairro: "Vila Madalena",
    cidade: "São Paulo",
    renach: "SP123456789",
    verificado: true,
    categoria: "B",
    dateISO: "2025-12-17",
    time: "14:00",
    precoHora: 80,
    status: "CONFIRMADA",
  },
  // 2025-12-18 - Múltiplas aulas no mesmo dia
  {
    id: "2|2025-12-18|10:00",
    instrutorId: "2",
    instrutorNome: "Maria Santos",
    instrutorFoto: getAdultImageUrl("Maria Santos", "female"),
    bairro: "Copacabana",
    cidade: "Rio de Janeiro",
    renach: "RJ987654321",
    verificado: true,
    categoria: "A",
    dateISO: "2025-12-18",
    time: "10:00",
    precoHora: 75,
    status: "CONFIRMADA",
  },
  {
    id: "3|2025-12-18|13:00",
    instrutorId: "3",
    instrutorNome: "Carlos Oliveira",
    instrutorFoto: getAdultImageUrl("Carlos Oliveira"),
    bairro: "Savassi",
    cidade: "Belo Horizonte",
    renach: "MG456789123",
    verificado: true,
    categoria: "B",
    dateISO: "2025-12-18",
    time: "13:00",
    precoHora: 90,
    status: "PENDENTE_CONFIRMACAO",
  },
  {
    id: "5|2025-12-18|17:00",
    instrutorId: "5",
    instrutorNome: "Pedro Alves",
    instrutorFoto: getAdultImageUrl("Pedro Alves"),
    bairro: "Moinhos de Vento",
    cidade: "Porto Alegre",
    renach: "RS321654987",
    verificado: true,
    categoria: "B",
    dateISO: "2025-12-18",
    time: "17:00",
    precoHora: 70,
    status: "CANCELADA",
    detalhes:
      "Aula cancelada devido a problemas técnicos com o veículo. O instrutor entrará em contato para reagendamento.",
  },
  // 2025-12-19
  {
    id: "1|2025-12-19|09:00",
    instrutorId: "1",
    instrutorNome: "João Silva",
    instrutorFoto: getAdultImageUrl("João Silva"),
    bairro: "Vila Madalena",
    cidade: "São Paulo",
    renach: "SP123456789",
    verificado: true,
    categoria: "B",
    dateISO: "2025-12-19",
    time: "09:00",
    precoHora: 80,
    status: "CONFIRMADA",
  },
  {
    id: "4|2025-12-19|15:00",
    instrutorId: "4",
    instrutorNome: "Ana Costa",
    instrutorFoto: getAdultImageUrl("Ana Costa", "female"),
    bairro: "Batel",
    cidade: "Curitiba",
    renach: "PR789123456",
    verificado: true,
    categoria: "B",
    dateISO: "2025-12-19",
    time: "15:00",
    precoHora: 85,
    status: "CONCLUIDA",
  },
  // 2025-12-20 - Múltiplas aulas no mesmo dia
  {
    id: "2|2025-12-20|08:00",
    instrutorId: "2",
    instrutorNome: "Maria Santos",
    instrutorFoto: getAdultImageUrl("Maria Santos", "female"),
    bairro: "Copacabana",
    cidade: "Rio de Janeiro",
    renach: "RJ987654321",
    verificado: true,
    categoria: "A",
    dateISO: "2025-12-20",
    time: "08:00",
    precoHora: 75,
    status: "PENDENTE_CONFIRMACAO",
  },
  {
    id: "3|2025-12-20|11:00",
    instrutorId: "3",
    instrutorNome: "Carlos Oliveira",
    instrutorFoto: getAdultImageUrl("Carlos Oliveira"),
    bairro: "Savassi",
    cidade: "Belo Horizonte",
    renach: "MG456789123",
    verificado: true,
    categoria: "B",
    dateISO: "2025-12-20",
    time: "11:00",
    precoHora: 90,
    status: "CONFIRMADA",
  },
  {
    id: "5|2025-12-20|14:00",
    instrutorId: "5",
    instrutorNome: "Pedro Alves",
    instrutorFoto: getAdultImageUrl("Pedro Alves"),
    bairro: "Moinhos de Vento",
    cidade: "Porto Alegre",
    renach: "RS321654987",
    verificado: true,
    categoria: "B",
    dateISO: "2025-12-20",
    time: "14:00",
    precoHora: 70,
    status: "CONCLUIDA",
  },
  {
    id: "1|2025-12-20|16:00",
    instrutorId: "1",
    instrutorNome: "João Silva",
    instrutorFoto: getAdultImageUrl("João Silva"),
    bairro: "Vila Madalena",
    cidade: "São Paulo",
    renach: "SP123456789",
    verificado: true,
    categoria: "B",
    dateISO: "2025-12-20",
    time: "16:00",
    precoHora: 80,
    status: "CANCELADA",
    detalhes:
      "Aula cancelada por motivo de força maior. O instrutor não poderá comparecer. Entre em contato para reagendar.",
  },
  // 2025-12-21
  {
    id: "4|2025-12-21|09:00",
    instrutorId: "4",
    instrutorNome: "Ana Costa",
    instrutorFoto: getAdultImageUrl("Ana Costa", "female"),
    bairro: "Batel",
    cidade: "Curitiba",
    renach: "PR789123456",
    verificado: true,
    categoria: "B",
    dateISO: "2025-12-21",
    time: "09:00",
    precoHora: 85,
    status: "CONFIRMADA",
  },
  {
    id: "2|2025-12-21|13:00",
    instrutorId: "2",
    instrutorNome: "Maria Santos",
    instrutorFoto: getAdultImageUrl("Maria Santos", "female"),
    bairro: "Copacabana",
    cidade: "Rio de Janeiro",
    renach: "RJ987654321",
    verificado: true,
    categoria: "A",
    dateISO: "2025-12-21",
    time: "13:00",
    precoHora: 75,
    status: "PENDENTE_CONFIRMACAO",
  },
];

export function ReservaCartProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [items, setItems] = useState<ReservaSlot[]>([]);
  const [reservas, setReservas] = useState<ReservaSlot[]>(mockReservas);

  const addItem: ReservaCartContextValue["addItem"] = (item) => {
    const id = `${item.instrutorId}|${item.dateISO}|${item.time}|${
      item.categoria || ""
    }`;
    setItems((prev) => {
      if (prev.some((x) => x.id === id)) return prev;
      return [...prev, { ...item, id }];
    });
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((x) => x.id !== id));
  };

  const updateReservaStatus = useCallback(
    (id: string, status: ReservaSlot["status"], detalhes?: string) => {
      setReservas((prev) =>
        prev.map((reserva) =>
          reserva.id === id ? { ...reserva, status, detalhes } : reserva
        )
      );
    },
    []
  );

  const clear = () => setItems([]);

  const confirmar = useCallback(() => {
    // Move todos os itens do carrinho para "reservas" e limpa o carrinho
    setReservas((prev) => {
      const existing = new Set(prev.map((x) => x.id));
      const toAdd = items
        .filter((x) => !existing.has(x.id))
        .map((x) => ({
          ...x,
          status: x.status ?? "PENDENTE_CONFIRMACAO",
        }));
      return [...prev, ...toAdd];
    });
    setItems([]);
  }, [items]);

  const total = useMemo(
    () =>
      items.reduce(
        (acc, x) => acc + (Number.isFinite(x.precoHora) ? x.precoHora : 0),
        0
      ),
    [items]
  );

  const value: ReservaCartContextValue = useMemo(
    () => ({
      items,
      reservas,
      addItem,
      removeItem,
      updateReservaStatus,
      clear,
      confirmar,
      total,
      count: items.length,
      formatItemSubtitle: (item) =>
        `${formatTimeRange(item.time)} • ${formatBRL(item.precoHora)}`,
    }),
    [items, reservas, total, confirmar, updateReservaStatus]
  );

  return (
    <ReservaCartContext.Provider value={value}>
      {children}
    </ReservaCartContext.Provider>
  );
}

export function useReservaCart() {
  const ctx = useContext(ReservaCartContext);
  if (!ctx) {
    throw new Error("useReservaCart must be used within ReservaCartProvider");
  }
  return ctx;
}
