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

  const avgVolume =
    closed.length > 0
      ? closed.reduce(
          (sum, t) => sum + (t.volume ?? t.entryPrice * t.quantity),
          0
        ) / closed.length
      : 0;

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
    avgVolume,
  };
}

// 📅 Monatsübersicht
export function calculateMonthlyAverages(trades) {
  const grouped = groupTradesByMonth(trades);
  const result = [];

  for (const month in grouped) {
    const monthlyTrades = grouped[month];
    const totalPnl = monthlyTrades.reduce((sum, t) => sum + (t.pnl ?? 0), 0);
    const avg = totalPnl / monthlyTrades.length;
    const avgVolume = calculateAverageEntryVolume(monthlyTrades);

    result.push({
      month,
      averageNet: avg,
      count: monthlyTrades.length,
      avgVolume,
    });
  }

  return result.sort((a, b) => new Date(a.month) - new Date(b.month));
}

// 📆 Tagesübersicht
export function calculateDailySummary(trades) {
  if (!Array.isArray(trades)) return [];

  const grouped = {};

  for (const t of trades) {
    const date = dayjs(t.exitTime || t.timestamp).format("YYYY-MM-DD");
    if (!grouped[date]) grouped[date] = [];
    grouped[date].push(t);
  }

  return Object.entries(grouped).map(([date, group]) => {
    const wins = group.filter((t) => t.pnl > 0);
    const pnlSum = group.reduce((sum, t) => sum + (t.pnl ?? 0), 0);
    return {
      date,
      count: group.length,
      winRate: (wins.length / group.length) * 100,
      netProfit: pnlSum,
      avgVolume: calculateAverageEntryVolume(group),
    };
  });
}

// 📆 Wochenübersicht
export function groupTradesByWeek(trades) {
  if (!Array.isArray(trades)) return [];

  const weeklyMap = {};

  for (const trade of trades) {
    if (!trade.exitTime) continue;
    const week = dayjs(trade.exitTime).isoWeek();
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
      avgVolume: calculateAverageEntryVolume(group),
    };
  });
}

// 📅 Tagesbasierte Gruppierung (optional, derzeit nicht aktiv genutzt)
export function groupTradesByDay(trades) {
  if (!Array.isArray(trades)) return [];

  const dayMap = {};

  for (const trade of trades) {
    if (!trade.exitTime) continue;

    const date = new Date(trade.exitTime).toISOString().split("T")[0];
    if (!dayMap[date]) dayMap[date] = [];
    dayMap[date].push(trade);
  }

  return Object.entries(dayMap).map(([date, group]) => {
    const wins = group.filter((t) => t.pnl > 0);
    const pnlSum = group.reduce((sum, t) => sum + (t.pnl ?? 0), 0);
    const avgVolume =
      group.reduce((sum, t) => sum + (t.entryVolume ?? 0), 0) / group.length;

    return {
      date,
      count: group.length,
      winRate: (wins.length / group.length) * 100,
      netProfit: pnlSum,
      avgVolume,
    };
  });
}

// 🔍 Helferfunktion
function calculateAverageEntryVolume(trades) {
  const entryVolumes = trades.map((t) => t.volume ?? t.entryPrice * t.quantity);
  const sum = entryVolumes.reduce((a, b) => a + b, 0);
  return trades.length > 0 ? sum / trades.length : 0;
}

// 📅 Tagesfilter
export function filterTradesSince(trades, days = 1) {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  return trades.filter((t) => new Date(t.timestamp) >= cutoff);
}
