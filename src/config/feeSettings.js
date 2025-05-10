// Trade.js
// Modellklasse für einen einzelnen Trade (Long/Short), inkl. Einstieg, Ausstieg, Gebühren und Gewinnberechnung.
// Wird von OrderManager, Logger und Performance-Modulen verwendet, um Handelsdaten zu verwalten und auszuwerten.

import { feeSettings } from "@/config/feeSettings.js";

export class Trade {
  constructor({ symbol, type, entryPrice, quantity, time }) {
    this.symbol = symbol;
    this.type = type;
    this.entryPrice = entryPrice;
    this.quantity = quantity;
    this.time = time;
    this.exitPrice = null;
    this.exitTime = null;
    this.pnl = null;

    // 📌 Gebühren – Standard für CFD (zB SPY)
    this.feesPaid = feeSettings.CFD_SPREAD_EUR;

    // 🧾 Steuer wird später berechnet (zB 25 % auf Gewinne)
    this.taxPaid = 0;
  }

  closeTrade(exitPrice, exitTime) {
    this.exitPrice = exitPrice;
    this.exitTime = exitTime;
    const gross = (exitPrice - this.entryPrice) * this.quantity;

    // 📉 Steuer nur auf Gewinne
    this.taxPaid = gross > 0 ? gross * 0.25 : 0;

    // 💰 Netto-Gewinn abzüglich Gebühren & Steuern
    this.pnl = gross - this.taxPaid - this.feesPaid;
  }

  isOpen() {
    return this.exitPrice === null;
  }
}
