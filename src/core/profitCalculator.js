// profitCalculator.js
// Berechnet den Bruttogewinn eines Trades basierend auf Entry, Exit und Richtung (buy/sell).
// Wird zB in Report- oder Auswertungsfunktionen verwendet.

export function calculateProfit(trade) {
  if (!trade || !trade.exitPrice || !trade.entryPrice) return 0;
  const direction = trade.type === "buy" ? 1 : -1;
  return (trade.exitPrice - trade.entryPrice) * trade.quantity * direction;
}
