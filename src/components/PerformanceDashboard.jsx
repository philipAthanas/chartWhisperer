// 📋 Zentrale UI-Komponente zur Darstellung der Trade-Performance
// Ermöglicht Filterung nach Tag/Woche/Monat, steuert <PerformanceCharts />
// Bietet JSON/CSV-Export und Reset-Optionen für das Trade-Log.

import React, { useState } from "react";
import PerformanceCharts from "./PerformanceCharts";
import { ExportDropdown } from "./ExportDropdown.jsx";

export default function PerformanceSummary({
  onSelectDate,
  onResetView,
  onResetLog,
  executedTrades = [],
}) {
  const allTradeDays = Array.from(
    new Set(
      executedTrades
        .map((t) => t.timestamp)
        .filter(Boolean)
        .map((ts) => ts.split("T")[0])
    )
  );
  const defaultDay = allTradeDays.at(-1) || "";

  const [currency, setCurrency] = useState("EUR");
  const [timeframe, setTimeframe] = useState("day");
  const [selectedDay, setSelectedDay] = useState(defaultDay);
  const [selectedWeek, setSelectedWeek] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");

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

        <button onClick={onResetLog}>♻️ Reset Log</button>

        <ExportDropdown trades={executedTrades} />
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
        tradeDays={allTradeDays}
        trades={executedTrades}
      />
    </div>
  );
}
