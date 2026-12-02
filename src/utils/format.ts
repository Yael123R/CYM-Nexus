const PERU_TIME_ZONE = "America/Lima";

const currencyFormatter = new Intl.NumberFormat("es-PE", {
  style: "currency",
  currency: "PEN",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const dateFormatter = new Intl.DateTimeFormat("es-PE", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: PERU_TIME_ZONE,
});

export function formatCurrency(value: number): string {
  return currencyFormatter.format(value).replace(/[\u00a0\u202f]/g, " ");
}

export function formatDate(value: Date | string | number): string {
  return dateFormatter.format(toPeruDate(value));
}

function toPeruDate(value: Date | string | number): Date {
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split("-").map(Number);
    return new Date(Date.UTC(year, month - 1, day, 12));
  }

  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new RangeError("Fecha inválida");
  }

  return date;
}
