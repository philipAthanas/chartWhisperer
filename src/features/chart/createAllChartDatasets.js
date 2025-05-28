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
  config,
  selectedDate // ✅ neu: z.B. "2025-05-10"
) {
  const dayFilteredCandles = candles.filter((c) =>
    c.time.startsWith(selectedDate)
  );

  const regularCandles = dayFilteredCandles.filter((c) => !c.isSynthetic);
  const syntheticCandles = dayFilteredCandles.filter((c) => c.isSynthetic);

  const datasets = [
    createCourseDotsDataset(regularCandles, symbol, interval),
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
    signalDatasetForBuySell(dayFilteredCandles, activeSignalsMarkers),
    signalDatasetForSimpleSignals(dayFilteredCandles),
    createSmaCrossDebugDataset(dayFilteredCandles),
    createStopLossDataset(dayFilteredCandles),
    ...config.movingAverages.map((ma) =>
      createMovingAverageDataset(dayFilteredCandles, ma.value, ma.label)
    ),
  ];

  (config?.activeStrategies ?? []).forEach((strategy) => {
    if (visualStrategyManager[strategy]) {
      datasets.push(
        ...visualStrategyManager[strategy].getChartVisuals(dayFilteredCandles)
      );
    }
  });

  return datasets;
}
