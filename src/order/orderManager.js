// Verwaltet alle offenen und geschlossenen Trades.
// Schnittstelle für Entry/Exit-Logik, PnL-Berechnung und Trade-Logging.
// Stelle sicher, dass es die einzige zentrale Instanz zur Trade-Verwaltung bleibt (keine Shadow-Manager in Tests oder Strategy-Files)

import { Trade } from "./trade.js";
import { tradeLogger } from "./tradeLogger.js";
import { riskManager } from "./riskManager.js";

class OrderManager {
  constructor() {
    this.openTrades = [];
    this.closedTrades = [];
  }

  openTrade({
    symbol = "TEST",
    type = "buy",
    entryPrice = 100,
    quantity,
    time = new Date().toISOString(),
    stopLossPrice = null,
    source = null,
  }) {
    // Wenn keine Menge übergeben: Risiko-Manager entscheiden lassen
    if (!quantity && stopLossPrice) {
      const pos = riskManager.calculatePositionSize(entryPrice, stopLossPrice);
      quantity = pos.quantity;
    }

    const newTrade = new Trade({
      symbol,
      type,
      entryPrice,
      quantity,
      time,
      stopLossPrice,
      source,
    });

    this.openTrades.push(newTrade);
    console.log(`📈 Trade geöffnet:`, newTrade);
    return newTrade;
  }

  closeTrade(trade, exitPrice, exitTime = new Date().toISOString()) {
    if (!trade.isOpen()) {
      console.warn("⚠️ Trade ist bereits geschlossen!");
      return;
    }
    trade.closeTrade(exitPrice, exitTime);
    trade.exitTime = exitTime;
    this.closedTrades.push(trade);
    this.openTrades = this.openTrades.filter((t) => t !== trade);

    tradeLogger.logTrade(trade);

    console.log(`📉 Trade geschlossen:`, {
      exitPrice,
      pnl: trade.pnl,
      trade,
    });

    return trade.pnl;
  }

  getOpenTrades() {
    return this.openTrades;
  }

  getClosedTrades() {
    return this.closedTrades;
  }

  calculateTotalProfit() {
    return this.closedTrades.reduce((sum, trade) => sum + (trade.pnl || 0), 0);
  }

  reset() {
    this.openTrades = [];
    this.closedTrades = [];
    console.log("♻️ OrderManager zurückgesetzt.");
  }
}

// ✅ Singleton-Instanz exportieren
export const orderManager = new OrderManager();
