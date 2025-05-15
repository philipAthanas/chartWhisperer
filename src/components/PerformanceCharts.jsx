// 📈 Visualisiert und berechnet Performance-Auswertungen (Tag/Woche/Monat).
// Nutzt geloggte Trades, gruppiert sie und zeigt Kennzahlen & Charts (Pie/Bar) an.
// Wird von <PerformanceSummary /> aufgerufen, um Nutzer-Feedback zu geben.

import React, { useMemo, useEffect } from "react";
import {
  calculatePerformance,
  calculateDailySummary,
  groupTradesByWeek,
  calculateMonthlyAverages,
} from "@/core/performanceReport";
import { Pie, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
} from "chart.js";
import dayjs from "dayjs";
import { formatCurrency } from "@/utils/formatCurrency";

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip);

export default function PerformanceCharts({
  timeframe,
  selectedDay,
  selectedWeek,
  selectedMonth,
  setSelectedDay,
  setSelectedWeek,
  setSelectedMonth,
  currency,
  setCurrency,
  onSelectDate,
  testedDates = [],
  analyzedCandles = [],
}) {
  const allTrades = useMemo(() => {
    return analyzedCandles.filter(
      (t) =>
        t.timestamp &&
        typeof t.timestamp === "string" &&
        dayjs(t.timestamp).isValid()
    );
  }, [analyzedCandles]);
  console.log("✅ Verwendete Trades für Performance:", allTrades);

  const dailySummary = useMemo(
    () => calculateDailySummary(allTrades),
    [allTrades]
  );
  const weeklySummary = useMemo(
    () => groupTradesByWeek(allTrades),
    [allTrades]
  );
  const monthlySummary = useMemo(
    () => calculateMonthlyAverages(allTrades),
    [allTrades]
  );

  useEffect(() => {
    if (!timeframe) return;

    if (timeframe === "day" && !selectedDay && dailySummary.length > 0) {
      setSelectedDay(dailySummary[0].date);
    }

    if (timeframe === "week" && !selectedWeek && weeklySummary.length > 0) {
      setSelectedWeek(String(weeklySummary[0].week));
    }

    if (timeframe === "month" && !selectedMonth && monthlySummary.length > 0) {
      setSelectedMonth(monthlySummary[0].month);
    }
  }, [
    timeframe,
    selectedDay,
    selectedWeek,
    selectedMonth,
    dailySummary,
    weeklySummary,
    monthlySummary,
    setSelectedDay,
    setSelectedWeek,
    setSelectedMonth,
  ]);

  const stats = useMemo(() => {
    let filtered = [];

    if (timeframe === "day" && selectedDay) {
      filtered = allTrades.filter(
        (t) =>
          dayjs(t.exitTime ?? t.timestamp).format("YYYY-MM-DD") === selectedDay
      );
    } else if (timeframe === "week" && selectedWeek) {
      filtered = allTrades.filter(
        (t) =>
          t.exitTime && dayjs(t.exitTime).isoWeek() === Number(selectedWeek)
      );
    } else if (timeframe === "month" && selectedMonth) {
      filtered = allTrades.filter(
        (t) =>
          dayjs(t.exitTime ?? t.timestamp).format("YYYY-MM") === selectedMonth
      );
    }

    // console.log("📊 [Performance] Gefilterte Trades:", filtered);
    return calculatePerformance(filtered);
  }, [allTrades, timeframe, selectedDay, selectedWeek, selectedMonth]);

  const getPieData = () => {
    let trades = [];

    if (timeframe === "day" && selectedDay) {
      trades = allTrades.filter(
        (t) =>
          dayjs(t.exitTime ?? t.timestamp).format("YYYY-MM-DD") === selectedDay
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

    return {
      labels: ["Buy", "Sell"],
      datasets: [
        {
          data: [
            trades.filter((t) => t.type === "buy").length,
            trades.filter((t) => t.type === "sell").length,
          ],
          backgroundColor: ["#4ade80", "#f87171"],
        },
      ],
    };
  };

  const summaryMap = {
    day: {
      summary: testedDates.map((d) => ({ date: d })), // 🆕 override nur für Tage
      key: selectedDay,
      label: (val) => val,
      setKey: setSelectedDay,
    },
    week: {
      summary: weeklySummary,
      key: selectedWeek,
      label: (val) => `KW ${val}`,
      setKey: setSelectedWeek,
    },
    month: {
      summary: monthlySummary,
      key: selectedMonth,
      label: (val) => val,
      setKey: setSelectedMonth,
    },
  };

  const current = summaryMap[timeframe];
  if (!timeframe || !current || !current.summary.length) {
    return <p>📭 Keine Daten vorhanden oder kein Zeitraum ausgewählt.</p>;
  }

  return (
    <>
      <div className={`${timeframe}-selector`}>
        <label htmlFor={`select-${timeframe}`}>📅 Auswahl:</label>
        <select
          id={`select-${timeframe}`}
          value={current.key}
          onChange={(e) => {
            const selected = e.target.value;
            current.setKey(selected);
            if (timeframe === "day" && onSelectDate) {
              onSelectDate({ date: selected, viewMode: "day" });
            }
          }}>
          <option value="">Alle anzeigen</option>
          {timeframe === "day"
            ? testedDates.map((date) => (
                <option key={date} value={date}>
                  {date}
                </option>
              ))
            : current.summary.map((item) => {
                const value = item.date ?? item.week ?? item.month;
                return (
                  <option key={value} value={value}>
                    {current.label(value)}
                  </option>
                );
              })}
        </select>
      </div>

      {stats && (
        <>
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
          <p>
            Tage mit Signal: {stats.signalDays} (
            {stats.signalDates.map((d) => dayjs(d).format("MM-DD")).join(", ")})
          </p>
          <p>Abgeschlossene Trades: {stats.closedTrades}</p>
          <p>Gewinnrate: {stats.winRate.toFixed(1)}%</p>

          <hr />
          <p>
            <strong>Bruttogewinn:</strong>{" "}
            {formatCurrency(stats.grossProfit, currency)}
          </p>
          <p>
            <strong>Gebühren:</strong>{" "}
            {formatCurrency(stats.feesTotal, currency)}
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
            <strong>Ø Einsatz:</strong>{" "}
            {formatCurrency(stats.avgVolume, currency)}
          </p>

          <div
            className="charts"
            style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: "250px", maxWidth: "300px" }}>
              <Pie data={getPieData()} />
            </div>
            <div style={{ flex: 1, minWidth: "250px", maxWidth: "300px" }}>
              <Bar
                data={{
                  labels: [current.label(current.key)],
                  datasets: [
                    {
                      label:
                        timeframe === "month"
                          ? "Ø Netto-Gewinn"
                          : "Netto-Gewinn",
                      data: current.summary
                        .filter((item) =>
                          timeframe === "week"
                            ? String(item.week) === String(selectedWeek)
                            : item.date === selectedDay ||
                              item.month === selectedMonth
                        )
                        .map((item) =>
                          timeframe === "month"
                            ? item.averageNet
                            : item.netProfit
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
          </div>
        </>
      )}
    </>
  );
}
