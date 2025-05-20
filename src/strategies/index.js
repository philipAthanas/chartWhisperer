// Gap-Fade Strategie-Modul
import gapFadeMeta from "./gapFade/gapFadeMeta.js";
import gapFadeConfig from "./gapFade/gapFadeConfig.js";
import simulateGapFadeStrategy from "./gapFade/simulateGapFadeStrategy.js";
import getGapFadeVisuals from "./gapFade/getGapFadeVisuals.js";

export const gapFadeStrategy = {
  id: "gapfade",
  meta: gapFadeMeta,
  configDefaults: gapFadeConfig,
  simulate: simulateGapFadeStrategy,
  getChartVisuals: getGapFadeVisuals,
};

export const STRATEGY_REGISTRY = {
  gapfade: gapFadeStrategy,
};

export function getStrategyById(id) {
  return STRATEGY_REGISTRY[id] || null;
}

export function getAllStrategyIds() {
  return Object.keys(STRATEGY_REGISTRY);
}
