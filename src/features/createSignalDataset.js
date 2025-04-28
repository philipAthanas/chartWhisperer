export function createSignalDataset(candles) {
  return {
    label: "Signale",
    data: candles.filter((c) => c.signal !== "Hold"),
    parsing: false,
    type: "scatter",
    showLine: false,
    pointStyle: (ctx) => {
      const point = ctx.raw;
      if (point.signal === "Buy") return "triangle";
      if (point.signal === "Sell") return "rectRot";
      return "circle";
    },
    pointBackgroundColor: (ctx) => {
      const point = ctx.raw;
      return point.signal === "Buy" ? "green" : "red";
    },
    pointRadius: 8,
    pointHoverRadius: 10,
  };
}
