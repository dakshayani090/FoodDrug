import { useEffect, useState } from 'react';
import { FlaskConical, Leaf, ShieldCheck } from 'lucide-react';
import CyberCard from '../reactbits/CyberCard';
import { API } from '../../lib/api';

// Class chip colors follow the canonical palette:
// 0 Negative = red · 1 Positive = green · 2 Non-significant = gray
const CLASS_CHIP = {
  0: 'border-danger/30 text-danger bg-danger/10',
  1: 'border-safe/30 text-safe bg-safe/10',
  2: 'border-white/15 text-stone-light bg-white/5',
};

export default function AlternativesPanel({ drug }) {
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);
  const [slow, setSlow] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!busy) {
      setSlow(false);
      return undefined;
    }
    const timer = setTimeout(() => setSlow(true), 20000);
    return () => clearTimeout(timer);
  }, [busy]);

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
    <CyberCard glow="emerald" badge="Compatibility screen">
      <div className="p-5 sm:p-6 md:p-7">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-wide text-safe">
              <Leaf size={13} />
              Metabolic compatibility · safer dietary substitutes
            </div>
            <h3 className="mt-1 text-lg font-semibold text-ink">
              Low-risk dietary alternatives for {drug}
            </h3>
          </div>
          <span className="self-start rounded-md border border-safe/30 bg-safe/10 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wide text-safe sm:self-auto">
            Screened across 1,500 compounds
          </span>
        </div>

        <p className="mb-5 max-w-2xl text-xs leading-relaxed text-ink-muted">
          Compounds in the FooDB metabolome predicted by the pairwise ensemble to show minimal
          pharmacokinetic or CYP450 interference with {drug}.
        </p>

        {busy && (
          <div className="p-4 font-mono text-xs text-stone">
            <div className="flex items-start gap-3">
              <FlaskConical size={20} className="mt-0.5 flex-shrink-0 text-accent" />
              <span>Scoring the food compound library against the {drug} affinity matrix…</span>
            </div>
            {slow && (
              <>
                <p className="mt-2 text-stone-dark">
                  This is a full 1,500-compound server-side sweep and can take several minutes. The
                  request is still running — leave this tab open to collect the results.
                </p>
                <div className="mt-3 h-1 overflow-hidden rounded-full bg-bg-subtle">
                  <div className="loader-bar h-full w-2/5 rounded-full bg-accent" />
                </div>
              </>
            )}
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-danger/20 bg-danger/10 p-4 font-mono text-xs text-danger">
            {error}
          </div>
        )}

        {data && data.alternatives?.length === 0 && (
          <div className="p-4 font-mono text-xs text-stone">
            No alternative compounds met the safety threshold for {drug}.
          </div>
        )}

        {data && data.alternatives?.length > 0 && (
          <div className="divide-y divide-white/5 border-y border-white/5">
            {data.alternatives.map((alt, i) => (
              <div
                key={`${alt.name}-${i}`}
                className="flex items-center justify-between gap-4 py-3 text-xs"
              >
                <div className="flex items-center gap-4">
                  <span className="w-6 font-mono text-stone">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="font-medium text-ink">{alt.name}</span>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`rounded border px-2 py-0.5 font-mono text-[11px] tracking-wide ${CLASS_CHIP[alt.class] ?? CLASS_CHIP[2]}`}>
                    {alt.class_label || 'Non-significant'}
                  </span>
                  <code className="w-16 text-right font-mono text-xs text-stone-light">
                    {(alt.confidence * 100).toFixed(1)}%
                  </code>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-4 flex items-center gap-2 font-mono text-[11px] text-stone">
          <ShieldCheck size={12} className="text-safe" />
          <span>Research screening only. Consult a clinical pharmacologist before altering dietary regimens.</span>
        </div>
      </div>
    </CyberCard>
  );
}
