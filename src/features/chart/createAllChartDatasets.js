import { visualStrategyManager } from "./visualStrategyManager.js";
import { createCourseDotsDataset } from "./createCourseDotsDataset.js";
import { createMovingAverageDataset } from "@/analysis/indicators/movingAverageCalculator.js";
import { signalDatasetForBuySell } from "./signalDatasetForBuySell.js";
import { signalDatasetForSimpleSignals } from "./signalDatasetForSimpleSignals.js";
import { createStopLossDataset } from "./createStopLossDataset.js";
import { createSmaCrossDebugDataset } from "./createSmaCrossDebugDataset.js";

/**
 * Bündelt alle ChartJS-Datasets basierend auf den Candle-Daten und aktiven Strategien.
 */
export function createAllChartDatasets(
  candles,
  activeSignalsMarkers,
  symbol,
  interval,
  config
) {
  const regularCandles = candles.filter((c) => !c.isSynthetic);
  const syntheticCandles = candles.filter((c) => c.isSynthetic);

  const datasets = [
    createCourseDotsDataset(regularCandles, symbol, interval),
    // 🆕 Zusätzlicher Dataset für synthetische Candle
    {
      label: "📍 Vortagsschluss",
      data: syntheticCandles.map((c) => ({ x: c.time, y: c.close })),
      borderColor: "gray",
      backgroundColor: "rgba(128,128,128,0.3)",
      borderDash: [6, 4],
      radius: 4,
      pointStyle: "cross",
      showLine: false,
      parsing: false,
    },
    signalDatasetForBuySell(candles, activeSignalsMarkers),
    signalDatasetForSimpleSignals(candles), // ✅ nur candles
    createSmaCrossDebugDataset(candles),
    createStopLossDataset(candles),
    ...config.movingAverages.map((ma) =>
      createMovingAverageDataset(candles, ma.value, ma.label)
    ),
  ];
  // 👇 Spezialfall: Strategie-basierte Visualisierung
  (config?.activeStrategies ?? []).forEach((strategy) => {
    if (visualStrategyManager[strategy]) {
      datasets.push(
        ...visualStrategyManager[strategy].getChartVisuals(candles)
      );
    }
  });

  return datasets;
}
