import React, { useEffect, useState } from "react";
import { fetchIntradayData } from "@/api/fetchIntradayData.js";
import { simulateHammerStrategy } from "@/strategies/simulateHammerStrategy";
import PerformanceSummary from "@/components/PerformanceSummary.jsx";

export default function TradeReplayer() {
  const [done, setDone] = useState(false);

  useEffect(() => {
    const runTest = async () => {
      console.log("🚀 Testlauf gestartet...");

      const res = await fetchIntradayData("SPY", "15min", "2025-04-30");
      if (!res.success) {
        console.error("❌ Fehler beim Laden:", res.message);
        return;
      }

      const raw = res.data;

      // Strategie anwenden (mit Logging etc.)
      simulateHammerStrategy(raw);

      setDone(true);
    };

    runTest();
  }, []);

  return (
    <div style={{ padding: "1rem" }}>
      <h3>📅 Replay Testlauf – Hammer+RSI Strategie</h3>
      {done ? (
        <>
          <p>✅ Test abgeschlossen.</p>
        </>
      ) : (
        <p>⏳ Läuft...</p>
      )}
      <PerformanceSummary />
    </div>
  );
}
