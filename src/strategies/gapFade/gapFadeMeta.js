// /strategies/gapFade/gapFadeMeta.js
// optionnal für Strategie-Dropdown im UI, Auto-Import im Testsystem, Generisches Strategie-Setup (statt manuelle Imports)

export const gapFadeMeta = {
  id: "gapFadeV1",
  name: "Gap-Fade Strategie",
  description: "Reversals nach Eröffnungsgap + RSI + Candle-Muster",
  requiredSignals: ["hammer", "doji"],
  configFile: "gapFadeConfig.js",
  category: "intraday",
  recommendedInterval: "15min",
  supports: {
    // missing at the moment - next steps
    volumeFilter: false,
    trendFilter: false,
    timeWindow: false,
  },
};
