import { Module3Snapshot } from '../physics/kinematics';
import { StudioStrings } from '../i18n/translations';
import {
  ScrubRegion,
  computeNiceStep,
  drawBlueprintBackground,
  drawHotAirBalloon,
  drawLabelTag,
  drawMetallicSphere,
  drawRoundedRect,
  drawVectorArrow,
} from './canvasUtils';

export function renderModule3(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  snap: Module3Snapshot,
  showVectors: boolean,
  strings: StudioStrings
): ScrubRegion[] {
  drawBlueprintBackground(ctx, width, height);

  const scrubRegions: ScrubRegion[] = [];
  const pad = 20;
  const splitGap = 18;

  const leftW = Math.max(220, Math.min(350, (width - pad * 2 - splitGap) * 0.43));
  const rightX = pad + leftW + splitGap;
  const rightW = Math.max(220, width - rightX - pad);

  // =========================================================================
  // LEFT PANEL: Vertical Building (Meeting) OR Hot-Air Balloon Stage
  // =========================================================================
  drawRoundedRect(ctx, pad, pad, leftW, height - pad * 2, 16);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.fill();
  ctx.strokeStyle = '#bae6fd';
  ctx.lineWidth = 1.25;
  ctx.stroke();

  const stageTopY = pad + 56;
  const groundY = height - pad - 34;
  const stageH = Math.max(140, groundY - stageTopY);

  // Determine vertical scale
  const maxAlt =
    snap.mode === 'meeting'
      ? Math.max(snap.H, snap.hMaxB) * 1.15
      : Math.max(snap.hPeak * 1.25, snap.H * 1.65);

  const mapAltToY = (alt: number) => groundY - (alt / Math.max(10, maxAlt)) * stageH;

  // Panel Header
  ctx.save();
  ctx.font = '700 12.5px "Hind Siliguri", "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#0f172a';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const leftTitle =
    snap.mode === 'meeting' ? strings.controls.modeMeeting : strings.controls.modeBalloon;
  ctx.fillText(leftTitle, pad + 14, pad + 20);
  ctx.restore();

  // Ground Bar
  ctx.save();
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(pad + 12, groundY, leftW - 24, 16);
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(pad + 12, groundY);
  ctx.lineTo(pad + leftW - 12, groundY);
  ctx.stroke();
  ctx.restore();

  // Vertical Meter Ruler on right side of left stage
  const rulerX = pad + leftW - 44;
  ctx.save();
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(rulerX, stageTopY);
  ctx.lineTo(rulerX, groundY);
  ctx.stroke();

  const altStep = computeNiceStep(maxAlt, 5);
  ctx.font = '600 9.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#475569';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  for (let alt = 0; alt <= maxAlt; alt += altStep) {
    const y = mapAltToY(alt);
    if (y < stageTopY - 4) break;
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(rulerX - 4, y);
    ctx.lineTo(rulerX + 5, y);
    ctx.stroke();
    ctx.fillText(`${Math.round(alt)}m`, rulerX + 7, y);
  }
  ctx.restore();

  if (snap.mode === 'meeting') {
    // Architectural Building of exact height H on the left
    const roofY = mapAltToY(snap.H);
    const bldgX = pad + 18;
    const bldgW = Math.min(72, leftW * 0.28);

    ctx.save();
    drawRoundedRect(ctx, bldgX, roofY, bldgW, groundY - roofY, 4);
    const bGrad = ctx.createLinearGradient(bldgX, roofY, bldgX + bldgW, roofY);
    bGrad.addColorStop(0, '#cbd5e1');
    bGrad.addColorStop(1, '#e2e8f0');
    ctx.fillStyle = bGrad;
    ctx.fill();
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    // Roof ledge
    ctx.fillStyle = '#334155';
    ctx.fillRect(bldgX - 3, roofY - 4, bldgW + 14, 5);

    // Subtle architectural windows
    ctx.fillStyle = '#f8fafc';
    const winRows = Math.min(10, Math.floor((groundY - roofY - 16) / 18));
    for (let r = 0; r < winRows; r++) {
      const wy = roofY + 10 + r * 18;
      ctx.fillRect(bldgX + 9, wy, 12, 9);
      if (bldgW >= 54) {
        ctx.fillRect(bldgX + 28, wy, 12, 9);
      }
    }

    // Dashed roof height reference line
    ctx.strokeStyle = 'rgba(2, 132, 199, 0.35)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(bldgX + bldgW + 8, roofY);
    ctx.lineTo(rulerX, roofY);
    ctx.stroke();
    ctx.setLineDash([]);

    drawLabelTag(ctx, `H=${snap.H}m`, bldgX + bldgW / 2, roofY - 16, {
      bg: '#f0f9ff',
      border: '#38bdf8',
      color: '#0369a1',
      font: '700 9.5px "IBM Plex Mono", monospace',
    });
    ctx.restore();

    // Motion lanes for Body A (Sky Blue) and Body B (Emerald Green)
    const laneCenterX = bldgX + bldgW + (rulerX - (bldgX + bldgW)) * 0.52;
    const laneAX = laneCenterX - 13;
    const laneBX = laneCenterX + 13;

    // Glowing Mid-Air Meeting Point Marker if they meet!
    if (snap.canMeet) {
      const meetY = mapAltToY(snap.hMeet);
      ctx.save();
      // Horizontal sightline
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(bldgX + bldgW + 2, meetY);
      ctx.lineTo(rulerX, meetY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Glowing target pulse ring at meeting coordinate
      const pulseR = snap.isAtMeeting ? 22 : 14;
      ctx.fillStyle = snap.isAtMeeting
        ? 'rgba(245, 158, 11, 0.3)'
        : 'rgba(245, 158, 11, 0.14)';
      ctx.beginPath();
      ctx.arc(laneCenterX, meetY, pulseR, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(laneCenterX, meetY, 9, 0, Math.PI * 2);
      ctx.stroke();

      const stateTag =
        snap.meetingState === 'ascending_meet'
          ? strings.canvas.ascendingTag
          : snap.meetingState === 'peak_meet'
          ? strings.canvas.peakTag
          : strings.canvas.descendingTag;

      drawLabelTag(
        ctx,
        `${strings.canvas.meetingPoint} · ${snap.hMeet.toFixed(1)}m`,
        laneCenterX,
        meetY - 22,
        {
          bg: '#fffbeb',
          border: '#f59e0b',
          color: '#b45309',
          font: '700 9.5px "Hind Siliguri", "IBM Plex Mono", sans-serif',
        }
      );

      drawLabelTag(ctx, stateTag, laneCenterX, meetY + 22, {
        bg: snap.meetingState === 'descending_meet' ? '#fff1f2' : '#ecfdf5',
        border: snap.meetingState === 'descending_meet' ? '#fda4af' : '#34d399',
        color: snap.meetingState === 'descending_meet' ? '#be123c' : '#047857',
        font: '700 9px "Hind Siliguri", "Plus Jakarta Sans", sans-serif',
      });
      ctx.restore();
    }

    // Body A (Sky Blue, dropped from roof)
    const yA = mapAltToY(snap.hA);
    const yB = mapAltToY(snap.hB);

    if (showVectors) {
      const vScale = Math.min(54, stageH * 0.16) / Math.max(15, snap.uB);
      if (Math.abs(snap.vA) > 0.5 && !snap.aLanded) {
        const lenA = Math.min(62, Math.abs(snap.vA) * vScale);
        drawVectorArrow(ctx, laneAX, yA, laneAX, yA + lenA, '#0284c7', 2.4, 8);
      }
      if (Math.abs(snap.vB) > 0.5 && !snap.bLanded) {
        const lenB = Math.min(62, Math.abs(snap.vB) * vScale);
        const tipBY = snap.vB > 0 ? yB - lenB : yB + lenB;
        drawVectorArrow(ctx, laneBX, yB, laneBX, tipBY, snap.vB > 0 ? '#059669' : '#e11d48', 2.4, 8);
      }
    }

    drawMetallicSphere(ctx, laneAX, yA, 10.5, '#0284c7', '#075985', '#bae6fd', 'A');
    drawMetallicSphere(ctx, laneBX, yB, 10.5, '#059669', '#065f46', '#a7f3d0', 'B');
  } else {
    // --- MODE B: Rising Balloon Drop Stage ---
    const releaseY = mapAltToY(snap.H);
    const peakY = mapAltToY(snap.hPeak);
    const balloonLaneX = pad + leftW * 0.34;
    const stoneLaneX = pad + leftW * 0.62;

    // Shaded Inertia Rise Zone between H and H_peak
    ctx.save();
    ctx.fillStyle = 'rgba(16, 185, 129, 0.13)';
    ctx.fillRect(pad + 16, peakY, rulerX - pad - 18, Math.max(2, releaseY - peakY));

    // Release Altitude Line (H)
    ctx.strokeStyle = '#0284c7';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(pad + 16, releaseY);
    ctx.lineTo(rulerX, releaseY);
    ctx.stroke();

    // Stone Peak Altitude Line (H_peak)
    ctx.strokeStyle = '#059669';
    ctx.beginPath();
    ctx.moveTo(pad + 16, peakY);
    ctx.lineTo(rulerX, peakY);
    ctx.stroke();
    ctx.setLineDash([]);

    drawLabelTag(ctx, `${strings.canvas.releaseLine}: ${snap.H}m`, pad + 18, releaseY + 14, {
      bg: '#f0f9ff',
      border: '#38bdf8',
      color: '#0369a1',
      align: 'left',
      font: '700 9.5px "Hind Siliguri", "IBM Plex Mono", sans-serif',
    });

    drawLabelTag(
      ctx,
      `${strings.canvas.inertiaZone} +${snap.inertiaRise.toFixed(1)}m`,
      pad + 18,
      Math.max(stageTopY + 10, peakY - 13),
      {
        bg: '#ecfdf5',
        border: '#34d399',
        color: '#047857',
        align: 'left',
        font: '700 9.5px "Hind Siliguri", "IBM Plex Mono", sans-serif',
      }
    );
    ctx.restore();

    // Rising Hot-Air Balloon (clamp smoothly near top border if it rises above visible scale)
    const rawBalloonY = mapAltToY(snap.hBalloon);
    const balloonDrawY = Math.max(stageTopY + 42, rawBalloonY);
    drawHotAirBalloon(ctx, balloonLaneX, balloonDrawY, 0.78);

    // Constant upward velocity arrow on balloon
    if (showVectors) {
      drawVectorArrow(ctx, balloonLaneX, balloonDrawY - 52, balloonLaneX, balloonDrawY - 76, '#0284c7', 2.4, 8);
    }

    // Released Stone
    const stoneY = mapAltToY(snap.hStone);
    if (showVectors && !snap.stoneLanded && Math.abs(snap.vStone) > 0.4) {
      const lenS = Math.min(58, Math.max(12, Math.abs(snap.vStone) * 1.4));
      const tipY = snap.vStone > 0 ? stoneY - lenS : stoneY + lenS;
      drawVectorArrow(ctx, stoneLaneX, stoneY, stoneLaneX, tipY, snap.vStone > 0 ? '#059669' : '#e11d48', 2.6, 8.5);
    }
    drawMetallicSphere(
      ctx,
      stoneLaneX,
      stoneY,
      10,
      snap.vStone >= 0 ? '#059669' : '#e11d48',
      snap.vStone >= 0 ? '#065f46' : '#9f1239',
      snap.vStone >= 0 ? '#a7f3d0' : '#fecdd3'
    );

    if (snap.isAtPeak) {
      drawLabelTag(ctx, 'v = 0', stoneLaneX, stoneY - 20, {
        bg: '#fffbeb',
        border: '#f59e0b',
        color: '#b45309',
        font: '700 10px "IBM Plex Mono", monospace',
      });
    }
  }

  // =========================================================================
  // RIGHT PANEL: Overlapping Height–Time (h–t) Intersection Curves
  // =========================================================================
  const plotBox = { x: rightX, y: pad, w: rightW, h: height - pad * 2 };
  drawRoundedRect(ctx, plotBox.x, plotBox.y, plotBox.w, plotBox.h, 16);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.fill();
  ctx.strokeStyle = '#bae6fd';
  ctx.lineWidth = 1.25;
  ctx.stroke();

  const gPadL = 54;
  const gPadR = 24;
  const gPadT = 48;
  const gPadB = 46;

  const plot = {
    x: plotBox.x + gPadL,
    y: plotBox.y + gPadT,
    w: Math.max(100, plotBox.w - gPadL - gPadR),
    h: Math.max(120, plotBox.h - gPadT - gPadB),
  };

  scrubRegions.push({
    x: plot.x,
    y: plot.y,
    width: plot.w,
    height: plot.h,
    tMin: 0,
    tMax: snap.maxDuration,
  });

  // Plot Header + Legend
  ctx.save();
  ctx.font = '700 12.5px "Hind Siliguri", "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#0f172a';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(strings.canvas.htGraphTitle, plotBox.x + 14, plotBox.y + 18);

  ctx.font = '500 10px "Hind Siliguri", "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#64748b';
  ctx.textAlign = 'right';
  ctx.fillText(strings.canvas.dragToScrub, plotBox.x + plotBox.w - 14, plotBox.y + 18);

  // Legend row
  ctx.font = '600 10.5px "IBM Plex Mono", "Hind Siliguri", monospace';
  ctx.textAlign = 'left';
  if (snap.mode === 'meeting') {
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(plotBox.x + 14, plotBox.y + 33, 14, 3);
    ctx.fillText('hA(t) = H - ½gt²', plotBox.x + 33, plotBox.y + 34);

    ctx.fillStyle = '#059669';
    ctx.fillRect(plotBox.x + 165, plotBox.y + 33, 14, 3);
    ctx.fillText('hB(t) = uBt - ½gt²', plotBox.x + 184, plotBox.y + 34);
  } else {
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(plotBox.x + 14, plotBox.y + 33, 14, 3);
    ctx.fillText('h_balloon = H + ut', plotBox.x + 33, plotBox.y + 34);

    ctx.fillStyle = '#059669';
    ctx.fillRect(plotBox.x + 178, plotBox.y + 33, 14, 3);
    ctx.fillText('h_stone = H + ut - ½gt²', plotBox.x + 197, plotBox.y + 34);
  }
  ctx.restore();

  const plotMaxH =
    snap.mode === 'meeting'
      ? Math.max(snap.H, snap.hMaxB) * 1.15
      : Math.max(snap.hPeak * 1.18, snap.H * 1.45);

  const tToX = (tv: number) => plot.x + (tv / Math.max(0.01, snap.maxDuration)) * plot.w;
  const hToY = (hv: number) => plot.y + plot.h - (hv / Math.max(10, plotMaxH)) * plot.h;

  // Grid & Axes
  ctx.save();
  const hGridStep = computeNiceStep(plotMaxH, 5);
  ctx.font = '500 10px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#475569';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';

  for (let hv = 0; hv <= plotMaxH; hv += hGridStep) {
    const py = hToY(hv);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(plot.x, py);
    ctx.lineTo(plot.x + plot.w, py);
    ctx.stroke();
    ctx.fillText(`${Math.round(hv)}`, plot.x - 8, py);
  }

  const tStep = computeNiceStep(snap.maxDuration, 5);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  for (let tv = 0; tv <= snap.maxDuration + 0.001; tv += tStep) {
    const px = tToX(tv);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px, plot.y);
    ctx.lineTo(px, plot.y + plot.h);
    ctx.stroke();
    ctx.fillText(`${tv.toFixed(1)}s`, px, plot.y + plot.h + 8);
  }

  // Axis labels
  ctx.font = '600 10.5px "Hind Siliguri", "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#334155';
  ctx.fillText(strings.canvas.timeAxis, plot.x + plot.w / 2, plot.y + plot.h + 24);

  // Main axes
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(plot.x, plot.y);
  ctx.lineTo(plot.x, plot.y + plot.h);
  ctx.lineTo(plot.x + plot.w, plot.y + plot.h);
  ctx.stroke();

  const samples = 120;

  if (snap.mode === 'meeting') {
    // Guide curve A: H - 0.5gt^2 (Sky Blue dashed)
    ctx.strokeStyle = 'rgba(2, 132, 199, 0.35)';
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    for (let i = 0; i <= samples; i++) {
      const tv = (i / samples) * snap.tLandA;
      const hv = Math.max(0, snap.H - 0.5 * snap.g * tv * tv);
      if (i === 0) ctx.moveTo(tToX(tv), hToY(hv));
      else ctx.lineTo(tToX(tv), hToY(hv));
    }
    ctx.stroke();

    // Guide curve B: uB*t - 0.5gt^2 (Emerald dashed)
    ctx.strokeStyle = 'rgba(5, 150, 105, 0.35)';
    ctx.beginPath();
    for (let i = 0; i <= samples; i++) {
      const tv = (i / samples) * snap.tLandB;
      const hv = Math.max(0, snap.uB * tv - 0.5 * snap.g * tv * tv);
      if (i === 0) ctx.moveTo(tToX(tv), hToY(hv));
      else ctx.lineTo(tToX(tv), hToY(hv));
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Active traced curve A up to min(t, tLandA)
    const tAEnd = Math.min(snap.t, snap.tLandA);
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) {
      const tv = (i / 60) * tAEnd;
      const hv = Math.max(0, snap.H - 0.5 * snap.g * tv * tv);
      if (i === 0) ctx.moveTo(tToX(tv), hToY(hv));
      else ctx.lineTo(tToX(tv), hToY(hv));
    }
    ctx.stroke();

    // Active traced curve B up to min(t, tLandB)
    const tBEnd = Math.min(snap.t, snap.tLandB);
    ctx.strokeStyle = '#059669';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) {
      const tv = (i / 60) * tBEnd;
      const hv = Math.max(0, snap.uB * tv - 0.5 * snap.g * tv * tv);
      if (i === 0) ctx.moveTo(tToX(tv), hToY(hv));
      else ctx.lineTo(tToX(tv), hToY(hv));
    }
    ctx.stroke();

    // Exact Intersection Pinpoint
    if (snap.canMeet) {
      const mx = tToX(snap.tMeet);
      const my = hToY(snap.hMeet);

      ctx.strokeStyle = 'rgba(217, 119, 6, 0.55)';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(mx, plot.y + plot.h);
      ctx.lineTo(mx, my);
      ctx.lineTo(plot.x, my);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = 'rgba(245, 158, 11, 0.25)';
      ctx.beginPath();
      ctx.arc(mx, my, 12, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.arc(mx, my, 5, 0, Math.PI * 2);
      ctx.fill();

      drawLabelTag(
        ctx,
        `(${snap.tMeet.toFixed(2)}s, ${snap.hMeet.toFixed(1)}m)`,
        Math.min(plot.x + plot.w - 65, Math.max(plot.x + 65, mx)),
        Math.max(plot.y + 16, my - 20),
        {
          bg: '#fffbeb',
          border: '#f59e0b',
          color: '#b45309',
          font: '700 10px "IBM Plex Mono", monospace',
        }
      );
    } else {
      drawLabelTag(ctx, strings.canvas.noMeetCanvas, plot.x + plot.w / 2, plot.y + 24, {
        bg: '#fff1f2',
        border: '#fda4af',
        color: '#be123c',
        font: '700 11px "Hind Siliguri", "Plus Jakarta Sans", sans-serif',
      });
    }

    // Live vertical time line & current dots
    const curX = tToX(snap.t);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.32)';
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(curX, plot.y);
    ctx.lineTo(curX, plot.y + plot.h);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(curX, hToY(snap.hA), 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#059669';
    ctx.beginPath();
    ctx.arc(curX, hToY(snap.hB), 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    // --- Balloon Mode Plot ---
    // Clip to plot box so balloon linear line doesn't draw outside top axis
    ctx.save();
    ctx.beginPath();
    ctx.rect(plot.x, plot.y, plot.w, plot.h);
    ctx.clip();

    // Balloon linear path (Sky Blue dashed)
    ctx.strokeStyle = 'rgba(2, 132, 199, 0.55)';
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tToX(0), hToY(snap.H));
    ctx.lineTo(tToX(snap.tGround), hToY(snap.balloonAltitudeAtImpact));
    ctx.stroke();

    // Stone full parabola guide
    ctx.strokeStyle = 'rgba(5, 150, 105, 0.32)';
    ctx.beginPath();
    for (let i = 0; i <= samples; i++) {
      const tv = (i / samples) * snap.tGround;
      const hv = Math.max(0, snap.H + snap.uBalloon * tv - 0.5 * snap.g * tv * tv);
      if (i === 0) ctx.moveTo(tToX(tv), hToY(hv));
      else ctx.lineTo(tToX(tv), hToY(hv));
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Active traced stone parabola up to t
    ctx.strokeStyle = '#059669';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    for (let i = 0; i <= 80; i++) {
      const tv = (i / 80) * snap.t;
      const hv = Math.max(0, snap.H + snap.uBalloon * tv - 0.5 * snap.g * tv * tv);
      if (i === 0) ctx.moveTo(tToX(tv), hToY(hv));
      else ctx.lineTo(tToX(tv), hToY(hv));
    }
    ctx.stroke();

    // Release level horizontal line
    ctx.strokeStyle = 'rgba(14, 165, 233, 0.35)';
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(plot.x, hToY(snap.H));
    ctx.lineTo(plot.x + plot.w, hToY(snap.H));
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.restore();

    // Stone Peak Pinpoint
    const pkX = tToX(snap.tPeak);
    const pkY = hToY(snap.hPeak);
    ctx.fillStyle = '#059669';
    ctx.beginPath();
    ctx.arc(pkX, pkY, 4.5, 0, Math.PI * 2);
    ctx.fill();

    drawLabelTag(
      ctx,
      `Peak (${snap.tPeak.toFixed(2)}s, ${snap.hPeak.toFixed(1)}m)`,
      Math.max(plot.x + 76, pkX),
      Math.max(plot.y + 14, pkY - 16),
      {
        bg: '#ecfdf5',
        border: '#34d399',
        color: '#047857',
        font: '700 9.5px "IBM Plex Mono", monospace',
      }
    );

    // Live time cursor & stone dot
    const curX = tToX(snap.t);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.32)';
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(curX, plot.y);
    ctx.lineTo(curX, plot.y + plot.h);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = snap.vStone >= 0 ? '#059669' : '#e11d48';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(curX, hToY(snap.hStone), 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();

  return scrubRegions;
}
