import React, { useState } from "react";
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
  const [daysFilter, setDaysFilter] = useState(7); // default: letzte 7 Tage
  const allTrades = tradeLogger.getLoggedTrades();
  const trades = filterTradesSince(allTrades, daysFilter);
  const stats = calculatePerformance(trades);

  if (!stats) return <p>Keine Daten vorhanden.</p>;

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
    labels: ["Avg Win", "Avg Loss", "Total Profit"],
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
      window.location.reload(); // einfach neu laden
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
      <p>Trades insgesamt: {stats.totalTrades}</p>
      <p>Abgeschlossene Trades: {stats.closedTrades}</p>
      <p>Gewinnrate: {stats.winRate.toFixed(1)}%</p>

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
    </div>
  );
}
