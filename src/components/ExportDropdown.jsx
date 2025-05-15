import React from "react";
import { exportToCSV } from "@/utils/exportUtils.js";
import { tradeLogger } from "@/core/tradeLogger.js";

function downloadJSON(data, filename) {
  if (!data?.length) {
    alert("⚠️ Keine Daten vorhanden.");
    return;
  }

  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function ExportDropdown({ analyzedCandles }) {
  const handleSelection = (e) => {
    const option = e.target.value;

    switch (option) {
      case "signals-csv":
        exportToCSV(analyzedCandles, "signals-export.csv");
        break;
      case "signals-json":
        downloadJSON(analyzedCandles, "signals-export.json");
        break;
      case "trades-csv":
        exportToCSV(tradeLogger.getLoggedTrades(), "trades-export.csv");
        break;
      case "trades-json":
        downloadJSON(tradeLogger.getLoggedTrades(), "trades-export.json");
        break;
      default:
        break;
    }

    e.target.selectedIndex = 0;
  };

  return (
    <div className="export-dropdown">
      <select onChange={handleSelection}>
        <option value="">📤 Exportieren als...</option>
        <option value="signals-csv">📄 CSV – Signale</option>
        <option value="signals-json">🧾 JSON – Signale</option>
        <option value="trades-csv">📄 CSV – Trades</option>
        <option value="trades-json">🧾 JSON – Trades</option>
      </select>
    </div>
  );
}
