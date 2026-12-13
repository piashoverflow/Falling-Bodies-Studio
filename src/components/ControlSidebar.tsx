import React from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Gauge,
  Crosshair,
  Sparkles,
  Wind,
  ArrowUp,
  SlidersHorizontal,
} from 'lucide-react';
import {
  Language,
  ModuleId,
  PLANET_PRESETS,
  PlanetId,
  SimulationParams,
  computeModule2,
  computeModule3Meeting,
  computeModule3Balloon,
  getGravity,
} from '../physics/kinematics';
import { StudioStrings } from '../i18n/translations';
import { EmeraldSlider } from './EmeraldSlider';

interface ControlSidebarProps {
  activeModule: ModuleId;
  params: SimulationParams;
  onUpdateParams: (patch: Partial<SimulationParams>) => void;
  lang: Language;
  t: StudioStrings;
  currentTime: number;
  maxDuration: number;
  isPlaying: boolean;
  playbackSpeed: number;
  onTogglePlay: () => void;
  onReplay: () => void;
  onChangeSpeed: (speed: number) => void;
  onScrubTime: (time: number) => void;
  onJumpToTime: (time: number) => void;
}

export const ControlSidebar: React.FC<ControlSidebarProps> = ({
  activeModule,
  params,
  onUpdateParams,
  lang,
  t,
  currentTime,
  maxDuration,
  isPlaying,
  playbackSpeed,
  onTogglePlay,
  onReplay,
  onChangeSpeed,
  onScrubTime,
  onJumpToTime,
}) => {
  const activePlanet: PlanetId =
    activeModule === 1 ? params.m1Planet : activeModule === 2 ? params.m2Planet : params.m3Planet;

  const setActivePlanet = (planet: PlanetId) => {
    if (activeModule === 1) onUpdateParams({ m1Planet: planet });
    else if (activeModule === 2) onUpdateParams({ m2Planet: planet });
    else onUpdateParams({ m3Planet: planet });
  };

  const m2Snap =
    activeModule === 2 ? computeModule2(currentTime, params.m2Velocity, getGravity(params.m2Planet)) : null;

  const m3MeetSnap =
    activeModule === 3 && params.m3Mode === 'meeting'
      ? computeModule3Meeting(currentTime, params.m3Height, params.m3Velocity, getGravity(params.m3Planet))
      : null;

  const m3BalloonSnap =
    activeModule === 3 && params.m3Mode === 'balloon'
      ? computeModule3Balloon(currentTime, params.m3Height, params.m3Velocity, getGravity(params.m3Planet))
      : null;

  return (
    <aside className="w-full lg:w-[340px] shrink-0 bg-white/95 backdrop-blur-sm border border-sky-200 rounded-2xl shadow-sm flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-sky-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-emerald-600" />
          <h2 className="text-sm font-bold text-slate-950">{t.controls.title}</h2>
        </div>
        <span className="font-mono tabular-nums text-xs font-semibold text-sky-700">
          g = {getGravity(activePlanet).toFixed(2)} m/s²
        </span>
      </div>

      {/* Scrollable Control Body */}
      <div className="p-5 space-y-5 overflow-y-auto studio-scroll flex-1">
        {/* Playback Controls */}
        <section className="space-y-3">
          <div className="text-xs font-bold text-slate-600">{t.controls.playback}</div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onTogglePlay}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white text-xs font-bold transition-all cursor-pointer shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span className="whitespace-nowrap">{isPlaying ? t.controls.pause : t.controls.play}</span>
            </button>

            <button
              type="button"
              onClick={onReplay}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-slate-900 text-xs font-bold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-600"
            >
              <RotateCcw className="w-3.5 h-3.5 text-sky-700" />
              <span className="whitespace-nowrap">{t.controls.replay}</span>
            </button>
          </div>

          {/* Speed Selector + 0.25x Slow Motion */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-600 flex items-center gap-1.5">
                <Gauge className="w-3.5 h-3.5 text-slate-500" />
                {t.controls.speed}
              </span>
              <span className="font-mono tabular-nums font-bold text-emerald-700">{playbackSpeed}×</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-sky-50 border border-sky-100 rounded-xl">
              {[
                { val: 0.25, label: '0.25× Slow' },
                { val: 0.5, label: '0.5×' },
                { val: 1, label: '1.0×' },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => onChangeSpeed(opt.val)}
                  className={`py-1.5 px-2 rounded-lg text-xs font-bold font-mono tabular-nums transition-all cursor-pointer whitespace-nowrap ${
                    playbackSpeed === opt.val
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Time Scrubber */}
          <div className="pt-1">
            <EmeraldSlider
              id="time-scrubber"
              label={t.controls.timeScrub}
              value={currentTime}
              min={0}
              max={Math.max(0.1, maxDuration)}
              step={0.01}
              unit="s"
              decimals={2}
              onChange={onScrubTime}
              minLabel="0.00 s"
              maxLabel={`${maxDuration.toFixed(2)} s`}
            />
          </div>
        </section>

        <hr className="border-sky-100" />

        {/* Module-Specific Parameter Controls */}
        {activeModule === 1 && (
          <section className="space-y-4">
            {/* Galileo's 3 Laws Experimental View Selector */}
            <div className="space-y-2">
              <div className="text-[13px] font-semibold text-slate-800">{t.controls.galileoExpView}</div>
              <div className="grid grid-cols-1 gap-1.5 p-1 bg-sky-50 border border-sky-100 rounded-xl">
                {(
                  [
                    { id: 1 as const, label: t.controls.law1Tab, formula: t.controls.law1Formula },
                    { id: 2 as const, label: t.controls.law2Tab, formula: t.controls.law2Formula },
                    { id: 3 as const, label: t.controls.law3Tab, formula: t.controls.law3Formula },
                  ] as const
                ).map((law) => {
                  const selected = params.m1LawView === law.id;
                  return (
                    <button
                      key={law.id}
                      type="button"
                      onClick={() => onUpdateParams({ m1LawView: law.id })}
                      className={`py-2 px-3 rounded-lg text-left transition-all cursor-pointer ${
                        selected
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'text-slate-800 hover:bg-white'
                      }`}
                    >
                      <div className="text-xs font-bold leading-snug">{law.label}</div>
                      <div
                        className={`font-mono text-[10.5px] mt-0.5 ${
                          selected ? 'text-emerald-100' : 'text-sky-700 font-semibold'
                        }`}
                      >
                        {law.formula}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <EmeraldSlider
              id="m1-height"
              label={t.controls.dropHeight}
              value={params.m1Height}
              min={20}
              max={125}
              step={1}
              unit="m"
              decimals={0}
              onChange={(val) => onUpdateParams({ m1Height: val })}
              minLabel="20 m"
              maxLabel="125 m"
            />

            {params.m1LawView === 1 && (
              <>
                {/* Left Tube Medium Toggle */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-[13px] font-semibold text-slate-800">
                    <Wind className="w-3.5 h-3.5 text-sky-600" />
                    <span>{t.controls.leftTubeToggle}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 p-1 bg-sky-50 border border-sky-100 rounded-xl">
                    <button
                      type="button"
                      onClick={() => onUpdateParams({ m1LeftEvacuated: false })}
                      className={`py-2 px-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                        !params.m1LeftEvacuated
                          ? 'bg-sky-600 text-white shadow-xs'
                          : 'text-slate-700 hover:bg-white'
                      }`}
                    >
                      {t.controls.leftTubeAir}
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateParams({ m1LeftEvacuated: true })}
                      className={`py-2 px-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                        params.m1LeftEvacuated
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'text-slate-700 hover:bg-white'
                      }`}
                    >
                      {t.controls.leftTubeVacuum}
                    </button>
                  </div>
                </div>

                {/* Stroboscopic Flash Toggle */}
                <label className="flex items-start justify-between gap-3 py-1 cursor-pointer select-none">
                  <div className="space-y-0.5">
                    <div className="text-[13px] font-semibold text-slate-800 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{t.controls.strobeToggle}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-snug">{t.controls.strobeDesc}</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={params.m1ShowStrobe}
                    onClick={() => onUpdateParams({ m1ShowStrobe: !params.m1ShowStrobe })}
                    className={`mt-0.5 w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 cursor-pointer ${
                      params.m1ShowStrobe ? 'bg-emerald-600' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                        params.m1ShowStrobe ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </label>
              </>
            )}

            {params.m1LawView !== 1 && (
              <p className="text-[11px] text-slate-500 leading-relaxed">{t.controls.scrubHint}</p>
            )}
          </section>
        )}

        {activeModule === 2 && (
          <section className="space-y-4">
            <EmeraldSlider
              id="m2-velocity"
              label={t.controls.launchVelocity}
              value={params.m2Velocity}
              min={5}
              max={50}
              step={0.2}
              unit="m/s"
              decimals={1}
              onChange={(val) => onUpdateParams({ m2Velocity: val })}
              minLabel="5 m/s"
              maxLabel="50 m/s"
            />

            {/* Quick Freeze at Maximum Height Button */}
            {m2Snap && (
              <button
                type="button"
                onClick={() => onJumpToTime(m2Snap.tUp)}
                className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs focus-visible:outline-2 focus-visible:outline-emerald-600"
              >
                <Crosshair className="w-4 h-4 shrink-0" />
                <span className="whitespace-nowrap">{t.controls.freezePeak}</span>
              </button>
            )}

            {/* Vector Toggle */}
            <label className="flex items-center justify-between gap-3 py-1 cursor-pointer select-none">
              <span className="text-[13px] font-semibold text-slate-800 flex items-center gap-1.5">
                <ArrowUp className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                {t.controls.vectorToggle}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={params.m2ShowVectors}
                onClick={() => onUpdateParams({ m2ShowVectors: !params.m2ShowVectors })}
                className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 cursor-pointer ${
                  params.m2ShowVectors ? 'bg-emerald-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                    params.m2ShowVectors ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </label>

            <p className="text-[11px] text-slate-500 leading-relaxed">{t.controls.scrubHint}</p>
          </section>
        )}

        {activeModule === 3 && (
          <section className="space-y-4">
            {/* Problem Mode Selector */}
            <div className="space-y-2">
              <div className="text-[13px] font-semibold text-slate-800">{t.controls.problemMode}</div>
              <div className="grid grid-cols-1 gap-1.5 p-1 bg-sky-50 border border-sky-100 rounded-xl">
                <button
                  type="button"
                  onClick={() => onUpdateParams({ m3Mode: 'meeting' })}
                  className={`py-2 px-3 rounded-lg text-xs font-bold text-left transition-all cursor-pointer ${
                    params.m3Mode === 'meeting'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-white'
                  }`}
                >
                  1. {t.controls.modeMeeting}
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateParams({ m3Mode: 'balloon' })}
                  className={`py-2 px-3 rounded-lg text-xs font-bold text-left transition-all cursor-pointer ${
                    params.m3Mode === 'balloon'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-white'
                  }`}
                >
                  2. {t.controls.modeBalloon}
                </button>
              </div>
            </div>

            <EmeraldSlider
              id="m3-height"
              label={params.m3Mode === 'meeting' ? t.controls.buildingHeight : t.controls.releaseHeight}
              value={params.m3Height}
              min={20}
              max={150}
              step={1}
              unit="m"
              decimals={0}
              onChange={(val) => onUpdateParams({ m3Height: val })}
              minLabel="20 m"
              maxLabel="150 m"
            />

            <EmeraldSlider
              id="m3-velocity"
              label={params.m3Mode === 'meeting' ? t.controls.launchVelocity : t.controls.balloonVelocity}
              value={params.m3Velocity}
              min={10}
              max={50}
              step={0.5}
              unit="m/s"
              decimals={1}
              onChange={(val) => onUpdateParams({ m3Velocity: val })}
              minLabel="10 m/s"
              maxLabel="50 m/s"
            />

            {/* Quick Jump Button */}
            {params.m3Mode === 'meeting' && m3MeetSnap && (
              <button
                type="button"
                disabled={!m3MeetSnap.canMeet}
                onClick={() => m3MeetSnap.canMeet && onJumpToTime(m3MeetSnap.tMeet)}
                className={`w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors shadow-xs ${
                  m3MeetSnap.canMeet
                    ? 'bg-sky-600 hover:bg-sky-700 text-white cursor-pointer'
                    : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                }`}
              >
                <Crosshair className="w-4 h-4 shrink-0" />
                <span className="whitespace-nowrap">
                  {t.controls.jumpToMeet}
                  {m3MeetSnap.canMeet ? ` (${m3MeetSnap.tMeet.toFixed(2)} s)` : ''}
                </span>
              </button>
            )}

            {params.m3Mode === 'balloon' && m3BalloonSnap && (
              <button
                type="button"
                onClick={() => onJumpToTime(m3BalloonSnap.tPeak)}
                className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs"
              >
                <Crosshair className="w-4 h-4 shrink-0" />
                <span className="whitespace-nowrap">
                  {t.controls.jumpToPeak} ({m3BalloonSnap.tPeak.toFixed(2)} s)
                </span>
              </button>
            )}

            <label className="flex items-center justify-between gap-3 py-1 cursor-pointer select-none">
              <span className="text-[13px] font-semibold text-slate-800 flex items-center gap-1.5">
                <ArrowUp className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                {t.controls.vectorToggle}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={params.m3ShowVectors}
                onClick={() => onUpdateParams({ m3ShowVectors: !params.m3ShowVectors })}
                className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 cursor-pointer ${
                  params.m3ShowVectors ? 'bg-emerald-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                    params.m3ShowVectors ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </label>
          </section>
        )}

        <hr className="border-sky-100" />

        {/* Planet Gravity Presets */}
        <section className="space-y-2.5">
          <div className="text-xs font-bold text-slate-600">{t.controls.gravityEnv}</div>
          <div className="grid grid-cols-2 gap-2">
            {PLANET_PRESETS.map((planet) => {
              const selected = activePlanet === planet.id;
              return (
                <button
                  key={planet.id}
                  type="button"
                  onClick={() => setActivePlanet(planet.id)}
                  className={`px-3 py-2 rounded-xl border text-left transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-600 ${
                    selected
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-950 shadow-xs'
                      : 'bg-white border-sky-200 text-slate-800 hover:bg-sky-50'
                  }`}
                >
                  <div className="text-xs font-bold leading-tight">
                    {lang === 'bn' ? planet.nameBn : planet.nameEn}
                  </div>
                  <div className="font-mono tabular-nums text-[11px] font-semibold text-slate-500 mt-0.5">
                    {planet.g.toFixed(2)} m/s²
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </aside>
  );
};
