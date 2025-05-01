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
  filterTradesSince,
  calculatePerformance,
  calculateMonthlyAverages,
  groupTradesByWeek,
} from "@/order/performanceReport.js";

ChartJS.register(
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend
);

export default function PerformanceSummary() {
  const [daysFilter, setDaysFilter] = useState(7);
  const [currency, setCurrency] = useState("EUR");

  const allTrades = tradeLogger.getLoggedTrades();
  const trades = filterTradesSince(allTrades, daysFilter);
  const stats = calculatePerformance(trades);
  const monthlyAverages = calculateMonthlyAverages(allTrades);
  const weeklySummary = groupTradesByWeek(allTrades);

  if (!stats || stats.totalTrades === 0)
    return <p>📭 Keine Daten vorhanden.</p>;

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

      <p>Trades insgesamt: {stats.totalTrades}</p>
      <p>Abgeschlossene Trades: {stats.closedTrades}</p>
      <p>Gewinnrate: {stats.winRate.toFixed(1)}%</p>

      <hr />
      <p>
        <strong>Bruttogewinn:</strong>{" "}
        {formatCurrency(stats.grossProfit, currency)}
      </p>
      <p>
        <strong>Gebühren (alle Trades):</strong>{" "}
        {formatCurrency(stats.feesTotal, currency)}
      </p>
      <p>
        <strong>Steuern (nur Gewinne):</strong>{" "}
        {formatCurrency(stats.taxTotal, currency)}
      </p>
      <hr />
      <p>
        <strong>Netto-Gewinn:</strong>{" "}
        {formatCurrency(stats.totalProfit, currency)}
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
          onClick={() => setDaysFilter(1)}
          className={daysFilter === 1 ? "active" : ""}>
          Heute
        </button>
        <button
          onClick={() => setDaysFilter(7)}
          className={daysFilter === 7 ? "active" : ""}>
          7 Tage
        </button>
        <button onClick={handleExportJSON}>📤 JSON Export</button>
        <button onClick={handleReset}>♻️ Reset Log</button>
      </div>

      <h4>📆 Monatsdurchschnitt</h4>
      <table className="monthly-summary">
        <thead>
          <tr>
            <th>Monat</th>
            <th>Ø Netto</th>
            <th>Anzahl Trades</th>
          </tr>
        </thead>
        <tbody>
          {monthlyAverages.map((m, i) => (
            <tr key={i}>
              <td>{m.month}</td>
              <td>{formatCurrency(m.averageNet, currency)}</td>
              <td>{m.count}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h4>📈 Wöchentliche Auswertung</h4>
      <table className="weekly-summary">
        <thead>
          <tr>
            <th>Woche</th>
            <th>Trades</th>
            <th>Gewinnrate</th>
            <th>Netto</th>
          </tr>
        </thead>
        <tbody>
          {weeklySummary.map((w, i) => (
            <tr key={i}>
              <td>KW {w.week}</td>
              <td>{w.count}</td>
              <td>{w.winRate.toFixed(1)}%</td>
              <td>{formatCurrency(w.netProfit, currency)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
