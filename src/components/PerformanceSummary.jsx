// ⬇️ IMPORTS & SETUP
import React, { useState, useEffect } from "react";
import { formatCurrency } from "@/utils/formatCurrency.js";
import { Pie, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";

import { tradeLogger } from "@/order/tradeLogger.js";
import {
  calculatePerformance,
  calculateMonthlyAverages,
  groupTradesByWeek,
  calculateDailySummary,
} from "@/order/performanceReport.js";

ChartJS.register(
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend
);

import dayjs from "dayjs";

// ⬇️ HAUPTKOMPONENTE
export default function PerformanceSummary({
  overallStats,
  dailySummary: propDaily,
  weeklySummary: propWeekly,
  monthlySummary: propMonthly,
  onSelectDate,
  onResetView,
  onResetLog,
}) {
  const [currency, setCurrency] = useState("EUR");
  const [timeframe, setTimeframe] = useState("");
  const [selectedDay, setSelectedDay] = useState("");
  const [selectedWeek, setSelectedWeek] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");
  const allTrades = tradeLogger.getLoggedTrades();
  const stats = overallStats ?? calculatePerformance(allTrades);
  const dailySummary = propDaily ?? calculateDailySummary(allTrades);
  const weeklySummary = propWeekly ?? groupTradesByWeek(allTrades);
  const monthlyAverages = propMonthly ?? calculateMonthlyAverages(allTrades);

  const TIMEFRAME_CONFIG = {
    day: {
      key: selectedDay,
      label: (val) => val,
      summary: dailySummary,
      filterFn: (t) =>
        dayjs(t.date ?? t.exitTime ?? t.timestamp).format("YYYY-MM-DD") ===
        selectedDay,
      labelPrefix: "",
    },
    week: {
      key: selectedWeek,
      label: (val) => `KW ${val}`,
      summary: weeklySummary,
      filterFn: (t) =>
        t.exitTime && dayjs(t.exitTime).isoWeek() === Number(selectedWeek),
      labelPrefix: "KW ",
    },
    month: {
      key: selectedMonth,
      label: (val) => val,
      summary: monthlyAverages,
      filterFn: (t) =>
        dayjs(t.exitTime ?? t.timestamp).format("YYYY-MM") === selectedMonth,
      labelPrefix: "",
    },
  };

  useEffect(() => {
    console.log("📆 selectedWeek:", selectedWeek);
    console.log("📊 weeklySummary:", weeklySummary);
    console.log("📊 monthlySummary:", monthlyAverages);

    if (timeframe === "day" && dailySummary.length === 1) {
      const onlyDay = String(dailySummary[0].week);
      console.log("✅ Nur einen Tag erkannt:", onlyDay);
      setSelectedWeek(onlyDay);
    }

    if (timeframe === "week" && weeklySummary.length === 1) {
      const onlyWeek = String(weeklySummary[0].week);
      console.log("✅ Nur eine Woche erkannt:", onlyWeek);
      setSelectedWeek(onlyWeek);
    }

    if (timeframe === "month" && monthlyAverages.length === 1) {
      const onlyMonth = String(monthlyAverages[0].month);
      console.log("✅ Nur ein Monat erkannt:", onlyMonth);
      setSelectedMonth(onlyMonth);
    }
  }, [
    timeframe,
    dailySummary,
    weeklySummary,
    monthlyAverages,
    selectedWeek,
    selectedMonth,
  ]);

  if (!stats || stats.totalTrades === 0)
    return <p>📭 Keine Daten vorhanden.</p>;

  // ⬇️ CHART-DATEN
  const getPieData = () => {
    let trades = [];

    if (timeframe === "day" && selectedDay) {
      trades = allTrades.filter(
        (t) =>
          dayjs(t.date ?? t.exitTime ?? t.timestamp).format("YYYY-MM-DD") ===
          selectedDay
      );
    } else if (timeframe === "week" && selectedWeek) {
      trades = allTrades.filter(
        (t) =>
          t.exitTime && dayjs(t.exitTime).isoWeek() === Number(selectedWeek)
      );
    } else if (timeframe === "month" && selectedMonth) {
      trades = allTrades.filter(
        (t) =>
          dayjs(t.exitTime ?? t.timestamp).format("YYYY-MM") === selectedMonth
      );
    }

    const buyCount = trades.filter((t) => t.type === "buy").length;
    const sellCount = trades.filter((t) => t.type === "sell").length;

    console.log("🔍 PieData - Filtered Trades:", { trades, selectedDay });

    return {
      labels: ["Buy", "Sell"],
      datasets: [
        {
          data: [buyCount, sellCount],
          backgroundColor: ["#4ade80", "#f87171"],
        },
      ],
    };
  };

  // ⬇️ EXPORT & RESET HANDLER
  // const handleReset = () => {
  //   if (confirm("Alle geloggten Trades löschen?")) {
  //     tradeLogger.clearLog();
  //     window.location.reload();
  //   }
  // };

  const handleExportJSON = () => {
    const data = tradeLogger.getLoggedTrades();
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `trades-${new Date().toISOString()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleExportCSV = () => {
    const trades = tradeLogger.getLoggedTrades();
    if (!trades.length) {
      alert("Keine Trades vorhanden.");
      return;
    }

    const headers = [
      "timestamp",
      "symbol",
      "type",
      "entryPrice",
      "exitPrice",
      "quantity",
      "entryVolume",
      "pnl",
      "status",
      "source",
      "feesPaid",
      "taxPaid",
      "grossPnl",
    ];

    const csvContent = [
      headers.join(","),
      ...trades.map((t) =>
        headers.map((h) => JSON.stringify(t[h] ?? "")).join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `trades-${new Date().toISOString()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  console.log({
    stats,
    dailySummary,
    weeklySummary,
    monthlyAverages,
    selectedDay,
    timeframe,
  });

  // ⬇️ RENDER
  return (
    <div className="performance-summary">
      <p className="title">📊 Bot-Performance</p>

      <div className="currency-selector">
        <label htmlFor="currency">Währung:</label>
        <select
          id="currency"
          value={currency}
          onChange={(e) => setCurrency(e.target.value)}>
          <option value="EUR">EUR (€)</option>
          <option value="USD">USD ($)</option>
          <option value="CHF">CHF (Fr.)</option>
        </select>
      </div>

      <p>Tage analysiert: {stats.analyzedDays ?? "?"}</p>
      <p>Tage mit Signal: {stats.signalDays ?? "0"}</p>
      <p>Abgeschlossene Trades: {stats.closedTrades}</p>
      <p>Gewinnrate: {stats.winRate.toFixed(1)}%</p>

      <hr />
      <p>
        <strong>Bruttogewinn:</strong>{" "}
        {formatCurrency(stats.grossProfit, currency)}
      </p>
      <p>
        <strong>Gebühren:</strong> {formatCurrency(stats.feesTotal, currency)}
      </p>
      <p>
        <strong>Steuern:</strong> {formatCurrency(stats.taxTotal, currency)}
      </p>
      <hr />
      <p>
        <strong>Netto-Gewinn:</strong>{" "}
        {formatCurrency(stats.totalProfit, currency)}
      </p>
      <p>
        <strong>Ø Einsatz:</strong> {formatCurrency(stats.avgVolume, currency)}
      </p>

      <div
        className="charts"
        style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
        {(timeframe === "day" && selectedDay) ||
        (timeframe === "week" && selectedWeek) ||
        (timeframe === "month" && selectedMonth) ? (
          <div style={{ flex: 1, minWidth: "250px", maxWidth: "300px" }}>
            <Pie data={getPieData()} />
          </div>
        ) : null}

        {timeframe && TIMEFRAME_CONFIG[timeframe].key && (
          <div style={{ flex: 1, minWidth: "250px", maxWidth: "300px" }}>
            <Bar
              data={{
                labels: [
                  TIMEFRAME_CONFIG[timeframe].label(
                    TIMEFRAME_CONFIG[timeframe].key
                  ),
                ],
                datasets: [
                  {
                    label:
                      timeframe === "month" ? "Ø Netto-Gewinn" : "Netto-Gewinn",
                    data: TIMEFRAME_CONFIG[timeframe].summary
                      .filter((item) =>
                        timeframe === "week"
                          ? String(item.week) === String(selectedWeek)
                          : item.date === selectedDay ||
                            item.month === selectedMonth
                      )
                      .map((item) =>
                        timeframe === "month" ? item.averageNet : item.netProfit
                      ),
                    backgroundColor: "#3b82f6",
                  },
                ],
              }}
              options={{
                plugins: { legend: { display: false } },
                scales: {
                  y: {
                    beginAtZero: true,
                    ticks: {
                      callback: (value) => formatCurrency(value, currency),
                    },
                  },
                },
              }}
            />
          </div>
        )}

        <div className="filter-buttons">
          <button
            onClick={() => {
              onResetView(); // ✅ reset Chart
              setTimeframe("day");
              setSelectedWeek("");
              setSelectedMonth("");
              if (dailySummary.length > 0) {
                const firstDay = dailySummary[0].date;
                setSelectedDay(firstDay);
                if (onSelectDate) {
                  onSelectDate({ date: firstDay, viewMode: "day" });
                }
              }
            }}
            className={timeframe === "day" ? "active" : ""}>
            Tag
          </button>

          <button
            onClick={() => {
              onResetView(); // ✅ reset Chart
              setTimeframe("week");
              setSelectedDay("");
              setSelectedMonth("");
              if (weeklySummary.length > 0) {
                const firstWeek = weeklySummary[0].week;
                setSelectedWeek(firstWeek);
              }
            }}
            className={timeframe === "week" ? "active" : ""}>
            Woche
          </button>

          <button
            onClick={() => {
              onResetView(); // ✅ reset Chart
              setTimeframe("month");
              setSelectedDay("");
              setSelectedWeek("");
              if (monthlyAverages.length > 0) {
                const firstMonth = monthlyAverages[0].month;
                setSelectedMonth(firstMonth);
              }
            }}
            className={timeframe === "month" ? "active" : ""}>
            Monat
          </button>

          <button onClick={handleExportJSON}>📤 JSON Export</button>
          <button onClick={handleExportCSV}>📄 CSV Export</button>
          <button onClick={onResetLog}>♻️ Reset Log</button>
        </div>

        {timeframe && TIMEFRAME_CONFIG[timeframe].summary.length > 0 && (
          <div className={`${timeframe}-selector`}>
            <label htmlFor={`selected-${timeframe}`}>
              📅 {timeframe}-Auswahl:
            </label>
            <select
              id={`selected-${timeframe}`}
              value={TIMEFRAME_CONFIG[timeframe].key}
              onChange={(e) => {
                const selected = e.target.value;

                if (timeframe === "day") {
                  setSelectedDay(selected);
                  if (onSelectDate) {
                    onSelectDate({ date: selected, viewMode: "day" });
                  }
                } else if (timeframe === "week") {
                  setSelectedWeek(selected);
                } else if (timeframe === "month") {
                  setSelectedMonth(selected);
                }
              }}>
              <option value="">Alle anzeigen</option>
              {TIMEFRAME_CONFIG[timeframe].summary.map((item) => {
                const value =
                  timeframe === "day"
                    ? item.date
                    : timeframe === "week"
                    ? item.week
                    : item.month;
                return (
                  <option key={value} value={value}>
                    {TIMEFRAME_CONFIG[timeframe].label(value)}
                  </option>
                );
              })}
            </select>
          </div>
        )}

        {timeframe && TIMEFRAME_CONFIG[timeframe].key && (
          <table className={`${timeframe}-summary`}>
            <thead>
              <tr>
                <th>
                  {timeframe === "day"
                    ? "Datum"
                    : timeframe === "week"
                    ? "Woche"
                    : "Monat"}
                </th>
                <th>Anzahl</th>
                <th>Ø Einsatz</th>
                <th>{timeframe === "month" ? "Ø Netto" : "Gewinnrate"}</th>
                {timeframe !== "month" && <th>Netto</th>}
              </tr>
            </thead>
            <tbody>
              {TIMEFRAME_CONFIG[timeframe].summary
                .filter((item) => {
                  const key =
                    timeframe === "day"
                      ? item.date
                      : timeframe === "week"
                      ? String(item.week)
                      : item.month;
                  return String(TIMEFRAME_CONFIG[timeframe].key) === key;
                })
                .map((item) => (
                  <tr key={item.date ?? item.week ?? item.month}>
                    <td>
                      {TIMEFRAME_CONFIG[timeframe].label(
                        item.date ?? item.week ?? item.month
                      )}
                    </td>
                    <td>{item.count}</td>
                    <td>{formatCurrency(item.avgVolume, currency)}</td>
                    <td>
                      {timeframe === "month"
                        ? formatCurrency(item.averageNet, currency)
                        : `${item.winRate.toFixed(1)}%`}
                    </td>
                    {timeframe !== "month" && (
                      <td>{formatCurrency(item.netProfit, currency)}</td>
                    )}
                  </tr>
                ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
