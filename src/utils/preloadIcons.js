// 📂 /src/utils/preloadIcons.js

/**
 * Preloaded Image Cache
 */
const imageCache = [];

/**
 * Lädt ein Array von Icons als Image-Objekte vor.
 * @param {Array<string>} iconUrls - Liste der Icon-URLs (z.B. importierte SVGs)
 */
export function preloadIcons(iconUrls) {
  iconUrls.forEach((url) => {
    const img = new Image();
    img.src = url;
    imageCache.push(img);
  });
}
