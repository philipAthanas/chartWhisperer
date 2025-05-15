import { createGapFadeDataset } from "./createGapFadeDataset.js";
import { getGapFadeAnnotations } from "./getGapFadeAnnotations.js";

export function getGapFadeChartExtensions(candles) {
  return {
    datasets: createGapFadeDataset(candles),
    annotations: getGapFadeAnnotations(candles),
  };
}
