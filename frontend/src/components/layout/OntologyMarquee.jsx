const SOURCES = [
  { name: 'PubChem', detail: 'Chemical and structure records' },
  { name: 'FooDB', detail: 'Food metabolome and constituents' },
  { name: 'DrugBank', detail: 'Pharmacokinetics and targets' },
  { name: 'NCBI E-utilities', detail: 'Literature and taxonomy' },
  { name: 'RDKit', detail: '3D conformation and force fields' },
  { name: 'CYP450 panel', detail: '1A2 · 2C9 · 2C19 · 2D6 · 3A4' },
  { name: 'SHAP', detail: 'Shapley attribution matrix' },
  { name: 'FDA FAERS', detail: 'Adverse event signal archive' },
];

export default function OntologyMarquee() {
  return (
    <section className="w-full border-t border-bg-border bg-bg-subtle">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:px-8">
        <div className="mb-6 max-w-2xl">
          <p className="font-mono text-xs font-medium uppercase tracking-editorial text-accent">
            Validated data sources
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Integrated chemical taxonomies and metabolomes
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            Every prediction resolves structures against established public repositories before the
            model runs.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SOURCES.map((source) => (
            <div key={source.name} className="rounded-lg border border-bg-border bg-bg-surface p-4">
              <div className="font-mono text-xs font-semibold uppercase tracking-wide text-ink">
                {source.name}
              </div>
              <div className="mt-1 text-xs leading-relaxed text-stone">{source.detail}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
