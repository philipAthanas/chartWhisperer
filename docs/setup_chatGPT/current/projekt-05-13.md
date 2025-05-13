Projektüberblick: ChartWhisperer (Trading Strategy Bot)
Ziel: Eine modulare Simulationsumgebung zur Analyse, Visualisierung und Bewertung von Intraday-Trading-Strategien.

🔧 Funktion & Fokus
Strategien wie Hammer, Gap-Fade, SMA-Cross, RSI analysieren & testen

Kein Live-Trading – Backtesting, Auswertung & Visualisierung

Mock- oder API-Daten (TwelveData) möglich

Visualisierung über Chart.js mit Signal-Overlays & Performance-UI

Hauptziel: Strategieerkenntnisse gewinnen, nicht visuelle Schönheit

📂 Aktuelle Projektstruktur
plaintext
Kopieren
Bearbeiten
/src
├── api/ # Datenquellen (Mock + Echtzeit)
├── components/ # React-Komponenten (Charts, UI)
├── config/ # technische & visuelle Einstellungen
├── constants/ # Signal-Icons & globale Werte
├── data/ # Beispiel-Candles & Mockdaten
├── features/ # Datasets, Analyse, Signal-Zeichnung
├── hooks/ # (noch leer, aber bereit)
├── order/ # Order-, Risiko-, PnL-, Logger-Logik
├── strategies/ # Strategie-Implementierungen
│ ├── gapFade/
│ └── test-strategies/
├── utils/ # Indikatoren, Signale, Formatierungen
│ ├── extractors/
│ ├── icons/
│ ├── indicators/
│ ├── signals/
├── tests/ # Unit- und Simulations-Tests
├── App.jsx # Hauptkomponente
├── main.jsx # Einstiegspunkt
└── styles.css # Basisstyles
🧱 Hauptkomponenten (Logik)

1. Analyse & Signale
   analyzeCandles.js: Wendet Strategien auf Candles an und markiert Signale

/signals/: Signal-Logik (Hammer, Doji, SMA-Cross, etc.)

/indicators/: SMA, RSI, etc.

/extractors/: Feature-Vorbereitung für spätere ML-Auswertung

2. Strategie & Simulation
   simulateGapFadeStrategy.js (in test-strategies/): Batch-Test einer Setup-Strategie

gapFadeStrategy.js: Setup- & Entry/Exit-Logik der Gap-Fade-Strategie

Strategien liefern signal, reason, type, target, stopLoss

3. Trade Management
   trade.js: Modell für einzelne Orders

orderManager.js: Entry/Exit-Handling, offene Positionen

riskManager.js: Kapital- und SL-Berechnung

tradeLogger.js: Speicherung + Logging zur Auswertung

4. Reporting & Performance
   performanceReport.js: Wochen-, Monats-, Tages-Auswertung

PerformanceCharts.jsx: Balken-, Kreisdiagramme

PerformanceSummary.jsx: tabellarischer Überblick

profitCalculator.js: einfache Gewinnberechnung

5. Visualisierung
   BasicChart.jsx: Chart.js-Komponente mit Signalen, MA, SL/TP

createXDataset.js: Modular für Kurs, Signale, Debug-Linien

ChartControls.jsx: UI zur Filterung & Parameterauswahl

🔄 Datenfluss
plaintext
Kopieren
Bearbeiten
Candle-Daten laden → analyzeCandles() → detectX() → signal erzeugen →
→ orderManager → tradeLogger → performanceReport → Chart + Summary
✅ Derzeitiger Stand
Signal-Strategien für:

Gap Fade ✅ (Basis vorhanden, visuell debugged)

Hammer / Hammer+RSI ✅

SMA Cross + RSI ✅

BasicChart zeigt MA + Signalpunkte

Performance-Auswertung liefert KPIs & Charts

Replay-Logik vorhanden

GapFade: signal detection in detectGapFadeSignal.js vollständig

Trade-Objekte enthalten Stop/Target/Reason

🧩 Interne Konventionen
signal: "Buy" | "Sell" | "Hold" standardisiert

sources: ["gapfade", "hammer", "smacrosswithrsi"] für Mehrfachzuweisung

Farben & Icons zentral definiert (z. B. signalIcons.js)

Jede Strategie folgt: detectX.js → simulateXStrategy.js → createXDataset.js

🧠 Nächste Schritte / TODO
🔬 1. Debugging & Validierung
Gap-Fade-Signale erscheinen im Trade-Log, aber nicht visuell?

Prüfen: candles[idx].sources.includes("gapfade") korrekt gesetzt?

ggf. createGapFadeDataset.js mit console.log erweitern

simulateGapFadeStrategy.js → sorgt für Trade, aber kein Signal sichtbar? Ursache: visualChart basiert auf analyzedCandles, Simulation nicht eingebunden

📊 2. Visuelle Darstellung vereinfachen
Weglassen: zu frühe Annotation-Layer, verwirrend bei Debugging

Fokus: Entry-Marker + Stop/Target-Linie

Später: Annotation-Plugin als Zusatzebene bei Bedarf

🧪 3. Strategie-Modularisierung weiterführen
Jede Strategie kapseln (Erkennung + Dataset + Simulation)

Ziel: später via Dropdown laden + batch-testbar machen

🔍 4. Backtest optimieren
Replayfunktion + simulateX verbessern → Exit-Zeitpunkt visuell

Logging verbessern: Trades direkt in analyzedCandles schreiben

TradeLogger-Export via CSV + JSON

🔧 5. Refactoring & Struktur
orderManager, riskManager, tradeLogger zusammen in /core/?

/analysis/ Ordner für alle Indikatoren + analyzeCandles

📘 Strategische Grundlage (nach John Carter)
Strategie Umsetzbarkeit Empfehlung
Opening Gap Fade ✅ Einfach ⭐ sofort starten
Pivot Reversals ✅ Machbar Overlay denkbar
Reversal Candles ✅ Pattern-basiert gut testbar
Reversion to Mean 🔁 Kombinierbar für Exit geeignet
The Squeeze ⚙️ Komplex später

📦 Vision
Ein "lernender Bot", der Intraday-Muster erkennt, simuliert & evaluiert – zuerst regelbasiert, später durch maschinelles Lernen.

Ziel:
Systematisch testbare Strategien mit messbarem Erfolg

Kein Overfitting durch visuelle Schönheit

Datengestützte Entscheidungen

🧠 Fazit für Übergabe
GapFade funktioniert in der Simulation, Darstellung muss verfeinert werden

Strategien können modular geladen, kombiniert und evaluiert werden

Nächster Fokus: Klarer Signalpfad → Entry → Chart → TradeLogger

Visualisierung ist hilfreich – aber Erkenntnisse > Deko
