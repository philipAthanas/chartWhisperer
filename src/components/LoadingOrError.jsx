import React from "react";

export default function LoadingOrError({ isLoading, chartData }) {
  if (isLoading) return <p className="subtitle">⏳ Lade Daten ...</p>;
  if (!chartData?.datasets?.length)
    return <p className="subtitle">Keine Daten verfügbar.</p>;
  return null; // Kein Fehler → Chart kann geladen werden.
}
