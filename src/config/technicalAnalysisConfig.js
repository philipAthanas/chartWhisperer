// technicalAnalysisConfig.js
// Enthält zentrale Parameter für Candlestick- und Indikator-Logik (Hammer, RSI, SMA).
// Dient zur Trennung von Test- und Realbedingungen für Strategievalidierung und Debugging.

// "Realistische" Werte
export const realConfig = {
  hammer: {
    wickToBodyRatio: 1.5,
    minBodySize: 0.05,
    minCandleRange: 0.2,
    maxUpperShadowFactor: 0.5,
  },
  hammerPlusRsi: {
    wickToBodyRatio: 2.0,
    rsiThreshold: 40,
  },
  shootingStar: {
    wickToBodyRatio: 2.0,
  },
  rsi: {
    period: 14,
  },
  smaCross: {
    overbought: 70,
    oversold: 30,
  },
  movingAverages: [
    { value: 10, label: "SMA 10" },
    { value: 20, label: "SMA 20" },
    { value: 50, label: "SMA 50" },
    { value: 200, label: "SMA 200" },
  ],
};

// "Test" Werte
export const testConfig = {
  hammer: {
    wickToBodyRatio: 1.0, // statt 2.0
    minBodySize: 0.01, // statt 0.1
    minCandleRange: 0.1, // statt 0.2
    maxUpperShadowFactor: 1.5, // erlaubt etwas längere obere Lunte
  },
  hammerPlusRsi: {
    wickToBodyRatio: 1.2,
    rsiThreshold: 60,
  },
  shootingStar: {
    wickToBodyRatio: 0.8,
  },
  rsi: {
    period: 7,
  },
  smaCross: {
    overbought: 55,
    oversold: 45,
  },
  movingAverages: [
    { value: 10, label: "SMA 10" },
    { value: 20, label: "SMA 20" },
  ],
};

// Welche Konfiguration soll aktiv sein?
export const activeConfig = testConfig;
// Später: export const activeConfig = realConfig;
