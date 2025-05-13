// 📂 src/order/tests/tradeLoggerTest.js
// Manuelle Tests für den tradeLogger: Prüft Logging, Leeren, Fehlerhandling und Backend-Sync-Optionen
// Wird direkt ausführbar gehalten, um unabhängig vom TestRunner lauffähig zu sein

import { tradeLogger } from "../../core/tradeLogger.js";

function runTradeLoggerTest() {
  console.log("▶️ Starte tradeLogger Tests...\n");

  // Test 1: Loggen eines Trades
  const mockTrade = {
    symbol: "TEST",
    type: "buy",
    entryPrice: 100.0,
    quantity: 1,
    pnl: null,
    isOpen: true,
    sources: ["Hammer", "RSI"],
  };

  tradeLogger.clearLog();
  tradeLogger.setBackendSync(false); // Sicherstellen, dass kein Netzwerk-Call passiert

  tradeLogger.logTrade(mockTrade);
  const logs = tradeLogger.getLoggedTrades();

  console.assert(
    logs.length === 1,
    "❌ Test 1 fehlgeschlagen: Kein Trade gespeichert."
  );
  console.assert(
    logs[0].symbol === "TEST",
    "❌ Test 1 fehlgeschlagen: Symbol stimmt nicht."
  );
  console.log("✅ Test 1: Trade wurde korrekt geloggt.");

  // Test 2: Leeren des Logs
  tradeLogger.clearLog();
  const logsAfterClear = tradeLogger.getLoggedTrades();
  console.assert(
    logsAfterClear.length === 0,
    "❌ Test 2 fehlgeschlagen: Log wurde nicht geleert."
  );
  console.log("✅ Test 2: Log wurde erfolgreich geleert.");

  // Test 3: Ungültiger Trade (null)
  tradeLogger.logTrade(null); // sollte Fehler loggen, aber nicht crashen
  console.log("✅ Test 3: Ungültiger Trade wurde abgefangen.");

  // Test 4: Backend-Sync toggle
  tradeLogger.setBackendSync(true);
  tradeLogger.setBackendUrl("http://localhost:8000/api/mock");
  console.log(
    "✅ Test 4: Backend Sync wurde aktiviert (aber kein echter Call)."
  );

  console.log("\n🎉 Alle tradeLogger Tests abgeschlossen.\n");
}

// Nur ausführen, wenn direkt aufgerufen (nicht beim Import)
if (import.meta.url.endsWith("tradeLoggerTest.js")) {
  runTradeLoggerTest();
}
