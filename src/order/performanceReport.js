// 📂 src/order/performanceReport.js

export function calculatePerformance(trades) {
  if (!Array.isArray(trades)) return null;

  const total = trades.length;
  const closed = trades.filter((t) => t.status === "closed");
  const wins = closed.filter((t) => t.pnl > 0);
  const losses = closed.filter((t) => t.pnl < 0);
  const profit = closed.reduce((sum, t) => sum + (t.pnl || 0), 0);

  const buys = trades.filter((t) => t.type === "buy").length;
  const sells = trades.filter((t) => t.type === "sell").length;

  return {
    totalTrades: total,
    closedTrades: closed.length,
    winRate: closed.length ? (wins.length / closed.length) * 100 : 0,
    avgWin: wins.length ? wins.reduce((s, t) => s + t.pnl, 0) / wins.length : 0,
    avgLoss: losses.length
      ? losses.reduce((s, t) => s + t.pnl, 0) / losses.length
      : 0,
    totalProfit: profit,
    buyCount: buys,
    sellCount: sells,
  };
}

// 🆕 Filterfunktion hinzufügen
export function filterTradesSince(trades, days = 1) {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  return trades.filter((t) => new Date(t.timestamp) >= cutoff);
}
