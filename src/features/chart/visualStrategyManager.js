import {
  getGapFadeVisuals,
  injectSyntheticCandles,
} from "../../strategies/gapfade/chart/getGapFadeVisuals.js";

export const visualStrategyManager = {
  gapfade: {
    requiresPreviousDay: true,
    getChartVisuals: getGapFadeVisuals,
    injectSyntheticCandles,
  },
};
