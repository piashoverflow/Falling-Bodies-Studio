import { Module2Snapshot } from '../physics/kinematics';
import { StudioStrings } from '../i18n/translations';
import {
  ScrubRegion,
  computeNiceStep,
  drawBlueprintBackground,
  drawLabelTag,
  drawMetallicSphere,
  drawRoundedRect,
  drawVectorArrow,
} from './canvasUtils';

export function renderModule2(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  snap: Module2Snapshot,
  showVectors: boolean,
  strings: StudioStrings
): ScrubRegion[] {
  drawBlueprintBackground(ctx, width, height);

  const scrubRegions: ScrubRegion[] = [];
  const pad = 20;
  const splitGap = 18;

  // Left half (~42%) Launch Tower, Right half (~58%) h-t and v-t plots
  const leftW = Math.max(210, Math.min(340, (width - pad * 2 - splitGap) * 0.42));
  const rightX = pad + leftW + splitGap;
  const rightW = Math.max(220, width - rightX - pad);

  // =========================================================================
  // LEFT PANEL: Calibrated Launch Tower with Dual Attached Vectors (v & g)
  // =========================================================================
  drawRoundedRect(ctx, pad, pad, leftW, height - pad * 2, 16);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.fill();
  ctx.strokeStyle = '#bae6fd';
  ctx.lineWidth = 1.25;
  ctx.stroke();

  // Panel Title
  ctx.save();
  ctx.font = '700 12.5px "Hind Siliguri", "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#0f172a';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(strings.canvas.launchTower, pad + 14, pad + 20);
  ctx.restore();

  const towerTopY = pad + 56;
  const groundY = height - pad - 34;
  const towerH = Math.max(120, groundY - towerTopY);
  const maxScaleH = Math.max(5, snap.hMax * 1.18);

  const mapHToY = (hVal: number) => groundY - (hVal / maxScaleH) * towerH;

  // Ground Launch Pad
  ctx.save();
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(pad + 12, groundY, leftW - 24, 16);
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(pad + 12, groundY);
  ctx.lineTo(pad + leftW - 12, groundY);
  ctx.stroke();

  // Launch pedestal
  const launchX = pad + leftW * 0.56;
  drawRoundedRect(ctx, launchX - 24, groundY - 6, 48, 8, 3);
  ctx.fillStyle = '#334155';
  ctx.fill();
  ctx.restore();

  // Vertical Meter Ruler on left side of launch column
  const rulerX = pad + 48;
  ctx.save();
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(rulerX, towerTopY);
  ctx.lineTo(rulerX, groundY);
  ctx.stroke();

  const hStep = computeNiceStep(maxScaleH, 5);
  ctx.font = '600 10px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#475569';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';

  for (let hTick = 0; hTick <= maxScaleH; hTick += hStep) {
    const y = mapHToY(hTick);
    if (y < towerTopY - 4) break;
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(rulerX - 6, y);
    ctx.lineTo(rulerX + 4, y);
    ctx.stroke();
    ctx.fillText(`${Math.round(hTick)}m`, rulerX - 9, y);
  }
  ctx.restore();

  // Maximum Height Dashed Reference Line
  const yPeak = mapHToY(snap.hMax);
  ctx.save();
  ctx.strokeStyle = '#059669';
  ctx.lineWidth = 1.4;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(rulerX + 4, yPeak);
  ctx.lineTo(pad + leftW - 14, yPeak);
  ctx.stroke();
  ctx.setLineDash([]);

  drawLabelTag(ctx, `Hmax = ${snap.hMax.toFixed(1)} m`, pad + leftW - 16, yPeak - 14, {
    bg: '#ecfdf5',
    border: '#34d399',
    color: '#047857',
    align: 'right',
    font: '700 10px "IBM Plex Mono", monospace',
  });
  ctx.restore();

  // Stroboscopic Equal-Height Symmetry Dots (Ascent left lane / Descent right lane slight offset)
  const pathOffset = 10;
  ctx.save();
  const strobeCount = 8;
  for (let i = 1; i < strobeCount; i++) {
    const frac = i / strobeCount;
    const tAsc = frac * snap.tUp;
    const tDesc = snap.tUp + frac * snap.tUp;
    const hAsc = snap.u * tAsc - 0.5 * snap.g * tAsc * tAsc;
    const hDesc = snap.u * tDesc - 0.5 * snap.g * tDesc * tDesc;

    if (snap.t >= tAsc) {
      ctx.fillStyle = 'rgba(5, 150, 105, 0.25)';
      ctx.beginPath();
      ctx.arc(launchX - pathOffset, mapHToY(hAsc), 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    if (snap.t >= tDesc) {
      ctx.fillStyle = 'rgba(225, 29, 72, 0.25)';
      ctx.beginPath();
      ctx.arc(launchX + pathOffset, mapHToY(hDesc), 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Current Object Position
  const ballY = mapHToY(snap.h) - 10;
  const ballX = launchX;

  // Vertical motion guide line
  ctx.save();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  ctx.setLineDash([3, 3]);
  ctx.beginPath();
  ctx.moveTo(ballX, groundY);
  ctx.lineTo(ballX, yPeak);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Dual Attached Vectors (Velocity v & Acceleration g)
  if (showVectors) {
    const maxArrowLen = Math.min(82, towerH * 0.28);
    const vLen = (Math.abs(snap.v) / Math.max(1, snap.u)) * maxArrowLen;

    // 1. Velocity Vector (v) attached to left side of sphere
    const vAnchorX = ballX - 18;
    if (snap.isAtPeak) {
      // Glowing v = 0 dot at maximum height!
      ctx.save();
      ctx.fillStyle = 'rgba(245, 158, 11, 0.28)';
      ctx.beginPath();
      ctx.arc(vAnchorX, ballY, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.arc(vAnchorX, ballY, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      drawLabelTag(ctx, 'v = 0 m/s', vAnchorX - 10, ballY, {
        bg: '#fffbeb',
        border: '#f59e0b',
        color: '#b45309',
        align: 'right',
        font: '700 10.5px "IBM Plex Mono", monospace',
      });
    } else if (vLen >= 5) {
      const goingUp = snap.v > 0;
      const vColor = goingUp ? '#059669' : '#e11d48';
      const vTipY = goingUp ? ballY - vLen : ballY + vLen;
      drawVectorArrow(ctx, vAnchorX, ballY, vAnchorX, vTipY, vColor, 3, 10);

      drawLabelTag(ctx, `v=${snap.v >= 0 ? '+' : ''}${snap.v.toFixed(1)}`, vAnchorX - 8, (ballY + vTipY) / 2, {
        bg: goingUp ? '#ecfdf5' : '#fff1f2',
        border: goingUp ? '#34d399' : '#fda4af',
        color: goingUp ? '#047857' : '#be123c',
        align: 'right',
        font: '700 10px "IBM Plex Mono", monospace',
      });
    }

    // 2. Acceleration Vector (g) ALWAYS attached to right side pointing downward!
    const gAnchorX = ballX + 18;
    const gLen = Math.min(54, Math.max(36, towerH * 0.16));
    const gTipY = ballY + gLen;
    drawVectorArrow(ctx, gAnchorX, ballY, gAnchorX, gTipY, '#0284c7', 3, 10);

    drawLabelTag(
      ctx,
      `g=-${snap.g.toFixed(1)}`,
      gAnchorX + 8,
      (ballY + gTipY) / 2,
      {
        bg: '#f0f9ff',
        border: '#38bdf8',
        color: '#0369a1',
        align: 'left',
        font: '700 10px "IBM Plex Mono", monospace',
      }
    );

    // Special misconception callout at Peak
    if (snap.isAtPeak) {
      drawLabelTag(ctx, strings.canvas.gConstantNote, ballX, ballY - 26, {
        bg: '#e0f2fe',
        border: '#0284c7',
        color: '#075985',
        font: '700 10.5px "Hind Siliguri", "IBM Plex Mono", sans-serif',
      });
    }
  }

  // Draw the Launched Sphere
  const sphereColor =
    snap.phase === 'peak'
      ? ['#f59e0b', '#b45309', '#fef08a']
      : snap.phase === 'descending' || snap.phase === 'landed'
      ? ['#e11d48', '#9f1239', '#fecdd3']
      : ['#059669', '#065f46', '#a7f3d0'];
  drawMetallicSphere(ctx, ballX, ballY, 12, sphereColor[0], sphereColor[1], sphereColor[2]);

  // =========================================================================
  // RIGHT HALF: Synchronized h-t (Top) and v-t (Bottom) Live Plots
  // =========================================================================
  const graphGap = 14;
  const graphH = (height - pad * 2 - graphGap) / 2;

  // --- TOP PLOT: Height vs Time (h-t) ---
  const htBox = { x: rightX, y: pad, w: rightW, h: graphH };
  drawRoundedRect(ctx, htBox.x, htBox.y, htBox.w, htBox.h, 16);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.fill();
  ctx.strokeStyle = '#bae6fd';
  ctx.lineWidth = 1.25;
  ctx.stroke();

  const gPadL = 52;
  const gPadR = 20;
  const gPadT = 36;
  const gPadB = 34;

  const htPlot = {
    x: htBox.x + gPadL,
    y: htBox.y + gPadT,
    w: Math.max(80, htBox.w - gPadL - gPadR),
    h: Math.max(60, htBox.h - gPadT - gPadB),
  };

  scrubRegions.push({
    x: htPlot.x,
    y: htPlot.y,
    width: htPlot.w,
    height: htPlot.h,
    tMin: 0,
    tMax: snap.tTotal,
  });

  // Title & drag hint
  ctx.save();
  ctx.font = '700 12px "Hind Siliguri", "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#0f172a';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(strings.canvas.htGraphTitle, htBox.x + 14, htBox.y + 18);

  ctx.font = '500 10px "Hind Siliguri", "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#64748b';
  ctx.textAlign = 'right';
  ctx.fillText(strings.canvas.dragToScrub, htBox.x + htBox.w - 14, htBox.y + 18);
  ctx.restore();

  const tToX = (tv: number) => htPlot.x + (tv / Math.max(0.01, snap.tTotal)) * htPlot.w;
  const hPlotMax = Math.max(5, snap.hMax * 1.18);
  const hToPlotY = (hv: number) => htPlot.y + htPlot.h - (hv / hPlotMax) * htPlot.h;

  // Grid & Axes for h-t
  ctx.save();
  const hGridStep = computeNiceStep(hPlotMax, 4);
  ctx.font = '500 10px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#475569';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';

  for (let hv = 0; hv <= hPlotMax; hv += hGridStep) {
    const py = hToPlotY(hv);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(htPlot.x, py);
    ctx.lineTo(htPlot.x + htPlot.w, py);
    ctx.stroke();
    ctx.fillText(`${Math.round(hv)}`, htPlot.x - 8, py);
  }

  const tStep = computeNiceStep(snap.tTotal, 5);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  for (let tv = 0; tv <= snap.tTotal + 0.001; tv += tStep) {
    const px = tToX(tv);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px, htPlot.y);
    ctx.lineTo(px, htPlot.y + htPlot.h);
    ctx.stroke();
    ctx.fillText(`${tv.toFixed(1)}s`, px, htPlot.y + htPlot.h + 6);
  }

  // Shaded Ascent vs Descent symmetry halves
  const peakX = tToX(snap.tUp);
  ctx.fillStyle = 'rgba(16, 185, 129, 0.055)';
  ctx.fillRect(htPlot.x, htPlot.y, peakX - htPlot.x, htPlot.h);
  ctx.fillStyle = 'rgba(225, 29, 72, 0.045)';
  ctx.fillRect(peakX, htPlot.y, htPlot.x + htPlot.w - peakX, htPlot.h);

  // Main Axes
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(htPlot.x, htPlot.y);
  ctx.lineTo(htPlot.x, htPlot.y + htPlot.h);
  ctx.lineTo(htPlot.x + htPlot.w, htPlot.y + htPlot.h);
  ctx.stroke();

  // Vertical symmetry line at t_up
  ctx.strokeStyle = 'rgba(5, 150, 105, 0.55)';
  ctx.setLineDash([4, 4]);
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(peakX, htPlot.y);
  ctx.lineTo(peakX, htPlot.y + htPlot.h);
  ctx.stroke();
  ctx.setLineDash([]);

  // Full guide parabola (dashed)
  ctx.strokeStyle = 'rgba(14, 165, 233, 0.35)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  const samples = 100;
  for (let i = 0; i <= samples; i++) {
    const tv = (i / samples) * snap.tTotal;
    const hv = Math.max(0, snap.u * tv - 0.5 * snap.g * tv * tv);
    const px = tToX(tv);
    const py = hToPlotY(hv);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.setLineDash([]);

  // Live traced parabola up to current time t
  ctx.strokeStyle = '#059669';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  const activeSamples = Math.max(2, Math.round((snap.t / Math.max(0.01, snap.tTotal)) * samples));
  for (let i = 0; i <= activeSamples; i++) {
    const tv = (i / activeSamples) * snap.t;
    const hv = Math.max(0, snap.u * tv - 0.5 * snap.g * tv * tv);
    const px = tToX(tv);
    const py = hToPlotY(hv);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Peak Marker dot
  const peakPlotY = hToPlotY(snap.hMax);
  ctx.fillStyle = '#059669';
  ctx.beginPath();
  ctx.arc(peakX, peakPlotY, 4, 0, Math.PI * 2);
  ctx.fill();
  drawLabelTag(ctx, `(${snap.tUp.toFixed(2)}s, ${snap.hMax.toFixed(1)}m)`, peakX, Math.max(htPlot.y + 12, peakPlotY - 14), {
    bg: '#ecfdf5',
    border: '#34d399',
    color: '#047857',
    font: '700 9.5px "IBM Plex Mono", monospace',
  });

  // Live Cursor on h-t
  const curX = tToX(snap.t);
  const curHY = hToPlotY(snap.h);
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)';
  ctx.setLineDash([3, 3]);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(curX, htPlot.y);
  ctx.lineTo(curX, htPlot.y + htPlot.h);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#059669';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(curX, curHY, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // --- BOTTOM PLOT: Velocity vs Time (v-t) ---
  const vtBox = { x: rightX, y: pad + graphH + graphGap, w: rightW, h: graphH };
  drawRoundedRect(ctx, vtBox.x, vtBox.y, vtBox.w, vtBox.h, 16);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.fill();
  ctx.strokeStyle = '#bae6fd';
  ctx.lineWidth = 1.25;
  ctx.stroke();

  const vtPlot = {
    x: vtBox.x + gPadL,
    y: vtBox.y + gPadT,
    w: Math.max(80, vtBox.w - gPadL - gPadR),
    h: Math.max(60, vtBox.h - gPadT - gPadB),
  };

  scrubRegions.push({
    x: vtPlot.x,
    y: vtPlot.y,
    width: vtPlot.w,
    height: vtPlot.h,
    tMin: 0,
    tMax: snap.tTotal,
  });

  ctx.save();
  ctx.font = '700 12px "Hind Siliguri", "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#0f172a';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(strings.canvas.vtGraphTitle, vtBox.x + 14, vtBox.y + 18);

  const vBound = Math.max(10, snap.u * 1.2);
  const vToPlotY = (vv: number) => vtPlot.y + vtPlot.h / 2 - (vv / vBound) * (vtPlot.h / 2);
  const zeroY = vToPlotY(0);

  // Grid lines for v-t
  const vStep = computeNiceStep(vBound, 2);
  ctx.font = '500 10px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#475569';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';

  for (let vv = -Math.floor(vBound / vStep) * vStep; vv <= vBound; vv += vStep) {
    const py = vToPlotY(vv);
    if (py < vtPlot.y - 2 || py > vtPlot.y + vtPlot.h + 2) continue;
    ctx.strokeStyle = vv === 0 ? '#334155' : 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = vv === 0 ? 1.5 : 1;
    ctx.beginPath();
    ctx.moveTo(vtPlot.x, py);
    ctx.lineTo(vtPlot.x + vtPlot.w, py);
    ctx.stroke();
    ctx.fillText(`${vv > 0 ? '+' : ''}${Math.round(vv)}`, vtPlot.x - 8, py);
  }

  // Time ticks along bottom of v-t
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  for (let tv = 0; tv <= snap.tTotal + 0.001; tv += tStep) {
    const px = vtPlot.x + (tv / Math.max(0.01, snap.tTotal)) * vtPlot.w;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px, vtPlot.y);
    ctx.lineTo(px, vtPlot.y + vtPlot.h);
    ctx.stroke();
    ctx.fillText(`${tv.toFixed(1)}s`, px, vtPlot.y + vtPlot.h + 6);
  }

  // Left vertical axis
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(vtPlot.x, vtPlot.y);
  ctx.lineTo(vtPlot.x, vtPlot.y + vtPlot.h);
  ctx.stroke();

  // Shaded Area under v-t curve (Ascent +Hmax Emerald, Descent -Hmax Rose)
  const vtPeakX = vtPlot.x + (snap.tUp / Math.max(0.01, snap.tTotal)) * vtPlot.w;
  const curVTX = vtPlot.x + (snap.t / Math.max(0.01, snap.tTotal)) * vtPlot.w;

  // Positive area (0 to min(t, tUp))
  const ascEndT = Math.min(snap.t, snap.tUp);
  if (ascEndT > 0.001) {
    const ascEndX = vtPlot.x + (ascEndT / Math.max(0.01, snap.tTotal)) * vtPlot.w;
    const ascEndV = snap.u - snap.g * ascEndT;
    ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
    ctx.beginPath();
    ctx.moveTo(vtPlot.x, zeroY);
    ctx.lineTo(vtPlot.x, vToPlotY(snap.u));
    ctx.lineTo(ascEndX, vToPlotY(ascEndV));
    ctx.lineTo(ascEndX, zeroY);
    ctx.closePath();
    ctx.fill();
  }

  // Negative area (tUp to t)
  if (snap.t > snap.tUp + 0.001) {
    const curV = snap.u - snap.g * snap.t;
    ctx.fillStyle = 'rgba(225, 29, 72, 0.14)';
    ctx.beginPath();
    ctx.moveTo(vtPeakX, zeroY);
    ctx.lineTo(curVTX, vToPlotY(curV));
    ctx.lineTo(curVTX, zeroY);
    ctx.closePath();
    ctx.fill();
  }

  // Full dashed guide line (+u to -u)
  ctx.strokeStyle = 'rgba(100, 116, 139, 0.35)';
  ctx.setLineDash([5, 4]);
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(vtPlot.x, vToPlotY(snap.u));
  ctx.lineTo(vtPlot.x + vtPlot.w, vToPlotY(-snap.u));
  ctx.stroke();
  ctx.setLineDash([]);

  // Live traced line up to t
  const curVY = vToPlotY(snap.v);
  ctx.strokeStyle = snap.v >= 0 ? '#059669' : '#e11d48';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(vtPlot.x, vToPlotY(snap.u));
  if (snap.t <= snap.tUp) {
    ctx.lineTo(curVTX, curVY);
    ctx.stroke();
  } else {
    ctx.strokeStyle = '#059669';
    ctx.lineTo(vtPeakX, zeroY);
    ctx.stroke();

    ctx.strokeStyle = '#e11d48';
    ctx.beginPath();
    ctx.moveTo(vtPeakX, zeroY);
    ctx.lineTo(curVTX, curVY);
    ctx.stroke();
  }

  // Zero-crossing marker at t_up
  ctx.fillStyle = '#d97706';
  ctx.beginPath();
  ctx.arc(vtPeakX, zeroY, 4, 0, Math.PI * 2);
  ctx.fill();

  drawLabelTag(ctx, 'v=0', vtPeakX + 24, zeroY - 12, {
    bg: '#fffbeb',
    border: '#f59e0b',
    color: '#b45309',
    font: '700 9.5px "IBM Plex Mono", monospace',
  });

  // Live Cursor on v-t
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)';
  ctx.setLineDash([3, 3]);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(curVTX, vtPlot.y);
  ctx.lineTo(curVTX, vtPlot.y + vtPlot.h);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = snap.v >= 0 ? '#059669' : '#e11d48';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(curVTX, curVY, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();

  return scrubRegions;
}
