import { Trade } from "./trade.js";
// import { calculateProfit } from "./profitCalculator";

export class OrderManager {
  constructor() {
    this.openTrades = [];
    this.closedTrades = [];
  }

  openTrade({ symbol, type, entryPrice, quantity, time }) {
    const newTrade = new Trade({ symbol, type, entryPrice, quantity, time });
    this.openTrades.push(newTrade);
    console.log(`📈 Trade geöffnet:`, newTrade);
    return newTrade;
  }

  closeTrade(trade, exitPrice, exitTime) {
    if (!trade.isOpen()) {
      console.warn("⚠️ Trade ist bereits geschlossen!");
      return;
    }
    trade.closeTrade(exitPrice, exitTime);
    this.closedTrades.push(trade);
    this.openTrades = this.openTrades.filter((t) => t !== trade);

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
}
