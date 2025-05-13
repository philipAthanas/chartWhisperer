# ChartWhisperer – Projektstruktur

Dieses Dokument beschreibt die modulare Ordnerstruktur des Projekts `ChartWhisperer` und erklärt die Aufteilung nach Funktionseinheiten. Ziel ist eine langfristig wartbare Architektur mit klaren Verantwortlichkeiten pro Modul.

---

## 📁 Root-Verzeichnis

```plaintext
chartWhisperer/
├── index.html           # Einstiegspunkt für Vite
├── package.json         # Projektmetadaten & Skripte
├── vite.config.js       # Vite-Konfiguration
├── public/              # Statische Ressourcen (z. B. Icons)
├── docs/                # Entwickler-Dokumentation
├── README.md            # Projektübersicht
└── src/                 # Anwendungslogik

/src/
├── analysis/        # Technische Analyse, Indikatoren, Signalerkennung
├── api/             # Datenquellen (Mock, Realtime, ML-Vorhersagen)
├── components/      # UI-Komponenten (Charts, Dashboard, Controls)
├── config/          # Konfigurationsdateien (z. B. Gebühren, Debug-Modus)
├── constants/       # Globale Werte & visuelle Konventionen (z. B. Icons)
├── core/            # Zentrale Ausführung: Order, Logging, Risiko, Reporting
├── data/            # Mock- & Beispieldaten
├── features/        # Visualisierungs-Datasets für Chart.js
├── strategies/      # Modularisierte Strategien (Gap Fade, Pivot, etc.)
├── tests/           # Modulübergreifende Unit- und Integrationstests
├── utils/           # Hilfsfunktionen ohne Seiteneffekte
├── App.jsx / main.jsx
└── styles.css

/strategies/<strategy-name>/
├── <StrategyName>Strategy.js          # Entry-/Exit-Logik
├── detect<StrategySignal>.js          # Setup-Erkennung
├── simulate<Strategy>.js              # Strategie-Simulation
├── run<Strategy>Batch.js              # Batch-Backtests
├── config/                            # Schwellen, Meta, visuelle Farben
├── visuals/                           # Chart-Datasets für Signale & Entry
└── tests/                             # Simulations- & Setup-Tests

/analysis/
├── analyzeCandles.js             # Orchestriert Indikatoren & Signale
├── indicators/                   # z. B. SMA, RSI
├── signals/                      # z. B. Hammer, Doji, SMA-Cross
└── extractors/                   # Features für spätere ML-Auswertung

/core/
├── orderManager.js               # Entry-/Exit-Verwaltung
├── tradeLogger.js                # Trade-Tracking & Replay
├── riskManager.js                # Positionsgrößen, SL/TP
├── profitCalculator.js           # Gewinn-/Verlust-Berechnung
├── performanceReport.js          # Aggregierte KPIs
└── trade.js                      # Datenmodell für Einzeltrades

/features/
├── chart/                        # Kurslinien, MA, ChartOptions
├── signals/                      # Signalpunkte & Debug-Marker
├── stops/                        # SL/TP-Visualisierung

/tests/
├── core/                         # Tests für Trade-Engine
├── signals/                      # Tests für Pattern-Erkennung
└── testRunner.js (optional)      # Manuelle Testausführung

 components/ – UI-Elemente
Typisch React-Komponenten wie:

BasicChart.jsx

ChartControls.jsx

PerformanceDashboard.jsx

StrategySimulator.jsx

📁 config/ – Projekt- & Analyse-Konfiguration
Beispiel:

feeSettings.js – Kommission, Slippage

technicalAnalysisConfig.js – z. B. RSI-Limits, SMA-Längen

debugConfig.js – Chart-Debug-Modus etc.

Konventionen
Jede Strategie ist ein vollständiges Modul.

Signal-Erkennung ≠ Strategie → Signale sind Bausteine.

Visualisierung = features/ oder strategies/<name>/visuals/

Tests sind immer funktionsnah einsortiert.
```
