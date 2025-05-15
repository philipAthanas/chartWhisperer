import { createGapFadeDataset } from "@/strategies/gapfade/chart/createGapFadeDataset.js";
import { getGapFadeAnnotations } from "@/strategies/gapfade/chart/getGapFadeAnnotations.js";

export const visualStrategyManager = {
  gapfade: {
    getChartVisuals: (candles) => ({
      datasets: createGapFadeDataset(candles),
      annotations: getGapFadeAnnotations(candles),
    }),
    requiresPreviousDay: true,
  },
  // Weitere Strategien folgen hier mit gleicher Struktur
};
