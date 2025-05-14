// 📂 /src/api/mockFetchIntradayData.js
// 🔄 Diese Datei simuliert das Abrufen von Intraday-Marktdaten auf Tagesbasis.
// Wird von BasicChart.jsx & anderen Komponenten genutzt, um historische Candles zu laden.
// Wichtig für Tests & UI-Darstellung ohne echte API.

import { mockIntradayData } from "@/data/mockIntradayData.js";
import { mockSignalTestData } from "../data/mockSignalTestData.js";

import dayjs from "dayjs";

/**
 * Simuliert einen API-Call, der Intraday-Daten zurückgibt oder Fehler bei Wochenenden.
 * @param {string} symbol - Börsensymbol (z.B. SPY)
 * @param {string} interval - Intervall (z.B. 15min, 30min)
 * @param {string} date - Angefragtes Datum (YYYY-MM-DD)
 * @returns {Promise<{success: boolean, data?: Array, message?: string}>}
 */
export async function mockFetchIntradayData(
  symbol,
  interval,
  date,
  options = {}
) {
  const { includePreviousDay = false } = options;
  console.log(`🔵 [MockFetch] Loading data for ${symbol} on ${date}`);

  // Alle Mockdaten durchsuchen
  // const allData = mockIntradayData;
  const allData =
    symbol === "SIGNALTEST" ? mockSignalTestData : mockIntradayData;

  // Haupt-Tag-Daten
  const dayData = allData.filter(
    (entry) => dayjs(entry.time).format("YYYY-MM-DD") === date
  );

  // console.log(allData.map((e) => e.time));

  // Optional: letzte Candle vom Vortag laden
  let combined = [...dayData];
  if (includePreviousDay) {
    const prevDay = dayjs(date).subtract(1, "day").format("YYYY-MM-DD");
    const prevDayCandles = allData.filter(
      (entry) => dayjs(entry.time).format("YYYY-MM-DD") === prevDay
    );
    const lastPrevCandle = prevDayCandles
      .sort((a, b) => new Date(a.time) - new Date(b.time))
      .pop();

    if (lastPrevCandle) {
      combined.unshift({ ...lastPrevCandle, synthetic: true });
    }
  }

  console.log(`🧪 Mock-Daten gefiltert für ${date}:`, combined);
  if (combined.length === 0 || combined.every((e) => e.open === 0)) {
    return {
      success: false,
      message: "Keine Börsendaten für dieses Datum verfügbar (Wochenende?)",
    };
  }

  // Formatierung
  const candles = combined.map((entry) => {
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
      ...(entry.synthetic ? { synthetic: true } : {}), // Markiere ggf.
    };
  });

  return { success: true, data: candles };
}
