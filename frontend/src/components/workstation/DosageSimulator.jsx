import { useState } from 'react';
import { Sliders, TrendingUp, AlertTriangle, ShieldCheck } from 'lucide-react';

const DOSAGE_TIERS = [
  {
    id: 'trace',
    label: 'Trace / Culinary Pinch',
    multiplier: 0.35,
    exposure: 'Negligible hepatic enzyme saturation (<15%).',
    desc: 'Occasional seasoning, trace food additive, or dilute garnish.'
  },
  {
    id: 'standard',
    label: 'Standard Meal Serving',
    multiplier: 1.0,
    exposure: 'Moderate competitive saturation (40–65%).',
    desc: 'Whole fruit serving, standard dietary portion, or daily tea brew.'
  },
  {
    id: 'megadose',
    label: 'Concentrated Extract / Megadose',
    multiplier: 2.4,
    exposure: 'Complete intestinal & hepatic enzyme blockade (>90%).',
    desc: 'Nutraceutical capsule, purified polyphenol extract, or high-potency tincture.'
  }
];

export default function DosageSimulator({ baseScore, drugName, foodName, simple }) {
  const [tierIndex, setTierIndex] = useState(1); // default to standard

  const currentTier = DOSAGE_TIERS[tierIndex];
  const projectedScore = Math.min(100, Math.round(baseScore * currentTier.multiplier));

  return (
    <div className="p-6 md:p-8 rounded-2xl bg-bg-surface border border-bg-border surface-3d">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
        <div>
          <div className="text-xs font-mono tracking-widest text-accent uppercase flex items-center gap-1.5">
            <Sliders size={14} />
            {simple ? 'AMOUNT MATTERS · DOSE CHECK' : 'DOSE-RESPONSE SIMULATOR · PHARMACOKINETIC SENSITIVITY'}
          </div>
          <h3 className="text-2xl font-serif text-[#FAF8F5] mt-1 font-normal">
            {simple ? 'How the amount you eat changes the risk' : 'Dietary intake & concentration sensitivity model'}
          </h3>
        </div>
        <span className="text-xs font-mono text-stone tracking-widest uppercase self-start sm:self-auto px-3 py-1 bg-bg-elevated rounded-lg border border-bg-border">
          PROJECTED EXPOSURE AUC
        </span>
      </div>

      <p className="text-[0.95rem] font-sans text-stone-light mb-8 max-w-3xl leading-relaxed">
        {simple
          ? 'A tiny taste is very different from a strong extract or supplement pill. Pick an amount to see how the risk shifts — small sips rarely overwhelm your liver, concentrated doses can.'
          : 'Adverse dietary interactions frequently exhibit dose-dependent thresholds. While trace amounts of a dietary compound may be cleared without issue, concentrated extracts or megadose supplements trigger complete metabolic saturation.'}
      </p>

      {/* Tier Selector Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {DOSAGE_TIERS.map((tier, idx) => (
          <button
            key={tier.id}
            type="button"
            onClick={() => setTierIndex(idx)}
            className={`p-4 rounded-xl text-left border transition-all duration-200 cursor-pointer ${
              idx === tierIndex
                ? 'bg-accent/15 border-accent text-[#FAF8F5] ring-1 ring-accent'
                : 'bg-bg-elevated/60 border-white/5 text-stone-light hover:bg-white/5 hover:border-white/10'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono tracking-wide uppercase font-semibold">
                {tier.label}
              </span>
              <span className="text-xs font-mono text-stone">{tier.multiplier}x</span>
            </div>
            <p className="text-xs font-sans text-stone leading-normal">
              {tier.desc}
            </p>
          </button>
        ))}
      </div>

      {/* Projected Exposure Readout */}
      <div className="p-6 rounded-xl bg-[#080B10] border border-white/5 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-1 text-left w-full md:w-auto">
          <div className="text-xs font-mono tracking-widest text-stone uppercase flex items-center gap-1.5">
            <TrendingUp size={13} className="text-accent" />
            {simple ? 'RISK AT THIS AMOUNT:' : 'PROJECTED HEURISTIC SEVERITY UNDER THIS DOSAGE:'}
          </div>
          <p className="text-sm font-sans text-stone-light">
            {currentTier.exposure}
          </p>
        </div>

        <div className="flex items-center space-x-4">
          <div className="text-right">
            <span className="block text-3xl font-serif text-[#FAF8F5] font-normal">
              {projectedScore} <span className="text-xs font-mono text-stone">/ 100</span>
            </span>
            <span className="text-[10px] font-mono text-stone uppercase">
              {projectedScore >= 60 ? 'HIGH RISK OF TOXICITY' : projectedScore >= 30 ? 'MODERATE MONITORING' : 'NEGLIGIBLE CLASH'}
            </span>
          </div>

          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
            projectedScore >= 60 ? 'bg-danger/15 text-danger' : projectedScore >= 30 ? 'bg-minor/15 text-minor' : 'bg-safe/15 text-safe'
          }`}>
            {projectedScore >= 60 ? <AlertTriangle size={20} /> : <ShieldCheck size={20} />}
          </div>
        </div>
      </div>
    </div>
  );
}
