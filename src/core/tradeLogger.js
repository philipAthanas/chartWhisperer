// 📂 src/order/tradeLogger.js
// Verwaltet das Logging aller Trades (Buy/Sell/No-Trade).
// Speichert Trades im Memory-Log und erlaubt optionalen Backend-Sync.
// Dient als zentrale Quelle für alle Performance-Auswertungen.

import { debugConfig } from "../config/debugConfig.js";

let tradeLog = []; // Lokaler Speicher für Trades (In-Memory)

// 🔥 Konfiguration: Lokales Loggen UND/ODER an Backend senden
const config = {
  enableBackendSync: false, // Später true setzen, wenn Backend fertig
  backendUrl: "http://localhost:8000/api/log-trade", // Anpassen falls nötig
};

export const tradeLogger = {
  // ➕ Einen neuen Trade loggen
  logTrade(trade) {
    if (!trade || typeof trade !== "object") {
      console.error("❌ Ungültiger Trade zum Loggen:", trade);
      return;
    }

    // 🛡 Zeitfelder absichern (verhindert spätere dayjs-Fehler)
    const nowIso = new Date().toISOString();
    trade.time = trade.time ?? trade.timestamp ?? nowIso;
    trade.timestamp = trade.timestamp ?? trade.time;
    trade.exitTime =
      trade.exitTime ?? (trade.status === "closed" ? trade.timestamp : null);

    // 👉 Spezialfall: Kein Trade erkannt – nur "neutrale" Felder zulassen
    if (trade.type === "none") {
      const logEntry = {
        time: trade.time ?? new Date().toISOString(),
        timestamp: trade.time ?? new Date().toISOString(), // optional, legacy
        date: new Date(trade.time ?? new Date()).toISOString().split("T")[0],
        symbol: trade.symbol ?? "UNKNOWN",
        type: "none",
        status: "no-trade",
        reason: trade.reason ?? "Kein Signal erkannt",
        source: trade.source ?? "Unbekannt",
        pnl: 0,
        quantity: 0,
        entryPrice: 0,
        exitPrice: 0,
        entryVolume: 0,
        feesPaid: 0,
        taxPaid: 0,
        grossPnl: 0,
      };

      tradeLog.push(logEntry);
      console.log("📝 [No-Trade] Tag geloggt:", logEntry);

      return; // Kein Backend-Sync nötig
    }

    // ✅ Echter Trade
    const logEntry = {
      timestamp: trade.time ?? new Date().toISOString(),
      date: new Date(trade.time ?? new Date()).toISOString().split("T")[0],
      symbol: trade.symbol,
      type: trade.type,
      entryVolume: trade.entryVolume ?? trade.entryPrice * trade.quantity,
      entryPrice: trade.entryPrice,
      exitPrice: trade.exitPrice || null,
      exitTime: trade.exitTime || null,
      quantity: trade.quantity,
      pnl: trade.pnl ?? null,
      status: trade.isOpen?.() ? "open" : "closed",
      source: Array.isArray(trade.sources)
        ? trade.sources.join(" + ")
        : trade.source ?? null,
      feesPaid: trade.feesPaid ?? 0,
      taxPaid: trade.taxPaid ?? 0,
      grossPnl: trade.grossPnl ?? 0,
    };

    if (!debugConfig.silentLogs) {
      console.log("📝 Trade geloggt:", logEntry);
    }
    tradeLog.push(logEntry);
    console.log("📝 Trade geloggt:", logEntry);

    if (config.enableBackendSync) {
      this.sendTradeToBackend(logEntry);
    }
  },

  // 📤 (Optional) Trade an Backend schicken
  async sendTradeToBackend(logEntry) {
    try {
      const response = await fetch(config.backendUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(logEntry),
      });

      if (!response.ok) {
        throw new Error(`Backend Error: ${response.status}`);
      }

      console.log("✅ Trade erfolgreich ans Backend gesendet.");
    } catch (error) {
      console.error("❌ Fehler beim Senden an Backend:", error);
    }
  },

  // 📄 Alle geloggten Trades abrufen
  getLoggedTrades() {
    return [...tradeLog];
  },

  // 🧹 Log leeren
  clearLog() {
    tradeLog = [];
    console.log("🧹 Trade-Log geleert.");
  },

  // ⚙️ Backend Sync aktivieren/deaktivieren
  setBackendSync(enabled) {
    config.enableBackendSync = enabled;
    console.log(
      `🔁 Backend-Sync ist jetzt ${enabled ? "aktiviert" : "deaktiviert"}`
    );
  },

  // ⚙️ Backend URL ändern (optional)
  setBackendUrl(url) {
    config.backendUrl = url;
    console.log(`🌐 Backend-URL gesetzt auf: ${url}`);
  },
};
