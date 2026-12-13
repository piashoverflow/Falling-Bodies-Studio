import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_PARAMS,
  GalileoLawView,
  Language,
  ModuleId,
  SimulationParams,
  getModuleMaxDuration,
} from './physics/kinematics';
import { TRANSLATIONS } from './i18n/translations';
import { TopNav } from './components/TopNav';
import { ControlSidebar } from './components/ControlSidebar';
import { SimulationStage } from './components/SimulationStage';
import { TelemetryPanel } from './components/TelemetryPanel';

export default function App() {
  const [activeModule, setActiveModule] = useState<ModuleId>(1);
  const [lang, setLang] = useState<Language>('bn');
  const [params, setParams] = useState<SimulationParams>(DEFAULT_PARAMS);
  const [showTelemetry, setShowTelemetry] = useState<boolean>(false);

  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);

  const t = TRANSLATIONS[lang];
  const maxDuration = useMemo(
    () => getModuleMaxDuration(activeModule, params),
    [activeModule, params]
  );

  // Sync HTML lang attribute for optimal Bengali/Latin typography
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Keep refs in sync for 60 FPS requestAnimationFrame loop without re-binding listeners
  const stateRef = useRef({
    isPlaying,
    playbackSpeed,
    maxDuration,
  });
  stateRef.current = { isPlaying, playbackSpeed, maxDuration };

  useEffect(() => {
    let rafId = 0;
    let lastTimestamp = performance.now();

    const tick = (now: number) => {
      const dtSec = Math.min(0.05, Math.max(0, (now - lastTimestamp) / 1000));
      lastTimestamp = now;

      const { isPlaying: playing, playbackSpeed: speed, maxDuration: maxDur } = stateRef.current;

      if (playing) {
        setCurrentTime((prev) => {
          const next = prev + dtSec * speed;
          if (next >= maxDur) {
            setIsPlaying(false);
            return maxDur;
          }
          return next;
        });
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Clamp time cleanly if parameter change reduces total duration
  useEffect(() => {
    setCurrentTime((prev) => Math.min(prev, maxDuration));
  }, [maxDuration]);

  const handleSelectModule = useCallback((m: ModuleId) => {
    setActiveModule(m);
    setCurrentTime(0);
    setIsPlaying(true);
  }, []);

  const handleUpdateParams = useCallback((patch: Partial<SimulationParams>) => {
    setParams((prev) => ({ ...prev, ...patch }));
    if (patch.m3Mode !== undefined || patch.m1LawView !== undefined) {
      setCurrentTime(0);
      setIsPlaying(true);
    }
  }, []);

  const handleSelectLawView = useCallback((law: GalileoLawView) => {
    setParams((prev) => ({ ...prev, m1LawView: law }));
    setCurrentTime(0);
    setIsPlaying(true);
  }, []);

  const handleTogglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      if (!prev) {
        setCurrentTime((ct) => (ct >= stateRef.current.maxDuration - 0.01 ? 0 : ct));
      }
      return !prev;
    });
  }, []);

  const handleReplay = useCallback(() => {
    setCurrentTime(0);
    setIsPlaying(true);
  }, []);

  const handleScrubTime = useCallback((time: number) => {
    setIsPlaying(false);
    setCurrentTime(Math.max(0, Math.min(time, stateRef.current.maxDuration)));
  }, []);

  const handleJumpToTime = useCallback((time: number) => {
    setIsPlaying(false);
    setCurrentTime(Math.max(0, Math.min(time, stateRef.current.maxDuration)));
  }, []);

  const handleReset = useCallback(() => {
    setParams(DEFAULT_PARAMS);
    setPlaybackSpeed(1);
    setCurrentTime(0);
    setIsPlaying(true);
  }, []);

  const handleToggleTelemetry = useCallback(() => {
    setShowTelemetry((prev) => !prev);
  }, []);

  return (
    <div className="min-h-screen bg-sky-50/80 text-slate-950 flex flex-col">
      <TopNav
        activeModule={activeModule}
        onSelectModule={handleSelectModule}
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'bn' ? 'en' : 'bn'))}
        onReset={handleReset}
        showTelemetry={showTelemetry}
        onToggleTelemetry={handleToggleTelemetry}
        t={t}
      />

      {/* Consistent Scientific Studio Layout with Optional Toggleable Live Telemetry */}
      <div className="flex-1 w-full max-w-[1920px] mx-auto px-4 lg:px-5 py-4 flex flex-col lg:flex-row items-stretch gap-4 lg:h-[calc(100vh-61px)]">
        {/* Left Vertical Control Dock (Fixed 340px on Desktop) */}
        <ControlSidebar
          activeModule={activeModule}
          params={params}
          onUpdateParams={handleUpdateParams}
          lang={lang}
          t={t}
          currentTime={currentTime}
          maxDuration={maxDuration}
          isPlaying={isPlaying}
          playbackSpeed={playbackSpeed}
          onTogglePlay={handleTogglePlay}
          onReplay={handleReplay}
          onChangeSpeed={setPlaybackSpeed}
          onScrubTime={handleScrubTime}
          onJumpToTime={handleJumpToTime}
        />

        {/* Center Flexible High-DPI HTML5 Canvas Stage */}
        <SimulationStage
          activeModule={activeModule}
          params={params}
          currentTime={currentTime}
          strings={t}
          showTelemetry={showTelemetry}
          onToggleTelemetry={handleToggleTelemetry}
          onSelectLawView={handleSelectLawView}
          onScrubTime={handleScrubTime}
        />

        {/* Optional Right Live Telemetry & Solver Panel (Shown on demand) */}
        {showTelemetry && (
          <TelemetryPanel
            activeModule={activeModule}
            params={params}
            currentTime={currentTime}
            onClose={() => setShowTelemetry(false)}
            t={t}
          />
        )}
      </div>
    </div>
  );
}
