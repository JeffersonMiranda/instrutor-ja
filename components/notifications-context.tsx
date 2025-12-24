import { Ionicons } from "@expo/vector-icons";
import React, { createContext, useContext, useState } from "react";

export type NotificationType = {
  id: string;
  title: string;
  message: string;
  type:
    | "confirmacao_agendamento"
    | "recusa_cancelamento"
    | "lembrete_vespera"
    | "lembrete_saida"
    | "lembrete_pagamento"
    | "recibo_confirmado";
  date: string; // ISO date string
  read: boolean;
  instrutorNome?: string;
  dateISO?: string;
  time?: string;
};

type NotificationsContextValue = {
  notifications: NotificationType[];
  unreadCount: number;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  addNotification: (notification: Omit<NotificationType, "id" | "read">) => void;
  clearAll: () => void;
};

const NotificationsContext = createContext<NotificationsContextValue | null>(
  null
);

// Mock de notificações
const mockNotifications: NotificationType[] = [
  {
    id: "1",
    title: "Confirmação de Agendamento",
    message: "Tudo certo! Sua aula com Ricardo foi confirmada para Quarta, 14:00.",
    type: "confirmacao_agendamento",
    date: new Date().toISOString(),
    read: false,
    instrutorNome: "Ricardo",
    dateISO: "2025-12-18",
    time: "14:00",
  },
  {
    id: "2",
    title: "Atenção: Aula Cancelada",
    message: "A aula de amanhã foi cancelada pelo instrutor. Toque para reagendar.",
    type: "recusa_cancelamento",
    date: new Date(Date.now() - 3600000).toISOString(), // 1 hora atrás
    read: false,
    instrutorNome: "João Silva",
    dateISO: "2025-12-20",
    time: "08:00",
  },
  {
    id: "3",
    title: "Lembrete: Aula Amanhã",
    message: "Lembrete: Você tem aula de direção amanhã às 14:00. Não esqueça sua CNH/LADV!",
    type: "lembrete_vespera",
    date: new Date(Date.now() - 1800000).toISOString(), // 30 minutos atrás
    read: false,
    instrutorNome: "Maria Santos",
    dateISO: "2025-12-19",
    time: "14:00",
  },
  {
    id: "4",
    title: "Sua aula começa em breve!",
    message: "Sua aula começa em breve! Prepare-se para ir ao ponto de encontro.",
    type: "lembrete_saida",
    date: new Date(Date.now() - 900000).toISOString(), // 15 minutos atrás
    read: false,
    instrutorNome: "Carlos Oliveira",
    dateISO: "2025-12-15",
    time: "14:00",
  },
  {
    id: "5",
    title: "Lembrete de Pagamento",
    message: "Aula finalizada? Lembre-se de realizar o pagamento direto ao instrutor.",
    type: "lembrete_pagamento",
    date: new Date(Date.now() - 7200000).toISOString(), // 2 horas atrás
    read: true,
    instrutorNome: "Ana Costa",
    dateISO: "2025-12-17",
    time: "16:00",
  },
  {
    id: "6",
    title: "Recibo Confirmado",
    message: "Pagamento confirmado pelo instrutor. Obrigado!",
    type: "recibo_confirmado",
    date: new Date(Date.now() - 86400000).toISOString(), // 1 dia atrás
    read: true,
    instrutorNome: "Pedro Alves",
    dateISO: "2025-12-14",
    time: "14:00",
  },
];

export function NotificationsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [notifications, setNotifications] =
    useState<NotificationType[]>(mockNotifications);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const addNotification = (
    notification: Omit<NotificationType, "id" | "read">
  ) => {
    const newNotification: NotificationType = {
      ...notification,
      id: Date.now().toString(),
      read: false,
    };
    setNotifications((prev) => [newNotification, ...prev]);
  };

  const clearAll = () => {
    setNotifications([]);
  };

  const value: NotificationsContextValue = {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    addNotification,
    clearAll,
  };

  return (
    <NotificationsContext.Provider value={value}>
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationsContext);
  if (!ctx) {
    throw new Error(
      "useNotifications must be used within NotificationsProvider"
    );
  }
  return ctx;
}

export function getNotificationIcon(type: NotificationType["type"]) {
  switch (type) {
    case "confirmacao_agendamento":
      return "checkmark-circle";
    case "recusa_cancelamento":
      return "close-circle";
    case "lembrete_vespera":
      return "calendar";
    case "lembrete_saida":
      return "time";
    case "lembrete_pagamento":
      return "cash";
    case "recibo_confirmado":
      return "receipt";
    default:
      return "notifications";
  }
}

export function getNotificationColor(type: NotificationType["type"]) {
  switch (type) {
    case "confirmacao_agendamento":
      return "#2E7D32";
    case "recusa_cancelamento":
      return "#C62828";
    case "lembrete_vespera":
      return "#1565C0";
    case "lembrete_saida":
      return "#F9A825";
    case "lembrete_pagamento":
      return "#7B1FA2";
    case "recibo_confirmado":
      return "#2E7D32";
    default:
      return "#666666";
  }
}

