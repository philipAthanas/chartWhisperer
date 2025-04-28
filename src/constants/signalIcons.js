function createImage(src) {
  const img = new Image();
  img.src = src;
  return img;
}

import buyTriangleUrl from "@/assets/buy-triangle.svg?url";
import sellTriangleUrl from "@/assets/sell-triangle.svg?url";
import hammerBuyUrl from "@/assets/hammer-buy.svg?url";
import hammerSellUrl from "@/assets/hammer-sell.svg?url";
import shootingStarUrl from "@/assets/shooting-star.svg?url";
import smaCrossBuyUrl from "@/assets/sma-cross-buy.svg?url";
import smaCrossSellUrl from "@/assets/sma-cross-sell.svg?url";

export const signalIcons = {
  buy: createImage(buyTriangleUrl),
  sell: createImage(sellTriangleUrl),
  hammerBuy: createImage(hammerBuyUrl),
  hammerSell: createImage(hammerSellUrl),
  shootingStar: createImage(shootingStarUrl),
  smaCrossBuy: createImage(smaCrossBuyUrl),
  smaCrossSell: createImage(smaCrossSellUrl),
};
console.log(signalIcons);
