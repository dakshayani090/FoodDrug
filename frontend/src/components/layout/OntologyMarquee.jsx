import ScrollVelocity from '../reactbits/ScrollVelocity';
import ScrollFloat from '../reactbits/ScrollFloat';

export default function OntologyMarquee() {
  const line1 = (
    <span className="text-xl sm:text-2xl md:text-3xl font-serif text-stone-light/80 tracking-wide">
      PUBCHEM REPOSITORY &nbsp;·&nbsp; FooDB METABOLOME &nbsp;·&nbsp; DRUGBANK CLINICAL ARCHIVE &nbsp;·&nbsp; NCBI E-UTILITIES &nbsp;·&nbsp;
    </span>
  );

  const line2 = (
    <span className="text-xl sm:text-2xl md:text-3xl font-serif text-stone/75 tracking-wide">
      RDKIT 3D CONFORMATION &nbsp;·&nbsp; CYP450 ISOENZYMES &nbsp;·&nbsp; SHAPLEY ATTRIBUTION MATRIX &nbsp;·&nbsp; FDA MEDWATCH &nbsp;·&nbsp;
    </span>
  );

  return (
    <section className="w-full py-24 border-t border-bg-border bg-[#080B10] overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 md:px-12 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-mono tracking-editorial text-accent uppercase font-medium block">
            [ VALIDATED DATA SOURCES ]
          </span>
          <ScrollFloat
            containerClassName="text-2xl sm:text-3xl mt-2"
            textClassName="editorial font-serif font-normal text-[#FAF8F5] text-left"
          >
            Integrated chemical taxonomies & metabolomes.
          </ScrollFloat>
        </div>
        <div className="text-[11px] font-mono tracking-widest text-stone uppercase">
          KINETIC VELOCITY STREAM
        </div>
      </div>

      <div className="py-6 border-y border-white/5">
        <ScrollVelocity
          texts={[line1, line2]}
          velocity={38}
          damping={45}
          stiffness={300}
          numCopies={4}
        />
      </div>
    </section>
  );
}
