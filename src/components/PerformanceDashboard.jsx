// 📋 Zentrale UI-Komponente zur Darstellung der Trade-Performance
// Ermöglicht Filterung nach Tag/Woche/Monat, steuert <PerformanceCharts />
// Bietet JSON/CSV-Export und Reset-Optionen für das Trade-Log.

import React, { useState } from "react";
import { tradeLogger } from "@/order/tradeLogger";
import PerformanceCharts from "./PerformanceCharts";

export default function PerformanceSummary({
  onSelectDate,
  onResetView,
  onResetLog,
  testedDates = [],
}) {
  const [currency, setCurrency] = useState("EUR");
  const [timeframe, setTimeframe] = useState("");
  const [selectedDay, setSelectedDay] = useState("");
  const [selectedWeek, setSelectedWeek] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");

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

  return (
    <div className="performance-summary">
      <p className="title">📊 Bot-Performance</p>

      <div className="filter-buttons">
        <button
          onClick={() => {
            onResetView();
            setTimeframe("day");
            setSelectedWeek("");
            setSelectedMonth("");
          }}
          className={timeframe === "day" ? "active" : ""}>
          Tag
        </button>

        <button
          onClick={() => {
            onResetView();
            setTimeframe("week");
            setSelectedDay("");
            setSelectedMonth("");
          }}
          className={timeframe === "week" ? "active" : ""}>
          Woche
        </button>

        <button
          onClick={() => {
            onResetView();
            setTimeframe("month");
            setSelectedDay("");
            setSelectedWeek("");
          }}
          className={timeframe === "month" ? "active" : ""}>
          Monat
        </button>

        <button onClick={handleExportJSON}>📤 JSON Export</button>
        <button onClick={handleExportCSV}>📄 CSV Export</button>
        <button onClick={onResetLog}>♻️ Reset Log</button>
      </div>

      <PerformanceCharts
        timeframe={timeframe}
        selectedDay={selectedDay}
        selectedWeek={selectedWeek}
        selectedMonth={selectedMonth}
        setSelectedDay={setSelectedDay}
        setSelectedWeek={setSelectedWeek}
        setSelectedMonth={setSelectedMonth}
        currency={currency}
        setCurrency={setCurrency}
        onSelectDate={onSelectDate}
        testedDates={testedDates}
      />
    </div>
  );
}
