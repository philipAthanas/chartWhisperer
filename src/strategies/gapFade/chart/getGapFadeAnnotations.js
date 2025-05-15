// strategies/gapFade/gapFadeAnnotations.js
// visualisiert einen gape-fade in BasicChart.jsx

export function getGapFadeAnnotations(candles) {
  return candles
    .filter((c) => c.sources?.includes("gapfade"))
    .map((c, idx) => ({
      type: "line",
      scaleID: "x",
      value: c.time,
      borderColor: "orange",
      borderWidth: 2,
      label: {
        content: `Gap Fade #${idx + 1}`,
        enabled: true,
        position: "start",
      },
    }));
}
