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
  activeStrategies,
  symbol,
  interval,
  config
) {
  return [
    createCourseDotsDataset(candles, symbol, interval),
    signalDatasetForBuySell(candles, activeStrategies),
    signalDatasetForSimpleSignals(candles, activeStrategies),
    createSmaCrossDebugDataset(candles),
    createStopLossDataset(candles),
    ...config.movingAverages.map((ma) =>
      createMovingAverageDataset(candles, ma.value, ma.label)
    ),
  ];
}
