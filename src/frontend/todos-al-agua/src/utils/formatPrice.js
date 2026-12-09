// Muestra el precio en pesos argentinos, redondeado al peso; si falta, indica que se consulte.
export function formatPrice(value) {
  if (value === null || value === undefined) {
    return "Consultar";
  }

  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(value);
}
