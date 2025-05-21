import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { STRATEGY_REGISTRY } from "./index.js";

// 🔧 Hilfsfunktionen & Setup
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const candlePath = path.resolve(__dirname, "../data/mockGapFadeWeek.json");

// 📥 Testdaten laden
let candles;
try {
  const raw = fs.readFileSync(candlePath, "utf-8");
  candles = JSON.parse(raw);
  console.log(`📊 ${candles.length} Kerzen geladen.`);
} catch (err) {
  console.error("❌ Fehler beim Laden der Testdaten:", err.message);
  // eslint-disable-next-line no-undef
  process.exit(1);
}

// 🧠 Strategie dynamisch ausführen
async function simulateStrategy(strategyId, symbol, candles) {
  const strategy = STRATEGY_REGISTRY[strategyId];
  if (!strategy || typeof strategy.simulate !== "function") {
    throw new Error(`Strategie "${strategyId}" nicht gefunden oder ungültig.`);
  }

  return strategy.simulate(candles, { symbol });
}

// 🚀 Simulation starten
(async () => {
  const strategyId = "gapfade";
  const symbol = "TEST";

  try {
    const result = await simulateStrategy(strategyId, symbol, candles);

    console.log("✅ Simulation abgeschlossen.");
    console.log("Anzahl Trades:", result.trades?.length ?? 0);

    if (result.trades?.length > 0) {
      console.table(
        result.trades.map((t) => ({
          Datum: t.date,
          Einstieg: t.entryPrice,
          Ausstieg: t.exitPrice,
          PnL: t.pnl.toFixed(2),
          Grund: t.reason?.description ?? "–",
        }))
      );
    } else {
      console.warn("⚠️ Keine Trades generiert.");
    }
  } catch (err) {
    console.error("❌ Fehler bei der Simulation:", err.message);
    // eslint-disable-next-line no-undef
    process.exit(1);
  }
})();
