import { useEffect, useState } from 'react';
import { Apple, ChevronDown } from 'lucide-react';
import { ThinkingOrb } from 'thinking-orbs';

const API = (import.meta.env.VITE_API_BASE || 'http://localhost:8000').replace(/\/$/, '');

const CLASS_STYLE = {
  0: { color: '#E5566B', badge: 'border-danger/40 text-danger bg-danger/10', name: 'Negative', simple: 'Risky mix',
      desc: 'At least one natural chemical in this food blocks a shared liver exit — worst case wins.',
      simpleDesc: 'Risky mix — at least one natural chemical in this food blocks your medicine’s exit.' },
  1: { color: '#10B981', badge: 'border-safe/40 text-safe bg-safe/10', name: 'Positive', simple: 'They interact',
      desc: 'Constituents interact through non-CYP mechanisms (chelation, synergy, transport).',
      simpleDesc: 'They interact — something in this food changes how the medicine works.' },
  2: { color: '#9AA3B2', badge: 'border-white/15 text-stone-light bg-white/5', name: 'Non-significant', simple: 'Fine together',
      desc: 'No meaningful clash across the evaluated constituents.',
      simpleDesc: 'Looks fine together — nothing in this food clashed.' },
};

export default function WholeFoodPanel({ drug, food, simple }) {
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const [topN, setTopN] = useState(5);

  useEffect(() => {
    if (!drug?.trim() || !food?.trim()) return;
    const controller = new AbortController();
    setData(null);
    setError('');
    setOpen(false);
    setBusy(true);

    fetch(`${API}/predict_whole_food`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ drug_name: drug.trim(), food_name: food.trim(), top_compounds: topN }),
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.detail || `Whole-food lookup failed (${res.status})`);
        }
        return res.json();
      })
      .then((d) => {
        if (!controller.signal.aborted) {
          setData(d);
          setBusy(false);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted && err.name !== 'AbortError') {
          setError(err.message);
          setBusy(false);
        }
      });

    return () => controller.abort();
  }, [drug, food, topN]);

  const meta = data ? (CLASS_STYLE[data.overall_class] || CLASS_STYLE[2]) : null;
  const counts = data ? [0, 1, 2].map(c => data.all_compounds.filter(a => a.class === c).length) : [0, 0, 0];
  const total = Math.max(1, data?.all_compounds.length || 1);
  const blockedExits = {};
  if (data) {
    for (const a of data.all_compounds) {
      for (const e of (a.shared_enzymes || [])) blockedExits[e] = (blockedExits[e] || 0) + 1;
    }
  }

  return (
    <div className="p-6 md:p-8 rounded-2xl bg-bg-surface border border-bg-border surface-3d">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2">
        <div>
          <div className="text-xs font-mono tracking-widest text-accent uppercase flex items-center gap-1.5">
            <Apple size={14} />
            {simple ? 'WHOLE-FOOD VIEW' : 'WHOLE-FOOD AGGREGATE VIEW'}
          </div>
          <h3 className="card-title text-xl sm:text-2xl text-[#FAF8F5] mt-1">
            {drug} <span className="text-stone font-sans text-lg">×</span> {food}
          </h3>
        </div>
        {meta && (
          <span className={`text-xs font-mono uppercase px-3 py-1.5 rounded-lg border self-start sm:self-auto ${meta.badge}`}>
            {simple
              ? `${meta.simple} · Type ${data.overall_class}`
              : `Class ${data.overall_class} · ${meta.name}`}
          </span>
        )}
      </div>

      <div className="flex items-center gap-1 p-1 mb-6 w-fit rounded-xl bg-bg-elevated/70 border border-bg-border"
        role="group" aria-label="Compounds evaluated">
        <span className="px-2 text-[10px] font-mono text-stone uppercase">Check top</span>
        {[5, 10, 25].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setTopN(n)}
            aria-pressed={topN === n}
            className={`px-3 py-1.5 rounded-lg text-xs font-sans transition-all btn-press cursor-pointer ${
              topN === n
                ? 'bg-accent/20 text-[#FAF8F5] border border-accent/40'
                : 'text-stone hover:text-[#FAF8F5] border border-transparent hover:bg-white/5'
            }`}
          >
            {n}
          </button>
        ))}
      </div>

      <p className="text-[0.95rem] font-sans text-stone-light mb-6 max-w-3xl leading-relaxed">
        {simple
          ? 'The whole food was split into its natural chemicals and each was checked. Worst case wins.'
          : `Evaluated ${data?.compounds_evaluated ?? '…'} constituent compounds; worst-case class wins.`}
      </p>

      {busy && (
        <div className="py-6 flex items-center space-x-3 text-sm font-sans text-stone-light">
          <ThinkingOrb state="weaving" size={20} theme="dark" aria-label="Checking food constituents…" />
          <span>Checking each compound inside {food}…</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-danger/10 border border-danger/20 text-sm font-sans text-danger">
          {error}
        </div>
      )}

      {data && (
        <>
          <div className="mb-6 p-4 rounded-xl bg-black/30 border-l-4 flex items-start gap-3"
            style={{ borderColor: meta.color }}>
            <div>
              <div className="text-base font-sans font-semibold" style={{ color: meta.color }}>
                {simple ? meta.simple : `${meta.name} interaction`}
              </div>
              <p className="text-sm font-sans text-stone-light leading-relaxed mt-0.5">
                {simple ? meta.simpleDesc : meta.desc}
              </p>
            </div>
          </div>

          <div className="mb-6">
            <div className="text-xs font-mono tracking-widest text-stone uppercase mb-2">
              {simple ? 'HOW THE MIX VOTED' : 'CLASS DISTRIBUTION'}
            </div>
            <div className="flex h-3 rounded-full overflow-hidden bg-[#080C12]" role="img"
              aria-label={`${counts[0]} negative, ${counts[1]} positive, ${counts[2]} non-significant`}>
              {[0, 1, 2].map((c) => counts[c] > 0 && (
                <div key={c} className="h-full transition-all duration-700"
                  style={{ width: `${(counts[c] / total) * 100}%`, backgroundColor: CLASS_STYLE[c].color }} />
              ))}
            </div>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-mono text-stone">
              {[0, 1, 2].map((c) => (
                <span key={c} className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-sm" style={{ backgroundColor: CLASS_STYLE[c].color }} />
                  {simple ? CLASS_STYLE[c].simple : CLASS_STYLE[c].name}: {counts[c]}
                </span>
              ))}
            </div>
          </div>

          {Object.keys(blockedExits).length > 0 && (
            <div className="mb-6">
              <div className="text-xs font-mono tracking-widest text-stone uppercase mb-2">
                {simple ? 'BLOCKED EXITS' : 'SHARED CYP ENZYMES HIT'}
              </div>
              <div className="flex flex-wrap gap-2">
                {Object.entries(blockedExits).map(([e, n]) => (
                  <span key={e} className="px-2.5 py-1 rounded-lg text-[11px] font-mono bg-danger/10 border border-danger/30 text-danger">
                    CYP{e} × {n} compound{n > 1 ? 's' : ''}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="text-xs font-mono tracking-widest text-stone uppercase mb-3">
            {simple ? 'WHAT DROVE THE ANSWER' : 'DRIVING COMPOUNDS'}
          </div>
          <div className="space-y-2.5 mb-4">
            {data.driving_compounds.map((d) => {
              const s = CLASS_STYLE[d.class] || CLASS_STYLE[2];
              return (
                <div key={d.compound}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#080B10] border border-white/5">
                  <span className="text-[0.95rem] font-sans font-medium text-[#FAF8F5]">{d.compound}</span>
                  <span className="flex items-center gap-3 flex-shrink-0">
                    {d.shared_enzymes?.length > 0 && (
                      <span className="text-[10px] font-mono text-danger">
                        CYP {d.shared_enzymes.join(', ')}
                      </span>
                    )}
                    <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border ${s.badge}`}>
                      {s.name}
                    </span>
                    <code className="text-xs font-mono text-stone-light w-14 text-right">
                      {(d.confidence * 100).toFixed(1)}%
                    </code>
                  </span>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setOpen(o => !o)}
            aria-expanded={open}
            className="flex items-center gap-1.5 text-xs font-mono text-stone hover:text-[#FAF8F5] transition-colors cursor-pointer"
          >
            <ChevronDown size={14} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
            {simple ? `ALL ${data.all_compounds.length} CHECKED` : `ALL ${data.all_compounds.length} COMPOUNDS EVALUATED`}
          </button>
          {data.aggregation_note && (
            <p className="mt-3 text-[11px] font-sans text-stone leading-relaxed max-w-3xl">
              {data.aggregation_note}
            </p>
          )}
          {open && (
            <div className="mt-3 overflow-x-auto animate-fade-in">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-bg-border text-xs font-mono tracking-widest text-stone uppercase">
                    <th className="pb-3 pr-4">Compound</th>
                    <th className="pb-3 px-4">Class</th>
                    <th className="pb-3 pl-4 text-right">Confidence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-sm font-sans">
                  {data.all_compounds.map((a) => {
                    const s = CLASS_STYLE[a.class] || CLASS_STYLE[2];
                    return (
                      <tr key={a.compound} className="hover:bg-white/5 transition-colors">
                        <td className="py-2.5 pr-4 font-medium text-[#FAF8F5]">{a.compound}</td>
                        <td className="py-2.5 px-4">
                          <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border ${s.badge}`}>
                            {s.name}
                          </span>
                        </td>
                        <td className="py-2.5 pl-4 text-right font-mono text-xs text-stone-light">
                          {(a.confidence * 100).toFixed(1)}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      <p className="mt-6 text-xs font-mono text-stone uppercase">
        Research screening only — not medical advice.
      </p>
    </div>
  );
}
