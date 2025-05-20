// /strategies/gapFade/strategySetups.js
// Definiert die Entry-Setups und Regeln für jede unterstützte Strategie.
// Trennung von technischer Analyse (z.B. SMA, RSI-Berechnung) und konkretem Strategieeinsatz.
// Parameter für Gap-Fade-Strategie v1 nach John F. Carter

export const gapFadeConfig = {
  gapFade: {
    gapThreshold: 0.005, // ⚠️ Weich für Testdaten
    // gapThreshold: 0.01, // ✅ Realistisch für Live

    rsi: {
      overbought: 75, // ⚠️ Testmodus
      // overbought: 85, // ✅ Produktionsmodus
      oversold: 25, // ⚠️ Testmodus
      // oversold: 15,   // ✅ Produktionsmodus
    },

    riskMultiple: 1.5, // ⚠️ Testmodus (mehr Signale)
    // riskMultiple: 2.0, // ✅ Standard-Ratio für echte Trades
  },
};
