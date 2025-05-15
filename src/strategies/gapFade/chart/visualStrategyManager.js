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
