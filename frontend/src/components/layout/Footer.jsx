import { ShieldAlert } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="w-full border-t border-bg-border bg-bg px-4 pb-10 pt-12 text-ink-muted sm:px-6 md:px-8">
      <div className="mx-auto max-w-7xl space-y-10">
        {/* Research & Clinical Disclaimer Box */}
        <div className="flex flex-col items-start gap-4 rounded-xl border border-brass/25 bg-brass/5 p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg border border-brass/30 bg-brass/10 text-brass">
            <ShieldAlert size={22} />
          </div>
          <div className="space-y-1.5">
            <h4 className="font-mono text-xs uppercase tracking-wide text-brass">
              Research and clinical education notice
            </h4>
            <p className="text-sm leading-relaxed text-ink-muted">
              Model outputs do not establish clinical safety or harm. Machine-learning probabilities
              describe mathematical affinity under trained features, not absolute in vivo outcomes.
              Do not alter pharmaceutical regimens or nutritional therapy without consulting a
              licensed physician or pharmacist.
            </p>
          </div>
        </div>

        {/* Links Grid */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="space-y-3 md:col-span-4">
            <span className="block text-lg font-semibold tracking-tight text-ink">
              Food_Drug<span className="text-accent">AI</span>
            </span>
            <p className="max-w-sm text-sm leading-relaxed text-ink-muted">
              Precision computational biology workstation for food–drug metabolic interactions.
            </p>
          </div>

          <div className="space-y-2 md:col-span-4">
            <span className="block font-mono text-[11px] uppercase tracking-wide text-accent">
              Methodological foundations
            </span>
            <ul className="space-y-1.5 text-sm text-stone">
              <li>18 pairwise MOE physicochemical descriptors</li>
              <li>10 CYP450 isoenzyme clearance vectors</li>
              <li>SHAP tree attribution decomposition</li>
              <li>RDKit 3D conformation force fields</li>
            </ul>
          </div>

          <div className="space-y-2 md:col-span-4">
            <span className="block font-mono text-[11px] uppercase tracking-wide text-accent">
              Compendia and citations
            </span>
            <ul className="space-y-1.5 text-sm text-stone">
              <li>NCBI PubChem bioactive database</li>
              <li>FooDB metabolomic repository</li>
              <li>DrugBank pharmacokinetics archive</li>
              <li>FDA Adverse Event Reporting System (FAERS)</li>
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-bg-border pt-6 font-mono text-[11px] uppercase tracking-wide text-stone sm:flex-row">
          <div>© MMXXVI Food_DrugAI · All rights reserved</div>
          <div className="flex items-center gap-4 text-[10px]">
            <span>Structure to understanding</span>
            <span>·</span>
            <span>Not a medical device</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
