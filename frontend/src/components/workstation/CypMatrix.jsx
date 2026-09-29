import { useState } from 'react';
import { ShieldAlert, CheckCircle2, AlertCircle, Info } from 'lucide-react';

const ENZYMES = [
  {
    id: '1A2',
    name: 'CYP1A2',
    role: 'Metabolizes caffeine, theophylline, melatonin, and polycyclic aromatics (~9% of drugs).',
    organ: 'Hepatic Parenchyma'
  },
  {
    id: '2C9',
    name: 'CYP2C9',
    role: 'Primary clearance path for warfarin, NSAIDs, phenytoin, and sulfonylureas (~16% of drugs).',
    organ: 'Liver Microsomes'
  },
  {
    id: '2C19',
    name: 'CYP2C19',
    role: 'Activates clopidogrel; clears proton pump inhibitors, diazepam, and antidepressants (~8% of drugs).',
    organ: 'Hepatic Reticulum'
  },
  {
    id: '2D6',
    name: 'CYP2D6',
    role: 'Bioactivates codeine and tamoxifen; clears beta-blockers and SSRIs (~25% of drugs). Polymorphic.',
    organ: 'Hepatic & Brain Tissue'
  },
  {
    id: '3A4',
    name: 'CYP3A4',
    role: 'The primary metabolic engine, clearing >50% of prescription therapeutics (statins, macrolides, calcium channel blockers). Highly vulnerable to food furanocoumarins.',
    organ: 'Small Intestine & Liver'
  }
];

// Well-known pharmacogenomic interactions
const CYP_KNOWN = {
  Warfarin: { substrates: ['2C9', '1A2', '3A4'] },
  Simvastatin: { substrates: ['3A4'] },
  Metformin: { substrates: [] }, // cleared renally by OCT2/MATE
  Aspirin: { substrates: ['2C9'] },
  Phytonadione: { inhibitors: [] },
  Naringin: { inhibitors: ['3A4', '1A2'] },
  Berberine: { inhibitors: ['2D6', '3A4', '2C9'] },
  'Ascorbic acid': { inhibitors: [] }
};

export default function CypMatrix({ drugName, foodName, cyp, simple }) {
  const [selectedEnzyme, setSelectedEnzyme] = useState(null);

  // Prefer live backend CYP flags (the exact signal the model saw);
  // fall back to the literature table when unavailable (e.g. history items).
  const live = cyp && (cyp.drug_substrates || cyp.food_inhibitors || cyp.shared_enzymes);
  const drugSubs = live ? (cyp.drug_substrates || []) : (CYP_KNOWN[drugName]?.substrates || []);
  const foodInhs = live ? (cyp.food_inhibitors || []) : (CYP_KNOWN[foodName]?.inhibitors || []);

  return (
    <div className="p-6 md:p-8 rounded-2xl bg-bg-surface border border-bg-border surface-3d">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
        <div>
          <div className="text-xs font-mono tracking-widest text-accent uppercase flex items-center gap-1.5">
            <AlertCircle size={14} />
            PHARMACOKINETIC CLEARANCE · {simple ? 'LIVER-ENZYME CLASH CHECK' : 'CYP450 ISOENZYME NETWORK'}
          </div>
          <h3 className="text-2xl font-serif text-[#FAF8F5] mt-1 font-normal">
            {simple ? 'Do they fight over the same liver cleanup crew?' : 'Hepatic Cytochrome P450 competitive pathways'}
          </h3>
        </div>
        <span className="text-xs font-mono text-stone tracking-widest uppercase self-start sm:self-auto px-3 py-1 bg-bg-elevated rounded-lg border border-bg-border">
          {live ? 'LIVE MODEL CYP FLAGS' : 'LITERATURE REFERENCE'}
        </span>
      </div>

      <p className="text-[0.95rem] font-sans text-stone-light mb-8 max-w-3xl leading-relaxed">
        {simple
          ? 'Think of these 5 liver enzymes as 5 exit doors your medicine uses to leave your body. If the food LOCKS a door your medicine NEEDS, the medicine piles up in your blood and side effects get stronger. A red CLASH card means the exit is blocked.'
          : 'Cytochrome P450 (CYP) enzymes in the liver and intestinal mucosa clear exogenous compounds. When a dietary compound acts as an inhibitor on an enzyme that clears your pharmaceutical drug, drug serum levels elevate rapidly, producing acute systemic toxicity.'}
      </p>

      {/* Enzyme Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {ENZYMES.map((enzyme) => {
          const isSubstrate = drugSubs.includes(enzyme.id);
          const isInhibitor = foodInhs.includes(enzyme.id);
          const isBottleneck = isSubstrate && isInhibitor;

          return (
            <div
              key={enzyme.id}
              onClick={() => setSelectedEnzyme(enzyme)}
              className={`p-5 rounded-xl border transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                isBottleneck
                  ? 'bg-danger/10 border-danger/40 ring-1 ring-danger/40'
                  : isSubstrate || isInhibitor
                  ? 'bg-bg-elevated border-white/10 hover:border-accent/40'
                  : 'bg-bg-surface/50 border-bg-border/60 opacity-70 hover:opacity-100 hover:border-white/10'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-lg font-serif font-medium text-[#FAF8F5]">
                    {enzyme.name}
                  </span>
                  {isBottleneck ? (
                    <span className="w-2.5 h-2.5 rounded-full bg-danger animate-ping" title="Direct Competitive Bottleneck" />
                  ) : (
                    <Info size={14} className="text-stone hover:text-white" />
                  )}
                </div>

                <div className="space-y-2 text-xs font-mono">
                  <div className="flex items-center justify-between">
                    <span className="text-stone">{simple ? 'Medicine needs it:' : 'Drug Substrate:'}</span>
                    <span className={isSubstrate ? 'text-accent-light font-medium' : 'text-stone-dark'}>
                      {isSubstrate ? 'YES' : 'NO'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-stone">{simple ? 'Food blocks it:' : 'Food Inhibitor:'}</span>
                    <span className={isInhibitor ? 'text-danger font-medium' : 'text-stone-dark'}>
                      {isInhibitor ? 'YES' : 'NO'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-white/5">
                {isBottleneck ? (
                  <span className="inline-flex items-center gap-1 text-xs font-mono text-danger uppercase font-medium">
                    <ShieldAlert size={12} />
                    {simple ? 'CLASH — exit blocked' : 'Bottleneck Blockade'}
                  </span>
                ) : isSubstrate ? (
                  <span className="text-xs font-mono text-stone-light">
                    {simple ? 'Medicine exits here' : 'Primary Drug Clearance'}
                  </span>
                ) : (
                  <span className="text-xs font-mono text-stone-dark">
                    {simple ? 'No clash' : 'No Kinetic Clash'}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Enzyme Details Modal / Callout */}
      {selectedEnzyme && (
        <div className="mt-6 p-5 rounded-xl bg-[#0B0E14] border border-accent/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-fade-in">
          <div className="space-y-1">
            <div className="flex items-center space-x-2 text-xs font-mono text-accent-light">
              <span className="font-semibold uppercase">{selectedEnzyme.name} Clearance Profile</span>
              <span>·</span>
              <span className="text-stone">{selectedEnzyme.organ}</span>
            </div>
            <p className="text-sm font-sans text-stone-light max-w-3xl leading-relaxed">
              {selectedEnzyme.role}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSelectedEnzyme(null)}
            className="text-xs font-mono text-stone hover:text-white px-3 py-1.5 border border-white/10 rounded-lg cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
}
