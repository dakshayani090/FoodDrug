import { useState } from 'react';
import { HelpCircle, Plus, Minus } from 'lucide-react';
import ScrollFloat from '../reactbits/ScrollFloat';

const FAQS = [
  {
    q: 'What does Class 0 / 1 / 2 actually mean?',
    a: 'Class 0 (Negative) predicts a harmful clash — e.g. CYP blockade raising drug exposure. Class 1 (Positive) predicts a real interaction through non-CYP mechanisms such as chelation, synergy, or transport — it can be beneficial or additive, so check direction and timing. Class 2 (Non-significant) predicts no meaningful interaction.',
  },
  {
    q: 'Should I type a whole food or a compound?',
    a: 'Type the bioactive compound, not the whole food — e.g. "Naringin" instead of "grapefruit", or "Phytonadione" instead of "spinach". Whole foods contain dozens of molecules; the model scores one resolved structure per query.',
  },
  {
    q: 'How should I read the risk index (0–100)?',
    a: 'It is a heuristic blend of class probabilities weighted by severity — not a clinical dose. Under ~30 is reassuring, 30–60 means monitor and start low, above 60 means treat as high-caution and consult a clinician. Always cross-check with the probability bars and CYP panel.',
  },
  {
    q: 'Why does dosage change the advice?',
    a: 'Most food–drug clashes are concentration-dependent. A culinary pinch rarely saturates liver enzymes, while a concentrated extract can fully block CYP3A4. Use the dose simulator to see how trace vs. standard vs. megadose intake shifts projected exposure.',
  },
  {
    q: 'Can I rely on this for treatment decisions?',
    a: 'No. This is a research workstation for education and hypothesis generation. It does not see your full medication list, genetics, or organ function. Never start, stop, or dose-adjust a prescription or supplement without a licensed physician or pharmacist.',
  },
];

export default function FaqSection() {
  const [open, setOpen] = useState(0);

  return (
    <section className="w-full px-6 md:px-12 max-w-7xl mx-auto pb-24">
      <div className="p-6 md:p-10 rounded-2xl bg-bg-surface border border-bg-border surface-3d">
        <div className="flex items-center gap-2 mb-2">
          <HelpCircle size={15} className="text-accent" />
          <span className="text-xs font-mono tracking-widest text-accent uppercase">
            INTERACTIVE FIELD GUIDE
          </span>
        </div>
        <ScrollFloat
          containerClassName="card-title text-2xl sm:text-3xl mb-2"
          textClassName="editorial text-[#FAF8F5] text-left"
        >
          Understand every result in seconds.
        </ScrollFloat>
        <p className="text-[0.95rem] font-sans text-stone-light max-w-2xl mb-8 leading-relaxed">
          Tap any question to expand a plain-language explanation. Built for students, demo judges, and curious clinicians.
        </p>

        <div className="divide-y divide-white/5 border-y border-white/5">
          {FAQS.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={i}>
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 py-4 text-left cursor-pointer group"
                >
                  <span className={`text-[0.98rem] font-sans font-medium transition-colors ${isOpen ? 'text-white' : 'text-stone-light group-hover:text-white'}`}>
                    {f.q}
                  </span>
                  <span className={`flex-shrink-0 w-8 h-8 rounded-lg border flex items-center justify-center transition-all ${isOpen ? 'bg-accent/20 border-accent/40 text-accent-light' : 'border-white/10 text-stone'}`}>
                    {isOpen ? <Minus size={15} /> : <Plus size={15} />}
                  </span>
                </button>
                <div
                  className={`grid transition-all duration-300 ease-out ${isOpen ? 'grid-rows-[1fr] opacity-100 pb-5' : 'grid-rows-[0fr] opacity-0'}`}
                >
                  <div className="overflow-hidden">
                    <p className="text-[0.93rem] font-sans text-stone leading-relaxed max-w-3xl">
                      {f.a}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
