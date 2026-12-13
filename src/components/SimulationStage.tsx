import React, { useEffect, useRef, useState } from 'react';
import { PanelRightOpen } from 'lucide-react';
import {
  GalileoLawView,
  ModuleId,
  SimulationParams,
  computeModule1,
  computeModule2,
  computeModule3Balloon,
  computeModule3Meeting,
  getGravity,
} from '../physics/kinematics';
import { StudioStrings } from '../i18n/translations';
import { ScrubRegion } from '../canvas/canvasUtils';
import { renderModule1 } from '../canvas/renderModule1';
import { renderModule2 } from '../canvas/renderModule2';
import { renderModule3 } from '../canvas/renderModule3';

interface SimulationStageProps {
  activeModule: ModuleId;
  params: SimulationParams;
  currentTime: number;
  strings: StudioStrings;
  showTelemetry: boolean;
  onToggleTelemetry: () => void;
  onSelectLawView: (law: GalileoLawView) => void;
  onScrubTime: (time: number) => void;
}

export const SimulationStage: React.FC<SimulationStageProps> = ({
  activeModule,
  params,
  currentTime,
  strings,
  showTelemetry,
  onToggleTelemetry,
  onSelectLawView,
  onScrubTime,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scrubRegionsRef = useRef<ScrubRegion[]>([]);
  const draggingRegionRef = useRef<ScrubRegion | null>(null);
  const [size, setSize] = useState({ width: 720, height: 580 });
  const [hoveringScrub, setHoveringScrub] = useState(false);

  // Track container dimensions cleanly via ResizeObserver (adapts automatically when Telemetry Panel toggles)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      const w = Math.max(320, Math.floor(rect.width));
      const h = Math.max(440, Math.floor(rect.height));
      setSize((prev) => (prev.width === w && prev.height === h ? prev : { width: w, height: h }));
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Render crisp high-DPI canvas whenever state or size updates
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const targetW = Math.round(size.width * dpr);
    const targetH = Math.round(size.height * dpr);

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    let regions: ScrubRegion[] = [];
    if (activeModule === 1) {
      const g = getGravity(params.m1Planet);
      const snap = computeModule1(currentTime, params.m1Height, g, params.m1LeftEvacuated);
      regions = renderModule1(
        ctx,
        size.width,
        size.height,
        snap,
        params.m1LawView,
        params.m1ShowStrobe,
        params.m1LeftEvacuated,
        strings
      );
    } else if (activeModule === 2) {
      const g = getGravity(params.m2Planet);
      const snap = computeModule2(currentTime, params.m2Velocity, g);
      regions = renderModule2(ctx, size.width, size.height, snap, params.m2ShowVectors, strings);
    } else {
      const g = getGravity(params.m3Planet);
      const snap =
        params.m3Mode === 'meeting'
          ? computeModule3Meeting(currentTime, params.m3Height, params.m3Velocity, g)
          : computeModule3Balloon(currentTime, params.m3Height, params.m3Velocity, g);
      regions = renderModule3(ctx, size.width, size.height, snap, params.m3ShowVectors, strings);
    }

    scrubRegionsRef.current = regions;
    ctx.restore();
  }, [activeModule, params, currentTime, size, strings]);

  const getLocalCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const findRegion = (x: number, y: number): ScrubRegion | null => {
    for (const r of scrubRegionsRef.current) {
      if (x >= r.x - 10 && x <= r.x + r.width + 10 && y >= r.y - 10 && y <= r.y + r.height + 10) {
        return r;
      }
    }
    return null;
  };

  const applyScrub = (x: number, region: ScrubRegion) => {
    const ratio = Math.min(1, Math.max(0, (x - region.x) / Math.max(1, region.width)));
    const targetTime = region.isTimeSquared
      ? Math.sqrt(ratio) * region.tMax
      : region.tMin + ratio * (region.tMax - region.tMin);
    onScrubTime(targetTime);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { x, y } = getLocalCoords(e);
    const region = findRegion(x, y);
    if (region) {
      draggingRegionRef.current = region;
      e.currentTarget.setPointerCapture(e.pointerId);
      applyScrub(x, region);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { x, y } = getLocalCoords(e);
    if (draggingRegionRef.current) {
      applyScrub(x, draggingRegionRef.current);
      return;
    }
    const over = findRegion(x, y) !== null;
    if (over !== hoveringScrub) {
      setHoveringScrub(over);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (draggingRegionRef.current) {
      draggingRegionRef.current = null;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  };

  const moduleBannerTitle =
    activeModule === 1
      ? strings.tabs.m1Full
      : activeModule === 2
      ? strings.tabs.m2Full
      : strings.tabs.m3Full;

  const activeLawFormula =
    params.m1LawView === 1
      ? strings.controls.law1Formula
      : params.m1LawView === 2
      ? strings.controls.law2Formula
      : strings.controls.law3Formula;

  const activeLawSub =
    params.m1LawView === 1
      ? strings.controls.law1Sub
      : params.m1LawView === 2
      ? strings.controls.law2Sub
      : strings.controls.law3Sub;

  return (
    <main className="flex-1 min-w-0 bg-white/95 backdrop-blur-sm border border-sky-200 rounded-2xl shadow-sm flex flex-col overflow-hidden min-h-[540px]">
      {/* Top Stage Header Strip */}
      <div className="px-5 py-2.5 border-b border-sky-100 flex items-center justify-between gap-3 bg-white/90">
        <h2 className="text-sm font-bold text-slate-950 truncate">{moduleBannerTitle}</h2>
        <div className="flex items-center gap-3 shrink-0">
          <span className="font-mono tabular-nums text-xs font-bold text-emerald-700 whitespace-nowrap">
            t = {currentTime.toFixed(2)} s
          </span>
          {!showTelemetry && (
            <button
              type="button"
              onClick={onToggleTelemetry}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[11.5px] font-bold text-sky-900 transition-colors cursor-pointer whitespace-nowrap"
            >
              <PanelRightOpen className="w-3.5 h-3.5 text-emerald-600" />
              <span>{strings.telemetryToggleShow}</span>
            </button>
          )}
        </div>
      </div>

      {/* Module 1 Dedicated Galileo 3-Law Experimental Switcher & Formula Showcase */}
      {activeModule === 1 && (
        <div className="px-4 py-2.5 border-b border-sky-100 bg-sky-50/60 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-1 p-1 bg-white border border-sky-200 rounded-xl overflow-x-auto studio-scroll">
            {(
              [
                { id: 1 as const, label: strings.controls.law1Tab },
                { id: 2 as const, label: strings.controls.law2Tab },
                { id: 3 as const, label: strings.controls.law3Tab },
              ] as const
            ).map((law) => {
              const active = params.m1LawView === law.id;
              return (
                <button
                  key={law.id}
                  type="button"
                  onClick={() => onSelectLawView(law.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-sky-50 hover:text-slate-950'
                  }`}
                >
                  {law.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs min-w-0">
            <span className="font-mono font-bold text-emerald-700 whitespace-nowrap">
              {activeLawFormula}
            </span>
            <span aria-hidden="true" className="text-sky-300 hidden sm:inline">
              ·
            </span>
            <span className="text-slate-600 font-medium text-[11.5px] truncate">{activeLawSub}</span>
          </div>
        </div>
      )}

      {/* High-DPI Canvas Container */}
      <div ref={containerRef} className="relative flex-1 min-h-[440px] w-full overflow-hidden">
        <canvas
          ref={canvasRef}
          style={{ width: size.width, height: size.height }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`block touch-none select-none ${
            hoveringScrub ? 'cursor-ew-resize' : 'cursor-default'
          }`}
        />
      </div>
    </main>
  );
};
