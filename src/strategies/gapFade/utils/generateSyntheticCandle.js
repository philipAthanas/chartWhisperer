export function createSyntheticPreviousClose(lastRealCandle) {
  if (!lastRealCandle) return null;

  const lastTime = new Date(lastRealCandle.time);

  // Eine virtuelle Uhrzeit **vor** Marktstart (z.B. 1 Sekunde vorher)
  const syntheticTime = new Date(lastTime.getTime() + 1000); // +1 Sekunde
  syntheticTime.setUTCHours(8, 59, 59, 0); // z.B. 08:59:59 UTC für 09:30 Market open

  return {
    time: syntheticTime.toISOString(), // wichtig für Chart-Kompatibilität
    open: lastRealCandle.close,
    high: lastRealCandle.close,
    low: lastRealCandle.close,
    close: lastRealCandle.close,
    volume: 0,
    isSynthetic: true,
  };
}
