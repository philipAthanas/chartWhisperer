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
  const datasets = [
    createCourseDotsDataset(candles, symbol, interval),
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
