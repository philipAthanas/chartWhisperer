import React, { useEffect, useState } from "react";
import { fetchIntradayData } from "@/api/fetchIntradayData.js";
import { simulateHammerStrategy } from "@/strategies/simulateHammerStrategy.js";
import PerformanceSummary from "@/components/PerformanceSummary.jsx";
// import { orderManager } from "../order/orderManager.js";

import dayjs from "dayjs";
import weekday from "dayjs/plugin/weekday.js";
dayjs.extend(weekday);

export default function TradeReplayer() {
  const [done, setDone] = useState(false);

  useEffect(() => {
    const runTest = async () => {
      console.log("🚀 Testlauf gestartet...");

      // ✅ Woche 1: 31.03. – 04.04.2025
      // const start = dayjs("2025-03-31");
      // const end = dayjs("2025-04-04");

      // 🔁 Woche 2: 07.04. – 11.04.2025
      // const start = dayjs("2025-04-07");
      // const end = dayjs("2025-04-11");

      // 🔁 Woche 3: 14.04. – 18.04.2025
      const start = dayjs("2025-04-14");
      const end = dayjs("2025-04-18");

      // 🔁 Woche 4: 21.04. – 25.04.2025
      // const start = dayjs("2025-04-21");
      // const end = dayjs("2025-04-25");

      for (let d = start; d.isBefore(end.add(1, "day")); d = d.add(1, "day")) {
        if ([6, 0].includes(d.day())) continue; // Wochenende überspringen

        const dateStr = d.format("YYYY-MM-DD");
        console.log(`📆 Teste ${dateStr}...`);

        const res = await fetchIntradayData("SPY", "15min", dateStr);
        if (!res.success || !Array.isArray(res.data)) {
          console.warn(`⚠️ Keine Daten für ${dateStr}`);
          continue;
        }

        simulateHammerStrategy(res.data, dateStr);
      }

      setDone(true);
    };

    runTest();
  }, []);

  return (
    <div style={{ padding: "1rem" }}>
      <h3>📅 Replay Testlauf – Hammer Strategie (5 Wochentage)</h3>
      {done ? (
        <p>✅ Test abgeschlossen. Siehe Konsole für Details.</p>
      ) : (
        <p>⏳ Läuft...</p>
      )}
      <PerformanceSummary />
    </div>
  );
}
