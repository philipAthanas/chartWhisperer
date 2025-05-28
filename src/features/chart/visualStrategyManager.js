import {
  getGapFadeVisuals,
  injectSyntheticCandles,
} from "../../strategies/gapFade/chart/getGapFadeVisuals.js";

export const visualStrategyManager = {
  gapfade: {
    requiresPreviousDay: true,
    getChartVisuals: getGapFadeVisuals,
    injectSyntheticCandles,
  },
};
