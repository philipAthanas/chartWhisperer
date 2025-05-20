// 📦 Generisches Modul zur Simulationsausführung einer registrierten Strategie
// Nutzt STRATEGY_REGISTRY zur Identifikation und Anwendung

import { STRATEGY_REGISTRY } from "./strategyRegistry.js";

/**
 * Führt die Simulation für eine gegebene Strategie durch.
 *
 * @param {string} strategyId - z.B. "gapfade"
 * @param {string} symbol - z.B. "SPY"
 * @param {Array<Object>} candles - Candle-Daten mit OHLCV
 * @param {Object} configOverrides - optionale Einstellungen, die Standard-Config überschreiben
 * @returns {Object} - { trades, analyzed, signals, meta }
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

  const config = {
    ...strategy.configDefaults,
    ...configOverrides,
  };

  const result = await strategy.simulate({ symbol, candles, config });

  return {
    ...result,
    strategyId,
    meta: strategy.meta,
  };
}
