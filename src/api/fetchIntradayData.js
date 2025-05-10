// 🌐 Holt Intraday-Daten von TwelveData API basierend auf Symbol, Intervall und Datum.
// Produktiv-Ersatz für mockFetchIntradayData – wichtig für Live- oder Real-Backtestbetrieb.
// Wird verwendet, wenn echte historische Daten verarbeitet werden sollen.

export async function fetchIntradayData(symbol, interval, date) {
  try {
    const startDate = date;
    const endDate = new Date(new Date(date).getTime() + 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0];

    const url = `https://api.twelvedata.com/time_series?symbol=${symbol}&interval=${interval}&start_date=${startDate}&end_date=${endDate}&apikey=${
      import.meta.env.VITE_TWELVE_API_KEY
    }`;

    const res = await fetch(url);
    const data = await res.json();

    if (!data || !data.values || data.values.length === 0) {
      return { success: false, message: data.message || "Keine Daten" };
    }

    const candles = data.values
      .map((entry) => ({
        time: new Date(entry.datetime),
        close: parseFloat(entry.close),
        open: parseFloat(entry.open),
        high: parseFloat(entry.high),
        low: parseFloat(entry.low),
        volume: parseFloat(entry.volume),
      }))
      .reverse();

    return { success: true, data: candles };
  } catch (error) {
    return { success: false, message: error.message || "Unbekannter Fehler" };
  }
}
