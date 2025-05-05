// ⬇️ IMPORTS & SETUP
import React, { useState } from "react";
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

// ⬇️ HAUPTKOMPONENTE
export default function PerformanceSummary({
  overallStats,
  dailySummary: propDaily,
  weeklySummary: propWeekly,
  monthlySummary: propMonthly,
  onSelectDate,
}) {
  const [currency, setCurrency] = useState("EUR");
  const [daysFilter, setDaysFilter] = useState("");
  const [selectedDay, setSelectedDay] = useState("");

  const allTrades = tradeLogger.getLoggedTrades();
  const stats = overallStats ?? calculatePerformance(allTrades);
  const dailySummary = propDaily ?? calculateDailySummary(allTrades);
  const weeklySummary = propWeekly ?? groupTradesByWeek(allTrades);
  const monthlyAverages = propMonthly ?? calculateMonthlyAverages(allTrades);

  if (!stats || stats.totalTrades === 0)
    return <p>📭 Keine Daten vorhanden.</p>;

  // ⬇️ CHART-DATEN
  const pieData = {
    labels: ["Buy", "Sell"],
    datasets: [
      {
        data: [stats.buyCount, stats.sellCount],
        backgroundColor: ["#4ade80", "#f87171"],
      },
    ],
  };

  const barData = {
    labels: ["Avg Win", "Avg Loss", "Net Profit"],
    datasets: [
      {
        label: "Profit",
        data: [stats.avgWin, stats.avgLoss, stats.totalProfit],
        backgroundColor: ["#22c55e", "#ef4444", "#3b82f6"],
      },
    ],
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
    daysFilter,
  });

  // ⬇️ RENDER
  return (
    <div className="performance-summary">
      <h3 className="title">📊 Bot-Performance</h3>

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

      <div className="charts">
        <div style={{ width: "250px" }}>
          <Pie data={pieData} />
        </div>
        <div style={{ width: "300px" }}>
          <Bar data={barData} />
        </div>
      </div>

      <div className="filter-buttons">
        <button
          onClick={() => {
            setDaysFilter("day");

            if (dailySummary.length > 0) {
              const firstDay = dailySummary[0].date;
              setSelectedDay(firstDay);
              console.log("📅 [Tag-Button] Auswahl gesetzt auf:", firstDay);
              if (onSelectDate) {
                onSelectDate(firstDay);
              }
            }
          }}
          className={daysFilter === "day" ? "active" : ""}>
          Tag
        </button>
        <button
          onClick={() => setDaysFilter("week")}
          className={daysFilter === "week" ? "active" : ""}>
          Woche
        </button>
        <button
          onClick={() => setDaysFilter("month")}
          className={daysFilter === "month" ? "active" : ""}>
          Monat
        </button>
        <button onClick={handleExportJSON}>📤 JSON Export</button>
        <button onClick={handleExportCSV}>📄 CSV Export</button>
        <button onClick={handleReset}>♻️ Reset Log</button>
      </div>

      {/* 📅 Tag-Auswahl-Dropdown */}
      {daysFilter === "day" && dailySummary.length > 0 && (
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
                onSelectDate(selected);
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
      {daysFilter === "day" && selectedDay && (
        <>
          <h4>📅 Tagesauswertung</h4>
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
      {daysFilter === "week" && (
        <>
          <h4>📈 Wöchentliche Auswertung</h4>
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
              {weeklySummary.map((w) => (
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

      {/* 📆 Monatsdurchschnitt */}
      {daysFilter === "month" && (
        <>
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
        </>
      )}
    </div>
  );
}
