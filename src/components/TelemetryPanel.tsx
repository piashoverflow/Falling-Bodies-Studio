import React from 'react';
import {
  Activity,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  AlertTriangle,
  Minus,
  BookOpen,
  X,
} from 'lucide-react';
import {
  ModuleId,
  SimulationParams,
  computeModule1,
  computeModule2,
  computeModule3Balloon,
  computeModule3Meeting,
  getGravity,
} from '../physics/kinematics';
import { StudioStrings } from '../i18n/translations';

interface TelemetryPanelProps {
  activeModule: ModuleId;
  params: SimulationParams;
  currentTime: number;
  onClose: () => void;
  t: StudioStrings;
}

export const TelemetryPanel: React.FC<TelemetryPanelProps> = ({
  activeModule,
  params,
  currentTime,
  onClose,
  t,
}) => {
  return (
    <aside className="w-full lg:w-[330px] shrink-0 bg-white/95 backdrop-blur-sm border border-sky-200 rounded-2xl shadow-sm flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-sky-100 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Activity className="w-4 h-4 text-sky-600 shrink-0" />
          <h2 className="text-sm font-bold text-slate-950 truncate">{t.telemetry.title}</h2>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="font-mono tabular-nums text-xs font-bold text-slate-700">
            {currentTime.toFixed(2)} s
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.telemetryToggleHide}
            title={t.telemetryToggleHide}
            className="p-1 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-sky-50 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Scrollable Telemetry Content */}
      <div className="p-5 space-y-5 overflow-y-auto studio-scroll flex-1">
        {activeModule === 1 && <Module1Telemetry params={params} currentTime={currentTime} t={t} />}
        {activeModule === 2 && <Module2Telemetry params={params} currentTime={currentTime} t={t} />}
        {activeModule === 3 && <Module3Telemetry params={params} currentTime={currentTime} t={t} />}
      </div>
    </aside>
  );
};

/* ========================================================================== */
/* MODULE 1 TELEMETRY                                                         */
/* ========================================================================== */
const Module1Telemetry: React.FC<{
  params: SimulationParams;
  currentTime: number;
  t: StudioStrings;
}> = ({ params, currentTime, t }) => {
  const g = getGravity(params.m1Planet);
  const snap = computeModule1(currentTime, params.m1Height, g, params.m1LeftEvacuated);
  const activeT = Math.min(snap.t, snap.tVacLand);
  const vSq = snap.vacVelocity * snap.vacVelocity;
  const twoGH = 2 * g * snap.vacCoinFall;

  return (
    <>
      {/* Vacuum vs Air Comparison */}
      <section className="space-y-2.5">
        <div className="grid grid-cols-2 gap-3">
          <div className="py-2.5 px-3 rounded-xl bg-emerald-50/70 border border-emerald-200/80">
            <div className="text-[11px] font-bold text-emerald-800">{t.telemetry.vacuumTube}</div>
            <div className="font-mono tabular-nums text-base font-extrabold text-slate-950 mt-0.5">
              {snap.vacCoinFall.toFixed(1)} <span className="text-xs font-semibold text-slate-500">m</span>
            </div>
            <div className="font-mono tabular-nums text-[11px] font-semibold text-emerald-700">
              v = {snap.vacVelocity.toFixed(1)} m/s
            </div>
          </div>

          <div className="py-2.5 px-3 rounded-xl bg-sky-50/70 border border-sky-200/80">
            <div className="text-[11px] font-bold text-sky-800">
              {params.m1LeftEvacuated ? t.telemetry.vacuumTube : t.telemetry.airTube}
            </div>
            <div className="font-mono tabular-nums text-xs font-semibold text-slate-900 mt-1 space-y-0.5">
              <div className="flex justify-between">
                <span className="text-amber-700">{t.telemetry.coin}:</span>
                <span>{snap.airCoinFall.toFixed(1)}m</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sky-700">{t.telemetry.feather}:</span>
                <span>{snap.airFeatherFall.toFixed(1)}m</span>
              </div>
            </div>
          </div>
        </div>

        {/* Simultaneous Impact Verification Banner */}
        <div className="flex items-start gap-2 text-xs text-emerald-800 bg-emerald-50/50 border border-emerald-200/70 rounded-xl px-3 py-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold leading-snug">{t.telemetry.impactSync}</div>
            <div className="font-mono tabular-nums text-[11px] text-slate-600 mt-0.5">
              t_vac = √(2H/g) = {snap.tVacLand.toFixed(3)} s
            </div>
          </div>
        </div>
      </section>

      <hr className="border-sky-100" />

      {/* Live Equation Substitution Card */}
      <section className="space-y-2.5">
        <div className="text-xs font-bold text-slate-700">{t.telemetry.liveEquations}</div>
        <div className="space-y-2 font-mono tabular-nums text-xs">
          <div className="flex items-center justify-between py-1.5 border-b border-sky-100/80">
            <span className="text-slate-600">v = g · t</span>
            <span className="font-bold text-slate-950">
              {g.toFixed(1)} × {activeT.toFixed(2)} = <span className="text-emerald-700">{snap.vacVelocity.toFixed(2)} m/s</span>
            </span>
          </div>

          <div className="flex items-center justify-between py-1.5 border-b border-sky-100/80">
            <span className="text-slate-600">h = ½gt²</span>
            <span className="font-bold text-slate-950">
              0.5×{g.toFixed(1)}×{activeT.toFixed(2)}² = <span className="text-sky-700">{snap.vacCoinFall.toFixed(2)} m</span>
            </span>
          </div>

          <div className="flex items-center justify-between py-1.5 border-b border-sky-100/80">
            <span className="text-slate-600">v² = 2gh</span>
            <span className="font-bold text-slate-950">
              {vSq.toFixed(0)} ≈ {twoGH.toFixed(0)} m²/s²
            </span>
          </div>

          <div className="flex items-center justify-between py-1.5">
            <span className="text-slate-600">h({snap.currentSecondIndex}th) = ½g(2n-1)</span>
            <span className="font-bold text-emerald-700">{snap.nthSecondDistance.toFixed(2)} m</span>
          </div>
        </div>
      </section>

      <hr className="border-sky-100" />

      {/* Consecutive Second Odd Ratio Table (1 : 3 : 5 : 7 ...) */}
      <section className="space-y-2.5">
        <div className="text-xs font-bold text-slate-700">{t.telemetry.oddRatioTitle}</div>
        <div className="overflow-hidden rounded-xl border border-sky-200/80">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-sky-50/90 text-slate-600 border-b border-sky-200/70">
                <th className="py-1.5 px-2 text-left font-bold">{t.telemetry.secCol}</th>
                <th className="py-1.5 px-2 text-right font-bold">{t.telemetry.intervalCol}</th>
                <th className="py-1.5 px-2 text-right font-bold">{t.telemetry.totalCol}</th>
                <th className="py-1.5 px-2 text-right font-bold">{t.telemetry.ratioCol}</th>
              </tr>
            </thead>
            <tbody className="font-mono tabular-nums divide-y divide-sky-100">
              {snap.intervals.slice(0, 6).map((iv) => (
                <tr
                  key={iv.second}
                  className={`transition-colors ${
                    iv.reached ? 'bg-emerald-50/50 text-slate-950 font-semibold' : 'text-slate-400'
                  }`}
                >
                  <td className="py-1.5 px-2">{iv.second}s</td>
                  <td className="py-1.5 px-2 text-right">{iv.deltaH.toFixed(1)}m</td>
                  <td className="py-1.5 px-2 text-right">{iv.hEnd.toFixed(1)}m</td>
                  <td className="py-1.5 px-2 text-right font-bold text-emerald-700">{iv.oddRatio}×</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <hr className="border-sky-100" />

      {/* Galileo's 3 Laws Quick Reference (highlights active law view) */}
      <section className="space-y-1.5">
        <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
          <BookOpen className="w-3.5 h-3.5 text-sky-600" />
          <span>{t.telemetry.galileoLawsTitle}</span>
        </div>
        <ul className="space-y-1.5 text-[11.5px] leading-relaxed">
          {(
            [
              { id: 1 as const, text: t.telemetry.law1 },
              { id: 2 as const, text: t.telemetry.law2 },
              { id: 3 as const, text: t.telemetry.law3 },
            ] as const
          ).map((item) => (
            <li
              key={item.id}
              className={`px-2.5 py-1.5 rounded-lg transition-colors ${
                params.m1LawView === item.id
                  ? 'bg-emerald-50 border border-emerald-200 text-emerald-950 font-semibold'
                  : 'text-slate-600'
              }`}
            >
              {item.text}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
};

/* ========================================================================== */
/* MODULE 2 TELEMETRY                                                         */
/* ========================================================================== */
const Module2Telemetry: React.FC<{
  params: SimulationParams;
  currentTime: number;
  t: StudioStrings;
}> = ({ params, currentTime, t }) => {
  const g = getGravity(params.m2Planet);
  const snap = computeModule2(currentTime, params.m2Velocity, g);

  const phaseMeta = {
    ready: { label: t.telemetry.ready, icon: Minus, cls: 'bg-sky-50 text-sky-800 border-sky-200' },
    ascending: {
      label: t.telemetry.ascending,
      icon: ArrowUp,
      cls: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    },
    peak: {
      label: t.telemetry.atPeak,
      icon: AlertTriangle,
      cls: 'bg-amber-50 text-amber-800 border-amber-300',
    },
    descending: {
      label: t.telemetry.descending,
      icon: ArrowDown,
      cls: 'bg-rose-50 text-rose-800 border-rose-200',
    },
    landed: {
      label: t.telemetry.landed,
      icon: CheckCircle2,
      cls: 'bg-slate-100 text-slate-800 border-slate-300',
    },
  }[snap.phase];

  const PhaseIcon = phaseMeta.icon;

  return (
    <>
      {/* Explicit Phase State (Icon + Text, never hue-only) */}
      <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-bold ${phaseMeta.cls}`}>
        <PhaseIcon className="w-4 h-4 shrink-0" />
        <span>{phaseMeta.label}</span>
      </div>

      {/* Live Instantaneous Readouts */}
      <section className="grid grid-cols-2 gap-2.5">
        <div className="p-2.5 rounded-xl bg-sky-50/60 border border-sky-200/80">
          <div className="text-[11px] font-semibold text-slate-600">{t.telemetry.instHeight}</div>
          <div className="font-mono tabular-nums text-base font-extrabold text-slate-950 mt-0.5">
            {snap.h.toFixed(2)} <span className="text-xs font-medium text-slate-500">m</span>
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-emerald-50/60 border border-emerald-200/80">
          <div className="text-[11px] font-semibold text-slate-600">{t.telemetry.instVelocity}</div>
          <div
            className={`font-mono tabular-nums text-base font-extrabold mt-0.5 ${
              snap.v > 0.05 ? 'text-emerald-700' : snap.v < -0.05 ? 'text-rose-600' : 'text-amber-700'
            }`}
          >
            {snap.v >= 0 ? '+' : ''}
            {snap.v.toFixed(2)} <span className="text-xs font-medium text-slate-500">m/s</span>
          </div>
        </div>

        <div className="col-span-2 p-2.5 rounded-xl bg-sky-50/40 border border-sky-200/70 flex items-center justify-between">
          <span className="text-[11px] font-semibold text-slate-700">{t.telemetry.instAccel}</span>
          <span className="font-mono tabular-nums text-xs font-bold text-sky-700">
            -{g.toFixed(2)} m/s² (↓)
          </span>
        </div>
      </section>

      {/* Peak Misconception Highlight */}
      <div className="p-3 rounded-xl bg-sky-50/80 border border-sky-200 text-[11.5px] text-slate-800 leading-relaxed">
        {t.telemetry.peakMisconception}
      </div>

      <hr className="border-sky-100" />

      {/* Peak & Symmetry Calculator */}
      <section className="space-y-2">
        <div className="text-xs font-bold text-slate-700">{t.telemetry.liveEquations}</div>

        <div className="space-y-1.5 text-xs">
          <div className="flex items-center justify-between py-1.5 border-b border-sky-100">
            <span className="text-slate-600">{t.telemetry.maxHeight}</span>
            <span className="font-mono tabular-nums font-bold text-emerald-700">
              {snap.hMax.toFixed(2)} m
            </span>
          </div>

          <div className="flex items-center justify-between py-1.5 border-b border-sky-100">
            <span className="text-slate-600">{t.telemetry.ascentTime}</span>
            <span className="font-mono tabular-nums font-bold text-slate-950">
              {snap.tUp.toFixed(2)} s
            </span>
          </div>

          <div className="flex items-center justify-between py-1.5 border-b border-sky-100">
            <span className="text-slate-600">{t.telemetry.totalFlight}</span>
            <span className="font-mono tabular-nums font-bold text-sky-700">
              {snap.tTotal.toFixed(2)} s
            </span>
          </div>

          <div className="flex items-center justify-between py-1.5">
            <span className="text-slate-600">{t.telemetry.returnSpeed}</span>
            <span className="font-mono tabular-nums font-bold text-rose-600">
              -{snap.u.toFixed(1)} m/s
            </span>
          </div>
        </div>
      </section>

      <hr className="border-sky-100" />

      {/* Live Equation Substitution */}
      <section className="space-y-2 font-mono tabular-nums text-[11.5px]">
        <div className="flex justify-between gap-2 py-1 border-b border-sky-100/70">
          <span className="text-slate-500">v = u - gt</span>
          <span className="font-bold text-slate-900">
            {snap.u.toFixed(1)} - {g.toFixed(1)}({snap.t.toFixed(2)}) = {snap.v.toFixed(1)}
          </span>
        </div>
        <div className="flex justify-between gap-2 py-1 border-b border-sky-100/70">
          <span className="text-slate-500">h = ut - ½gt²</span>
          <span className="font-bold text-slate-900">{snap.h.toFixed(2)} m</span>
        </div>
        <div className="flex justify-between gap-2 py-1">
          <span className="text-slate-500">Hmax = u²/2g</span>
          <span className="font-bold text-emerald-700">
            {(snap.u * snap.u).toFixed(0)}/{(2 * g).toFixed(1)} = {snap.hMax.toFixed(2)}m
          </span>
        </div>
      </section>
    </>
  );
};

/* ========================================================================== */
/* MODULE 3 TELEMETRY                                                         */
/* ========================================================================== */
const Module3Telemetry: React.FC<{
  params: SimulationParams;
  currentTime: number;
  t: StudioStrings;
}> = ({ params, currentTime, t }) => {
  const g = getGravity(params.m3Planet);

  if (params.m3Mode === 'meeting') {
    const snap = computeModule3Meeting(currentTime, params.m3Height, params.m3Velocity, g);

    const statusCopy =
      snap.meetingState === 'ascending_meet'
        ? t.telemetry.meetAscending
        : snap.meetingState === 'peak_meet'
        ? t.telemetry.meetAtPeak
        : snap.meetingState === 'descending_meet'
        ? t.telemetry.meetDescending
        : t.telemetry.noMidAirMeet;

    return (
      <>
        {/* Live Bodies Readout */}
        <section className="grid grid-cols-2 gap-2.5">
          <div className="p-2.5 rounded-xl bg-sky-50/70 border border-sky-200/80">
            <div className="text-[11px] font-bold text-sky-800 truncate">{t.telemetry.bodyA}</div>
            <div className="font-mono tabular-nums text-sm font-extrabold text-slate-950 mt-0.5">
              hA = {snap.hA.toFixed(1)} m
            </div>
            <div className="font-mono tabular-nums text-[11px] text-sky-700">
              vA = {snap.vA.toFixed(1)} m/s
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80">
            <div className="text-[11px] font-bold text-emerald-800 truncate">{t.telemetry.bodyB}</div>
            <div className="font-mono tabular-nums text-sm font-extrabold text-slate-950 mt-0.5">
              hB = {snap.hB.toFixed(1)} m
            </div>
            <div className="font-mono tabular-nums text-[11px] text-emerald-700">
              vB = {snap.vB >= 0 ? '+' : ''}
              {snap.vB.toFixed(1)} m/s
            </div>
          </div>
        </section>

        {/* Meeting Condition Banner */}
        <div
          className={`flex items-start gap-2 px-3 py-2.5 rounded-xl border text-xs font-bold leading-snug ${
            snap.canMeet
              ? 'bg-amber-50/80 border-amber-300 text-amber-900'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {snap.canMeet ? (
            <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          )}
          <div>
            <div>{statusCopy}</div>
            {!snap.canMeet && (
              <div className="font-mono tabular-nums text-[11px] font-semibold mt-1 text-rose-700">
                {t.telemetry.minSpeedHint}: uB ≥ {snap.uMinRequired.toFixed(2)} m/s
              </div>
            )}
          </div>
        </div>

        <hr className="border-sky-100" />

        {/* Algebraic Solver Card */}
        <section className="space-y-2">
          <div className="text-xs font-bold text-slate-700">{t.telemetry.algebraicSolver}</div>

          <div className="p-2.5 rounded-xl bg-sky-50/50 border border-sky-100 font-mono tabular-nums text-[11.5px] text-slate-800 space-y-1">
            <div>H - ½gt² = uB·t - ½gt²</div>
            <div className="font-bold text-emerald-700">
              ⇒ t_meet = H / uB = {snap.H} / {snap.uB.toFixed(1)} = {snap.tMeet.toFixed(2)} s
            </div>
          </div>

          <div className="space-y-1.5 text-xs pt-1">
            <div className="flex items-center justify-between py-1.5 border-b border-sky-100">
              <span className="text-slate-600">{t.telemetry.meetTime}</span>
              <span className="font-mono tabular-nums font-bold text-amber-700">
                {snap.canMeet ? `${snap.tMeet.toFixed(2)} s` : '—'}
              </span>
            </div>

            <div className="flex items-center justify-between py-1.5 border-b border-sky-100">
              <span className="text-slate-600">{t.telemetry.meetHeight}</span>
              <span className="font-mono tabular-nums font-bold text-emerald-700">
                {snap.canMeet ? `${snap.hMeet.toFixed(2)} m` : '—'}
              </span>
            </div>

            <div className="flex items-center justify-between py-1.5 border-b border-sky-100">
              <span className="text-slate-600">{t.telemetry.fallenFromRoof}</span>
              <span className="font-mono tabular-nums font-bold text-sky-700">
                {snap.canMeet ? `${snap.distanceFallenA.toFixed(2)} m` : '—'}
              </span>
            </div>

            <div className="flex items-center justify-between py-1.5 border-b border-sky-100">
              <span className="text-slate-600">{t.telemetry.velAAtMeet}</span>
              <span className="font-mono tabular-nums font-bold text-slate-900">
                {snap.canMeet ? `${snap.vAAtMeet.toFixed(2)} m/s` : '—'}
              </span>
            </div>

            <div className="flex items-center justify-between py-1.5">
              <span className="text-slate-600">{t.telemetry.velBAtMeet}</span>
              <span
                className={`font-mono tabular-nums font-bold ${
                  snap.vBAtMeet >= 0 ? 'text-emerald-700' : 'text-rose-600'
                }`}
              >
                {snap.canMeet
                  ? `${snap.vBAtMeet >= 0 ? '+' : ''}${snap.vBAtMeet.toFixed(2)} m/s`
                  : '—'}
              </span>
            </div>
          </div>
        </section>
      </>
    );
  }

  // --- Mode B: Rising Balloon Drop Telemetry ---
  const snap = computeModule3Balloon(currentTime, params.m3Height, params.m3Velocity, g);
  const phaseText =
    snap.stonePhase === 'inertia_rise'
      ? t.telemetry.inertiaRise
      : snap.stonePhase === 'peak'
      ? t.telemetry.atPeak
      : snap.stonePhase === 'falling'
      ? t.telemetry.descending
      : snap.stonePhase === 'landed'
      ? t.telemetry.landed
      : t.telemetry.ready;

  return (
    <>
      <section className="grid grid-cols-2 gap-2.5">
        <div className="p-2.5 rounded-xl bg-sky-50/70 border border-sky-200/80">
          <div className="text-[11px] font-bold text-sky-800">{t.telemetry.balloon}</div>
          <div className="font-mono tabular-nums text-sm font-extrabold text-slate-950 mt-0.5">
            {snap.hBalloon.toFixed(1)} m
          </div>
          <div className="font-mono tabular-nums text-[11px] text-sky-700">
            u = +{snap.uBalloon.toFixed(1)} m/s
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80">
          <div className="text-[11px] font-bold text-emerald-800">{t.telemetry.stone}</div>
          <div className="font-mono tabular-nums text-sm font-extrabold text-slate-950 mt-0.5">
            {snap.hStone.toFixed(1)} m
          </div>
          <div
            className={`font-mono tabular-nums text-[11px] font-semibold ${
              snap.vStone >= 0 ? 'text-emerald-700' : 'text-rose-600'
            }`}
          >
            v = {snap.vStone >= 0 ? '+' : ''}
            {snap.vStone.toFixed(1)} m/s
          </div>
        </div>
      </section>

      <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs font-bold text-emerald-900">
        {snap.vStone >= 0 ? (
          <ArrowUp className="w-4 h-4 text-emerald-600 shrink-0" />
        ) : (
          <ArrowDown className="w-4 h-4 text-rose-600 shrink-0" />
        )}
        <span>{phaseText}</span>
      </div>

      <hr className="border-sky-100" />

      <section className="space-y-2">
        <div className="text-xs font-bold text-slate-700">{t.telemetry.algebraicSolver}</div>

        <div className="p-2.5 rounded-xl bg-sky-50/50 border border-sky-100 font-mono tabular-nums text-[11.5px] text-slate-800 space-y-1">
          <div>{t.telemetry.balloonFormula}</div>
          <div className="font-bold text-emerald-700">
            -{snap.H} = {snap.uBalloon.toFixed(1)}t - {(0.5 * g).toFixed(2)}t²
          </div>
        </div>

        <div className="space-y-1.5 text-xs pt-1">
          <div className="flex items-center justify-between py-1.5 border-b border-sky-100">
            <span className="text-slate-600">{t.telemetry.inertiaGain}</span>
            <span className="font-mono tabular-nums font-bold text-emerald-700">
              +{snap.inertiaRise.toFixed(2)} m
            </span>
          </div>

          <div className="flex items-center justify-between py-1.5 border-b border-sky-100">
            <span className="text-slate-600">{t.telemetry.stonePeakAlt}</span>
            <span className="font-mono tabular-nums font-bold text-slate-950">
              {snap.hPeak.toFixed(2)} m
            </span>
          </div>

          <div className="flex items-center justify-between py-1.5 border-b border-sky-100">
            <span className="text-slate-600">{t.telemetry.groundHitTime}</span>
            <span className="font-mono tabular-nums font-bold text-sky-700">
              {snap.tGround.toFixed(2)} s
            </span>
          </div>

          <div className="flex items-center justify-between py-1.5 border-b border-sky-100">
            <span className="text-slate-600">{t.telemetry.impactVelocity}</span>
            <span className="font-mono tabular-nums font-bold text-rose-600">
              {snap.vImpact.toFixed(2)} m/s
            </span>
          </div>

          <div className="flex items-center justify-between py-1.5">
            <span className="text-slate-600">{t.telemetry.balloonFinalAlt}</span>
            <span className="font-mono tabular-nums font-bold text-slate-900">
              {snap.balloonAltitudeAtImpact.toFixed(1)} m
            </span>
          </div>
        </div>
      </section>
    </>
  );
};
