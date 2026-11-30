import { Card, Badge } from '../ui';

export default function PipelineSection() {
  const steps = [
    {
      number: '01',
      title: 'Physicochemical featurization',
      subtitle: '28-dimensional molecular encoding',
      description:
        'Resolving 2D SMILES strings into 18 pairwise MOE topological descriptors alongside 10 CYP450 enzyme substrate and inhibition flags (1A2, 2C9, 2C19, 2D6, 3A4).',
      detail:
        'Calculates logP, molar refractivity, topological polar surface area (TPSA), and hydrogen-bond donor/acceptor equilibria for both entities.',
    },
    {
      number: '02',
      title: 'XGBoost multiclass inference',
      subtitle: 'Gradient-boosted pairwise ensemble',
      description:
        'Executing pairwise gradient-boosted decision trees trained on biomedical interaction datasets to assign probability distributions across Negative/CYP-conflict (Class 0), Positive non-CYP interaction (Class 1), and Non-significant (Class 2).',
      detail:
        'Calibrated against curated pharmacovigilance benchmarks with cross-entropy loss and non-linear feature interaction capture.',
    },
    {
      number: '03',
      title: 'Local SHAP and 3D conformation',
      subtitle: 'Explainable mechanistic attribution',
      description:
        'Decomposing predictions into exact Shapley feature attributions to reveal which chemical substructures drive the classification, paired with real-time 3D force-field minimized conformations.',
      detail:
        'Transparent computational biology that lets clinicians and pharmacologists inspect the chemistry behind each output.',
    },
  ];

  return (
    <section id="pipeline" className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 md:px-8 md:py-16">
      <div className="mb-8 max-w-3xl">
        <p className="font-mono text-xs font-medium uppercase tracking-editorial text-accent">
          Method · the computational engine
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Three layers of molecular intelligence
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted">
          Every verdict follows the same path: encode both structures, score the pair with the
          gradient-boosted ensemble, then expose the attribution and the 3D conformation for review.
        </p>
      </div>

      <div className="space-y-4">
        {steps.map((step) => (
          <Card key={step.number} as="article" className="p-5 sm:p-7">
            <div className="flex flex-col gap-5 md:flex-row md:items-start">
              <div className="flex flex-shrink-0 items-center gap-4 md:w-48 md:flex-col md:items-start">
                <span className="font-mono text-4xl font-semibold leading-none text-accent">
                  {step.number}
                </span>
                <Badge tone="neutral" className="md:mt-1">
                  {step.subtitle}
                </Badge>
              </div>

              <div className="min-w-0 flex-1">
                <h2 className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">
                  {step.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted sm:text-base">
                  {step.description}
                </p>
                <p className="mt-4 border-t border-bg-border pt-3 font-mono text-xs leading-relaxed text-stone">
                  {step.detail}
                </p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="mt-6 rounded-xl border border-brass/25 bg-brass/5 p-5">
        <p className="font-mono text-xs uppercase tracking-wide text-brass">Scope</p>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          This is a research and education tool. It does not model individual genetics, organ
          function, full medication lists, or real-world dosing. Use the report to generate
          hypotheses and discuss them with a licensed clinician or pharmacist.
        </p>
      </div>
    </section>
  );
}
