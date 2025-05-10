// debugConfig.js
// Globale Debug-Konfiguration für Logging, Chart-Debugs und Performance-Warnungen.
// Steuert, ob Logs im Terminal erscheinen, ob Details im Chart gezeigt werden usw.
// Wird von Loggern, Strategien und Reporting-Modulen verwendet.

export const debugConfig = {
  silentLogs: true,
  logTradeDetails: false,
  enableChartDebug: false,
  showPerformanceWarnings: false,
};
