# 🧠 HammerBot – React Intraday Trading Simulator

Ein Testsystem für algorithmisches Handeln auf Intraday-Basis (15 Minuten) mit der Hammer-Kerze + RSI-Strategie. Entwickelt in React mit flexibler Simulationsumgebung, konsistenter Logging- und Auswertungslogik und modularer Architektur.

## 🚀 Features

- Replay-Funktion: Vergangene Börsentage durchspielen
- Strategie: Hammer-Kerzen-Analyse mit RSI-Filter
- Logging aller Trades (inkl. Steuer, Gebühren)
- UI mit Filterfunktion, Charts und Export
- Steuer- und Kostenmodell nach deutschem Recht
- API-ready: Twelve Data oder später Broker-Livezugriff
- Modulares Design für Strategieerweiterung

## 📂 Projektstruktur

```
src/
├── api/
│   └── fetchIntradayData.js       // Datenabruf von Twelve Data
├── components/
│   └── PerformanceSummary.jsx     // UI-Auswertung (Charts & Tabelle)
├── config/
│   └── feeSettings.js             // Gebühren & Steuerkonstanten
│   └── tradeCosts.js              // Broker-spezifische Gebührenfunktion
├── order/
│   └── Trade.js                   // Trade-Klasse mit PnL-Berechnung
│   └── tradeLogger.js             // Logik zum Speichern & Backend Sync
│   └── orderManager.js            // Order-Handling pro Session
├── strategies/
│   └── simulateHammerStrategy.js  // Kerzen-Strategie mit RSI
├── utils/
│   └── formatCurrency.js          // Währungsformatierung
│   └── groupTradesByMonth.js     // Trade-Auswertung nach Zeiträumen
│   └── calculatePerformance.js    // Statistiken über Trade-Daten
├── views/
│   └── TradeReplayer.jsx          // Replay-Modul zum Durchspielen historischer Tage
```

## ⚙️ Konfiguration

Alle Gebühren und Steuersätze werden zentral in `feeSettings.js` definiert:

```js
export const feeSettings = {
  CFD_SPREAD_EUR: 1.0, // Standard CFD-Gebühr für SPY
  TAX_RATE: 0.26375,   // Kapitalertragssteuer Deutschland ohne Kirchensteuer
};
```

Optional lassen sich auch Gebühren dynamisch per `getTradeFee(...)` aus `tradeCosts.js` berechnen.

## 🧪 Strategie

Die Hammer-Strategie basiert auf:
- 📉 Kerzenform (lange Lunte, kleiner Körper)
- 📊 RSI-Wert < 30 (nur Long-Einstiege)
- ⏱️ Haltezeit: max. 90 Minuten
- StopLoss optional (noch nicht aktiv)

## 💡 Simulation

1. Replay eines Wochenblocks (Mo–Fr)
2. API-Aufruf für jeden Tag (`SPY`, `15min`)
3. Strategie prüft Candles + RSI
4. Trade geöffnet → geschlossen (nach max. Haltedauer)
5. Log gespeichert
6. UI zeigt Performanceübersicht an

## 📦 Lokaler Start

```bash
git clone https://github.com/dein-user/HammerBot.git
cd HammerBot
npm install
npm run dev
```

## 🗂️ Backend Sync (optional)

In `tradeLogger.js` kann `enableBackendSync = true` aktiviert werden.

```js
tradeLogger.setBackendSync(true);
tradeLogger.setBackendUrl("http://localhost:8000/api/log-trade");
```

## 📅 Datenquellen

- [Twelve Data (Free)](https://twelvedata.com/) – limitiert auf 8 Requests/Minute
- [Alpaca](https://alpaca.markets/) oder [Interactive Brokers] – geplant

---

## 📈 Status: In aktiver Entwicklung (Mai 2025)
- [x] Replay mit Logging
- [x] Steuer/Fees integriert
- [x] Charts + Monatsauswertung
- [ ] Button für Woche wechseln
- [ ] StopLoss dynamisch
- [ ] Broker-API