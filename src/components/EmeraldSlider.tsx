import React from 'react';

interface EmeraldSliderProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit: string;
  decimals?: number;
  onChange: (value: number) => void;
  minLabel?: string;
  maxLabel?: string;
}

export const EmeraldSlider: React.FC<EmeraldSliderProps> = ({
  id,
  label,
  value,
  min,
  max,
  step = 0.1,
  unit,
  decimals = 1,
  onChange,
  minLabel,
  maxLabel,
}) => {
  const clamped = Math.min(max, Math.max(min, value));
  const pct = max > min ? ((clamped - min) / (max - min)) * 100 : 0;

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-[13px] font-semibold text-slate-800 leading-snug">
          {label}
        </label>
        <span className="font-mono tabular-nums text-[13px] font-bold text-emerald-700 whitespace-nowrap shrink-0">
          {clamped.toFixed(decimals)} <span className="text-[11px] font-semibold text-slate-500">{unit}</span>
        </span>
      </div>

      <div className="relative flex items-center py-1">
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={clamped}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="emerald-slider"
          style={{
            background: `linear-gradient(to right, #059669 0%, #059669 ${pct}%, #d1fae5 ${pct}%, #d1fae5 100%)`,
          }}
        />
      </div>

      {(minLabel || maxLabel) && (
        <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-500">
          <span>{minLabel}</span>
          <span>{maxLabel}</span>
        </div>
      )}
    </div>
  );
};
