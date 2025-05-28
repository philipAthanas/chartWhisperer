// ✅ Gap-Fade Strategie
import { simulateGapFadeStrategy } from "./gapFade/simulateGapFadeStrategy.js";
import { gapFadeConfig } from "./gapFade/config/gapFadeConfig.js";
import { gapFadeMeta } from "./gapFade/config/gapFadeMeta.js";
import { getGapFadeVisuals } from "./gapFade/chart/getGapFadeVisuals.js";
import mockGapFadeWeek from "../data/mockGapFadeWeek.json";

// ✅ Hammer Signalstrategie
import { simulateHammerStrategy } from "./simulateHammerStrategy.js";
import mockHammerOneDayFull from "../data/mockHammerOneDayFull.json";

export const STRATEGY_REGISTRY = {
  gapfade: {
    id: "gapfade",
    label: "Gap-Fade",
    type: "strategy",
    simulate: simulateGapFadeStrategy,
    getChartVisuals: getGapFadeVisuals,
    meta: gapFadeMeta,
    configDefaults: gapFadeConfig.gapFade,
    testData: mockGapFadeWeek,
  },
  hammer: {
    id: "hammer",
    label: "Hammer Strategie",
    type: "signal",
    simulate: simulateHammerStrategy,
    configDefaults: {
      stopLossPercent: 0.02,
      takeProfitPercent: 0.04,
      maxHoldBars: 8,
    },
    meta: {
      id: "hammer",
      label: "Hammer Pattern",
      description: "Einfache Candle-Reversal-Strategie",
    },
    getChartVisuals: () => [],
    testData: mockHammerOneDayFull,
  },
};

export function getStrategyById(id) {
  return STRATEGY_REGISTRY[id] || null;
}

export function getAllStrategyIds() {
  return Object.keys(STRATEGY_REGISTRY);
}

// ✅ Visualisierungsoption global steuerbar
export const strategySettings = {
  showSimpleSignalVisuals: true,
};

// ✅ korrekt exportiert aus visualStrategyManager
export { getVisualsForStrategy } from "./visualStrategyManager.js";

// ✅ zentral definierte aktive Strategie
const ACTIVE_STRATEGIES = ["hammer"];

export function getActiveStrategies() {
  console.log("🧭 Aktive Strategie:", ACTIVE_STRATEGIES); // ✅ keine Rekursion mehr
  return ACTIVE_STRATEGIES;
}
