// tradeCosts.js
// Liefert Handelsgebühren basierend auf dem Symbol und Volumen –
// zB 1 Prozent für Krypto oder fixe Gebühren für CFDs (zB SPY).

export function getTradeFee({ symbol, volume }) {
  if (symbol.startsWith("BTC") || symbol.startsWith("ETH")) {
    return volume * 0.02; // 1% buy + 1% sell
  }

  // Standard CFD-Gebühr wie zb SPY
  return 3.8;
}
