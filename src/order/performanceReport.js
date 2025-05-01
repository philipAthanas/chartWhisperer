import { groupTradesByMonth } from "../utils/groupTradesByMonth.js";

export function calculatePerformance(trades) {
  if (!Array.isArray(trades)) return null;

  const total = trades.length;
  const closed = trades.filter((t) => t.status === "closed");
  const wins = closed.filter((t) => t.pnl > 0);
  const losses = closed.filter((t) => t.pnl < 0);

  const grossProfit = closed.reduce((sum, t) => sum + (t.grossPnl || 0), 0);
  const feesTotal = closed.reduce((sum, t) => sum + (t.feesPaid || 0), 0);
  const taxTotal = closed.reduce((sum, t) => sum + (t.taxPaid || 0), 0);
  const netProfit = closed.reduce((sum, t) => sum + (t.pnl || 0), 0);

  const avgWin =
    wins.length > 0 ? wins.reduce((sum, t) => sum + t.pnl, 0) / wins.length : 0;

  const avgLoss =
    losses.length > 0
      ? losses.reduce((sum, t) => sum + t.pnl, 0) / losses.length
      : 0;

  const buys = trades.filter((t) => t.type === "buy").length;
  const sells = trades.filter((t) => t.type === "sell").length;

  return {
    totalTrades: total,
    closedTrades: closed.length,
    winRate: closed.length ? (wins.length / closed.length) * 100 : 0,
    avgWin,
    avgLoss,
    grossProfit,
    feesTotal,
    taxTotal,
    totalProfit: netProfit,
    buyCount: buys,
    sellCount: sells,
  };
}

// 🆕 Filterfunktion bleibt erhalten
export function filterTradesSince(trades, days = 1) {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  return trades.filter((t) => new Date(t.timestamp) >= cutoff);
}

export function calculateMonthlyAverages(trades) {
  const grouped = groupTradesByMonth(trades);
  const result = [];

  for (const month in grouped) {
    const monthlyTrades = grouped[month];
    const totalPnl = monthlyTrades.reduce((sum, t) => sum + (t.pnl ?? 0), 0);
    const avg = totalPnl / monthlyTrades.length;

    result.push({
      month,
      averageNet: avg,
      count: monthlyTrades.length,
    });
  }

  // Optional: chronologisch sortieren
  return result.sort((a, b) => new Date(a.month) - new Date(b.month));
}
