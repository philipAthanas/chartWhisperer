import { tradingCosts } from "@/config/tradingCosts.js";

export class Trade {
  constructor({
    symbol = "TEST",
    type = "buy",
    entryPrice = 100,
    quantity = 1,
    time = new Date().toISOString(),
    stopLossPrice = null,
    takeProfitPrice = null,
  } = {}) {
    this.symbol = symbol;
    this.type = type;
    this.entryPrice = entryPrice;
    this.quantity = quantity;
    this.time = time;
    this.stopLossPrice = stopLossPrice;
    this.takeProfitPrice = takeProfitPrice;

    this.status = "open";
    this.exitPrice = null;
    this.exitTime = null;

    this.pnl = 0;
    this.grossPnl = 0;
    this.feesPaid = 0;
    this.taxPaid = 0;
  }

  closeTrade(exitPrice, exitTime = new Date().toISOString()) {
    this.exitPrice = exitPrice;
    this.exitTime = exitTime;
    this.status = "closed";

    const gross = (exitPrice - this.entryPrice) * this.quantity;
    const fees =
      (this.entryPrice + exitPrice) *
      this.quantity *
      (tradingCosts.feePercent / 100);
    const tax = gross > 0 ? gross * (tradingCosts.taxPercent / 100) : 0;

    this.grossPnl = gross;
    this.feesPaid = fees;
    this.taxPaid = tax;
    this.pnl = gross - fees - tax;
  }

  isOpen() {
    return this.status === "open";
  }
}

// 🆕 Beispielhafte Default-Instanz exportieren
export const trade = new Trade();
