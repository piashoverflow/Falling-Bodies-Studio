import { GalileoLawView, Module1Snapshot } from '../physics/kinematics';
import { StudioStrings } from '../i18n/translations';
import {
  ScrubRegion,
  computeNiceStep,
  drawBlueprintBackground,
  drawFeather,
  drawGoldCoin,
  drawLabelTag,
  drawMetallicSphere,
  drawRoundedRect,
  drawVectorArrow,
} from './canvasUtils';

export function renderModule1(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  snap: Module1Snapshot,
  lawView: GalileoLawView,
  showStrobe: boolean,
  leftEvacuated: boolean,
  strings: StudioStrings
): ScrubRegion[] {
  if (lawView === 2) {
    return renderLaw2View(ctx, width, height, snap, strings);
  }
  if (lawView === 3) {
    return renderLaw3View(ctx, width, height, snap, strings);
  }
  return renderLaw1View(ctx, width, height, snap, showStrobe, leftEvacuated, strings);
}

/* ========================================================================== */
/* LAW 1 EXPERIMENTAL VIEW: Air vs Vacuum Dual Drop Tubes (Equal Acceleration)*/
/* ========================================================================== */
function renderLaw1View(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  snap: Module1Snapshot,
  showStrobe: boolean,
  leftEvacuated: boolean,
  strings: StudioStrings
): ScrubRegion[] {
  drawBlueprintBackground(ctx, width, height);

  const padTop = 64;
  const padBottom = 56;
  const padLeft = 24;
  const padRight = 24;

  const usableW = width - padLeft - padRight;
  const tubeTop = padTop + 14;
  const tubeBottom = height - padBottom - 14;
  const tubeH = Math.max(160, tubeBottom - tubeTop);

  const showStrobeCol = showStrobe && usableW >= 500;
  const rulerW = 54;
  const strobeColW = showStrobeCol ? Math.min(185, Math.max(130, usableW * 0.23)) : 0;
  const gap = Math.min(22, Math.max(10, usableW * 0.025));
  const tubesTotalW = usableW - rulerW - strobeColW - (showStrobeCol ? gap * 3 : gap * 2);
  const tubeW = Math.min(230, Math.max(110, tubesTotalW / 2));

  const contentTotalW = tubeW * 2 + rulerW + strobeColW + (showStrobeCol ? gap * 3 : gap * 2);
  const startX = padLeft + Math.max(0, (usableW - contentTotalW) / 2);

  const leftTubeX = startX;
  const rulerX = leftTubeX + tubeW + gap;
  const rightTubeX = rulerX + rulerW + gap;
  const strobeX = rightTubeX + tubeW + gap;

  const mapFallToY = (fallDist: number) => {
    const startObjY = tubeTop + 26;
    const endObjY = tubeBottom - 20;
    const ratio = Math.min(1, Math.max(0, fallDist / snap.H));
    return startObjY + ratio * (endObjY - startObjY);
  };

  // Top Header Strip
  ctx.save();
  ctx.font = '700 13px "Hind Siliguri", "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#0f172a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const leftTitle = leftEvacuated ? strings.canvas.vacuumTubeTitle : strings.canvas.airTubeTitle;
  const leftSub = leftEvacuated ? strings.canvas.pressureVac : strings.canvas.pressureAir;
  ctx.fillText(leftTitle, leftTubeX + tubeW / 2, 24);
  ctx.font = '600 10.5px "IBM Plex Mono", "Hind Siliguri", monospace';
  ctx.fillStyle = leftEvacuated ? '#059669' : '#0284c7';
  ctx.fillText(leftSub, leftTubeX + tubeW / 2, 42);

  ctx.font = '700 13px "Hind Siliguri", "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#0f172a';
  ctx.fillText(strings.canvas.vacuumTubeTitle, rightTubeX + tubeW / 2, 24);
  ctx.font = '600 10.5px "IBM Plex Mono", "Hind Siliguri", monospace';
  ctx.fillStyle = '#059669';
  ctx.fillText(strings.canvas.pressureVac, rightTubeX + tubeW / 2, 42);

  if (showStrobeCol) {
    ctx.font = '700 12px "Hind Siliguri", "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#0f172a';
    ctx.fillText(strings.canvas.strobeScale, strobeX + strobeColW / 2, 24);
    ctx.font = '600 10.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#059669';
    ctx.fillText('hₙ = ½g(2n - 1)', strobeX + strobeColW / 2, 42);
  }
  ctx.restore();

  const drawGlassTube = (
    x: number,
    w: number,
    isVacuum: boolean,
    impactFlash: boolean,
    impactTimeText: string | null
  ) => {
    ctx.save();
    drawRoundedRect(ctx, x, tubeTop, w, tubeH, 16);
    ctx.fillStyle = isVacuum ? 'rgba(236, 253, 245, 0.55)' : 'rgba(224, 242, 254, 0.65)';
    ctx.fill();

    const glassGrad = ctx.createLinearGradient(x, 0, x + w, 0);
    glassGrad.addColorStop(0, 'rgba(255, 255, 255, 0.78)');
    glassGrad.addColorStop(0.14, 'rgba(255, 255, 255, 0.12)');
    glassGrad.addColorStop(0.84, 'rgba(14, 165, 233, 0.04)');
    glassGrad.addColorStop(0.94, 'rgba(255, 255, 255, 0.65)');
    glassGrad.addColorStop(1, 'rgba(186, 230, 253, 0.45)');
    ctx.fillStyle = glassGrad;
    ctx.fill();

    if (!isVacuum) {
      ctx.fillStyle = 'rgba(2, 132, 199, 0.16)';
      for (let i = 0; i < 28; i++) {
        const px = x + 14 + ((i * 53) % Math.max(20, Math.floor(w - 28)));
        const py = tubeTop + 34 + ((i * 79) % Math.max(40, Math.floor(tubeH - 64)));
        const drift = Math.sin(snap.t * 1.4 + i) * 3;
        ctx.beginPath();
        ctx.arc(px + drift, py, 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.strokeStyle = isVacuum ? '#6ee7b7' : '#7dd3fc';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Top electromagnetic release cap
    drawRoundedRect(ctx, x - 4, tubeTop - 10, w + 8, 18, 7);
    const capGrad = ctx.createLinearGradient(x, tubeTop - 10, x, tubeTop + 8);
    capGrad.addColorStop(0, '#334155');
    capGrad.addColorStop(1, '#0f172a');
    ctx.fillStyle = capGrad;
    ctx.fill();

    // Release rail line at 0m
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.22)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 6, mapFallToY(0));
    ctx.lineTo(x + w - 6, mapFallToY(0));
    ctx.stroke();
    ctx.setLineDash([]);

    // Bottom Piezoelectric Sensor Plate
    const plateY = tubeBottom - 10;
    drawRoundedRect(ctx, x - 4, plateY, w + 8, 16, 7);
    ctx.fillStyle = impactFlash ? '#059669' : '#1e293b';
    ctx.fill();

    ctx.fillStyle = impactFlash ? '#6ee7b7' : isVacuum ? '#10b981' : '#38bdf8';
    ctx.fillRect(x + 10, plateY + 2, w - 20, 3);

    if (impactTimeText) {
      drawLabelTag(ctx, impactTimeText, x + w / 2, tubeBottom + 24, {
        bg: impactFlash ? '#ecfdf5' : '#ffffff',
        border: impactFlash ? '#10b981' : '#bae6fd',
        color: impactFlash ? '#047857' : '#0f172a',
        font: '700 10.5px "IBM Plex Mono", "Hind Siliguri", monospace',
      });
    } else {
      ctx.font = '600 10.5px "IBM Plex Mono", "Hind Siliguri", monospace';
      ctx.fillStyle = '#64748b';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(strings.canvas.sensorPlate, x + w / 2, tubeBottom + 24);
    }

    ctx.restore();
  };

  const leftImpactFlash = leftEvacuated
    ? snap.vacLanded
    : snap.airCoinLanded && snap.airFeatherLanded;
  const leftBottomText = leftEvacuated
    ? snap.vacLanded
      ? `${strings.canvas.simultaneousHit} ${snap.tVacLand.toFixed(3)}s`
      : null
    : snap.airCoinLanded
    ? snap.airFeatherLanded
      ? `Au: ${snap.tAirCoinLand.toFixed(2)}s | Feather: ${snap.tAirFeatherLand.toFixed(2)}s`
      : `Au: ${snap.tAirCoinLand.toFixed(2)}s`
    : null;

  drawGlassTube(leftTubeX, tubeW, leftEvacuated, leftImpactFlash, leftBottomText);

  const rightBottomText = snap.vacLanded
    ? `${strings.canvas.simultaneousHit} ${snap.tVacLand.toFixed(3)}s`
    : null;
  drawGlassTube(rightTubeX, tubeW, true, snap.vacLanded, rightBottomText);

  // Stroboscopic Bands inside Right Tube & Strobe Column
  if (showStrobe && snap.intervals.length > 0) {
    ctx.save();
    for (let i = 0; i < snap.intervals.length; i++) {
      const iv = snap.intervals[i];
      const y1 = mapFallToY(iv.hStart);
      const y2 = mapFallToY(iv.hEnd);
      const bandH = Math.max(2, y2 - y1);
      const isEven = i % 2 === 0;

      if (iv.reached) {
        ctx.fillStyle = isEven ? 'rgba(14, 165, 233, 0.11)' : 'rgba(16, 185, 129, 0.14)';
        ctx.fillRect(rightTubeX + 3, y1, tubeW - 6, bandH);

        ctx.strokeStyle = isEven ? 'rgba(2, 132, 199, 0.45)' : 'rgba(5, 150, 105, 0.5)';
        ctx.setLineDash([3, 3]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(rightTubeX + 4, y2);
        ctx.lineTo(rightTubeX + tubeW - 4, y2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = isEven ? 'rgba(2, 132, 199, 0.35)' : 'rgba(5, 150, 105, 0.42)';
        ctx.beginPath();
        ctx.arc(rightTubeX + tubeW / 2, y2, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = isEven ? '#0284c7' : '#059669';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      if (showStrobeCol) {
        ctx.globalAlpha = iv.reached ? 1 : 0.35;
        drawRoundedRect(ctx, strobeX, y1 + 1, strobeColW, Math.max(4, bandH - 2), 6);
        ctx.fillStyle = isEven ? 'rgba(14, 165, 233, 0.16)' : 'rgba(16, 185, 129, 0.18)';
        ctx.fill();
        ctx.strokeStyle = isEven ? '#38bdf8' : '#34d399';
        ctx.lineWidth = 1;
        ctx.stroke();

        if (bandH >= 18) {
          const midY = (y1 + y2) / 2;
          ctx.font = '700 10.5px "IBM Plex Mono", monospace';
          ctx.fillStyle = isEven ? '#0369a1' : '#047857';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText(`t=${iv.second}s`, strobeX + 8, midY);

          ctx.textAlign = 'center';
          ctx.fillStyle = '#0f172a';
          ctx.fillText(`${iv.deltaH.toFixed(1)}m`, strobeX + strobeColW * 0.54, midY);

          ctx.textAlign = 'right';
          ctx.fillStyle = isEven ? '#0284c7' : '#059669';
          ctx.fillText(`${iv.oddRatio}×`, strobeX + strobeColW - 8, midY);
        }
        ctx.globalAlpha = 1;
      }
    }
    ctx.restore();
  }

  // Center Calibrated Vertical Meter Scale (0 m down to H m)
  ctx.save();
  const rulerMidX = rulerX + rulerW / 2;
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(rulerMidX, mapFallToY(0));
  ctx.lineTo(rulerMidX, mapFallToY(snap.H));
  ctx.stroke();

  const stepM = computeNiceStep(snap.H, 6);
  ctx.font = '600 10px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let m = 0; m <= snap.H + 0.001; m += stepM) {
    const y = mapFallToY(m);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(rulerMidX - 18, y);
    ctx.lineTo(rulerMidX - 10, y);
    ctx.moveTo(rulerMidX + 10, y);
    ctx.lineTo(rulerMidX + 18, y);
    ctx.stroke();

    ctx.fillStyle = '#f0f9ff';
    ctx.fillRect(rulerMidX - 14, y - 6, 28, 12);
    ctx.fillStyle = '#0f172a';
    ctx.fillText(`${Math.round(m)}m`, rulerMidX, y);
  }

  if (snap.H % stepM > stepM * 0.25) {
    const yEnd = mapFallToY(snap.H);
    ctx.fillStyle = '#f0f9ff';
    ctx.fillRect(rulerMidX - 16, yEnd - 6, 32, 12);
    ctx.fillStyle = '#047857';
    ctx.fillText(`${snap.H}m`, rulerMidX, yEnd);
  }
  ctx.restore();

  // Falling Objects in Left Tube
  const leftCoinX = leftTubeX + tubeW * 0.32;
  const leftFeatherBaseX = leftTubeX + tubeW * 0.68;
  const leftFeatherX = leftFeatherBaseX + snap.featherFlutterX * Math.min(18, tubeW * 0.12);
  const leftCoinY = mapFallToY(snap.airCoinFall);
  const leftFeatherY = mapFallToY(snap.airFeatherFall);

  ctx.save();
  ctx.strokeStyle = 'rgba(100, 116, 139, 0.18)';
  ctx.setLineDash([2, 4]);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(leftCoinX, mapFallToY(0));
  ctx.lineTo(leftCoinX, leftCoinY);
  ctx.moveTo(leftFeatherBaseX, mapFallToY(0));
  ctx.lineTo(leftFeatherX, leftFeatherY);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  drawGoldCoin(ctx, leftCoinX, leftCoinY, 10.5);
  drawFeather(ctx, leftFeatherX, leftFeatherY, snap.featherFlutterAngle, 0.92);

  // Falling Objects in Right Tube (Evacuated Vacuum — exact lockstep!)
  const rightCoinX = rightTubeX + tubeW * 0.32;
  const rightFeatherX = rightTubeX + tubeW * 0.68;
  const rightObjY = mapFallToY(snap.vacCoinFall);

  ctx.save();
  ctx.strokeStyle = 'rgba(5, 150, 105, 0.65)';
  ctx.lineWidth = 1.4;
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.moveTo(rightCoinX + 12, rightObjY);
  ctx.lineTo(rightFeatherX - 16, rightObjY);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  drawGoldCoin(ctx, rightCoinX, rightObjY, 10.5);
  drawFeather(ctx, rightFeatherX, rightObjY, 0, 0.92);

  // Live Lockstep Label proving 1st Law: h₁ = h₂
  if (snap.t > 0.02) {
    drawLabelTag(
      ctx,
      `h₁ = h₂ = ${snap.vacCoinFall.toFixed(1)}m`,
      rightTubeX + tubeW / 2,
      Math.max(tubeTop + 20, rightObjY - 22),
      {
        bg: 'rgba(236, 253, 245, 0.96)',
        border: '#34d399',
        color: '#047857',
        font: '700 10px "IBM Plex Mono", monospace',
        paddingX: 6,
        paddingY: 3,
      }
    );
  }

  return [];
}

/* ========================================================================== */
/* LAW 2 EXPERIMENTAL VIEW: v ∝ t ⇒ v = gt (Free Fall Tower + Live v-t Plot)  */
/* ========================================================================== */
function renderLaw2View(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  snap: Module1Snapshot,
  strings: StudioStrings
): ScrubRegion[] {
  drawBlueprintBackground(ctx, width, height);

  const scrubRegions: ScrubRegion[] = [];
  const pad = 20;
  const splitGap = 18;
  const leftW = Math.max(220, Math.min(360, (width - pad * 2 - splitGap) * 0.42));
  const rightX = pad + leftW + splitGap;
  const rightW = Math.max(230, width - rightX - pad);

  const tActive = Math.min(snap.t, snap.tVacLand);
  const vMax = snap.g * snap.tVacLand;

  // --- LEFT PANEL: Vacuum Free-Fall Tower with Expanding Velocity Vector ---
  drawRoundedRect(ctx, pad, pad, leftW, height - pad * 2, 16);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.fill();
  ctx.strokeStyle = '#bae6fd';
  ctx.lineWidth = 1.25;
  ctx.stroke();

  ctx.save();
  ctx.font = '700 12px "Hind Siliguri", "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#0f172a';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(strings.canvas.law2TowerTitle, pad + 14, pad + 20);
  ctx.restore();

  const towerTopY = pad + 56;
  const towerBottomY = height - pad - 42;
  const towerH = Math.max(150, towerBottomY - towerTopY);
  const mapFallToY = (hVal: number) => towerTopY + (Math.min(snap.H, hVal) / snap.H) * towerH;

  // Meter Scale on left edge
  const rulerX = pad + 46;
  ctx.save();
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(rulerX, towerTopY);
  ctx.lineTo(rulerX, towerBottomY);
  ctx.stroke();

  const stepM = computeNiceStep(snap.H, 5);
  ctx.font = '600 10px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#475569';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let m = 0; m <= snap.H + 0.001; m += stepM) {
    const y = mapFallToY(m);
    ctx.strokeStyle = '#64748b';
    ctx.beginPath();
    ctx.moveTo(rulerX - 6, y);
    ctx.lineTo(rulerX + 4, y);
    ctx.stroke();
    ctx.fillText(`${Math.round(m)}m`, rulerX - 9, y);
  }
  ctx.restore();

  // Vacuum drop channel backdrop
  const dropX = pad + leftW * 0.52;
  ctx.save();
  drawRoundedRect(ctx, dropX - 38, towerTopY - 12, 76, towerH + 24, 14);
  ctx.fillStyle = 'rgba(236, 253, 245, 0.5)';
  ctx.fill();
  ctx.strokeStyle = '#6ee7b7';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Top electromagnet release
  drawRoundedRect(ctx, dropX - 42, towerTopY - 18, 84, 12, 5);
  ctx.fillStyle = '#0f172a';
  ctx.fill();

  // Bottom impact plate
  drawRoundedRect(ctx, dropX - 42, towerBottomY + 6, 84, 12, 5);
  ctx.fillStyle = snap.vacLanded ? '#059669' : '#1e293b';
  ctx.fill();
  ctx.restore();

  // Stroboscopic Velocity Checkpoints at t = 1s, 2s, 3s, ...
  for (const iv of snap.intervals) {
    const sy = mapFallToY(iv.hEnd);
    ctx.save();
    ctx.globalAlpha = iv.reached ? 1 : 0.3;
    ctx.strokeStyle = '#34d399';
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(dropX - 34, sy);
    ctx.lineTo(dropX + 34, sy);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = 'rgba(5, 150, 105, 0.35)';
    ctx.beginPath();
    ctx.arc(dropX, sy, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Right-side velocity checkpoint readout
    drawLabelTag(ctx, `t=${iv.second}s: ${iv.velocityAtEnd.toFixed(1)} m/s`, dropX + 46, sy, {
      bg: iv.reached ? '#ecfdf5' : '#f8fafc',
      border: iv.reached ? '#34d399' : '#cbd5e1',
      color: iv.reached ? '#047857' : '#64748b',
      align: 'left',
      font: '700 9.5px "IBM Plex Mono", monospace',
      paddingX: 5,
      paddingY: 3,
    });
    ctx.restore();
  }

  // Falling Sphere + Linearly Growing Velocity Vector
  const sphereY = mapFallToY(snap.vacCoinFall);
  const maxVecLen = Math.min(86, towerH * 0.28);
  const vecLen = (snap.vacVelocity / Math.max(1, vMax)) * maxVecLen;

  if (vecLen >= 5) {
    drawVectorArrow(ctx, dropX, sphereY + 10, dropX, sphereY + 10 + vecLen, '#059669', 3.4, 11);
  }
  drawMetallicSphere(ctx, dropX, sphereY, 11, '#0284c7', '#075985', '#bae6fd');

  // Live Velocity Badge
  drawLabelTag(
    ctx,
    `v = ${snap.vacVelocity.toFixed(2)} m/s`,
    dropX,
    Math.max(towerTopY + 14, sphereY - 22),
    {
      bg: '#ecfdf5',
      border: '#10b981',
      color: '#047857',
      font: '700 10.5px "IBM Plex Mono", monospace',
    }
  );

  // --- RIGHT PANEL: Synchronized v-t Linear Proof Graph ---
  drawRoundedRect(ctx, rightX, pad, rightW, height - pad * 2, 16);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.fill();
  ctx.strokeStyle = '#bae6fd';
  ctx.lineWidth = 1.25;
  ctx.stroke();

  const gPadL = 56;
  const gPadR = 26;
  const gPadT = 68;
  const gPadB = 52;

  const plot = {
    x: rightX + gPadL,
    y: pad + gPadT,
    w: Math.max(100, rightW - gPadL - gPadR),
    h: Math.max(140, height - pad * 2 - gPadT - gPadB),
  };

  scrubRegions.push({
    x: plot.x,
    y: plot.y,
    width: plot.w,
    height: plot.h,
    tMin: 0,
    tMax: snap.tVacLand,
  });

  // Graph Header & Formula Proof Strip
  ctx.save();
  ctx.font = '700 12.5px "Hind Siliguri", "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#0f172a';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(strings.canvas.law2VtTitle, rightX + 16, pad + 20);

  ctx.font = '500 10px "Hind Siliguri", "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#64748b';
  ctx.textAlign = 'right';
  ctx.fillText(strings.canvas.dragToScrub, rightX + rightW - 16, pad + 20);

  // Live Formula Verification Bar inside Graph Card
  const ratioStr =
    tActive > 0.05
      ? `v / t = ${snap.vacVelocity.toFixed(2)} / ${tActive.toFixed(2)} = ${snap.g.toFixed(2)} m/s²`
      : `v = g·t = ${snap.g.toFixed(2)} × 0.00 = 0.00 m/s`;
  drawLabelTag(ctx, `v ∝ t  ⇒  ${ratioStr}`, rightX + rightW / 2, pad + 44, {
    bg: '#ecfdf5',
    border: '#34d399',
    color: '#047857',
    font: '700 11px "IBM Plex Mono", monospace',
    paddingX: 10,
    paddingY: 5,
  });
  ctx.restore();

  const tPlotMax = Math.max(1, snap.tVacLand * 1.05);
  const vPlotMax = Math.max(10, vMax * 1.12);
  const tToX = (tv: number) => plot.x + (tv / tPlotMax) * plot.w;
  const vToY = (vv: number) => plot.y + plot.h - (vv / vPlotMax) * plot.h;

  // Grid & Axes
  ctx.save();
  const vStep = computeNiceStep(vPlotMax, 5);
  ctx.font = '500 10px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#475569';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let vv = 0; vv <= vPlotMax; vv += vStep) {
    const py = vToY(vv);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(plot.x, py);
    ctx.lineTo(plot.x + plot.w, py);
    ctx.stroke();
    ctx.fillText(`${Math.round(vv)}`, plot.x - 8, py);
  }

  const tStep = computeNiceStep(tPlotMax, 5);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  for (let tv = 0; tv <= tPlotMax + 0.001; tv += tStep) {
    const px = tToX(tv);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px, plot.y);
    ctx.lineTo(px, plot.y + plot.h);
    ctx.stroke();
    ctx.fillText(`${tv.toFixed(1)}s`, px, plot.y + plot.h + 8);
  }

  // Axis Titles
  ctx.font = '600 10.5px "Hind Siliguri", "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#334155';
  ctx.fillText(strings.canvas.timeAxis, plot.x + plot.w / 2, plot.y + plot.h + 26);

  ctx.save();
  ctx.translate(rightX + 16, plot.y + plot.h / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.fillText(strings.canvas.velocityAxis, 0, 0);
  ctx.restore();

  // Main Axes
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(plot.x, plot.y);
  ctx.lineTo(plot.x, plot.y + plot.h);
  ctx.lineTo(plot.x + plot.w, plot.y + plot.h);
  ctx.stroke();

  // Shaded triangle area under v-t curve (equals distance h = ½gt²)
  const curX = tToX(tActive);
  const curY = vToY(snap.vacVelocity);
  if (tActive > 0.01) {
    ctx.fillStyle = 'rgba(16, 185, 129, 0.11)';
    ctx.beginPath();
    ctx.moveTo(tToX(0), vToY(0));
    ctx.lineTo(curX, curY);
    ctx.lineTo(curX, vToY(0));
    ctx.closePath();
    ctx.fill();
  }

  // Slope Staircase Steps (Δt = 1s -> Δv = +g) proving constant slope!
  for (const iv of snap.intervals) {
    const x0 = tToX(iv.second - 1);
    const y0 = vToY(snap.g * (iv.second - 1));
    const x1 = tToX(iv.second);
    const y1 = vToY(iv.velocityAtEnd);

    ctx.save();
    ctx.globalAlpha = iv.reached ? 0.95 : 0.25;
    ctx.strokeStyle = '#0284c7';
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    ctx.setLineDash([]);

    if (iv.reached && x1 - x0 > 34) {
      ctx.font = '700 9.5px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#0369a1';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`+${snap.g.toFixed(1)}`, x1 + 4, (y0 + y1) / 2);
    }
    ctx.restore();
  }

  // Full guide straight line
  ctx.strokeStyle = 'rgba(5, 150, 105, 0.32)';
  ctx.setLineDash([5, 4]);
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(tToX(0), vToY(0));
  ctx.lineTo(tToX(snap.tVacLand), vToY(vMax));
  ctx.stroke();
  ctx.setLineDash([]);

  // Live traced solid line
  ctx.strokeStyle = '#059669';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(tToX(0), vToY(0));
  ctx.lineTo(curX, curY);
  ctx.stroke();

  // Integer-second dots along the line
  for (const iv of snap.intervals) {
    if (!iv.reached) continue;
    ctx.fillStyle = '#059669';
    ctx.beginPath();
    ctx.arc(tToX(iv.second), vToY(iv.velocityAtEnd), 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Slope annotation badge
  drawLabelTag(ctx, strings.canvas.law2SlopeNote, plot.x + plot.w * 0.34, plot.y + 22, {
    bg: '#f0f9ff',
    border: '#38bdf8',
    color: '#0369a1',
    font: '700 10.5px "Hind Siliguri", "IBM Plex Mono", sans-serif',
  });

  // Live cursor crosshairs + ring
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.32)';
  ctx.setLineDash([3, 3]);
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(curX, plot.y + plot.h);
  ctx.lineTo(curX, curY);
  ctx.lineTo(plot.x, curY);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#059669';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(curX, curY, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();

  return scrubRegions;
}

/* ========================================================================== */
/* LAW 3 EXPERIMENTAL VIEW: h ∝ t² ⇒ h = ½gt² (Strobe Bands + h-t & h-t²)     */
/* ========================================================================== */
function renderLaw3View(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  snap: Module1Snapshot,
  strings: StudioStrings
): ScrubRegion[] {
  drawBlueprintBackground(ctx, width, height);

  const scrubRegions: ScrubRegion[] = [];
  const pad = 20;
  const splitGap = 18;
  const leftW = Math.max(230, Math.min(370, (width - pad * 2 - splitGap) * 0.44));
  const rightX = pad + leftW + splitGap;
  const rightW = Math.max(220, width - rightX - pad);

  const tActive = Math.min(snap.t, snap.tVacLand);

  // --- LEFT PANEL: Dedicated Stroboscopic 1:3:5:7 & 1²:2²:3²:4² Tower ---
  drawRoundedRect(ctx, pad, pad, leftW, height - pad * 2, 16);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.fill();
  ctx.strokeStyle = '#bae6fd';
  ctx.lineWidth = 1.25;
  ctx.stroke();

  ctx.save();
  ctx.font = '700 12px "Hind Siliguri", "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#0f172a';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(strings.canvas.law3TowerTitle, pad + 14, pad + 20);
  ctx.restore();

  const towerTopY = pad + 54;
  const towerBottomY = height - pad - 34;
  const towerH = Math.max(150, towerBottomY - towerTopY);
  const mapFallToY = (hVal: number) => towerTopY + (Math.min(snap.H, hVal) / snap.H) * towerH;

  // Meter Scale
  const rulerX = pad + 44;
  ctx.save();
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(rulerX, towerTopY);
  ctx.lineTo(rulerX, towerBottomY);
  ctx.stroke();

  const stepM = computeNiceStep(snap.H, 5);
  ctx.font = '600 9.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#475569';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let m = 0; m <= snap.H + 0.001; m += stepM) {
    const y = mapFallToY(m);
    ctx.strokeStyle = '#64748b';
    ctx.beginPath();
    ctx.moveTo(rulerX - 5, y);
    ctx.lineTo(rulerX + 4, y);
    ctx.stroke();
    ctx.fillText(`${Math.round(m)}m`, rulerX - 8, y);
  }
  ctx.restore();

  const bandX = rulerX + 12;
  const bandW = leftW - (bandX - pad) - 14;
  const sphereLaneX = bandX + 26;

  // Alternating Sky-Blue & Emerald-Green 1:3:5:7 Strobe Bands
  ctx.save();
  for (let i = 0; i < snap.intervals.length; i++) {
    const iv = snap.intervals[i];
    const y1 = mapFallToY(iv.hStart);
    const y2 = mapFallToY(iv.hEnd);
    const bH = Math.max(3, y2 - y1);
    const isEven = i % 2 === 0;

    ctx.globalAlpha = iv.reached ? 1 : 0.34;
    drawRoundedRect(ctx, bandX, y1 + 1, bandW, Math.max(4, bH - 2), 8);
    ctx.fillStyle = isEven ? 'rgba(14, 165, 233, 0.14)' : 'rgba(16, 185, 129, 0.16)';
    ctx.fill();
    ctx.strokeStyle = isEven ? '#38bdf8' : '#34d399';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Ghost stroboscopic snapshot sphere at y2
    ctx.fillStyle = isEven ? 'rgba(2, 132, 199, 0.36)' : 'rgba(5, 150, 105, 0.42)';
    ctx.beginPath();
    ctx.arc(sphereLaneX, y2, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = isEven ? '#0284c7' : '#059669';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    if (bH >= 18) {
      const midY = (y1 + y2) / 2;
      ctx.font = '700 10.5px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#0f172a';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`t=${iv.second}s · Δh=${iv.deltaH.toFixed(1)}m`, sphereLaneX + 16, midY);

      ctx.textAlign = 'right';
      ctx.fillStyle = isEven ? '#0369a1' : '#047857';
      ctx.fillText(`${iv.oddRatio}× (Σ=${iv.second * iv.second}d)`, bandX + bandW - 8, midY);
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  // Active Falling Sphere
  const curSphereY = mapFallToY(snap.vacCoinFall);
  drawMetallicSphere(ctx, sphereLaneX, curSphereY, 10.5, '#059669', '#065f46', '#a7f3d0');

  // --- RIGHT HALF: Dual Proof Plots (Top: h-t Parabola, Bottom: h-t² Straight Line) ---
  const graphGap = 14;
  const graphH = (height - pad * 2 - graphGap) / 2;
  const gPadL = 52;
  const gPadR = 20;
  const gPadT = 40;
  const gPadB = 34;

  // === TOP PLOT: h vs t (Parabola) ===
  const htBox = { x: rightX, y: pad, w: rightW, h: graphH };
  drawRoundedRect(ctx, htBox.x, htBox.y, htBox.w, htBox.h, 16);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.fill();
  ctx.strokeStyle = '#bae6fd';
  ctx.lineWidth = 1.25;
  ctx.stroke();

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
    tMax: snap.tVacLand,
  });

  ctx.save();
  ctx.font = '700 11.5px "Hind Siliguri", "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#0f172a';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(strings.canvas.law3HtTitle, htBox.x + 14, htBox.y + 18);

  const tPlotMax = Math.max(1, snap.tVacLand * 1.04);
  const hPlotMax = Math.max(10, snap.H * 1.12);
  const tToX = (tv: number) => htPlot.x + (tv / tPlotMax) * htPlot.w;
  const hToY1 = (hv: number) => htPlot.y + htPlot.h - (hv / hPlotMax) * htPlot.h;

  // Grid & Axes for h-t
  const hStep = computeNiceStep(hPlotMax, 4);
  ctx.font = '500 9.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#475569';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let hv = 0; hv <= hPlotMax; hv += hStep) {
    const py = hToY1(hv);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.beginPath();
    ctx.moveTo(htPlot.x, py);
    ctx.lineTo(htPlot.x + htPlot.w, py);
    ctx.stroke();
    ctx.fillText(`${Math.round(hv)}`, htPlot.x - 8, py);
  }

  const tStep = computeNiceStep(tPlotMax, 5);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  for (let tv = 0; tv <= tPlotMax + 0.001; tv += tStep) {
    const px = tToX(tv);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.beginPath();
    ctx.moveTo(px, htPlot.y);
    ctx.lineTo(px, htPlot.y + htPlot.h);
    ctx.stroke();
    ctx.fillText(`${tv.toFixed(1)}s`, px, htPlot.y + htPlot.h + 6);
  }

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(htPlot.x, htPlot.y);
  ctx.lineTo(htPlot.x, htPlot.y + htPlot.h);
  ctx.lineTo(htPlot.x + htPlot.w, htPlot.y + htPlot.h);
  ctx.stroke();

  // Guide parabola
  ctx.strokeStyle = 'rgba(2, 132, 199, 0.32)';
  ctx.setLineDash([4, 4]);
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i <= 80; i++) {
    const tv = (i / 80) * snap.tVacLand;
    const hv = 0.5 * snap.g * tv * tv;
    if (i === 0) ctx.moveTo(tToX(tv), hToY1(hv));
    else ctx.lineTo(tToX(tv), hToY1(hv));
  }
  ctx.stroke();
  ctx.setLineDash([]);

  // Active traced parabola
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  for (let i = 0; i <= 60; i++) {
    const tv = (i / 60) * tActive;
    const hv = 0.5 * snap.g * tv * tv;
    if (i === 0) ctx.moveTo(tToX(tv), hToY1(hv));
    else ctx.lineTo(tToX(tv), hToY1(hv));
  }
  ctx.stroke();

  // Integer-second markers
  for (const iv of snap.intervals) {
    if (!iv.reached) continue;
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.arc(tToX(iv.second), hToY1(iv.hEnd), 3.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Live cursor
  const cX1 = tToX(tActive);
  const cY1 = hToY1(snap.vacCoinFall);
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cX1, cY1, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // === BOTTOM PLOT: h vs t² (Linearized Straight Line proving h ∝ t²) ===
  const ht2Box = { x: rightX, y: pad + graphH + graphGap, w: rightW, h: graphH };
  drawRoundedRect(ctx, ht2Box.x, ht2Box.y, ht2Box.w, ht2Box.h, 16);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.fill();
  ctx.strokeStyle = '#bae6fd';
  ctx.lineWidth = 1.25;
  ctx.stroke();

  const ht2Plot = {
    x: ht2Box.x + gPadL,
    y: ht2Box.y + gPadT,
    w: Math.max(80, ht2Box.w - gPadL - gPadR),
    h: Math.max(60, ht2Box.h - gPadT - gPadB),
  };

  scrubRegions.push({
    x: ht2Plot.x,
    y: ht2Plot.y,
    width: ht2Plot.w,
    height: ht2Plot.h,
    tMin: 0,
    tMax: snap.tVacLand,
    isTimeSquared: true,
  });

  ctx.save();
  ctx.font = '700 11.5px "Hind Siliguri", "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#0f172a';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(strings.canvas.law3Ht2Title, ht2Box.x + 14, ht2Box.y + 18);

  const halfG = 0.5 * snap.g;
  const ratioText =
    tActive > 0.08
      ? `h/t² = ${snap.vacCoinFall.toFixed(1)}/${(tActive * tActive).toFixed(2)} = ${halfG.toFixed(2)}`
      : `h/t² = ½g = ${halfG.toFixed(2)}`;
  drawLabelTag(ctx, ratioText, ht2Box.x + ht2Box.w - 14, ht2Box.y + 18, {
    bg: '#ecfdf5',
    border: '#34d399',
    color: '#047857',
    align: 'right',
    font: '700 9.5px "IBM Plex Mono", monospace',
  });

  const t2Max = Math.max(1, snap.tVacLand * snap.tVacLand * 1.06);
  const t2ToX = (t2v: number) => ht2Plot.x + (t2v / t2Max) * ht2Plot.w;
  const hToY2 = (hv: number) => ht2Plot.y + ht2Plot.h - (hv / hPlotMax) * ht2Plot.h;

  // Grid & Axes for h-t²
  ctx.font = '500 9.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#475569';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let hv = 0; hv <= hPlotMax; hv += hStep) {
    const py = hToY2(hv);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.beginPath();
    ctx.moveTo(ht2Plot.x, py);
    ctx.lineTo(ht2Plot.x + ht2Plot.w, py);
    ctx.stroke();
    ctx.fillText(`${Math.round(hv)}`, ht2Plot.x - 8, py);
  }

  const t2Step = computeNiceStep(t2Max, 5);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  for (let t2v = 0; t2v <= t2Max + 0.001; t2v += t2Step) {
    const px = t2ToX(t2v);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.beginPath();
    ctx.moveTo(px, ht2Plot.y);
    ctx.lineTo(px, ht2Plot.y + ht2Plot.h);
    ctx.stroke();
    ctx.fillText(`${Math.round(t2v)}s²`, px, ht2Plot.y + ht2Plot.h + 6);
  }

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(ht2Plot.x, ht2Plot.y);
  ctx.lineTo(ht2Plot.x, ht2Plot.y + ht2Plot.h);
  ctx.lineTo(ht2Plot.x + ht2Plot.w, ht2Plot.y + ht2Plot.h);
  ctx.stroke();

  // Guide straight line h = (½g) * t²
  ctx.strokeStyle = 'rgba(5, 150, 105, 0.32)';
  ctx.setLineDash([4, 4]);
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(t2ToX(0), hToY2(0));
  ctx.lineTo(t2ToX(snap.tVacLand * snap.tVacLand), hToY2(snap.H));
  ctx.stroke();
  ctx.setLineDash([]);

  // Active straight line proving h ∝ t²
  const curT2 = tActive * tActive;
  const cX2 = t2ToX(curT2);
  const cY2 = hToY2(snap.vacCoinFall);
  ctx.strokeStyle = '#059669';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(t2ToX(0), hToY2(0));
  ctx.lineTo(cX2, cY2);
  ctx.stroke();

  // Integer-second square points (1², 2², 3², 4²)
  for (const iv of snap.intervals) {
    if (!iv.reached) continue;
    ctx.fillStyle = '#059669';
    ctx.beginPath();
    ctx.arc(t2ToX(iv.second * iv.second), hToY2(iv.hEnd), 3.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Slope badge
  drawLabelTag(ctx, strings.canvas.law3SlopeNote, ht2Plot.x + ht2Plot.w * 0.34, ht2Plot.y + 18, {
    bg: '#ecfdf5',
    border: '#34d399',
    color: '#047857',
    font: '700 9.5px "Hind Siliguri", "IBM Plex Mono", sans-serif',
  });

  // Live cursor
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#059669';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cX2, cY2, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();

  return scrubRegions;
}
