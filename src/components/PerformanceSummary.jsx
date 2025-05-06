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

  useEffect(() => {
    console.log("📆 selectedWeek:", selectedWeek);
    console.log("📊 weeklySummary:", weeklySummary);
    console.log("📊 monthlySummary:", monthlyAverages);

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
  }, [timeframe, weeklySummary, monthlyAverages, selectedWeek, selectedMonth]);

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
  const handleReset = () => {
    if (confirm("Alle geloggten Trades löschen?")) {
      tradeLogger.clearLog();
      window.location.reload();
    }
  };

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

  // const getMonthlyBarData = () => ({
  //   labels: monthlyAverages.map((m) => m.month),
  //   datasets: [
  //     {
  //       label: "Ø Netto-Gewinn",
  //       data: monthlyAverages.map((m) => m.averageNet),
  //       backgroundColor: "#3b82f6",
  //     },
  //   ],
  // });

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

        {timeframe === "day" && selectedDay && (
          <div style={{ flex: 1, minWidth: "250px", maxWidth: "300px" }}>
            <Bar
              data={{
                labels: [selectedDay],
                datasets: [
                  {
                    label: "Netto-Gewinn",
                    data: dailySummary
                      .filter((d) => d.date === selectedDay)
                      .map((d) => d.netProfit),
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

        {timeframe === "week" && selectedWeek && (
          <div style={{ flex: 1, minWidth: "250px", maxWidth: "300px" }}>
            <Bar
              data={{
                labels: [`KW ${selectedWeek}`],
                datasets: [
                  {
                    label: "Netto-Gewinn",
                    data: weeklySummary
                      .filter((w) => String(w.week) === String(selectedWeek))
                      .map((w) => w.netProfit),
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

        {timeframe === "month" && selectedMonth && (
          <div style={{ flex: 1, minWidth: "250px", maxWidth: "300px" }}>
            <Bar
              data={{
                labels: [selectedMonth],
                datasets: [
                  {
                    label: "Ø Netto-Gewinn",
                    data: monthlyAverages
                      .filter((m) => m.month === selectedMonth)
                      .map((m) => m.averageNet),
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
              setTimeframe("day");

              if (dailySummary.length > 0) {
                const firstDay = dailySummary[0].date;
                setSelectedDay(firstDay);
                console.log("📅 [Tag-Button] Auswahl gesetzt auf:", firstDay);
                if (onSelectDate) {
                  onSelectDate(firstDay);
                }
              }
            }}
            className={timeframe === "day" ? "active" : ""}>
            Tag
          </button>
          <button
            onClick={() => {
              setTimeframe("week");
              if (weeklySummary.length > 0) {
                const firstWeek = weeklySummary[0].week;
                setSelectedWeek(firstWeek);
                if (onSelectDate) {
                  onSelectDate(firstWeek);
                }
              }
            }}
            className={timeframe === "week" ? "active" : ""}>
            Woche
          </button>
          <button
            onClick={() => {
              setTimeframe("month");
              if (monthlyAverages.length > 0) {
                const firstMonth = monthlyAverages[0].month;
                setSelectedMonth(firstMonth);
                if (onSelectDate) {
                  onSelectDate(firstMonth);
                }
              }
            }}
            className={timeframe === "month" ? "active" : ""}>
            Monat
          </button>
          <button onClick={handleExportJSON}>📤 JSON Export</button>
          <button onClick={handleExportCSV}>📄 CSV Export</button>
          <button onClick={handleReset}>♻️ Reset Log</button>
        </div>

        {/* 📅 Tag-Auswahl-Dropdown */}
        {timeframe === "day" && dailySummary.length > 0 && (
          <div className="day-selector">
            <label htmlFor="selectedDay">📅 Tag auswählen:</label>
            <select
              id="selectedDay"
              value={selectedDay}
              onChange={(e) => {
                const selected = e.target.value;
                setSelectedDay(selected);
                console.log("📅 Tag gewählt:", selected);
                if (onSelectDate) {
                  onSelectDate({ date: selected, viewMode: "day" });
                }
              }}>
              {dailySummary.map((d) => (
                <option key={d.date} value={d.date}>
                  {d.date}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* 📅 Tagesauswertung */}
        {timeframe === "day" && selectedDay && (
          <>
            <table className="daily-summary">
              <thead>
                <tr>
                  <th>Datum</th>
                  <th>Anzahl</th>
                  <th>Ø Einsatz</th>
                  <th>Gewinnrate</th>
                  <th>Netto</th>
                </tr>
              </thead>
              <tbody>
                {dailySummary
                  .filter((d) => d.date === selectedDay)
                  .map((d) => (
                    <tr key={d.date}>
                      <td>{d.date}</td>
                      <td>{d.count}</td>
                      <td>{formatCurrency(d.avgVolume, currency)}</td>
                      <td>{d.winRate.toFixed(1)}%</td>
                      <td>{formatCurrency(d.netProfit, currency)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </>
        )}

        {/* 📈 Wöchentliche Auswertung */}
        {timeframe === "week" && (
          <>
            <div className="week-selector">
              <label htmlFor="selectedWeek">📅 Woche auswählen:</label>
              <select
                id="selectedWeek"
                value={selectedWeek}
                onChange={(e) => setSelectedWeek(e.target.value)}>
                <option value="">Alle Wochen anzeigen</option>
                {weeklySummary.map((w) => (
                  <option key={w.week} value={w.week}>
                    KW {w.week}
                  </option>
                ))}
              </select>
            </div>

            <table className="weekly-summary">
              <thead>
                <tr>
                  <th>Woche</th>
                  <th>Anzahl</th>
                  <th>Ø Einsatz</th>
                  <th>Gewinnrate</th>
                  <th>Netto</th>
                </tr>
              </thead>
              <tbody>
                {(selectedWeek
                  ? weeklySummary.filter(
                      (w) => String(w.week) === String(selectedWeek)
                    )
                  : weeklySummary
                ).map((w) => (
                  <tr key={w.week}>
                    <td>KW {w.week}</td>
                    <td>{w.count}</td>
                    <td>{formatCurrency(w.avgVolume, currency)}</td>
                    <td>{w.winRate.toFixed(1)}%</td>
                    <td>{formatCurrency(w.netProfit, currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        {timeframe === "month" && (
          <>
            <div className="month-selector">
              <label htmlFor="selectedMonth">📅 Monat auswählen:</label>
              <select
                id="selectedMonth"
                value={selectedMonth}
                onChange={(e) => {
                  const selected = e.target.value;
                  setSelectedMonth(selected);
                  if (onSelectDate) {
                    onSelectDate({ date: selected, viewMode: "month" });
                  }
                }}>
                <option value="">Alle Monate anzeigen</option>
                {monthlyAverages.map((m) => (
                  <option key={m.month} value={m.month}>
                    {m.month}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <h4>📆 Monatsdurchschnitt</h4>
              <table className="monthly-summary">
                <thead>
                  <tr>
                    <th>Monat</th>
                    <th>Anzahl</th>
                    <th>Ø Einsatz</th>
                    <th>Ø Netto</th>
                  </tr>
                </thead>
                <tbody>
                  {monthlyAverages.map((m) => (
                    <tr key={m.month}>
                      <td>{m.month}</td>
                      <td>{m.count}</td>
                      <td>{formatCurrency(m.avgVolume, currency)}</td>
                      <td>{formatCurrency(m.averageNet, currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
