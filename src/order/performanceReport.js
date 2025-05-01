import { groupTradesByMonth } from "../utils/groupTradesByMonth.js";
import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek.js";
dayjs.extend(isoWeek);

// 📈 Hauptauswertung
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

// 📅 Monatsübersicht für Durchschnittsberechnung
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
  return result.sort((a, b) => new Date(a.month) - new Date(b.month));
}

// 🧹 Tages-Filter (für Performance-Zeitraum)
export function filterTradesSince(trades, days = 1) {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  return trades.filter((t) => new Date(t.timestamp) >= cutoff);
}

// 🆕 Wochenbasierte Gruppierung
export function groupTradesByWeek(trades) {
  if (!Array.isArray(trades)) return [];

  const weeklyMap = {};

  for (const trade of trades) {
    if (!trade.exitTime) continue;

    const week = dayjs(trade.exitTime).isoWeek(); // zB KW 18
    if (!weeklyMap[week]) weeklyMap[week] = [];
    weeklyMap[week].push(trade);
  }

  return Object.entries(weeklyMap).map(([week, group]) => {
    const wins = group.filter((t) => t.pnl > 0);
    const pnlSum = group.reduce((sum, t) => sum + (t.pnl ?? 0), 0);

    return {
      week,
      count: group.length,
      winRate: (wins.length / group.length) * 100,
      netProfit: pnlSum,
    };
  });
}
