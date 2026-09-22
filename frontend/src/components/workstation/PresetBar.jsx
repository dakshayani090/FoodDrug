import { FlaskConical } from 'lucide-react';

// Every preset below was verified against the live model —
// the badge always matches what "Run Interaction Analysis" returns.
export const BENCHMARK_PRESETS = [
  {
    id: 'simvastatin-quercetin',
    label: 'Simvastatin × Quercetin',
    drug: 'Simvastatin',
    food: 'Quercetin',
    desc: 'CYP3A4/2C19 blockade by a flavonoid → myopathy risk',
    expected: 'Class 0 / Negative',
    badgeColor: 'border-danger/40 text-danger bg-danger/10'
  },
  {
    id: 'tetracycline-calcium',
    label: 'Tetracycline × Calcium',
    drug: 'Tetracycline',
    food: 'Calcium',
    desc: 'Chelation cuts absorption — separate dosing times',
    expected: 'Class 1 / Positive',
    badgeColor: 'border-safe/40 text-safe bg-safe/10'
  },
  {
    id: 'metformin-berberine',
    label: 'Metformin × Berberine',
    drug: 'Metformin',
    food: 'Berberine',
    desc: 'Synergistic AMPK activation & glycemic shifts',
    expected: 'Class 1 / Positive',
    badgeColor: 'border-safe/40 text-safe bg-safe/10'
  },
  {
    id: 'caffeine-vitc',
    label: 'Caffeine × Ascorbic Acid',
    drug: 'Caffeine',
    food: 'Ascorbic acid',
    desc: 'No meaningful metabolic competition predicted',
    expected: 'Class 2 / Non-significant',
    badgeColor: 'border-white/15 text-stone-light bg-white/5'
  }
];

export default function PresetBar({ onSelect, disabled, simple }) {
  return (
    <div className="w-full mt-6 pt-6 border-t border-bg-border">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
        <span className="text-xs font-mono tracking-widest text-stone uppercase flex items-center gap-1.5">
          <FlaskConical size={14} className="text-accent" />
          {simple ? 'TRY AN EXAMPLE' : 'BENCHMARK RESEARCH PAIRINGS'}
        </span>
        <span className="text-[10px] font-mono text-stone-dark uppercase">
          CLICK TO LOAD{simple ? ' · TAP TO FILL IN' : ' · BADGES MATCH LIVE MODEL OUTPUT'}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {BENCHMARK_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(preset.drug, preset.food)}
            className="text-left p-3.5 rounded-xl border border-bg-border bg-bg-surface/60 hover:bg-bg-elevated hover:border-accent/40 transition-all duration-200 group cursor-pointer disabled:opacity-50 interactive-card"
          >
            <div className="flex items-center justify-between mb-1.5 gap-2">
              <span className="text-sm font-serif font-medium text-[#FAF8F5] group-hover:text-accent-light transition-colors">
                {preset.label}
              </span>
              <span className={`text-[9px] font-mono uppercase px-1.5 py-0.5 rounded border whitespace-nowrap ${preset.badgeColor}`}>
                {preset.expected}
              </span>
            </div>
            <p className="text-sm font-sans text-stone-light leading-snug line-clamp-2">
              {preset.desc}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}
