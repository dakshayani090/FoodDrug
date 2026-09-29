import ScrollStack, { ScrollStackItem } from '../reactbits/ScrollStack';
import ScrollFloat from '../reactbits/ScrollFloat';

export default function PipelineSection() {
  const steps = [
    {
      number: '01',
      title: 'Physicochemical Featurization',
      subtitle: '28-DIMENSIONAL MOLECULAR ENCODING',
      description:
        'Resolving 2D SMILES strings into 18 pairwise MOE topological descriptors alongside 10 CYP450 enzyme substrate and inhibition flags (1A2, 2C9, 2C19, 2D6, 3A4).',
      detail:
        'Calculates logP, molar refractivity, topological polar surface area (TPSA), and hydrogen-bond donor/acceptor equilibria for both entities.'
    },
    {
      number: '02',
      title: 'XGBoost Multiclass Inference',
      subtitle: 'GRADIENT-BOOSTED PAIRWISE ENSEMBLE',
      description:
        'Executing pairwise gradient-boosted decision trees trained on biomedical interaction datasets to assign probability distributions across Negative/CYP-conflict (Class 0), Positive non-CYP interaction (Class 1), and Non-significant (Class 2).',
      detail:
        'Calibrated against curated pharmacovigilance benchmarks with cross-entropy loss and non-linear feature interaction capture.'
    },
    {
      number: '03',
      title: 'Local SHAP & 3D Conformation',
      subtitle: 'EXPLAINABLE MECHANISTIC ATTRIBUTION',
      description:
        'Decomposing predictions into exact Shapley feature attributions to reveal which chemical substructures drive the classification, paired with real-time 3D force-field minimized conformations.',
      detail:
        'Transparent computational biology that empowers clinicians and pharmacologists to inspect the underlying chemistry behind each output.'
    }
  ];

  return (
    <section id="pipeline" className="w-full py-28 md:py-36 px-6 md:px-12 max-w-7xl mx-auto border-t border-bg-border">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
        <div className="space-y-3">
          <span className="text-[11px] font-mono tracking-editorial text-accent uppercase font-medium block">
            [ ARCHITECTURE — THE COMPUTATIONAL ENGINE ]
          </span>
          <ScrollFloat
            containerClassName="text-3xl sm:text-4xl md:text-5xl mt-0"
            textClassName="editorial font-serif font-normal text-[#FAF8F5] text-left"
          >
            Three layers of molecular intelligence.
          </ScrollFloat>
        </div>
        <p className="text-xs font-mono tracking-widest text-stone uppercase max-w-xs leading-relaxed">
          SCROLL TO INSPECT THE FEATURIZATION, INFERENCE, AND EXPLANABILITY PIPELINE.
        </p>
      </div>

      <ScrollStack
        itemDistance={36}
        itemScale={0.035}
        itemStackDistance={22}
        baseScale={0.93}
        stackPosition="20%"
        scaleEndPosition="10%"
        useWindowScroll={true}
      >
        {steps.map((step, idx) => (
          <ScrollStackItem
            key={idx}
            itemClassName="bg-[#111622] text-[#FAF8F5] border border-white/10"
          >
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-8 h-full">
              {/* Step Number & Subtitle */}
              <div className="space-y-4 md:w-1/3">
                <div className="text-4xl sm:text-5xl md:text-6xl font-serif text-accent font-normal leading-none">
                  {step.number}
                </div>
                <div className="text-[11px] font-mono tracking-widest text-stone-light uppercase">
                  {step.subtitle}
                </div>
              </div>

              {/* Step Description & Technical Note */}
              <div className="space-y-4 md:w-2/3 max-w-xl">
                <h3 className="text-2xl sm:text-3xl font-serif text-[#FAF8F5] font-normal">
                  {step.title}
                </h3>
                <p className="text-base sm:text-lg text-stone-light font-light leading-relaxed">
                  {step.description}
                </p>
                <div className="pt-4 border-t border-white/10 text-xs font-mono tracking-wide text-stone leading-normal">
                  {step.detail}
                </div>
              </div>
            </div>
          </ScrollStackItem>
        ))}
      </ScrollStack>
    </section>
  );
}
