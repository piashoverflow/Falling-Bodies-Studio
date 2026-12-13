import React from 'react';
import { RotateCcw, Languages, PanelRightOpen, PanelRightClose } from 'lucide-react';
import { Language, ModuleId } from '../physics/kinematics';
import { StudioStrings } from '../i18n/translations';

interface TopNavProps {
  activeModule: ModuleId;
  onSelectModule: (m: ModuleId) => void;
  lang: Language;
  onToggleLang: () => void;
  onReset: () => void;
  showTelemetry: boolean;
  onToggleTelemetry: () => void;
  t: StudioStrings;
}

export const TopNav: React.FC<TopNavProps> = ({
  activeModule,
  onSelectModule,
  lang,
  onToggleLang,
  onReset,
  showTelemetry,
  onToggleTelemetry,
  t,
}) => {
  const tabs: { id: ModuleId; label: string; title: string }[] = [
    { id: 1, label: t.tabs.m1Short, title: t.tabs.m1Full },
    { id: 2, label: t.tabs.m2Short, title: t.tabs.m2Full },
    { id: 3, label: t.tabs.m3Short, title: t.tabs.m3Full },
  ];

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-sky-200 shadow-xs">
      <div className="max-w-[1920px] mx-auto px-4 lg:px-5 py-2.5 flex flex-wrap xl:flex-nowrap items-center justify-between gap-3">
        {/* Left: Dynamic Studio Title */}
        <div className="flex items-center gap-2.5 min-w-0 shrink-0">
          <div
            aria-hidden="true"
            className="w-8 h-8 rounded-xl bg-sky-600 text-white flex items-center justify-center font-mono font-bold text-sm shadow-xs shrink-0"
          >
            g
          </div>
          <h1 className="text-[15px] sm:text-base font-extrabold tracking-tight text-slate-950 whitespace-nowrap truncate max-w-[240px] sm:max-w-[330px] xl:max-w-[280px] 2xl:max-w-none">
            {t.studioTitle}
          </h1>
        </div>

        {/* Center: 3 Interactive Lab Mode Tabs (Pill Navigation) */}
        <nav
          aria-label="Simulation Modules"
          className="order-3 xl:order-2 w-full xl:w-auto flex items-center gap-1 p-1 bg-sky-50 border border-sky-200 rounded-full overflow-x-auto studio-scroll"
        >
          {tabs.map((tab) => {
            const isActive = activeModule === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                title={tab.title}
                onClick={() => onSelectModule(tab.id)}
                className={`px-3.5 py-1.5 rounded-full text-[13px] font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-700 hover:text-slate-950 hover:bg-white/80'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Right: Optional Live Telemetry Toggle, Language Switcher, Reset & Institution Badge */}
        <div className="order-2 xl:order-3 flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTelemetry}
            aria-pressed={showTelemetry}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-600 ${
              showTelemetry
                ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs hover:bg-emerald-700'
                : 'bg-sky-50 border-sky-200 text-slate-900 hover:bg-sky-100'
            }`}
          >
            {showTelemetry ? (
              <PanelRightClose className="w-3.5 h-3.5" />
            ) : (
              <PanelRightOpen className="w-3.5 h-3.5 text-emerald-700" />
            )}
            <span>{showTelemetry ? t.telemetryToggleHide : t.telemetryToggleShow}</span>
          </button>

          <button
            type="button"
            onClick={onToggleLang}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-slate-900 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-600"
            title={lang === 'bn' ? 'Switch to English' : 'বাংলায় দেখুন'}
          >
            <Languages className="w-3.5 h-3.5 text-sky-700" />
            <span>{t.langToggleLabel}</span>
          </button>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-sky-200 text-slate-800 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-600"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-600" />
            <span>{t.reset}</span>
          </button>

          <span className="bg-rose-50 border border-rose-300 text-rose-600 font-extrabold px-3 py-1 rounded-full text-sm whitespace-nowrap shrink-0">
            উদ্ভাস
          </span>
        </div>
      </div>
    </header>
  );
};
