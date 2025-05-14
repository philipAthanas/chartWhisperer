// performanceReport.js
// Berechnet Kennzahlen für Performanceübersicht (Tage, Wochen, Monate)
// → Gewinnrate, Netto-Gewinn, Ø Volumen, Win/Loss-Verhältnis usw.
// Wird von UI-Komponenten wie PerformanceSummary verwendet.

import { groupTradesByMonth } from "../utils/groupTradesByMonth.js";
import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek.js";
dayjs.extend(isoWeek);

// 📈 Hauptauswertung
export function calculatePerformance(trades) {
  // console.log("📥 calculatePerformance() input trades:", trades);
  if (!Array.isArray(trades) || trades.length === 0) {
    // console.warn("⚠️ Keine gültigen Trades zur Auswertung");
    return {
      analyzedDays: 0,
      signalDays: 0,
      signalDates: [],
      totalTrades: 0,
      closedTrades: 0,
      winRate: 0,
      avgWin: 0,
      avgLoss: 0,
      grossProfit: 0,
      feesTotal: 0,
      taxTotal: 0,
      totalProfit: 0,
      buyCount: 0,
      sellCount: 0,
      avgVolume: 0,
    };
  }

  const allDates = trades.map((t) => t.date).filter(Boolean);
  const uniqueDates = [...new Set(allDates)];

  const signalDateArray = trades
    .filter((t) => t.type !== "none")
    .map((t) => t.date)
    .filter(Boolean);

  const uniqueSignalDates = [...new Set(signalDateArray)];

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
    analyzedDays: uniqueDates.length,
    signalDays: uniqueSignalDates.length,
    signalDates: uniqueSignalDates, // 🆕 für die Anzeige in der UI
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

  const grouped = new Map();

  for (const trade of trades) {
    const date =
      trade.date ??
      dayjs(trade.exitTime || trade.timestamp).format("YYYY-MM-DD");

    if (!grouped.has(date)) {
      grouped.set(date, {
        date,
        count: 0,
        winCount: 0,
        volumeTotal: 0,
        netProfit: 0,
      });
    }

    const day = grouped.get(date);

    if (trade.type === "none") {
      // Kein echter Trade → nur Tag sichtbar machen
      continue;
    }

    // Echter Trade
    day.count += 1;
    day.volumeTotal +=
      trade.entryVolume ??
      (trade.entryPrice != null && trade.quantity != null
        ? trade.entryPrice * trade.quantity
        : 0);
    day.netProfit += trade.pnl ?? 0;
    if (trade.pnl > 0) {
      day.winCount += 1;
    }
  }

  return Array.from(grouped.values())
    .map((d) => ({
      date: d.date,
      count: d.count,
      winRate: d.count > 0 ? (d.winCount / d.count) * 100 : 0,
      avgVolume: d.count > 0 ? d.volumeTotal / d.count : 0,
      netProfit: d.netProfit,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

// 📆 Wochenübersicht
export function groupTradesByWeek(trades) {
  if (!Array.isArray(trades)) return [];

  // console.log("🧪 groupTradesByWeek INPUT:", trades);

  const weeklyMap = {};

  for (const trade of trades) {
    if (!trade.exitTime) {
      continue;
    }

    const weekNumber = dayjs(trade.exitTime).isoWeek();

    if (!weeklyMap[weekNumber]) weeklyMap[weekNumber] = [];
    weeklyMap[weekNumber].push(trade);
  }

  const result = Object.entries(weeklyMap).map(([week, group]) => {
    const wins = group.filter((t) => t.pnl > 0);
    const pnlSum = group.reduce((sum, t) => sum + (t.pnl ?? 0), 0);
    return {
      week: String(week),
      count: group.length,
      winRate: (wins.length / group.length) * 100,
      netProfit: pnlSum,
      avgVolume: calculateAverageEntryVolume(group),
    };
  });

  // console.log("✅ groupTradesByWeek RESULT:", result);
  return result.sort((a, b) => Number(a.week) - Number(b.week));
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
  const valid = trades.filter(
    (t) => t.type !== "none" && t.entryPrice != null && t.quantity != null
  );
  const entryVolumes = valid.map((t) => t.volume ?? t.entryPrice * t.quantity);
  const sum = entryVolumes.reduce((a, b) => a + b, 0);
  return valid.length > 0 ? sum / valid.length : 0;
}

// 📅 Tagesfilter
export function filterTradesSince(trades, days = 1) {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  return trades.filter((t) => new Date(t.exitTime ?? t.timestamp) >= cutoff);
}
