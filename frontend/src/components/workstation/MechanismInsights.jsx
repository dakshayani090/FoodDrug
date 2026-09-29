import { useMemo, useState } from 'react';
import { BrainCircuit, ClipboardList, BookOpenCheck, ChevronRight } from 'lucide-react';

const GUIDANCE = {
  0: {
    title: 'High-caution pairing',
    steps: [
      'Avoid concurrent use until a clinician reviews the combination.',
      'Watch for exaggerated drug effect (e.g. bleeding, hypotension, myopathy) within 24–72h.',
      'Ask pharmacist about timing separation — it rarely solves CYP blockade.',
      'Bring this report to your next medication review.',
    ],
    evidence: 'CYP-competition + high negative-class probability. Benchmark control: Simvastatin×Quercetin (CYP3A4/2C19 blockade).',
  },
  1: {
    title: 'Interaction present — non-CYP mechanism',
    steps: [
      'A real interaction is predicted, just not via CYP blockade (e.g. chelation, synergy, transport).',
      'Check direction: chelation weakens the drug (separate dosing by 2–4h); synergy strengthens the effect (start low, monitor markers).',
      'Track relevant markers for 1–2 weeks after any diet or dose change.',
      'Escalate to your clinician if the effect feels stronger or weaker than usual.',
    ],
    evidence: 'Positive-class signal: interaction without CYP conflict. Benchmark controls: Tetracycline×Calcium (chelation), Metformin×Berberine (AMPK synergy).',
  },
  2: {
    title: 'Likely compatible pairing',
    steps: [
      'No metabolic red flags detected for a standard serving.',
      'Normal monitoring is sufficient — no extra labs implied.',
      'Re-check if you switch to concentrated extracts or megadoses.',
      'Keep diet consistent so drug levels stay predictable.',
    ],
    evidence: 'Non-significant-class probability dominates; no shared CYP bottleneck resolved.',
  },
};

export default function MechanismInsights({ cls, drug, food, probabilities }) {
  const [tab, setTab] = useState('guidance');
  const info = GUIDANCE[cls] || GUIDANCE[1];

  const mechanismChips = useMemo(() => {
    const entries = Object.entries(probabilities || {})
      .map(([k, v]) => ({ cls: Number(k), p: Number(v) }))
      .sort((a, b) => b.p - a.p);
    const top = entries[0];
    if (!top) return [];
    if (top.cls === 0) return ['CYP450 competition likely', 'Absorption displacement', 'Elevated systemic exposure'];
    if (top.cls === 1) return ['Real interaction, non-CYP', 'Chelation / synergy / transport', 'Check direction & timing'];
    return ['Independent clearance', 'No shared CYP bottleneck', 'Predictable exposure'];
  }, [probabilities]);

  const tabs = [
    { id: 'guidance', label: 'What to do', icon: ClipboardList },
    { id: 'mechanism', label: 'Why it happens', icon: BrainCircuit },
    { id: 'evidence', label: 'Evidence', icon: BookOpenCheck },
  ];

  return (
    <div className="p-6 md:p-8 rounded-2xl bg-bg-surface border border-bg-border surface-3d interactive-card">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <span className="text-xs font-mono tracking-widest text-accent uppercase">
            INTERACTIVE CLINICAL PLAYBOOK
          </span>
          <h3 className="card-title text-xl sm:text-2xl text-[#FAF8F5] mt-1">
            {info.title}: {drug} × {food}
          </h3>
        </div>
        <div className="flex gap-1.5 p-1 rounded-xl bg-bg-elevated/60 border border-bg-border" role="tablist" aria-label="Insight tabs">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              role="tab"
              aria-selected={tab === id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-sans transition-all btn-press cursor-pointer ${
                tab === id ? 'bg-accent/20 text-white border border-accent/40' : 'text-stone hover:text-white border border-transparent'
              }`}
            >
              <Icon size={13} />
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'guidance' && (
        <ol className="space-y-3 animate-fade-in">
          {info.steps.map((s, i) => (
            <li
              key={i}
              className="group flex items-start gap-3 p-3.5 rounded-xl bg-bg-elevated/50 border border-white/5 hover:border-accent/30 transition-colors"
            >
              <span className="flex-shrink-0 w-7 h-7 rounded-lg bg-accent/15 border border-accent/30 text-accent-light text-xs font-mono flex items-center justify-center font-semibold">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="text-[0.95rem] font-sans text-stone-light leading-relaxed">{s}</span>
              <ChevronRight size={15} className="ml-auto flex-shrink-0 text-stone opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
            </li>
          ))}
        </ol>
      )}

      {tab === 'mechanism' && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex flex-wrap gap-2">
            {mechanismChips.map((c) => (
              <span key={c} className="px-3 py-1.5 rounded-full text-xs font-sans bg-accent/10 border border-accent/25 text-accent-light">
                {c}
              </span>
            ))}
          </div>
          <p className="text-[0.95rem] font-sans text-stone-light leading-relaxed max-w-3xl">
            The ensemble compares 18 pairwise MOE descriptors (lipophilicity, polar surface, flexibility)
            with 10 CYP450 clearance flags. When both compounds need the same cytochrome — e.g. CYP3A4 —
            the dietary molecule can occupy the enzyme, so the drug is cleared more slowly and exposure (AUC)
            rises. Large, polar food metabolites can additionally alter transporters or gut absorption.
          </p>
          <div className="grid sm:grid-cols-3 gap-3 text-xs font-sans">
            {[
              { t: 'Metabolic', d: 'Shared CYP enzymes slow drug clearance.' },
              { t: 'Transport', d: 'Gut/liver transporters shift absorption.' },
              { t: 'Dynamic', d: 'Additive effects amplify drug action.' },
            ].map((x) => (
              <div key={x.t} className="p-4 rounded-xl bg-[#080B10] border border-white/5 hover:border-accent/30 transition-colors">
                <div className="text-[#FAF8F5] font-semibold mb-1">{x.t}</div>
                <div className="text-stone leading-relaxed">{x.d}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'evidence' && (
        <div className="space-y-3 animate-fade-in">
          <p className="text-[0.95rem] font-sans text-stone-light leading-relaxed">{info.evidence}</p>
          <div className="flex flex-wrap gap-2 text-[11px] font-mono">
            {['PubChem', 'FooDB', 'DrugBank', 'FAERS', 'XGBoost + SHAP'].map((s) => (
              <span key={s} className="px-2.5 py-1 rounded-lg bg-bg-elevated border border-bg-border text-stone-light uppercase tracking-wider">
                {s}
              </span>
            ))}
          </div>
          <p className="text-xs font-mono text-stone uppercase pt-2">
            Model output only — confirm with primary literature and a pharmacist.
          </p>
        </div>
      )}
    </div>
  );
}
