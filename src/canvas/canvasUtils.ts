export interface ScrubRegion {
  x: number;
  y: number;
  width: number;
  height: number;
  tMin: number;
  tMax: number;
  isTimeSquared?: boolean;
}

export function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function drawBlueprintBackground(ctx: CanvasRenderingContext2D, width: number, height: number) {
  // Subtle scientific sky-tinted studio backdrop
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, '#f8fcff');
  grad.addColorStop(1, '#f0f9ff');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Crisp subtle millimeter-inspired dot/line grid
  ctx.save();
  ctx.strokeStyle = 'rgba(14, 165, 233, 0.065)';
  ctx.lineWidth = 1;
  const step = 28;
  ctx.beginPath();
  for (let x = 0.5; x < width; x += step) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
  }
  for (let y = 0.5; y < height; y += step) {
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
  }
  ctx.stroke();
  ctx.restore();
}

export function drawVectorArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  lineWidth = 2.6,
  headSize = 9
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 3) return;

  const angle = Math.atan2(dy, dx);
  const shaftEndX = x2 - Math.cos(angle) * (headSize * 0.78);
  const shaftEndY = y2 - Math.sin(angle) * (headSize * 0.78);

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Shaft
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(shaftEndX, shaftEndY);
  ctx.stroke();

  // Arrowhead
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(
    x2 - headSize * Math.cos(angle - Math.PI / 6),
    y2 - headSize * Math.sin(angle - Math.PI / 6)
  );
  ctx.lineTo(
    x2 - headSize * Math.cos(angle + Math.PI / 6),
    y2 - headSize * Math.sin(angle + Math.PI / 6)
  );
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawLabelTag(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  options: {
    bg?: string;
    border?: string;
    color?: string;
    font?: string;
    align?: 'left' | 'center' | 'right';
    paddingX?: number;
    paddingY?: number;
  } = {}
) {
  const {
    bg = 'rgba(255, 255, 255, 0.94)',
    border = '#bae6fd',
    color = '#0f172a',
    font = '600 11px "IBM Plex Mono", "Hind Siliguri", monospace',
    align = 'center',
    paddingX = 7,
    paddingY = 4,
  } = options;

  ctx.save();
  ctx.font = font;
  const metrics = ctx.measureText(text);
  const textW = metrics.width;
  const boxW = textW + paddingX * 2;
  const boxH = 14 + paddingY * 2;

  let drawX = x - boxW / 2;
  if (align === 'left') drawX = x;
  if (align === 'right') drawX = x - boxW;
  const drawY = y - boxH / 2;

  drawRoundedRect(ctx, drawX, drawY, boxW, boxH, 6);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = border;
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, drawX + boxW / 2, drawY + boxH / 2 + 0.5);
  ctx.restore();
}

export function drawGoldCoin(ctx: CanvasRenderingContext2D, x: number, y: number, radius = 11) {
  ctx.save();
  // Drop shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
  ctx.beginPath();
  ctx.arc(x + 1.5, y + 2, radius, 0, Math.PI * 2);
  ctx.fill();

  // Metallic gold gradient
  const grad = ctx.createRadialGradient(
    x - radius * 0.35,
    y - radius * 0.35,
    radius * 0.1,
    x,
    y,
    radius
  );
  grad.addColorStop(0, '#fef08a');
  grad.addColorStop(0.45, '#f59e0b');
  grad.addColorStop(1, '#b45309');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  // Rim & embossed inner ring
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 251, 235, 0.7)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(x, y, radius * 0.68, 0, Math.PI * 2);
  ctx.stroke();

  // Weight emblem
  ctx.fillStyle = '#78350f';
  ctx.font = '700 8px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Au', x, y + 0.5);
  ctx.restore();
}

export function drawFeather(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle = 0,
  scale = 1
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  // Soft plume silhouette
  const grad = ctx.createLinearGradient(-16, -6, 16, 6);
  grad.addColorStop(0, '#e0f2fe');
  grad.addColorStop(0.55, '#bae6fd');
  grad.addColorStop(1, '#38bdf8');

  ctx.fillStyle = grad;
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 1.1;

  ctx.beginPath();
  ctx.moveTo(-16, 2);
  ctx.bezierCurveTo(-12, -9, 6, -10, 17, -2);
  ctx.bezierCurveTo(10, 5, -5, 7, -16, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Delicate barb notches
  ctx.strokeStyle = 'rgba(2, 132, 199, 0.45)';
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  for (let bx = -10; bx <= 10; bx += 4.5) {
    ctx.moveTo(bx, 0);
    ctx.lineTo(bx + 2.5, -5);
    ctx.moveTo(bx, 0.5);
    ctx.lineTo(bx + 2, 4.2);
  }
  ctx.stroke();

  // Central rachis (quill)
  ctx.strokeStyle = '#0369a1';
  ctx.lineWidth = 1.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-19, 3.5);
  ctx.quadraticCurveTo(-2, -1, 16, -2);
  ctx.stroke();

  ctx.restore();
}

export function drawMetallicSphere(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  primaryHex: string,
  darkHex: string,
  highlightHex: string,
  label?: string
) {
  ctx.save();
  // Soft shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
  ctx.beginPath();
  ctx.arc(x + 1.5, y + 2, radius, 0, Math.PI * 2);
  ctx.fill();

  const grad = ctx.createRadialGradient(
    x - radius * 0.35,
    y - radius * 0.35,
    radius * 0.12,
    x,
    y,
    radius
  );
  grad.addColorStop(0, highlightHex);
  grad.addColorStop(0.5, primaryHex);
  grad.addColorStop(1, darkHex);

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = darkHex;
  ctx.lineWidth = 1.25;
  ctx.stroke();

  if (label) {
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 ${Math.max(9, Math.round(radius * 0.92))}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x, y + 0.5);
  }
  ctx.restore();
}

export function drawHotAirBalloon(
  ctx: CanvasRenderingContext2D,
  x: number,
  basketCenterY: number,
  scale = 1
) {
  ctx.save();
  ctx.translate(x, basketCenterY);
  ctx.scale(scale, scale);

  // Suspension cables
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-7, -3);
  ctx.lineTo(-10, -14);
  ctx.moveTo(7, -3);
  ctx.lineTo(10, -14);
  ctx.stroke();

  // Wicker basket
  drawRoundedRect(ctx, -9, -4, 18, 12, 3);
  ctx.fillStyle = '#d97706';
  ctx.fill();
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Burner glow
  ctx.fillStyle = 'rgba(245, 158, 11, 0.75)';
  ctx.beginPath();
  ctx.arc(0, -13, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Balloon envelope
  const envGrad = ctx.createRadialGradient(-8, -42, 4, 0, -34, 28);
  envGrad.addColorStop(0, '#38bdf8');
  envGrad.addColorStop(0.55, '#0284c7');
  envGrad.addColorStop(1, '#0369a1');

  ctx.fillStyle = envGrad;
  ctx.beginPath();
  ctx.moveTo(-10, -14);
  ctx.bezierCurveTo(-28, -28, -28, -58, 0, -60);
  ctx.bezierCurveTo(28, -58, 28, -28, 10, -14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#075985';
  ctx.lineWidth = 1.3;
  ctx.stroke();

  // Decorative emerald center stripe
  ctx.fillStyle = '#10b981';
  ctx.beginPath();
  ctx.moveTo(-4, -14);
  ctx.bezierCurveTo(-11, -30, -11, -56, 0, -60);
  ctx.bezierCurveTo(11, -56, 11, -30, 4, -14);
  ctx.closePath();
  ctx.fill();

  // Highlight sheen
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, -46);
  ctx.quadraticCurveTo(-18, -36, -12, -24);
  ctx.stroke();

  ctx.restore();
}

export function computeNiceStep(range: number, targetTicks = 5): number {
  if (range <= 0) return 1;
  const rough = range / targetTicks;
  const pow10 = Math.pow(10, Math.floor(Math.log10(rough)));
  const norm = rough / pow10;
  let nice: number;
  if (norm < 1.5) nice = 1;
  else if (norm < 3) nice = 2;
  else if (norm < 7) nice = 5;
  else nice = 10;
  return nice * pow10;
}
