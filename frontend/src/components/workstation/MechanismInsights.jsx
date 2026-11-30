import { useMemo, useState } from 'react';
import { BrainCircuit, ClipboardList, BookOpenCheck, ChevronRight } from 'lucide-react';
import CyberCard from '../reactbits/CyberCard';

const GUIDANCE = {
  0: {
    title: 'High-caution pairing',
    steps: [
      'Avoid concurrent use until a clinician reviews the combination.',
      'Watch for exaggerated drug effect (bleeding, hypotension, myopathy) within 24–72h.',
      'Ask a pharmacist about timing separation; it rarely solves CYP blockade.',
      'Bring this report to the next medication review.',
    ],
    evidence: 'CYP competition plus a high negative-class probability. Benchmark control: Simvastatin × Quercetin (CYP3A4/2C19 blockade).',
  },
  1: {
    title: 'Interaction present through a non-CYP mechanism',
    steps: [
      'A real interaction is predicted, just not through CYP blockade (chelation, synergy, transport).',
      'Check direction: chelation weakens the drug (separate dosing by 2–4h); synergy strengthens the effect (start low, monitor markers).',
      'Track relevant markers for 1–2 weeks after any diet or dose change.',
      'Escalate to a clinician if the effect feels stronger or weaker than usual.',
    ],
    evidence: 'Positive-class signal: interaction without CYP conflict. Benchmark controls: Tetracycline × Calcium (chelation), Metformin × Berberine (AMPK synergy).',
  },
  2: {
    title: 'Likely compatible pairing',
    steps: [
      'No metabolic red flags detected for a standard serving.',
      'Normal monitoring is sufficient; no extra labs implied.',
      'Re-check after switching to concentrated extracts or megadoses.',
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
    if (top.cls === 1) return ['Real interaction, non-CYP', 'Chelation / synergy / transport', 'Check direction and timing'];
    return ['Independent clearance', 'No shared CYP bottleneck', 'Predictable exposure'];
  }, [probabilities]);

  const tabs = [
    { id: 'guidance', label: 'What to do', icon: ClipboardList },
    { id: 'mechanism', label: 'Why it happens', icon: BrainCircuit },
    { id: 'evidence', label: 'Evidence', icon: BookOpenCheck },
  ];

  const glow = cls === 0 ? 'rose' : cls === 1 ? 'emerald' : 'neutral';

  return (
    <CyberCard glow={glow} badge="Clinical playbook">
      <div className="p-5 sm:p-6 md:p-7">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="font-mono text-xs uppercase tracking-wide text-accent">
              Interactive clinical playbook
            </span>
            <h3 className="mt-1 text-lg font-semibold text-ink">
              {info.title}: {drug} × {food}
            </h3>
          </div>
          <div className="flex gap-1 rounded-lg border border-bg-border bg-bg-elevated p-1" role="tablist" aria-label="Insight tabs">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                role="tab"
                aria-selected={tab === id}
                type="button"
                onClick={() => setTab(id)}
                className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  tab === id
                    ? 'border-accent/40 bg-accent/15 text-ink'
                    : 'border-transparent text-stone hover:bg-white/5 hover:text-ink'
                }`}
              >
                <Icon size={13} />
                {label}
              </button>
            ))}
          </div>
        </div>

        {tab === 'guidance' && (
          <ol className="space-y-2.5 animate-fade-in">
            {info.steps.map((s, i) => (
              <li
                key={i}
                className="group flex items-start gap-3 rounded-lg border border-bg-border bg-bg-subtle p-3 transition-colors hover:border-accent/30"
              >
                <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md border border-accent/30 bg-accent/10 font-mono text-xs font-semibold text-accent-light">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="text-sm leading-relaxed text-ink-muted">{s}</span>
                <ChevronRight size={15} className="ml-auto flex-shrink-0 text-stone opacity-0 transition-opacity group-hover:opacity-100" />
              </li>
            ))}
          </ol>
        )}

        {tab === 'mechanism' && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex flex-wrap gap-2">
              {mechanismChips.map((c) => (
                <span key={c} className="rounded-full border border-accent/25 bg-accent/10 px-3 py-1.5 text-xs text-accent-light">
                  {c}
                </span>
              ))}
            </div>
            <p className="max-w-3xl text-sm leading-relaxed text-ink-muted">
              The ensemble compares 18 pairwise MOE descriptors (lipophilicity, polar surface,
              flexibility) with 10 CYP450 clearance flags. When both compounds need the same
              cytochrome, for example CYP3A4, the dietary molecule can occupy the enzyme, so the drug
              is cleared more slowly and exposure (AUC) rises. Large polar food metabolites can also
              alter transporters or gut absorption.
            </p>
            <div className="grid gap-3 text-xs sm:grid-cols-3">
              {[
                { t: 'Metabolic', d: 'Shared CYP enzymes slow drug clearance.' },
                { t: 'Transport', d: 'Gut and liver transporters shift absorption.' },
                { t: 'Dynamic', d: 'Additive effects amplify drug action.' },
              ].map((x) => (
                <div key={x.t} className="rounded-lg border border-bg-border bg-bg-subtle p-3.5">
                  <div className="mb-1 font-semibold text-ink">{x.t}</div>
                  <div className="leading-relaxed text-stone">{x.d}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'evidence' && (
          <div className="space-y-3 animate-fade-in">
            <p className="text-sm leading-relaxed text-ink-muted">{info.evidence}</p>
            <div className="flex flex-wrap gap-2 font-mono text-[11px]">
              {['PubChem', 'FooDB', 'DrugBank', 'FAERS', 'XGBoost + SHAP'].map((s) => (
                <span key={s} className="rounded-md border border-bg-border bg-bg-elevated px-2.5 py-1 uppercase tracking-wide text-stone-light">
                  {s}
                </span>
              ))}
            </div>
            <p className="pt-2 font-mono text-xs uppercase text-stone">
              Model output only. Confirm with primary literature and a pharmacist.
            </p>
          </div>
        )}
      </div>
    </CyberCard>
  );
}
