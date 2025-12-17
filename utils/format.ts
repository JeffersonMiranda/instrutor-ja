export function formatBRL(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

/**
 * Recebe uma data ISO (YYYY-MM-DD) ou um objeto Date e retorna no padrão pt-BR (dd/MM/yyyy).
 */
export function formatDatePtBR(date: string | Date): string {
  const d =
    typeof date === "string"
      ? // Garantir parse estável para YYYY-MM-DD
        new Date(`${date}T00:00:00`)
      : date;

  return new Intl.DateTimeFormat("pt-BR").format(d);
}


