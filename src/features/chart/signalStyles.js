export function getPointStyle(point) {
  if (!point || !point.signal) return false;

  const sources = point.sources ?? [];

  if (point.signal === "Buy") {
    if (sources.includes("smaCross")) return "cross";
    if (sources.includes("hammer")) return "triangle";
    return "triangle"; // Fallback für andere Buy-Signale
  }

  if (point.signal === "Sell") {
    if (sources.includes("smaCross")) return "crossRotated";
    if (sources.includes("shootingStar")) return "star";
    if (sources.includes("gapfade")) return "rectRounded";

    if (sources.includes("hammer")) {
      return (ctx2) => {
        const {
          ctx: canvasCtx,
          x,
          y,
        } = ctx2.chart.getDatasetMeta(ctx2.datasetIndex).data[ctx2.dataIndex];

        canvasCtx.save();
        canvasCtx.translate(x, y);
        canvasCtx.rotate(Math.PI);
        canvasCtx.beginPath();
        canvasCtx.moveTo(0, -5);
        canvasCtx.lineTo(5, 5);
        canvasCtx.lineTo(-5, 5);
        canvasCtx.closePath();
        canvasCtx.fillStyle = "red";
        canvasCtx.fill();
        canvasCtx.restore();
        return false;
      };
    }
  }

  return false;
}

export function getSignalColor(point) {
  if (!point) return "transparent";
  const source = point.sources?.[0];

  const colorMap = {
    gapfade: "red",
    smaCross: "blue",
    hammer: "orange",
    shootingStar: "purple",
    hammerplusrsi: "pink",
  };

  return colorMap[source] ?? (point.signal === "Buy" ? "green" : "red");
}
