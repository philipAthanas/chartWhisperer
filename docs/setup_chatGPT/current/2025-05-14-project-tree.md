/chartWhisperer
├── index.html # Einstiegspunkt für Vite
├── package.json # Projektdefinition + Skripte
├── vite.config.js # Build- und Dev-Konfiguration
├── eslint.config.js # Linter-Regeln (optional erweitert)
├── README.md # Projektübersicht
├── public/ # Statische Ressourcen
├── docs/ # Entwickler-Dokumentation (z. B. Dev-Guidelines)
│
└── src/ # Hauptcode der Anwendung
├── App.jsx
├── AppLive.jsx # Root-Komponente
├── App.css
├── main.jsx # Einstiegspunkt für React
├── styles.css # Globale Styles
│
├── api/ # Datenquellen: Mock- & Live-Daten
│ ├── fetchIntradayData.js
│ ├── mockFetchIntradayData.js
│ └── predictService.js
│
├── analysis/ # Analysefunktionen, Signale, Indikatoren, Feature-Engineering
│ ├── analyzeCandles.js
│ ├── README.md
│ ├── indicators/
│ │ ├── movingAverageCalculator.js
│ │ └── rsiCalculator.js
│ ├── extractors/
│ │ └── candleFeatureExtractor.js
│ └── signals/
│ ├── detectHammer.js
│ ├── detectHammerPlusRSI.js
│ ├── detectDoji.js
│ ├── detectShootingStar.js
│ └── detectSmaCrossWithRsi.js
│
├── assets/ # (Noch nicht im Detail befüllt – für Icons, Logos etc.)
│
├── components/ # UI-Komponenten
│ ├── BasicChart.jsx
│ ├── ChartControls.jsx
│ ├── Header.jsx
│ ├── LoadingOrError.jsx
│ ├── PerformanceCharts.jsx
│ ├── PerformanceDashboard.jsx
│ ├── PerformanceSummary.jsx
│ ├── StrategySimulator.jsx
│ └── TradeReplayer.jsx
│
├── config/ # Technische & Analyse-Konfiguration
│ ├── debugConfig.js
│ ├── feeSettings.js
│ ├── technicalAnalysisConfig.js
│ └── tradeCosts.js
│
├── constants/ # Globale Werte & visuelle Zuordnungen
│ └── signalIcons.js
│
├── core/ # Zentrale Ausführungs- und Simulationslogik
│ ├── orderManager.js
│ ├── performanceReport.js
│ ├── profitCalculator.js
│ ├── README.md
│ ├── riskManager.js
│ ├── trade.js
│ └── tradeLogger.js
│
├── data/ # Beispiel- und Mockdaten
│ └── mockIntradayData.js
│ └── mockSignalTestData.js
│
├── features/ # Visualisierungs-Datasets (für Chart.js)
│ ├── chart/
│ │ ├── createChartOptions.js
│ │ ├── createCourseDotsDataset.js
│ │ └── createSignalDataset.js
| │ └── signalStyles.js
| │ └── signalTooltips.js
| │ └── visualStrategyManager.js
| |
│ ├── signals/
│ │ ├── createSignalDataset.js
│ │ └── createSmaCrossDebugDataset.js
│ └── stops/
│ └── createStopLossDataset.js
│
├── strategies/ # Vollständige Strategien – modular & gekapselt
│ └── gapfade/
│ ├── gapFadeStrategy.js
│ ├── detectGapFadeSignal.js
│ ├── simulateGapFadeStrategy.js

│ ├── runGapFadeBatch.js
│ ├── config/
│ │ ├── gapFadeConfig.js
│ │ └── gapFadeMeta.js
│ ├── chart/
│ │ └── createGapFadeDataset.js
│ │ └── getGapFadeAnnotations.js
│ │ └── generateSyntheticCandle.js
│ │ └── getGapFadeVisuals.js
│ └── tests/
│ └── gapFadeTest.js
│
├── tests/ # Getrennte Tests für Core- und Signal-Logik
│ ├── core/
│ │ ├── orderTest.js
│ │ ├── testUtils.js
│ │ └── tradeLoggerTest.js
│ └── signals/
│ ├── backtestHammerStrategy.js
│ ├── checkRequiredSignals.js
│ ├── README.md
│ ├── signalTests.js
│ └── simulateHammerStrategy.js
│
└── utils/ # Neutrale Helferfunktionen
├── createStarIcon.js
├── dateHelpers.js
├── formatCurrency.js
├── groupTradesByMonth.js
└── preloadIcons.js
