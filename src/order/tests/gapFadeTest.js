// 📂 /tests/testRunner.js
import { simulateGapFadeStrategy } from "../../strategies/simulateGapFadeStrategy.js";
import { orderManager } from "../../order/orderManager.js";
import { tradeLogger } from "../../order/tradeLogger.js";

export function runGapFadeTest() {
  console.log("🧪 Starte Gap-Fade-Testlauf...");

  // 1. Reset alles
  orderManager.reset();
  tradeLogger.clearLog();

  // 2. Strategie ausführen
  simulateGapFadeStrategy();

  // 3. Ergebnisse anzeigen
  const trades = tradeLogger.getLoggedTrades();
  console.log("📋 Geloggte Trades:", trades);
  console.log("💰 Gesamtgewinn:", orderManager.calculateTotalProfit());
}

runGapFadeTest();
