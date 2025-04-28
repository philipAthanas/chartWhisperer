import { OrderManager } from "../orderManager";

function runManualOrderTest() {
  const orderManager = new OrderManager();

  console.log("🔵 Start Order Test");

  const buyTrade = orderManager.openTrade("buy", 100, 10);
  console.log("✅ Buy Trade eröffnet:", buyTrade);

  const closedBuyTrade = orderManager.closeTrade(buyTrade.id, 115);
  console.log("✅ Buy Trade geschlossen:", closedBuyTrade);

  const sellTrade = orderManager.openTrade("sell", 120, 8);
  console.log("✅ Sell Trade eröffnet:", sellTrade);

  const closedSellTrade = orderManager.closeTrade(sellTrade.id, 110);
  console.log("✅ Sell Trade geschlossen:", closedSellTrade);

  console.log("📋 Alle Trades:", orderManager.trades);
  console.log("📋 Geschlossene Trades:", orderManager.getClosedTrades());
  console.log("📈 Gesamter PnL:", orderManager.getTotalPnl().toFixed(2), "$");

  console.log("🟢 Order Test abgeschlossen!");
}

// Direkt ausführen
runManualOrderTest();
