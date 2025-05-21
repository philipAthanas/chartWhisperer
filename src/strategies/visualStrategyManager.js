import {
  getGapFadeVisuals,
  injectSyntheticCandles,
} from "@/strategies/gapfade/chart/getGapFadeVisuals.js";

export const visualStrategyManager = {
  gapfade: {
    type: "strategy",
    requiresPreviousDay: true,
    getChartVisuals: getGapFadeVisuals,
    injectSyntheticCandles,
  },
  // bald: slapBack, squeeze, momoCombo …
};

export function getVisualsForStrategy(strategyName, candles) {
  const strategy = visualStrategyManager[strategyName.toLowerCase()];
  if (!strategy || !strategy.getChartVisuals) {
    console.warn(`⚠️ Keine Visuals für Strategie: ${strategyName}`);
    return { datasets: [], annotations: [] };
  }
  return strategy.getChartVisuals(candles);
}
