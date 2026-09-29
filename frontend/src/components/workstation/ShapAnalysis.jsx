import { Activity, HelpCircle } from 'lucide-react';

export default function ShapAnalysis({ compound, explainedClass, labels, simple }) {
  const rawFeatures = compound?.top_features || [];
  const features = rawFeatures
    .filter(item => Number.isFinite(item.shap_value))
    .slice(0, 6);

  const maximum = Math.max(
    ...features.map(item => Math.abs(item.shap_value)),
    0.00001
  );

  const classNameStr = labels?.[String(explainedClass)] || `Class ${explainedClass}`;

  return (
    <div className="p-6 md:p-8 rounded-2xl bg-bg-surface border border-bg-border surface-3d">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
        <div>
          <div className="text-[10px] font-mono tracking-widest text-accent uppercase flex items-center gap-1.5">
            <Activity size={13} />
            {simple ? 'WHY THIS ANSWER?' : 'EXPLAINABLE AI · SHAP TREE-EXPLAINER ATTRIBUTION'}
          </div>
          <h3 className="text-xl sm:text-2xl font-serif text-[#FAF8F5] mt-1 font-normal">
            {simple ? `What pushed the AI toward “${classNameStr}”?` : `Feature influence for ${classNameStr}`}
          </h3>
        </div>
        <span className="text-[10px] font-mono text-stone tracking-widest uppercase self-start sm:self-auto px-2.5 py-1 bg-bg-elevated rounded border border-bg-border">
          PAIRWISE MOE &amp; CYP450 DESCRIPTORS
        </span>
      </div>

      <p className="text-sm font-sans text-stone-light mb-6 max-w-2xl leading-relaxed">
        {simple
          ? 'Each row is one chemical trait the AI looked at. Teal bars pushed the AI toward this answer, purple bars pushed against it. Longer bar = it mattered more.'
          : 'Shapley additive explanations evaluate how specific physicochemical descriptors and metabolic enzymes push the model toward (positive) or away from (negative) this classification.'}
      </p>

      {!features.length ? (
        <div className="p-8 text-center text-xs font-mono text-stone-dark border border-dashed border-bg-border rounded-xl">
          SHAP attribution matrix not returned for this pair.
        </div>
      ) : (
        <div className="space-y-4">
          {features.map((item) => {
            const positive = item.shap_value >= 0;
            const widthPct = Math.min(100, (Math.abs(item.shap_value) / maximum) * 100);

            return (
              <div key={item.feature} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-stone-light font-medium">{item.feature}</span>
                  <code className={positive ? 'text-accent-light' : 'text-[#C084FC]'}>
                    {positive ? '+' : ''}{item.shap_value.toFixed(4)}
                  </code>
                </div>

                <div className="w-full h-2 bg-[#080C12] rounded-full overflow-hidden relative">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${widthPct}%`,
                      backgroundColor: positive ? '#14B8A6' : '#C084FC',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-6 pt-4 border-t border-bg-border flex items-center gap-2 text-xs font-mono text-stone">
        <HelpCircle size={13} />
        <span>{simple ? 'Teal = argued for this answer · Purple = argued against it.' : `Positive (teal) increases probability of ${classNameStr}; Negative (purple) penalizes it.`}</span>
      </div>
    </div>
  );
}
