export const mockIntradayData = [];

// 📅 Neutrale Basistage (kein Signal)
const baseDays = [
  "2025-04-14",
  "2025-04-15",
  "2025-04-16",
  "2025-04-17",
  "2025-04-19",
  "2025-04-20",
];
const timeSlices = [
  ["09:30:00", 410.0, 410.1, 409.8, 410.0],
  ["09:45:00", 410.0, 410.2, 409.5, 409.7],
  ["10:00:00", 409.7, 409.8, 408.0, 409.65], // Hammer (aber nur für Test sichtbar)
  ["10:15:00", 409.65, 410.5, 409.6, 410.45],
  ["10:30:00", 410.45, 411.2, 410.4, 410.8],
  ["10:45:00", 410.8, 411.5, 410.7, 411.3],
  ["11:00:00", 411.3, 412.0, 411.2, 411.8],
  ["11:15:00", 411.8, 412.5, 411.7, 412.4],
  ["11:30:00", 412.4, 413.0, 412.3, 412.9],
  ["11:45:00", 412.9, 413.5, 412.8, 413.3],
  ["12:00:00", 413.3, 413.7, 413.1, 413.6],
];

for (const day of baseDays) {
  for (const [time, open, high, low, close] of timeSlices) {
    mockIntradayData.push({
      datetime: `${day} ${time}`,
      open,
      high,
      low,
      close,
      volume: 100000,
    });
  }
}

// 📅 Testtag mit einem echten Hammer bei 10:00
const testSignalDay = "2025-04-18";

const candles = [
  // ⏱ 09:00–09:45 – neutral
  ["09:00:00", 100, 100.2, 99.9, 100.1],
  ["09:15:00", 100.1, 100.2, 100.0, 100.1],
  ["09:30:00", 100.1, 100.3, 100.0, 100.2],
  ["09:45:00", 100.2, 100.4, 100.1, 100.3],

  // ✅ 10:00 – Hammer (Buy-Signal)
  ["10:00:00", 100.3, 100.4, 98.5, 100.35],

  // 📈 Danach steigender Kursverlauf (Take Profit erreichbar)
  ["10:15:00", 100.35, 101.2, 100.3, 101.0],
  ["10:30:00", 101.0, 102.0, 100.8, 101.8],
  ["10:45:00", 101.8, 102.5, 101.6, 102.3],

  // ⏱ 11:00–11:45 – stabil/seitwärts
  ["11:00:00", 102.3, 102.4, 102.2, 102.3],
  ["11:15:00", 102.3, 102.4, 102.1, 102.3],
  ["11:30:00", 102.3, 102.3, 102.2, 102.2],
  ["11:45:00", 102.2, 102.3, 102.1, 102.2],
];

for (const [time, open, high, low, close] of candles) {
  mockIntradayData.push({
    datetime: `${testSignalDay} ${time}`,
    open,
    high,
    low,
    close,
    volume: 100000,
  });
}

// 🧪 Ausgabe der Hammer-Testkerze für visuelle Prüfung
// const hammerCandle = mockIntradayData.find(
//   (d) => d.datetime === "2025-04-18 10:00:00"
// );
// console.log("🧪 Hammer-Testcandle:", hammerCandle);
