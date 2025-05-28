// createChartOptions.js
// Liefert konfigurierte ChartJS-Optionen inkl. Tooltip-Logik für Signale, SMA-Linien und Candle-Punkte.
// Wird von BasicChart.jsx verwendet, um Chart-Interaktionen zu ermöglichen (zB Signal-Klicks).

import {
  getSignalTooltipLabel,
  getSignalTooltipTitle,
} from "./signalTooltips.js";
import dayjs from "dayjs";

export function createChartOptions(
  setSelectedCandle,
  candles,
  viewMode = "day",
  annotations = [],
  selectedDate = null
) {
  const timeUnitMap = {
    day: "hour",
    week: "day",
    month: "day",
  };

  // 🔍 Nur Candles des gewählten Tages
  const filtered = selectedDate
    ? candles.filter((c) => c.time?.startsWith(selectedDate))
    : candles;

  const sortedCandles = [...filtered].sort((a, b) =>
    dayjs(a.time).diff(dayjs(b.time))
  );

  const minTime = sortedCandles?.[0]?.time
    ? dayjs(sortedCandles[0].time).toDate()
    : undefined;

  const maxTime = sortedCandles?.[sortedCandles.length - 1]?.time
    ? dayjs(sortedCandles[sortedCandles.length - 1].time).toDate()
    : undefined;

  return {
    onClick: (e, elements, chart) => {
      if (elements.length > 0) {
        const { datasetIndex, index } = elements[0];
        const dataset = chart.data.datasets[datasetIndex];
        const selected = candles[index];
        setSelectedCandle(selected);

        if (dataset.label === "Signale") {
          console.log("🛎️ Signal Punkt geklickt:", selected);
        } else if (dataset.label.includes("SMA")) {
          console.log("ℹ️ SMA Linie angeklickt:", dataset.label);
        } else {
          console.log("📈 Kurslinie Punkt angeklickt:", selected);
        }
      }
    },
    scales: {
      x: {
        type: "time",
        time: {
          unit: timeUnitMap[viewMode] || "hour",
          tooltipFormat: "dd.MM.yyyy HH:mm",
        },
        min: minTime,
        max: maxTime,
        ticks: { color: "#facc15" },
        title: {
          display: true,
          text: "Datum / Uhrzeit",
          color: "#facc15",
        },
      },
      y: {
        ticks: { color: "#facc15" },
      },
    },
    plugins: {
      tooltip: {
        mode: "nearest",
        intersect: false,
        callbacks: {
          label: function (context) {
            const point = context.raw;
            const value = context.parsed.y;
            return getSignalTooltipLabel(point, value);
          },
          title: function (context) {
            const raw = context?.[0]?.raw;
            const x = context?.[0]?.parsed?.x;
            if (context?.[0]?.dataset?.label === "Signale" && raw && x) {
              return getSignalTooltipTitle(x);
            }
            return null;
          },
        },
        bodyColor: "#facc15",
        titleColor: "#facc15",
      },
      legend: {
        labels: { color: "#facc15" },
      },
      annotation: {
        annotations,
      },
    },
  };
}
