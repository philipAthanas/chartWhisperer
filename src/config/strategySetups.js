// /config/strategySetups.js
// Definiert die Entry-Setups und Regeln für jede unterstützte Strategie.
// Trennung von technischer Analyse (z.B. SMA, RSI-Berechnung) und konkretem Strategieeinsatz.

export const strategySetups = {
  gapFadeV1: {
    gapThreshold: 0.005, // 0.5 %
    rsi: {
      overbought: 85,
      oversold: 15,
    },
    riskMultiple: 2,
    patternPriority: ["hammer", "doji"], // wird in der Signalwahl verwendet
  },
  // Beispiel-Erweiterung:
  // pivotReversalV1: { ... },
};
