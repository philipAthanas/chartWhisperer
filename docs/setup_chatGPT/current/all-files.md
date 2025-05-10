Gesamtüberblick – Was macht die App?
Eine simulierte Trading-Umgebung zur Analyse, Visualisierung und Bewertung von Intraday-Strategien (z. B. Hammer, SMA-Cross, Gap-Fade).

Fokus: Strategie-Testen, Signal-Erkennung, Backtest-Auswertung (kein Live-Trading).

Visualisierung über Chart.js, strukturierte Auswertung über Tabellen und Filter.

Unterstützt sowohl Mockdaten als auch API-basierte Intraday-Daten (z. B. von TwelveData).

Datenmodell basiert auf Candle-Daten + Analyse-Signalen + Trade-Daten.

🧱 Architektur & Hauptkomponenten

1. Strategie & Analyse
   analyzeCandles.js: Zentrale Logik zur Anwendung mehrerer Signal-Strategien (Hammer, Shooting Star, SMA Cross etc.) auf Candle-Daten.

/utils/signals/: Enthält einzelne Erkennungsfunktionen (z. B. detectHammer.js, detectSmaCrossWithRsi.js).

technicalAnalysisConfig.js: Enthält anpassbare Schwellenwerte für Pattern-Erkennung (getrennt für "test" und "real"-Modus).

2. Trade-Management
   Trade.js: Modellklasse für einzelne Trades inkl. Steuer-, Gebühren- und PnL-Berechnung.

orderManager.js: Öffnet/schließt Trades, verwaltet offene und geschlossene Positionen.

riskManager.js: Verwaltet Kapital, berechnet Positionsgrößen und Stop-Loss basierend auf Risiko-Konfiguration.

3. Performance-Auswertung
   performanceReport.js: Liefert statistische Auswertungen (Winrate, Profit, Ø Volumen etc.) pro Tag, Woche, Monat.

tradeLogger.js: Speichert und verwaltet alle simulierten Trades in einem temporären Log (inkl. optionalem Backend-Sync).

profitCalculator.js: Berechnet einfachen Bruttogewinn für Reporting.

4. UI-Komponenten
   PerformanceSummary.jsx: Hauptkomponente zur Anzeige von Trade-Ergebnissen + Filterung nach Tag/Woche/Monat.

PerformanceCharts.jsx: Pie- und Balkendiagramme zur Visualisierung von Gewinnverteilung, Buy/Sell-Verhältnis etc.

BasicChart.jsx: Candle-Chart-Komponente inkl. Signale, MA-Overlays, StopLoss-Punkte.

5. Chart-Datasets & Darstellung
   createCourseDotsDataset.js: Kursverlauf.

createSignalDataset.js: Signalpunkte (Icons, Farben nach Signaltyp).

createStopLossDataset.js: StopLoss-Markierungen.

createMovingAverageDataset.js: SMA-Linien.

createSmaCrossDebugDataset.js: Debug-Dots für SMA-Signale.

6. Simulation & Testlogik
   TradeReplayer.jsx: Automatisierter Replay-Test mit Mockdaten für mehrere Tage (inkl. Charts & Performance).

StrategySimulator.jsx: Einzeltag-Simulation für Strategieerkennung.

/order/tests/: Enthält Unit- und Batch-Tests für Trade-Logik, OrderManager, Signalerkennung.

/strategies/: Simulation spezifischer Strategien (Hammer, Gap-Fade), z. B. simulateHammerStrategy.js.

📁 Ordnerstruktur & Bedeutung
Ordner Inhalt
/order Trade-Kernlogik: OrderManager, Trade-Modell, Logger, RiskManager, Performance-Reports
/api Datenzugriff: Mockdaten oder TwelveData-API
/components UI-Komponenten für Charts und Auswertung
/features Hauptlogik zur Kerzenanalyse
/strategies Strategie-Implementierungen (z. B. Hammer, Gap-Fade)
/utils/indicators Technische Indikatoren (z. B. SMA, RSI)
/utils/signals Pattern-Erkennung auf Candle-Ebene
/utils/extractors Feature-Extraction für Machine-Learning oder Analyse
/config Konfigurationen für Fees, Debug, Technik
/tests Strategie- und Komponententests

🔄 Datenfluss – Vom Candle zur Auswertung
Intraday-Daten laden (fetchIntradayData.js oder mockFetchIntradayData.js)

Signale analysieren (analyzeCandles.js)

Trades erzeugen bei Signalen (via orderManager)

Trades loggen (tradeLogger.js)

Statistik berechnen (performanceReport.js)

Darstellung im Chart (BasicChart.jsx) und als Tabelle/Diagramm (PerformanceSummary.jsx)

🧩 Interne Konventionen
Signale verwenden "Buy" / "Sell" / "Hold" als Standard.

Signalquellen wie "hammer", "shootingstar" werden in sources-Array gespeichert (für mehrfache Ursprungserkennung).

Farben, Icons, Positionen im Chart sind zentral gesteuert (z. B. Signal-Icons in signalIcons.js).

🛣️ Weiterer Ausbau (optional)
Backend-Sync aktivieren → Speicherung echter Simulationsdaten.

Strategie-Konfigurator → visuelle Anpassung von Thresholds & SL/TP-Regeln.

Volumenanalyse & weitere Indikatoren integrieren (MACD, Bollinger etc.).

Machine Learning-Modul (z. B. Klassifikation von Candles).

Live-Datenstreaming mit WebSocket oder Live API für Realtime-Tests.

-- TODO: Komplexität reduzieren & Projekt Umstrukturieren

Ziele der Umstrukturierung
Trennung von Fachlogik, Visualisierung, Daten und Strategie

Klare Dateinamen nach Zweck & Kontext (nicht nach technischer Implementierung)

Erweiterbarkeit für neue Strategien, Backtests, Datenquellen

Wartbarkeit für neue Entwickler:innen

NEUE STRUKTUR – Vorschlag
plaintext
Kopieren
Bearbeiten
/src
├── core/ → Low-Level Kernlogik & Rechenmodelle
│ ├── Trade.js → zentrales Datenmodell
│ ├── orderManager.js
│ ├── riskManager.js
│ ├── tradeLogger.js
│ ├── profitCalculator.js
│ ├── config/ → Gebühren, Steuern, Debug
│ └── tests/ → Nur Core-Tests (Trade, OrderManager etc.)
│
├── data/ → Datenquellen & Adapter
│ ├── fetchIntradayData.js
│ ├── mockFetchIntradayData.js
│ ├── api/
│ └── extractors/ → FeatureExtractor etc.
│
├── strategies/ → Strategie-Definition & Test-Runner
│ ├── hammerStrategy.js
│ ├── gapFadeStrategy.js
│ ├── simulateHammer.js
│ ├── simulateGapFade.js
│ └── backtests/
│ ├── runGapFadeBatch.js
│ ├── strategySimulator.jsx
│ └── testHelpers/
│
├── analysis/ → Signal-Erkennung + TA-Indikatoren
│ ├── analyzeCandles.js
│ ├── signals/
│ │ ├── detectHammer.js
│ │ ├── detectShootingStar.js
│ ├── indicators/
│ │ ├── rsi.js
│ │ └── sma.js
│ └── config/
│
├── ui/ → React-Komponenten & Visualisierung
│ ├── components/
│ │ ├── Chart/
│ │ │ ├── BasicChart.jsx
│ │ │ ├── Datasets/
│ │ ├── Performance/
│ │ │ ├── PerformanceSummary.jsx
│ │ │ ├── PerformanceCharts.jsx
│ ├── constants/ → signalIcons etc.
│ ├── utils/ → formatCurrency, dateHelpers
│ └── themes/ → Farben, Styles etc.

Strategien & Analyse
strategies/ enthält nur die Signal-Strategien, also deren Setup + Entry/Exit-Logik.

analysis/ führt Strategien aus, rechnet Indikatoren und speichert Signale in Candles.

📊 Visualisierung
ui/components/Chart → alles, was mit ChartJS zu tun hat, inkl. Datasets

ui/components/Performance → Reporting, Währungsumschaltung, Zeitfilter

📦 Vorteile
Einheitliche Namenskonventionen: simulateX, detectX, createXDataset, runXTest

Bessere Auffindbarkeit von Komponenten

Vorbereitung für strategies als Plugins: Du könntest später Strategien modular nachladen.

🔧 Kleine Empfehlungen
Trade.js → vereinheitlichen (du hast mindestens 2 Varianten gesehen), eine Version sauber und dokumentiert halten.

calculateRSI() und calculateSMA() → evtl. zusammen in /analysis/indicators/index.js bündeln

Unbenutzte Testdateien wie mockTradeSimulator.js archivieren oder löschen

testUtils.js → in tests/ lassen, aber nach core/ oder testHelpers/ verschieben

# Vision – Aufgabe des fertigen TradeBots

Ein modularer Intraday-Analyse- und Strategie-Bot, der:

relevante Muster erkennt (Candlestick, Gap, SMA, RSI etc.),

historische Intraday-Daten analysiert und testet,

Einstieg/Exit samt Stop/Target logisch berechnet,

visuell transparent durch Charts, Signalmarkierungen und Performanceberichte ist,

und schrittweise zu einem regelbasierten, später auch KI-unterstützten Handelssystem heranwächst.

Der TradeBot soll lernbar, testbar und validierbar sein – für Strategieentwicklung, Backtesting und später reale Orders.

# Zielsetzung – Der Lean Startup Pfad

Wir verfolgen einen iterativen Ansatz, um herauszufinden, welche Strategien sich auf realen Intraday-Daten systematisch handeln lassen.

Testen → Messen → Lernen (statt "perfekt bauen")

MVPs validieren Features: Pattern-Erkennung, Backtest, UI, Performance-Auswertung

Jedes Feature muss helfen, eine Strategie zu testen oder zu verbessern

Frage: "Liefert diese Komponente neue Erkenntnisse über Strategie oder Markt?"

# Entwicklungsprinzipien

Single Responsibility: Jede Datei hat genau einen Zweck (z. B. Strategie, Visualisierung, Metrik)

Simulation vor Automation: Strategien zuerst testen, dann automatisieren

Trennung von Logik und UI: Bot-Logik ist klar von Darstellung entkoppelt

Mock-First: Features werden mit Beispieldaten gebaut & validiert

Schrittweise Modularisierung: Strategien, Datasets, Berichte als austauschbare Module

# Vorhandene Funktionalität

📊 UI & Visualisierung
Kerzenchart mit SMA, Signalen, StopLoss

Zeitraum-Filter (Tag/Woche/Monat)

Dynamisches Performance-Dashboard (Tortendiagramm, Balkendiagramm)

Währungsumschaltung (EUR/USD/CHF)

JSON & CSV-Export

🔍 Analyse & Strategie
Candlestick-Muster (Hammer, Shooting Star)

RSI-Integration

SMA-Cross mit RSI-Bestätigung

Gap-Fade-Strategie (nach John Carter-Stil)

StopLoss & Target automatisch berechnet

# Architektur

Trade-Objekt mit Gebühren, Steuer, PnL

Order- & Risk-Manager mit Kapitaltracking

Trade-Logger mit Backend-Option (später)

Backtest-Simulationen mit Replay-Funktion

ChartJS-Integration mit Icons & Debug

# Nächste Schritte (Roadmap)

🔧 Strategische Erweiterung
Gap-Fade finalisieren: mit RSI + optional Bollinger-Validierung

SMA Pullback Setup: Rebound an SMA21/50 + Pattern

Pivot Support/Resistance als Overlay + Entry-Filter

Pre-Market Logik (für echte Gaps & Volumen → später)

# Backtest & Auswertung

TradeStats erweitern: Max Drawdown, R-Multiple, Expectancy

Replay UI mit Zeitleiste (Entry/Exit visualisieren)

Strategieauswahl im UI (per Dropdown)

# Tech- & Datenbasis

API-Integration echter Daten (z. B. TwelveData Pro)

Backend-Logging (z. B. Supabase)

Symbol- & Intervall-Management

Deployment via Vercel/Firebase

# Refactoring-Empfehlung – Komplexität modular halten

📦 Ordnerstruktur umstellen
/core/ → Order, Trade, Risk, Logger, Tests

/data/ → Fetcher, API, Extractors

/strategies/ → Signaldefinition & Simulatoren

/analysis/ → Indikatoren & Signalerkennung

/ui/ → React-Komponenten

/tests/ → Unit & Strategie-Tests

🔁 Wiederverwendbare Module
createSignalDataset, analyzeCandles, calculatePerformance → sauber gekapselt

Signalnamen & Strategie-IDs als standardisierte Enums/Constants

🔄 Tipps für neue Features
Eine neue Strategie besteht aus:

detectXYZ.js in /analysis/signals/

optional: Konfiguration in technicalAnalysisConfig.js

optional: simulateXYZStrategy.js in /strategies/

UI-Darstellung über neuen Layer in Chart (createXYZDataset.js)

### Die Methodik und Tradingstrategien basieren auf folgendem Buch:

fünf praxisnahen Intraday-Strategien nach John F. Carter, basierend auf Mastering the Trade (2nd Edition) – jeweils mit Konzept, Setup, Nutzen und Seitenangabe.

📘 1. Opening Gap Fade (S.160–173)
Idee: Gaps zum Open sind oft übertrieben – insbesondere wenn RSI extrem ist.

Setup:

Eröffnung > 0.5 % über/unter Vortagsschluss

RSI(2) > 85 bei Up-Gap, < 15 bei Down-Gap

Candle-Reversal als Trigger (z. B. Doji, Hammer)

Nutzen:

Klarer Stop (Gap-High/Low)

Hohe Wiederholbarkeit

Ideal für 1. Strategie im Bot

📘 2. Pivot Reversals (S.174–198)
Idee: Märkte respektieren klassische Pivotpunkte – Reaktionen bieten Chancen.

Setup:

Bounce an S1/R1 oder Durchbruch von PP

Confirmation Candle oder Volumenanstieg

Nutzen:

Objektiv berechenbar

Kombinierbar mit SMA, RSI oder Pattern

Leicht in Charts & Botlogik einbaubar

📘 3. Scalper Alerts / Reversal Candles (S.299–309)
Idee: Kleinere Reversals lassen sich an bestimmten Candle-Mustern erkennen.

Setup:

Reversal-Muster wie Hammer, Engulfing, Doji

Optional: RSI oder Volumen zur Bestätigung

Nutzen:

Perfekt für 5min-Chart

Erste Einstiegssignale testen

Bot-tauglich mit einfacher Patternlogik

📘 4. Reversion to the Mean (Mean Reversion) (S.215–224)
Idee: Nach starker Bewegung kommt oft ein Rücklauf zu einem gleitenden Durchschnitt.

Setup:

SMA21 oder VWAP als „Magnet“

Candle + RSI für Timing

Entry nach Rücklauf aus Übertreibung

Nutzen:

Gut testbar im Bot

Ideal zur Exit-Optimierung

Kombinierbar mit Gap/Trend-Strategien

📘 5. The Squeeze (Bollinger + Keltner Breakout) (S.248, 402–403)
Idee: Enge Konsolidierung vor explosivem Ausbruch.

Setup:

Bollinger Band eng innerhalb Keltner Channel (Squeeze)

Breakout-Candle mit Volumen

Richtung durch Trendfilter (SMA/RSI)

Nutzen:

Erkennbar mit wenigen Indikatoren

Gut für späteres Bot-Upgrade

Kann als Signalquelle im System dienen

🧠 Fazit: Startempfehlung
Strategie Umsetzbarkeit Empfehlung (Start)
Opening Gap Fade ✅ Einfach ⭐ Sofort umsetzen
Pivot Reversals ✅ Einfach ✅ Als Overlay
Scalper Alerts ✅ Einfach ✅ Testbar
Reversion to Mean 🔁 Kombinierbar 🔜 Mittelphase
Squeeze Breakouts ⚙️ Komplex 🕓 Später einsetzen
