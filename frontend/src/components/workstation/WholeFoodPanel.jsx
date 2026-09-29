import { useEffect, useState } from 'react';
import { Apple, ChevronDown } from 'lucide-react';
import { ThinkingOrb } from 'thinking-orbs';

const API = (import.meta.env.VITE_API_BASE || 'http://localhost:8000').replace(/\/$/, '');

const CLASS_STYLE = {
  0: { color: '#E5566B', badge: 'border-danger/40 text-danger bg-danger/10', name: 'Negative' },
  1: { color: '#10B981', badge: 'border-safe/40 text-safe bg-safe/10', name: 'Positive' },
  2: { color: '#9AA3B2', badge: 'border-white/15 text-stone-light bg-white/5', name: 'Non-significant' },
};

export default function WholeFoodPanel({ drug, food, simple }) {
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);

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
      body: JSON.stringify({ drug_name: drug.trim(), food_name: food.trim(), top_compounds: 5 }),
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
  }, [drug, food]);

  const meta = data ? (CLASS_STYLE[data.overall_class] || CLASS_STYLE[2]) : null;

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
            {simple ? `Type ${data.overall_class}` : `Class ${data.overall_class} · ${meta.name}`}
          </span>
        )}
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
