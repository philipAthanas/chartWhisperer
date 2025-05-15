import { tradeLogger } from "@/core/tradeLogger.js";

/**
 * CSV-Export mit automatischer Format-Erkennung (Trade-Log oder Signal-Daten)
 */
export function exportToCSV(data = [], filename = "export.csv") {
  if (!Array.isArray(data) || data.length === 0) {
    alert("⚠️ Keine Daten zum Exportieren.");
    return;
  }

  const isTradeLog =
    "entryPrice" in data[0] || "exitPrice" in data[0] || "pnl" in data[0];

  const headers = isTradeLog
    ? [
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
      ]
    : [
        "time",
        "open",
        "high",
        "low",
        "close",
        "volume",
        "rsi",
        "sma10",
        "sma20",
        "signal",
        "sources",
      ];

  const csvContent = [
    headers.join(","),
    ...data.map((row) =>
      headers
        .map((key) => {
          const val = row[key];
          if (Array.isArray(val)) return `"${val.join(";")}"`;
          if (val == null) return "";
          return JSON.stringify(val);
        })
        .join(",")
    ),
  ].join("\n");

  const blob = new Blob([csvContent], {
    type: "text/csv;charset=utf-8;",
  });
  triggerDownload(blob, filename);
}

/**
 * Export analyzedCandles (Signals) als CSV
 */
export function exportSignalsCSV(analyzedCandles = []) {
  const data =
    analyzedCandles.length > 0
      ? analyzedCandles
      : tradeLogger.getLoggedTrades();

  exportToCSV(data, `signals-${new Date().toISOString()}.csv`);
}

/**
 * Export analyzedCandles (Signals) als JSON
 */
export function exportSignalsJSON(analyzedCandles = []) {
  const data =
    analyzedCandles.length > 0
      ? analyzedCandles
      : tradeLogger.getLoggedTrades();

  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });

  triggerDownload(blob, `signals-${new Date().toISOString()}.json`);
}

/**
 * Export TradeLogger-Trades als CSV
 */
export function exportTradesCSV() {
  const trades = tradeLogger.getLoggedTrades();
  exportToCSV(trades, `trades-${new Date().toISOString()}.csv`);
}

/**
 * Export TradeLogger-Trades als JSON
 */
export function exportTradesJSON() {
  const trades = tradeLogger.getLoggedTrades();
  const blob = new Blob([JSON.stringify(trades, null, 2)], {
    type: "application/json",
  });
  triggerDownload(blob, `trades-${new Date().toISOString()}.json`);
}

/**
 * Generischer Download-Trigger
 */
function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
