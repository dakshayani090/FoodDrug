import { ShieldAlert } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="w-full bg-[#07090D] text-stone-light pt-20 pb-16 px-6 md:px-12 border-t border-bg-border">
      <div className="max-w-7xl mx-auto space-y-14">
        {/* Research & Clinical Disclaimer Box */}
        <div className="p-6 md:p-8 rounded-2xl bg-bg-surface/50 border border-bg-border flex flex-col md:flex-row items-start md:items-center gap-6">
          <div className="w-12 h-12 rounded-xl bg-minor/15 border border-minor/30 flex items-center justify-center text-minor flex-shrink-0">
            <ShieldAlert size={24} />
          </div>
          <div className="space-y-1.5 flex-1">
            <h4 className="text-sm font-mono tracking-wider text-[#FAF8F5] uppercase">
              RESEARCH &amp; CLINICAL EDUCATION NOTICE
            </h4>
            <p className="text-xs font-sans text-stone leading-relaxed">
              Model outputs do not establish clinical safety or harm. Machine-learning probabilities describe mathematical affinity under trained features, not absolute in vivo outcomes. Do not alter pharmaceutical regimens or nutritional therapy without consulting a licensed physician or pharmacist.
            </p>
          </div>
        </div>

        {/* Links Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-4 space-y-3">
            <span className="text-lg font-serif text-[#FAF8F5] block">
              Food_Drug<span className="text-accent">AI</span>
            </span>
            <p className="text-xs font-mono text-stone uppercase leading-relaxed max-w-sm">
              PRECISION COMPUTATIONAL BIOLOGY WORKSTATION FOR METABOLIC INTERACTIONS.
            </p>
          </div>

          <div className="md:col-span-4 space-y-2">
            <span className="text-[11px] font-mono tracking-widest text-accent uppercase block">
              METHODOLOGICAL FOUNDATIONS
            </span>
            <ul className="text-xs font-mono text-stone space-y-1.5 uppercase">
              <li>18 PAIRWISE MOE PHYSICOCHEMICAL DESCRIPTORS</li>
              <li>10 CYP450 ISOENZYME CLEARANCE VECTORS</li>
              <li>SHAPLEY TREE ATTRIBUTION DECOMPOSITION</li>
              <li>RDKIT 3D CONFORMATION FORCE-FIELDS</li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2">
            <span className="text-[11px] font-mono tracking-widest text-accent uppercase block">
              COMPENDIA &amp; CITATIONS
            </span>
            <ul className="text-xs font-mono text-stone space-y-1.5 uppercase">
              <li>NCBI PUBCHEM BIOACTIVE DATABASE</li>
              <li>FooDB METABOLOMIC REPOSITORY</li>
              <li>DRUGBANK PHARMACOKINETICS ARCHIVE</li>
              <li>FDA ADVERSE EVENT REPORTING SYSTEM (FAERS)</li>
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] font-mono tracking-widest text-stone uppercase">
          <div>
            © MMXXVI Food_DrugAI · ALL RIGHTS RESERVED
          </div>
          <div className="flex items-center space-x-6 text-[10px]">
            <span>ENGINEERED WITH REACTBITS</span>
            <span>·</span>
            <span>STRUCTURE TO UNDERSTANDING</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
