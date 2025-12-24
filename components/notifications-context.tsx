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

// Função helper para formatar dia da semana
const getDiaSemana = (dateISO: string): string => {
  const date = new Date(`${dateISO}T00:00:00`);
  const dias = [
    "Domingo",
    "Segunda",
    "Terça",
    "Quarta",
    "Quinta",
    "Sexta",
    "Sábado",
  ];
  return dias[date.getDay()];
};

// Função helper para formatar data completa
const formatDateCompleta = (dateISO: string): string => {
  const date = new Date(`${dateISO}T00:00:00`);
  const meses = [
    "janeiro",
    "fevereiro",
    "março",
    "abril",
    "maio",
    "junho",
    "julho",
    "agosto",
    "setembro",
    "outubro",
    "novembro",
    "dezembro",
  ];
  const dia = date.getDate();
  const mes = meses[date.getMonth()];
  return `${dia} de ${mes}`;
};

// Função helper para formatar horário
const formatTime = (time: string): string => {
  const [hours] = time.split(":");
  return `${hours}h`;
};

// Mock de notificações baseadas nas aulas mockadas
const mockNotifications: NotificationType[] = [
  // Confirmações de Agendamento (aulas CONFIRMADA)
  {
    id: "notif-1",
    title: "Confirmação de Agendamento",
    message: `Tudo certo! Sua aula com Maria Santos foi confirmada para ${getDiaSemana("2025-12-15")}, ${formatDateCompleta("2025-12-15")} às ${formatTime("10:00")}.`,
    type: "confirmacao_agendamento",
    date: new Date(Date.now() - 86400000 * 2).toISOString(), // 2 dias atrás
    read: false,
    instrutorNome: "Maria Santos",
    dateISO: "2025-12-15",
    time: "10:00",
  },
  {
    id: "notif-2",
    title: "Confirmação de Agendamento",
    message: `Tudo certo! Sua aula com Ana Costa foi confirmada para ${getDiaSemana("2025-12-15")}, ${formatDateCompleta("2025-12-15")} às ${formatTime("16:00")}.`,
    type: "confirmacao_agendamento",
    date: new Date(Date.now() - 86400000 * 2).toISOString(), // 2 dias atrás
    read: false,
    instrutorNome: "Ana Costa",
    dateISO: "2025-12-15",
    time: "16:00",
  },
  {
    id: "notif-3",
    title: "Confirmação de Agendamento",
    message: `Tudo certo! Sua aula com João Silva foi confirmada para ${getDiaSemana("2025-12-16")}, ${formatDateCompleta("2025-12-16")} às ${formatTime("09:00")}.`,
    type: "confirmacao_agendamento",
    date: new Date(Date.now() - 86400000).toISOString(), // 1 dia atrás
    read: false,
    instrutorNome: "João Silva",
    dateISO: "2025-12-16",
    time: "09:00",
  },
  {
    id: "notif-4",
    title: "Confirmação de Agendamento",
    message: `Tudo certo! Sua aula com João Silva foi confirmada para ${getDiaSemana("2025-12-17")}, ${formatDateCompleta("2025-12-17")} às ${formatTime("14:00")}.`,
    type: "confirmacao_agendamento",
    date: new Date(Date.now() - 3600000).toISOString(), // 1 hora atrás
    read: false,
    instrutorNome: "João Silva",
    dateISO: "2025-12-17",
    time: "14:00",
  },
  {
    id: "notif-5",
    title: "Confirmação de Agendamento",
    message: `Tudo certo! Sua aula com Maria Santos foi confirmada para ${getDiaSemana("2025-12-18")}, ${formatDateCompleta("2025-12-18")} às ${formatTime("10:00")}.`,
    type: "confirmacao_agendamento",
    date: new Date(Date.now() - 1800000).toISOString(), // 30 minutos atrás
    read: false,
    instrutorNome: "Maria Santos",
    dateISO: "2025-12-18",
    time: "10:00",
  },
  {
    id: "notif-6",
    title: "Confirmação de Agendamento",
    message: `Tudo certo! Sua aula com João Silva foi confirmada para ${getDiaSemana("2025-12-19")}, ${formatDateCompleta("2025-12-19")} às ${formatTime("09:00")}.`,
    type: "confirmacao_agendamento",
    date: new Date(Date.now() - 900000).toISOString(), // 15 minutos atrás
    read: false,
    instrutorNome: "João Silva",
    dateISO: "2025-12-19",
    time: "09:00",
  },
  {
    id: "notif-7",
    title: "Confirmação de Agendamento",
    message: `Tudo certo! Sua aula com Carlos Oliveira foi confirmada para ${getDiaSemana("2025-12-20")}, ${formatDateCompleta("2025-12-20")} às ${formatTime("11:00")}.`,
    type: "confirmacao_agendamento",
    date: new Date(Date.now() - 600000).toISOString(), // 10 minutos atrás
    read: false,
    instrutorNome: "Carlos Oliveira",
    dateISO: "2025-12-20",
    time: "11:00",
  },

  // Recusa/Cancelamento (aulas RECUSADA ou CANCELADA)
  {
    id: "notif-8",
    title: "Atenção: Aula Cancelada",
    message: `A aula com Ana Costa de ${formatDateCompleta("2025-12-17")} às ${formatTime("08:00")} foi cancelada pelo instrutor. Toque para reagendar.`,
    type: "recusa_cancelamento",
    date: new Date(Date.now() - 7200000).toISOString(), // 2 horas atrás
    read: false,
    instrutorNome: "Ana Costa",
    dateISO: "2025-12-17",
    time: "08:00",
  },
  {
    id: "notif-9",
    title: "Atenção: Aula Cancelada",
    message: `A aula com Pedro Alves de ${formatDateCompleta("2025-12-18")} às ${formatTime("17:00")} foi cancelada pelo instrutor. Toque para reagendar.`,
    type: "recusa_cancelamento",
    date: new Date(Date.now() - 10800000).toISOString(), // 3 horas atrás
    read: true,
    instrutorNome: "Pedro Alves",
    dateISO: "2025-12-18",
    time: "17:00",
  },

  // Lembrete de Véspera (24h antes) - para aulas futuras
  {
    id: "notif-10",
    title: "Lembrete: Aula Amanhã",
    message: `Lembrete: Você tem aula de direção com João Silva amanhã, ${formatDateCompleta("2025-12-19")} às ${formatTime("09:00")}. Não esqueça sua CNH/LADV!`,
    type: "lembrete_vespera",
    date: new Date(Date.now() - 3600000).toISOString(), // 1 hora atrás
    read: false,
    instrutorNome: "João Silva",
    dateISO: "2025-12-19",
    time: "09:00",
  },
  {
    id: "notif-11",
    title: "Lembrete: Aula Amanhã",
    message: `Lembrete: Você tem aula de direção com Carlos Oliveira amanhã, ${formatDateCompleta("2025-12-20")} às ${formatTime("11:00")}. Não esqueça sua CNH/LADV!`,
    type: "lembrete_vespera",
    date: new Date(Date.now() - 5400000).toISOString(), // 1.5 horas atrás
    read: false,
    instrutorNome: "Carlos Oliveira",
    dateISO: "2025-12-20",
    time: "11:00",
  },

  // Lembrete de Saída (1-2h antes)
  {
    id: "notif-12",
    title: "Sua aula começa em breve!",
    message: `Sua aula com João Silva começa em breve às ${formatTime("09:00")}! Prepare-se para ir ao ponto de encontro.`,
    type: "lembrete_saida",
    date: new Date(Date.now() - 1800000).toISOString(), // 30 minutos atrás
    read: false,
    instrutorNome: "João Silva",
    dateISO: "2025-12-19",
    time: "09:00",
  },

  // Lembrete de Pagamento (5 min após término) - para aulas CONCLUIDA
  {
    id: "notif-13",
    title: "Lembrete de Pagamento",
    message: `Aula com Carlos Oliveira de ${formatDateCompleta("2025-12-15")} às ${formatTime("14:00")} finalizada? Lembre-se de realizar o pagamento direto ao instrutor.`,
    type: "lembrete_pagamento",
    date: new Date(Date.now() - 10800000).toISOString(), // 3 horas atrás
    read: true,
    instrutorNome: "Carlos Oliveira",
    dateISO: "2025-12-15",
    time: "14:00",
  },
  {
    id: "notif-14",
    title: "Lembrete de Pagamento",
    message: `Aula com Carlos Oliveira de ${formatDateCompleta("2025-12-16")} às ${formatTime("15:00")} finalizada? Lembre-se de realizar o pagamento direto ao instrutor.`,
    type: "lembrete_pagamento",
    date: new Date(Date.now() - 14400000).toISOString(), // 4 horas atrás
    read: false,
    instrutorNome: "Carlos Oliveira",
    dateISO: "2025-12-16",
    time: "15:00",
  },
  {
    id: "notif-15",
    title: "Lembrete de Pagamento",
    message: `Aula com Ana Costa de ${formatDateCompleta("2025-12-19")} às ${formatTime("15:00")} finalizada? Lembre-se de realizar o pagamento direto ao instrutor.`,
    type: "lembrete_pagamento",
    date: new Date(Date.now() - 18000000).toISOString(), // 5 horas atrás
    read: true,
    instrutorNome: "Ana Costa",
    dateISO: "2025-12-19",
    time: "15:00",
  },
  {
    id: "notif-16",
    title: "Lembrete de Pagamento",
    message: `Aula com Pedro Alves de ${formatDateCompleta("2025-12-20")} às ${formatTime("14:00")} finalizada? Lembre-se de realizar o pagamento direto ao instrutor.`,
    type: "lembrete_pagamento",
    date: new Date(Date.now() - 21600000).toISOString(), // 6 horas atrás
    read: false,
    instrutorNome: "Pedro Alves",
    dateISO: "2025-12-20",
    time: "14:00",
  },

  // Recibo Confirmado (pagamento confirmado pelo instrutor)
  {
    id: "notif-17",
    title: "Recibo Confirmado",
    message: `Pagamento da aula com Carlos Oliveira de ${formatDateCompleta("2025-12-15")} às ${formatTime("14:00")} confirmado pelo instrutor. Obrigado!`,
    type: "recibo_confirmado",
    date: new Date(Date.now() - 172800000).toISOString(), // 2 dias atrás
    read: true,
    instrutorNome: "Carlos Oliveira",
    dateISO: "2025-12-15",
    time: "14:00",
  },
  {
    id: "notif-18",
    title: "Recibo Confirmado",
    message: `Pagamento da aula com Carlos Oliveira de ${formatDateCompleta("2025-12-16")} às ${formatTime("15:00")} confirmado pelo instrutor. Obrigado!`,
    type: "recibo_confirmado",
    date: new Date(Date.now() - 129600000).toISOString(), // 1.5 dias atrás
    read: true,
    instrutorNome: "Carlos Oliveira",
    dateISO: "2025-12-16",
    time: "15:00",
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


