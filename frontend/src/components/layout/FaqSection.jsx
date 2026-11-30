import { useState } from 'react';
import { HelpCircle, Plus, Minus } from 'lucide-react';
import { Card } from '../ui';

const FAQS = [
  {
    q: 'What does Class 0 / 1 / 2 actually mean?',
    a: 'Class 0 (Negative) predicts a harmful clash, for example CYP blockade raising drug exposure. Class 1 (Positive) predicts a real interaction through non-CYP mechanisms such as chelation, synergy, or transport; it can be beneficial or additive, so check direction and timing. Class 2 (Non-significant) predicts no meaningful interaction.',
  },
  {
    q: 'Should I type a whole food or a compound?',
    a: 'In single-chemical mode, type the bioactive compound rather than the whole food: "Naringin" instead of "grapefruit", or "Phytonadione" instead of "spinach". Whole foods contain dozens of molecules, and the model scores one resolved structure per query. Whole-food mode aggregates the constituent compounds.',
  },
  {
    q: 'How should I read the risk index (0–100)?',
    a: 'It is a heuristic blend of class probabilities weighted by severity, not a clinical dose. Under ~30 is reassuring, 30–60 means monitor and start low, above 60 means treat as high-caution and consult a clinician. Always cross-check with the probability bars and CYP panel.',
  },
  {
    q: 'Why does dosage change the advice?',
    a: 'Most food–drug clashes are concentration-dependent. A culinary pinch rarely saturates liver enzymes, while a concentrated extract can fully block CYP3A4. Use the dose simulator to see how trace, standard, and megadose intake shift projected exposure.',
  },
  {
    q: 'Can I rely on this for treatment decisions?',
    a: 'No. This is a research workstation for education and hypothesis generation. It does not see your full medication list, genetics, or organ function. Never start, stop, or dose-adjust a prescription or supplement without a licensed physician or pharmacist.',
  },
];

export default function FaqSection() {
  const [open, setOpen] = useState(0);

  return (
    <section id="guide" className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 md:px-8 md:py-16">
      <Card className="p-5 sm:p-8 md:p-10">
        <div className="mb-2 flex items-center gap-2">
          <HelpCircle size={15} className="text-accent" />
          <span className="font-mono text-xs uppercase tracking-wide text-accent">
            Interactive field guide
          </span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          Understand every result
        </h1>
        <p className="mt-2 mb-7 max-w-2xl text-sm leading-relaxed text-ink-muted">
          Expand any question for a plain-language explanation of the classes, the risk index, and
          the limits of the model.
        </p>

        <div className="divide-y divide-white/5 border-y border-bg-border">
          {FAQS.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={f.q}>
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  aria-expanded={isOpen}
                  className="group flex w-full items-center justify-between gap-4 py-4 text-left cursor-pointer"
                >
                  <span className={`text-base font-medium transition-colors ${isOpen ? 'text-ink' : 'text-stone-light group-hover:text-ink'}`}>
                    {f.q}
                  </span>
                  <span className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg border transition-colors ${
                    isOpen ? 'border-accent/40 bg-accent/15 text-accent-light' : 'border-bg-border text-stone'
                  }`}>
                    {isOpen ? <Minus size={15} /> : <Plus size={15} />}
                  </span>
                </button>
                <div
                  className={`grid transition-all duration-300 ease-out ${isOpen ? 'grid-rows-[1fr] pb-5 opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
                >
                  <div className="overflow-hidden">
                    <p className="max-w-3xl text-sm leading-relaxed text-ink-muted">
                      {f.a}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </section>
  );
}
