import { OrderManager } from "../orderManager";

/**
 * Simuliert zufällige Trades
 * @param {number} numberOfTrades - Anzahl der zu simulierenden Trades
 */
export function simulateRandomTrades(numberOfTrades = 100) {
  const orderManager = new OrderManager();
  console.log(`🎲 Starte Simulation von ${numberOfTrades} Trades...`);

  for (let i = 0; i < numberOfTrades; i++) {
    const direction = Math.random() > 0.5 ? "buy" : "sell"; // Zufällig buy/sell
    const entryPrice = 100 + Math.random() * 50; // 100$ bis 150$ Einstieg
    const riskPerTrade = 5 + Math.random() * 10; // 5$ bis 15$ Risiko

    const trade = orderManager.openTrade(direction, entryPrice, riskPerTrade);

    // Simuliere zufälligen Kursverlauf
    let priceChange = (Math.random() - 0.5) * 20; // Schwankung von ±10$
    const exitPrice =
      trade.entryPrice + priceChange * (direction === "buy" ? 1 : -1);

    orderManager.closeTrade(trade.id, exitPrice);
  }

  console.log("📋 Simulation abgeschlossen!");
  console.log(
    "📈 Gesamter Gewinn/Verlust:",
    orderManager.getTotalPnl().toFixed(2),
    "$"
  );
  console.log("📄 Detailübersicht:", orderManager.getClosedTrades());
}
