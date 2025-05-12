// 📂 /src/api/mockFetchIntradayData.js
// 🔄 Diese Datei simuliert das Abrufen von Intraday-Marktdaten auf Tagesbasis.
// Wird von BasicChart.jsx & anderen Komponenten genutzt, um historische Candles zu laden.
// Wichtig für Tests & UI-Darstellung ohne echte API.

import { mockIntradayData } from "@/data/mockIntradayData";
import dayjs from "dayjs";
/**
 * Simuliert einen API-Call, der Intraday-Daten zurückgibt oder Fehler bei Wochenenden.
 * @param {string} symbol - Börsensymbol (z.B. SPY)
 * @param {string} interval - Intervall (z.B. 15min, 30min)
 * @param {string} date - Angefragtes Datum (YYYY-MM-DD)
 * @returns {Promise<{success: boolean, data?: Array, message?: string}>}
 */
export async function mockFetchIntradayData(symbol, interval, date) {
  console.log(`🔵 [MockFetch] Loading data for ${symbol} on ${date}`);

  // Filtern nach dem Datum
  const filtered = mockIntradayData.filter(
    (entry) => dayjs(entry.time).format("YYYY-MM-DD") === date
  );
  console.log(`🧪 Mock-Daten gefiltert für ${date}:`, filtered);
  if (filtered.length === 0 || filtered.every((e) => e.open === 0)) {
    // 👉 Entweder keine Daten oder nur "Dummy"-Null-Daten
    return {
      success: false,
      message: "Keine Börsendaten für dieses Datum verfügbar (Wochenende?)",
    };
  }

  // Normaler Erfolg
  const candles = filtered.map((entry) => {
    const parsedTime = new Date(entry.time);
    const isValid = !isNaN(parsedTime.getTime());

    if (!isValid) {
      console.warn("⚠️ Ungültiger Zeitstempel:", entry.time);
    }

    return {
      time: parsedTime,
      open: parseFloat(entry.open),
      high: parseFloat(entry.high),
      low: parseFloat(entry.low),
      close: parseFloat(entry.close),
      volume: parseFloat(entry.volume),
    };
  });

  return { success: true, data: candles };
}
