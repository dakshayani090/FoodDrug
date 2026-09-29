import { useEffect, useRef, useState } from 'react';
import { Box, RotateCcw, Atom, ExternalLink, Apple } from 'lucide-react';
import { ThinkingOrb } from 'thinking-orbs';

const API = (import.meta.env.VITE_API_BASE || 'http://localhost:8000').replace(/\/$/, '');

export default function MoleculeViewer({ compound, title, kind = 'drug' }) {
  const container = useRef(null);
  const viewerRef = useRef(null);
  const controllerRef = useRef(null);

  const [structure, setStructure] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [spinning, setSpinning] = useState(false);

  useEffect(() => {
    return () => controllerRef.current?.abort();
  }, []);

  useEffect(() => {
    if (!structure || !container.current) return;

    let viewer;
    let observer;

    try {
      if (!window.$3Dmol) throw new Error('3D library loading... Please wait.');

      viewer = window.$3Dmol.createViewer(container.current, {
        backgroundColor: '#070a0e',
        backgroundAlpha: 1,
      });
      viewerRef.current = viewer;

      viewer.addModel(structure.molblock, 'sdf');
      viewer.setStyle({}, {
        stick: { radius: 0.15, colorscheme: kind === 'drug' ? 'cyanCarbon' : 'greenCarbon' },
        sphere: { scale: 0.28 },
      });
      viewer.zoomTo();
      viewer.render();

      observer = new ResizeObserver(() => {
        viewer.resize();
        viewer.render();
      });
      observer.observe(container.current);
    } catch (issue) {
      setError(issue.message || '3D rendering failed');
    }

    const element = container.current;
    return () => {
      observer?.disconnect();
      viewer?.spin(false);
      viewer?.clear();
      viewerRef.current = null;
      element?.replaceChildren();
    };
  }, [structure, kind]);

  async function loadConformer() {
    if (busy) return;
    const controller = new AbortController();
    controllerRef.current?.abort();
    controllerRef.current = controller;

    setBusy(true);
    setError('');

    try {
      const res = await fetch(`${API}/structure`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ smiles: compound.smiles }),
        signal: controller.signal,
      });

      if (!res.ok) throw new Error(`Conformer generation failed (${res.status})`);
      const data = await res.json();
      if (!controller.signal.aborted) setStructure(data);
    } catch (issue) {
      if (!controller.signal.aborted) setError(issue.message);
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  function toggleSpin() {
    const next = !spinning;
    if (!viewerRef.current) return;
    viewerRef.current.spin(next ? 'y' : false, 0.5);
    setSpinning(next);
  }

  return (
    <article className="p-6 rounded-2xl bg-bg-surface border border-bg-border surface-3d flex flex-col justify-between">
      {kind === 'food' && Array.isArray(compound.found_in) && compound.found_in.length > 0 && (
        <div className="mb-4 pb-3 border-b border-bg-border flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-[11px] font-mono text-stone uppercase">
            <Apple size={12} className="text-safe" />
            This compound is found in these foods:
          </span>
          {compound.found_in.map((f) => (
            <span key={f} className="px-2 py-0.5 rounded-full text-[11px] font-sans bg-safe/10 border border-safe/25 text-safe">
              {f}
            </span>
          ))}
          {compound.foodb_url && (
            <a href={compound.foodb_url} target="_blank" rel="noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-mono text-accent-light hover:underline">
              all sources on FooDB
              <ExternalLink size={11} />
            </a>
          )}
        </div>
      )}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-[10px] font-mono tracking-widest text-stone uppercase flex items-center gap-1.5">
              <Box size={13} className={kind === 'drug' ? 'text-accent' : 'text-safe'} />
              {title || (kind === 'drug' ? 'PHARMACEUTICAL LIGAND' : 'DIETARY COMPOUND')}
            </div>
            <h4 className="text-xl font-serif text-[#FAF8F5] mt-1 font-normal">
              {compound.query}
            </h4>
          </div>

          {structure && (
            <button
              type="button"
              onClick={toggleSpin}
              className={`p-2 rounded-lg border border-bg-border transition-colors ${
                spinning ? 'bg-accent/20 border-accent text-accent' : 'text-stone hover:text-[#FAF8F5]'
              }`}
              title={spinning ? 'Pause rotation' : 'Rotate molecule'}
            >
              <RotateCcw size={16} />
            </button>
          )}
        </div>

        {/* 3D Viewer Canvas Container */}
        <div className="molecule-stage relative">
          <div ref={container} className="w-full h-full" />

          {!structure && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-bg-surface/80">
              <Atom size={40} className="text-stone mb-3 opacity-60 animate-pulse" strokeWidth={1.2} />
              <p className="text-xs font-sans text-stone-light max-w-xs mb-4">
                Compute 3D energy-minimized conformer for spatial conformation analysis.
              </p>
              <button
                type="button"
                onClick={loadConformer}
                disabled={busy}
                className="inline-flex items-center space-x-2 px-4 py-2 bg-bg-elevated hover:bg-accent/20 border border-bg-border hover:border-accent/40 rounded-lg text-xs font-mono text-[#FAF8F5] transition-all cursor-pointer disabled:opacity-50"
              >
                {busy ? <ThinkingOrb state="shaping" size={20} theme="dark" aria-label="Minimizing force field…" /> : <Box size={14} />}
                <span>{busy ? 'Minimizing force field…' : 'Generate 3D Conformer'}</span>
              </button>
            </div>
          )}
        </div>

        {error && (
          <p className="mt-2 text-xs font-mono text-danger">
            {error}
          </p>
        )}

        {structure && (
          <p className="mt-2 text-[11px] font-mono text-stone-light">
            Interactive WebGL conformer. Click &amp; drag to rotate; scroll to zoom.
          </p>
        )}
      </div>

      {/* Chemical Metadata & Resolved SMILES */}
      <div className="mt-6 pt-4 border-t border-bg-border space-y-2.5">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-stone">SOURCE: {compound.source || 'DATABASE'}</span>
          {compound.cid && (
            <a
              href={`https://pubchem.ncbi.nlm.nih.gov/compound/${compound.cid}`}
              target="_blank"
              rel="noreferrer"
              className="text-accent-light hover:underline inline-flex items-center gap-1"
            >
              PUBCHEM CID {compound.cid}
              <ExternalLink size={11} />
            </a>
          )}
        </div>

        <details className="text-[11px] font-mono text-stone group">
          <summary className="cursor-pointer hover:text-stone-light transition-colors">
            Resolved SMILES String
          </summary>
          <div className="mt-2 p-2.5 bg-[#080B10] rounded-lg border border-white/5 break-all text-stone-light font-mono select-all">
            {compound.smiles}
          </div>
        </details>
      </div>
    </article>
  );
}
