/**
 * Berechnet den vorherigen Handelstag (überspringt Wochenende).
 * @param {string} dateStr - Ein Datum im Format YYYY-MM-DD
 * @returns {string} - Das vorherige Handelsdatum im Format YYYY-MM-DD
 */
export function getPreviousTradingDay(dateStr) {
  const date = new Date(dateStr);
  let day = date.getDay(); // 0=Sonntag, 1=Montag, ..., 6=Samstag

  do {
    // Einen Tag zurück
    date.setDate(date.getDate() - 1);
    day = date.getDay();
  } while (day === 0 || day === 6); // 0 = Sonntag, 6 = Samstag

  return date.toISOString().split("T")[0];
}
