import { History, Trash2, ArrowRight, FlaskConical } from 'lucide-react';

export default function HistoryDrawer({ history, onSelect, onClear, onNewAnalysis, simple }) {
  return (
    <section className="p-6 md:p-10 rounded-2xl bg-bg-surface border border-bg-border surface-3d max-w-5xl mx-auto">
      <div className="flex items-center justify-between pb-6 border-b border-bg-border mb-6">
        <div>
          <div className="text-[10px] font-mono tracking-widest text-stone uppercase flex items-center gap-1.5">
            <History size={13} className="text-accent" />
            {simple ? 'YOUR PAST CHECKS' : 'SESSION AUDIT TRAIL'}
          </div>
          <h2 className="text-2xl sm:text-3xl font-serif text-[#FAF8F5] mt-1 font-normal">
            {simple ? 'What you have checked' : 'Interaction analysis history'}
          </h2>
        </div>

        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={onClear}
            disabled={!history.length}
            className="px-3.5 py-2 border border-white/10 hover:border-danger/40 text-stone-light hover:text-danger rounded-lg text-xs font-mono transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
          >
            <Trash2 size={13} />
            <span>Clear Log</span>
          </button>
          <button
            type="button"
            onClick={onNewAnalysis}
            className="px-4 py-2 bg-accent hover:bg-accent-hover text-white rounded-lg text-xs font-mono transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <FlaskConical size={13} />
            <span>New Run</span>
          </button>
        </div>
      </div>

      <p className="text-xs font-sans text-stone-light mb-6">
        Retaining up to 25 pairwise executions within this browser session. Refreshing will clear in-memory caches.
      </p>

      {!history.length ? (
        <div className="p-12 text-center border border-dashed border-bg-border rounded-xl">
          <History size={32} className="mx-auto text-stone mb-3 opacity-50" />
          <h4 className="text-lg font-serif text-[#FAF8F5]">No evaluations recorded yet</h4>
          <p className="text-xs font-mono text-stone mt-1">
            Execute a pharmaceutical-dietary pairing to establish session records.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-white/5 border border-bg-border rounded-xl overflow-hidden bg-bg-elevated/40">
          {history.map((item) => {
            const cls = item.result.interaction?.combined_class;
            const label = item.result.interaction?.class_label || `Class ${cls}`;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item)}
                className="w-full p-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-white/5 transition-colors text-left cursor-pointer group"
              >
                <div>
                  <span className="text-[10px] font-mono text-stone-dark block mb-1">
                    {item.time}
                  </span>
                  <span className="text-base font-serif font-medium text-[#FAF8F5] group-hover:text-accent-light transition-colors">
                    {item.result.drug?.query} <span className="text-stone font-sans text-xs">×</span> {item.result.food?.query}
                  </span>
                </div>

                <div className="flex items-center space-x-4">
                  <span className={`text-[10px] font-mono uppercase px-2.5 py-1 rounded border ${
                    cls === 0 ? 'border-danger/30 text-danger bg-danger/10' :
                    cls === 1 ? 'border-safe/30 text-safe bg-safe/10' :
                    'border-white/15 text-stone-light bg-white/5'
                  }`}>
                    {label}
                  </span>
                  <ArrowRight size={16} className="text-stone group-hover:text-white transition-transform group-hover:translate-x-1" />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
