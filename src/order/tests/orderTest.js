import { OrderManager } from "../orderManager.js";
import { test, assert } from "./testUtils.js";

// 📦 Alle Unit-Tests für OrderManager
test("OrderManager: Buy-Trade eröffnen und korrekt schließen", () => {
  const om = new OrderManager();
  const trade = om.openTrade("buy", 100, 10);

  assert(trade, "Trade sollte erstellt werden");
  assert(trade.isOpen === true, "Trade sollte anfangs offen sein");

  const closedTrade = om.closeTrade(trade.id, 110); // +10 Profit
  assert(closedTrade.isClosed === true, "Trade sollte geschlossen sein");
  assert(
    closedTrade.profit === 10,
    `Erwarteter Profit: 10, tatsächlicher Profit: ${closedTrade.profit}`
  );
});

test("OrderManager: Sell-Trade eröffnen und korrekt schließen", () => {
  const om = new OrderManager();
  const trade = om.openTrade("sell", 120, 8);

  assert(trade, "Trade sollte erstellt werden");
  assert(trade.isOpen === true, "Trade sollte anfangs offen sein");

  const closedTrade = om.closeTrade(trade.id, 110); // +10 Profit (Verkauf günstiger)
  assert(closedTrade.isClosed === true, "Trade sollte geschlossen sein");
  assert(
    closedTrade.profit === 10,
    `Erwarteter Profit: 10, tatsächlicher Profit: ${closedTrade.profit}`
  );
});

test("OrderManager: Fehlerhafte Trade-Schließung", () => {
  const om = new OrderManager();
  const result = om.closeTrade("unbekannte-id", 110);

  assert(result === null, "Sollte bei unbekannter ID null zurückgeben");
});
