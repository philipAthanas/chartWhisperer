// Erstellt ein sternförmiges Icon als Image (für z.B. Shooting-Star-Signale in ChartJS).
// Rückgabe ist ein <img>-Element mit Canvas-Grafik – nutzbar als ChartJS-PointStyle.

export function createStarIcon(size = 12, color = "purple") {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = color;
  ctx.beginPath();

  const cx = size / 2;
  const cy = size / 2;
  const spikes = 5;
  const outerRadius = size / 2;
  const innerRadius = size / 4;

  let rot = (Math.PI / 2) * 3;
  let x = cx;
  let y = cy;
  const step = Math.PI / spikes;

  ctx.moveTo(cx, cy - outerRadius);
  for (let i = 0; i < spikes; i++) {
    x = cx + Math.cos(rot) * outerRadius;
    y = cy + Math.sin(rot) * outerRadius;
    ctx.lineTo(x, y);
    rot += step;

    x = cx + Math.cos(rot) * innerRadius;
    y = cy + Math.sin(rot) * innerRadius;
    ctx.lineTo(x, y);
    rot += step;
  }
  ctx.lineTo(cx, cy - outerRadius);
  ctx.closePath();
  ctx.fill();

  // ✨ NEU: Canvas wird in echtes Image konvertiert:
  const img = new Image();
  img.src = canvas.toDataURL();
  return img;
}
