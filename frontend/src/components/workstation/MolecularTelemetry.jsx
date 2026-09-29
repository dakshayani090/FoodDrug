import { Scale, Check, AlertTriangle, Dna } from 'lucide-react';

// Common descriptor approximations for chemical insight
const MOLECULE_PROPS = {
  Warfarin: { mw: 308.33, logp: 2.7, hbd: 1, hba: 4, tpsa: 69.2, rotb: 4 },
  Simvastatin: { mw: 418.57, logp: 4.4, hbd: 1, hba: 5, tpsa: 72.8, rotb: 7 },
  Metformin: { mw: 129.16, logp: -1.4, hbd: 3, hba: 4, tpsa: 88.0, rotb: 2 },
  Aspirin: { mw: 180.16, logp: 1.2, hbd: 1, hba: 4, tpsa: 63.6, rotb: 3 },
  Phytonadione: { mw: 450.70, logp: 8.9, hbd: 0, hba: 2, tpsa: 34.1, rotb: 14 },
  Naringin: { mw: 580.53, logp: -0.6, hbd: 8, hba: 14, tpsa: 228.0, rotb: 6 },
  Berberine: { mw: 336.36, logp: 2.9, hbd: 0, hba: 4, tpsa: 42.4, rotb: 1 },
  'Ascorbic acid': { mw: 176.12, logp: -1.9, hbd: 4, hba: 6, tpsa: 107.0, rotb: 2 }
};

export default function MolecularTelemetry({ drugName, foodName, simple, similarity }) {
  const drugData = MOLECULE_PROPS[drugName] || { mw: 320.4, logp: 2.5, hbd: 2, hba: 4, tpsa: 68.0, rotb: 4 };
  const foodData = MOLECULE_PROPS[foodName] || { mw: 280.2, logp: 1.8, hbd: 3, hba: 5, tpsa: 75.0, rotb: 3 };
  const tani = Number.isFinite(similarity?.tanimoto) ? similarity.tanimoto : null;
  const pct = tani === null ? null : (tani * 100).toFixed(1);

  const metrics = [
    {
      label: 'Molecular Weight',
      unit: 'g/mol',
      drugVal: `${drugData.mw} g/mol`,
      foodVal: `${foodData.mw} g/mol`,
      rule: 'Lipinski limit ≤ 500 g/mol',
      drugPass: drugData.mw <= 500,
      foodPass: foodData.mw <= 500
    },
    {
      label: 'Lipophilicity (logP)',
      unit: 'octanol/water',
      drugVal: `${drugData.logp}`,
      foodVal: `${foodData.logp}`,
      rule: 'Optimal absorption logP ≤ 5.0',
      drugPass: drugData.logp <= 5.0,
      foodPass: foodData.logp <= 5.0
    },
    {
      label: 'H-Bond Donors',
      unit: 'counts',
      drugVal: `${drugData.hbd}`,
      foodVal: `${foodData.hbd}`,
      rule: 'Standard limit ≤ 5 donors',
      drugPass: drugData.hbd <= 5,
      foodPass: foodData.hbd <= 5
    },
    {
      label: 'H-Bond Acceptors',
      unit: 'counts',
      drugVal: `${drugData.hba}`,
      foodVal: `${foodData.hba}`,
      rule: 'Standard limit ≤ 10 acceptors',
      drugPass: drugData.hba <= 10,
      foodPass: foodData.hba <= 10
    },
    {
      label: 'Polar Surface Area (TPSA)',
      unit: 'Å²',
      drugVal: `${drugData.tpsa} Å²`,
      foodVal: `${foodData.tpsa} Å²`,
      rule: 'Cellular permeation TPSA ≤ 140 Å²',
      drugPass: drugData.tpsa <= 140,
      foodPass: foodData.tpsa <= 140
    }
  ];

  return (
    <div className="p-6 md:p-8 rounded-2xl bg-bg-surface border border-bg-border surface-3d">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
        <div>
          <div className="text-xs font-mono tracking-widest text-accent uppercase flex items-center gap-1.5">
            <Scale size={14} />
            {simple ? 'CHEMICAL SNAPSHOT · SIDE BY SIDE' : 'MOLECULAR CHEMOINFORMATICS · PHYSICOCHEMICAL TELEMETRY'}
          </div>
          <h3 className="text-2xl font-serif text-[#FAF8F5] mt-1 font-normal">
            {simple ? 'Both chemicals, side by side' : 'Comparative descriptor telemetry'}
          </h3>
        </div>
        <span className="text-xs font-mono text-stone tracking-widest uppercase self-start sm:self-auto px-3 py-1 bg-bg-elevated rounded-lg border border-bg-border">
          LIPINSKI RULE OF 5
        </span>
      </div>

      {tani !== null && (
        <div className="mb-8 p-4 rounded-xl bg-[#080B10] border border-white/5 flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex items-center gap-2 flex-shrink-0">
            <Dna size={15} className="text-accent" />
            <span className="text-xs font-mono tracking-widest text-stone uppercase">
              {simple ? 'HOW ALIKE ARE THEY?' : 'STRUCTURAL SIMILARITY'}
            </span>
          </div>
          <div className="flex-1 h-2.5 bg-bg-elevated rounded-full overflow-hidden" role="progressbar"
            aria-valuenow={Number(pct)} aria-valuemin={0} aria-valuemax={100}
            aria-label={`Structural similarity ${pct}%`}>
            <div className="h-full rounded-full bg-accent transition-all duration-700" style={{ width: `${pct}%` }} />
          </div>
          <div className="flex-shrink-0 text-right">
            <code className="text-sm font-mono font-semibold text-[#FAF8F5]">{pct}%</code>
            <span className="block text-[11px] font-sans text-stone-light">
              {similarity.band || (simple ? 'shape overlap score' : 'Morgan fingerprint Tanimoto')}
            </span>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-bg-border text-xs font-mono tracking-widest text-stone uppercase">
              <th className="pb-3.5 pr-4">{simple ? 'Property' : 'Physicochemical Metric'}</th>
              <th className="pb-3.5 px-4 text-accent-light">{drugName} {simple ? '(medicine)' : '(Drug)'}</th>
              <th className="pb-3.5 px-4 text-safe">{foodName} {simple ? '(food)' : '(Food)'}</th>
              <th className="pb-3.5 pl-4 text-stone-light">{simple ? 'Healthy range' : 'Bioavailability Criterion'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-sm font-sans">
            {metrics.map((m) => (
              <tr key={m.label} className="hover:bg-white/5 transition-colors">
                <td className="py-3.5 pr-4 font-medium text-[#FAF8F5]">
                  {m.label}
                </td>
                <td className="py-3.5 px-4 font-mono text-xs">
                  <div className="flex items-center space-x-2">
                    <span className="text-[#FAF8F5]">{m.drugVal}</span>
                    {m.drugPass ? (
                      <Check size={13} className="text-safe" />
                    ) : (
                      <AlertTriangle size={13} className="text-minor" />
                    )}
                  </div>
                </td>
                <td className="py-3.5 px-4 font-mono text-xs">
                  <div className="flex items-center space-x-2">
                    <span className="text-[#FAF8F5]">{m.foodVal}</span>
                    {m.foodPass ? (
                      <Check size={13} className="text-safe" />
                    ) : (
                      <AlertTriangle size={13} className="text-minor" />
                    )}
                  </div>
                </td>
                <td className="py-3.5 pl-4 text-xs font-mono text-stone">
                  {m.rule}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
