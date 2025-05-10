// 💶 Formatiert Zahlen als Währungsbetrag (z.B. "€1.234,56")
// Wird z.B. in Charts oder Reports verwendet
export function formatCurrency(value, currency = "EUR", locale = "de-DE") {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}
