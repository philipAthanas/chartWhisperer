import React from "react";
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

import { calculatePerformance } from "@/order/performanceReport.js";
import { tradeLogger } from "@/order/tradeLogger.js";

ChartJS.register(
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend
);

export default function PerformanceSummary() {
  const trades = tradeLogger.getLoggedTrades();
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
    </div>
  );
}
