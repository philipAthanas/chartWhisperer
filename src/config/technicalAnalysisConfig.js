// 📂 /src/config/technicalAnalysisConfig.js

// "Realistische" Werte
export const realConfig = {
  hammer: {
    wickToBodyRatio: 2.0,
  },
  hammerPlusRsi: {
    wickToBodyRatio: 2.0,
    rsiThreshold: 50,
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
    wickToBodyRatio: 1.2,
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
