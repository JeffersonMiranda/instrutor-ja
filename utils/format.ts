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

/**
 * Recebe uma data ISO (YYYY-MM-DD) ou um objeto Date e retorna no formato "15 de Janeiro de 2025".
 */
export function formatDateExtenso(date: string | Date): string {
  const d =
    typeof date === "string"
      ? new Date(`${date}T00:00:00`)
      : date;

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

  const dia = d.getDate();
  const mes = meses[d.getMonth()];
  const ano = d.getFullYear();

  return `${dia} de ${mes.charAt(0).toUpperCase() + mes.slice(1)} de ${ano}`;
}


