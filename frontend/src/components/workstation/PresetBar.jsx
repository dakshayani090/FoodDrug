import { FlaskConical } from 'lucide-react';
import { BENCHMARK_PRESETS } from './presets';

export default function PresetBar({
  onSelect,
  disabled,
  presets = BENCHMARK_PRESETS,
  title,
}) {
  const gridCls = presets.length >= 4
    ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
    : 'grid-cols-1 sm:grid-cols-3';

  return (
    <div className="mt-6 w-full border-t border-bg-border pt-5">
      <div className="mb-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <span className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-wide text-stone">
          <FlaskConical size={14} className="text-accent" />
          {title || 'Try an example'}
        </span>
        <span className="font-mono text-[11px] uppercase tracking-wide text-stone-dark">
          Click to load · badges match live model output
        </span>
      </div>

      <div className={`grid ${gridCls} gap-3`}>
        {presets.map((preset) => (
          <button
            key={preset.id}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(preset.drug, preset.food)}
            className="group cursor-pointer rounded-lg border border-bg-border bg-bg-subtle p-3 text-left transition-colors hover:border-accent/40 hover:bg-bg-elevated disabled:opacity-50"
          >
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-ink transition-colors group-hover:text-accent-light">
                {preset.label}
              </span>
              <span className={`whitespace-nowrap rounded border px-1.5 py-0.5 font-mono text-[10px] uppercase ${preset.badgeColor}`}>
                {preset.expected}
              </span>
            </div>
            <p className="line-clamp-2 text-sm leading-snug text-stone-light">
              {preset.desc}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}
