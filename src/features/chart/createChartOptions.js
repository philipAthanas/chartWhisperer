// createChartOptions.js
// Liefert konfigurierte ChartJS-Optionen inkl. Tooltip-Logik für Signale, SMA-Linien und Candle-Punkte.
// Wird von BasicChart.jsx verwendet, um Chart-Interaktionen zu ermöglichen (zB Signal-Klicks).

export function createChartOptions(
  setSelectedCandle,
  candles,
  viewMode = "day"
) {
  const timeUnitMap = {
    day: "hour",
    week: "day",
    month: "day",
  };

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
            const datasetLabel = context.dataset.label;
            const point = context.raw;
            if (datasetLabel === "Signale" && point && point.signal) {
              const value = context.parsed.y;
              return [
                point.signal === "Buy" ? "🟢 Kaufsignal" : "🔴 Verkaufssignal",
                `Kurs: ${value.toFixed(2)} $`,
              ].filter(Boolean);
            }
            return null;
          },
          title: function (context) {
            if (context[0].dataset.label === "Signale" && context[0].raw) {
              const date = context[0].parsed.x;
              return new Date(date).toLocaleString("de-DE", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              });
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
    },
  };
}
