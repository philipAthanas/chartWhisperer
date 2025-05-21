// Gap-Fade Strategie-Modul

import { simulateGapFadeStrategy } from "./gapFade/simulateGapFadeStrategy.js";
import { gapFadeConfig } from "./gapFade/config/gapFadeConfig.js";
import { gapFadeMeta } from "./gapFade/config/gapFadeMeta.js";
import { getGapFadeVisuals } from "./gapFade/chart/getGapFadeVisuals.js";

export const gapFadeStrategy = {
  gapfade: {
    id: "gapfade",
    label: "Gap-Fade Strategie",
    simulate: simulateGapFadeStrategy,
    configDefaults: gapFadeConfig.gapFade,
    meta: gapFadeMeta,
    getChartVisuals: getGapFadeVisuals,
  },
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
