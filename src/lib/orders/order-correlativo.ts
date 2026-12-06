export function formatCorrelativo(value: number): string {
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error("El correlativo debe ser un entero positivo.");
  }

  return String(value).padStart(6, "0");
}
