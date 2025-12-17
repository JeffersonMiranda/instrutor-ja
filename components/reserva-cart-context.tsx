import { formatBRL, formatDatePtBR } from "@/utils/format";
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
  dateISO: string; // YYYY-MM-DD
  time: string; // HH:mm
  precoHora: number;
  status?: "PENDENTE_CONFIRMACAO" | "CONFIRMADA" | "CONCLUIDA" | "RECUSADA";
};

type ReservaCartContextValue = {
  items: ReservaSlot[];
  reservas: ReservaSlot[];
  addItem: (item: Omit<ReservaSlot, "id">) => void;
  removeItem: (id: string) => void;
  clear: () => void;
  confirmar: () => void;
  total: number;
  count: number;
  formatItemSubtitle: (item: ReservaSlot) => string;
};

const ReservaCartContext = createContext<ReservaCartContextValue | null>(null);

export function ReservaCartProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [items, setItems] = useState<ReservaSlot[]>([]);
  const [reservas, setReservas] = useState<ReservaSlot[]>([]);

  const addItem: ReservaCartContextValue["addItem"] = (item) => {
    const id = `${item.instrutorId}|${item.dateISO}|${item.time}`;
    setItems((prev) => {
      if (prev.some((x) => x.id === id)) return prev;
      return [...prev, { ...item, id }];
    });
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((x) => x.id !== id));
  };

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
      clear,
      confirmar,
      total,
      count: items.length,
      formatItemSubtitle: (item) =>
        `${formatDatePtBR(item.dateISO)} • ${item.time} • ${formatBRL(
          item.precoHora
        )}`,
    }),
    [items, reservas, total, confirmar]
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
