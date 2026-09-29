import { useEffect, useState } from 'react';
import { Leaf, ShieldCheck } from 'lucide-react';
import { ThinkingOrb } from 'thinking-orbs';

const API = (import.meta.env.VITE_API_BASE || 'http://localhost:8000').replace(/\/$/, '');

export default function AlternativesPanel({ drug }) {
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!drug) return;
    const controller = new AbortController();
    setData(null);
    setError('');
    setBusy(true);

    fetch(`${API}/alternatives`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ drug_name: drug, top_k: 5 }),
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!res.ok) throw new Error(`Alternatives lookup failed (${res.status})`);
        return await res.json();
      })
      .then((d) => {
        if (!controller.signal.aborted) {
          setData(d);
          setBusy(false);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(err.message);
          setBusy(false);
        }
      });

    return () => controller.abort();
  }, [drug]);

  return (
    <div className="p-6 md:p-8 rounded-2xl bg-bg-surface border border-bg-border surface-3d">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
        <div>
          <div className="text-[10px] font-mono tracking-widest text-safe uppercase flex items-center gap-1.5">
            <Leaf size={13} />
            METABOLIC COMPATIBILITY · SAFER DIETARY SUBSTITUTES
          </div>
          <h3 className="text-xl sm:text-2xl font-serif text-[#FAF8F5] mt-1 font-normal">
            Low-risk dietary alternatives for {drug}
          </h3>
        </div>
        <span className="text-[10px] font-mono text-stone tracking-widest uppercase self-start sm:self-auto px-2.5 py-1 bg-bg-elevated rounded border border-bg-border">
          SCREENED ACROSS 1,500 FOOD COMPOUNDS
        </span>
      </div>

      <p className="text-xs font-sans text-stone-light mb-6 leading-relaxed max-w-2xl">
        Compounds identified in the FooDB metabolome predicted by the pairwise ensemble to exhibit minimal pharmacokinetic or CYP450 interference with {drug}.
      </p>

      {busy && (
        <div className="p-6 flex items-center space-x-3 text-xs font-mono text-stone-light">
          <ThinkingOrb state="searching" size={20} theme="dark" aria-label={`Scoring food library against ${drug}…`} />
          <span>Scoring food compound library against {drug} affinity matrix…</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-danger/10 border border-danger/20 text-xs font-mono text-danger">
          {error}
        </div>
      )}

      {data && data.alternatives?.length === 0 && (
        <div className="p-6 text-xs font-mono text-stone-light">
          No alternative compounds met the safety threshold for {drug}.
        </div>
      )}

      {data && data.alternatives?.length > 0 && (
        <div className="divide-y divide-white/5 border-t border-b border-white/5">
          {data.alternatives.map((alt, i) => (
            <div
              key={`${alt.name}-${i}`}
              className="py-3.5 flex items-center justify-between gap-4 text-xs font-sans"
            >
              <div className="flex items-center space-x-4">
                <span className="text-xs font-mono text-stone w-6">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="font-medium text-[#FAF8F5]">
                  {alt.name}
                </span>
              </div>

              <div className="flex items-center space-x-4">
                <span className="text-[10px] font-mono tracking-wide px-2 py-0.5 rounded border border-safe/30 text-safe bg-safe/10">
                  {alt.class_label || 'Compatible'}
                </span>
                <code className="text-xs font-mono text-stone-light w-16 text-right">
                  {(alt.confidence * 100).toFixed(1)}%
                </code>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-4 flex items-center space-x-2 text-[10px] font-mono text-stone">
        <ShieldCheck size={12} className="text-safe" />
        <span>Research screening only. Always consult a clinical pharmacologist before altering dietary regimens.</span>
      </div>
    </div>
  );
}
