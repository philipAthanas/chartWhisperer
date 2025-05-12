/src
/api
fetchIntradayData.js
mockFetchIntradayData.js
predictService.js

/components
BasicChart.jsx
ChartControls.jsx
Header.jsx
LoadingOrError.jsx
PerformanceCharts.jsx
PerformanceSummary.jsx
StrategySimulator.jsx
TradeReplayer.jsx

/config
feeSettings.js
technicalAnalysisConfig.js
tradeCosts.js
tradingCosts.js

    /config/visualConfig.js

/constants
signalIcons.js

/data
mockIntradayData.js

/features
analyzeCandles.js
createChartOptions.js
createCourseDotsDataset.js
createGapFadeDataset.js
createSignalDataset.js
createSmaCrossDebugDataset.js
createStopLossDataset.js
VisualSignals.js

/hooks
...empty

/order
orderManager.js
performanceReport.js
profitCalculator.js
riskManager.js
trade.js
tradeLogger.js

    /tests
      checkRequiredSignals.js
      mockTradeSimulator.js
      orderTest.js
      runManualOrderTest.js
      signalTests.js
      simulateRandomTrades.js
      testRunner.js
      testUtils.js
      tradeLoggerTest.js

/strategies/
/gapFade/
detectGapFadeSignal.js
gapFadeConfig.js
gapFadeMeta.js
gapFadeStrategy.js
gapFadeTest.js  
runGapFadeBatch.js
simulateGapFadeStrategy.js

    /test-strategies/
      simulateGapFadeStrategy.js
      simulateHammerStrategy.js
      backtestHammerStrategy.js

/utils
dateHelpers.js
formatCurrency.js
groupTradesByMonth.js
preloadIcons.js

    /extractors
      candleFeatureExtractor.js

    /icons
      createStarIcon.js

    /indicators
      movingAverageCalculator.js
      rsiCalculator.js

    /signals
      detectDoji.js
      detectHammer.js
      detectHammerPlusRSI.js
      detectShootingStar.js
      detectSmaCrossWithRsi.js

App.jsx
main.jsx
styles.css

eslint.config.js
vite.config.js
