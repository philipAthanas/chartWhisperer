export function calculateProfit(trade) {
  if (!trade || !trade.exitPrice || !trade.entryPrice) return 0;
  const direction = trade.type === "buy" ? 1 : -1;
  return (trade.exitPrice - trade.entryPrice) * trade.quantity * direction;
}
