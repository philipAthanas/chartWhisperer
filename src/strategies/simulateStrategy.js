// 📦 Generisches Modul zur Simulationsausführung einer registrierten Strategie
// Nutzt STRATEGY_REGISTRY zur Identifikation und Anwendung

import { STRATEGY_REGISTRY } from "./index.js";

/**
 * Führt die Simulation für eine gegebene Strategie durch.
 *
 * @param {string} strategyId - z.B. "gapfade"
 * @param {string} symbol - z.B. "SPY"
 * @param {Array<Object>} candles - Candle-Daten mit OHLCV
 * @param {Object} configOverrides - optionale Einstellungen, die Standard-Config überschreiben
 * @returns {Object} - { trades, analyzed, signals, meta, strategyId }
 */
export async function simulateStrategy(
  strategyId,
  symbol,
  candles,
  configOverrides = {}
) {
  const strategy = STRATEGY_REGISTRY[strategyId];
  if (!strategy || typeof strategy.simulate !== "function") {
    throw new Error(
      `❌ Strategie "${strategyId}" nicht gefunden oder ungültig.`
    );
  }

  if (!Array.isArray(candles) || candles.length === 0) {
    throw new Error("❌ Ungültige Candle-Daten für die Simulation.");
  }

  // 📅 Extrahiere das Datum aus der ersten Candle
  const dateStr =
    typeof candles[0]?.time === "string"
      ? candles[0].time.split("T")[0]
      : "1970-01-01";

  const config = {
    ...strategy.configDefaults,
    ...configOverrides,
  };

  const result = await strategy.simulate({
    symbol,
    candles,
    config,
    date: dateStr, // ✅ Übergabe des Datums an Strategie
  });

  return {
    ...result,
    strategyId,
    meta: strategy.meta,
  };
}
