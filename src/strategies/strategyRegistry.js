// 🧠 Zentrale Strategie-Registry
// Importiert verfügbare Strategien und macht sie über IDs zugänglich.

import * as gapfade from "./gapFade/simulateGapFadeStrategy.js";

export const STRATEGY_REGISTRY = {
  gapfade: {
    id: "gapfade",
    label: "Gap-Fade Strategie",
    simulate: gapfade.simulateGapFadeStrategy,
    configDefaults: gapfade.config ?? {},
    meta: gapfade.meta ?? {},
    getChartVisuals: gapfade.getChartVisuals ?? (() => []),
  },
};
