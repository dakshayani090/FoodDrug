import { useEffect, useRef, useState } from 'react';
import {
  FlaskConical, ArrowRight, Info, Apple, ExternalLink,
  Sparkles, CheckCircle2, AlertTriangle, XCircle, ArrowLeftRight, Languages
} from 'lucide-react';
import { ThinkingOrb } from 'thinking-orbs';

import SplitText from './components/reactbits/SplitText';
import TiltCard from './components/reactbits/TiltCard';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import PipelineSection from './components/layout/PipelineSection';
import OntologyMarquee from './components/layout/OntologyMarquee';
import FaqSection from './components/layout/FaqSection';
import CompoundInput from './components/workstation/CompoundInput';
import PresetBar from './components/workstation/PresetBar';
import MoleculeViewer from './components/workstation/MoleculeViewer';
import ShapAnalysis from './components/workstation/ShapAnalysis';
import RiskGauge from './components/workstation/RiskGauge';
import AlternativesPanel from './components/workstation/AlternativesPanel';
import HistoryDrawer from './components/workstation/HistoryDrawer';
import CypMatrix from './components/workstation/CypMatrix';
import WholeFoodPanel from './components/workstation/WholeFoodPanel';
import PathwayDiagram from './components/workstation/PathwayDiagram';
import MolecularTelemetry from './components/workstation/MolecularTelemetry';
import DosageSimulator from './components/workstation/DosageSimulator';
import TextSizeControl from './components/workstation/TextSizeControl';
import ResultActions from './components/workstation/ResultActions';
import MechanismInsights from './components/workstation/MechanismInsights';
import SessionStats from './components/workstation/SessionStats';

const API = (import.meta.env.VITE_API_BASE || 'http://localhost:8000').replace(/\/$/, '');

const CLASS_CONFIG = {
  0: {
    label: 'Negative / Adverse Interaction',
    simpleLabel: 'Risky mix — best avoided',
    color: '#E5566B',
    bgColor: 'bg-danger/10',
    borderColor: 'border-danger/30',
    icon: XCircle,
    desc: 'A harmful pharmacokinetic clash — typically CYP450 blockade raising systemic exposure. Treat as high-caution and confirm with a clinician.',
    simpleDesc: 'This mix looks harmful: the food can block your body from breaking down the medicine, so the medicine builds up and side effects get stronger.'
  },
  1: {
    label: 'Positive Interaction (non-CYP)',
    simpleLabel: 'They interact — be careful',
    color: '#10B981',
    bgColor: 'bg-safe/10',
    borderColor: 'border-safe/30',
    icon: CheckCircle2,
    desc: 'A real interaction through non-CYP mechanisms (chelation, synergy, transport). It can be beneficial or additive — monitor the effect, do not ignore it.',
    simpleDesc: 'The food genuinely changes how the medicine works (just not through liver enzymes). It can help or hurt — check whether to separate them or adjust, and watch how you feel.'
  },
  2: {
    label: 'Non-significant / No Interaction',
    simpleLabel: 'Looks fine together',
    color: '#9AA3B2',
    bgColor: 'bg-white/5',
    borderColor: 'border-white/15',
    icon: Info,
    desc: 'No meaningful metabolic competition or absorption shift predicted. Standard serving looks compatible.',
    simpleDesc: 'No meaningful clash found. A normal amount of this food with your medicine looks compatible.'
  }
};

function loadHistory() {
  try {
    const raw = localStorage.getItem('fda-history');
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 25) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [tab, setTab] = useState('analysis');
  const [drug, setDrug] = useState('');
  const [food, setFood] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState(loadHistory);
  const [health, setHealth] = useState('checking');
  const [ai, setAi] = useState({ status: 'idle' });
  const [textSize, setTextSize] = useState(() => localStorage.getItem('fda-textsize') || 'medium');
  const [simple, setSimple] = useState(() => localStorage.getItem('fda-simple') === '1');
  const [mode, setMode] = useState(() => localStorage.getItem('fda-mode') || 'compound');
  const [whole, setWhole] = useState(null);
  const [suggestWhole, setSuggestWhole] = useState(null);

  const requestRef = useRef(null);
  const runRef = useRef(0);
  const busyRef = useRef(false);
  const resultsRef = useRef(null);
  const autoRanRef = useRef(false);

  // Medium-type scale: Compact / Medium / Comfortable
  useEffect(() => {
    document.documentElement.dataset.textsize = textSize;
    localStorage.setItem('fda-textsize', textSize);
  }, [textSize]);

  // Plain-language preference
  useEffect(() => {
    localStorage.setItem('fda-simple', simple ? '1' : '0');
  }, [simple]);

  // Analysis mode preference
  useEffect(() => {
    localStorage.setItem('fda-mode', mode);
  }, [mode]);

  // Persist session audit trail
  useEffect(() => {
    try {
      localStorage.setItem('fda-history', JSON.stringify(history.slice(0, 25)));
    } catch { /* storage full — ignore */ }
  }, [history]);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API}/health`, { signal: controller.signal })
      .then(res => res.json())
      .then(data => {
        if (!controller.signal.aborted) {
          setHealth(data.status === 'ready' ? 'ready' : 'offline');
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setHealth('offline');
      });

    return () => {
      controller.abort();
      requestRef.current?.abort();
      runRef.current += 1;
    };
  }, []);

  // Deep-link support: ?drug=Warfarin&food=Phytonadione
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const d = params.get('drug');
    const f = params.get('food');
    if (d) setDrug(d);
    if (f) setFood(f);
    if (d && f && !autoRanRef.current) {
      autoRanRef.current = true;
      const t = setTimeout(() => {
        runAnalysis(null, d, f);
      }, 600);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Scroll to results on new prediction
  useEffect(() => {
    if (result && !busy) {
      const t = setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
      return () => clearTimeout(t);
    }
  }, [result, busy]);

  // Keyboard shortcuts: Ctrl/Cmd+Enter = run, Esc = reset
  useEffect(() => {
    function onKey(e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        runAnalysis();
      } else if (e.key === 'Escape' && !busyRef.current && (drug || food || result)) {
        reset();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drug, food, result]);

  function reset() {
    requestRef.current?.abort();
    runRef.current += 1;
    busyRef.current = false;
    setBusy(false);
    setDrug('');
    setFood('');
    setResult(null);
    setWhole(null);
    setSuggestWhole(null);
    setAi({ status: 'idle' });
    setError('');
    setTab('analysis');
    window.history.replaceState(null, '', window.location.pathname);
  }

  function swapInputs() {
    setDrug(food);
    setFood(drug);
  }

  function handlePresetSelect(presetDrug, presetFood) {
    setDrug(presetDrug);
    setFood(presetFood);
    setError('');
  }

  async function runAnalysis(e, drugOverride, foodOverride) {
    if (e) e.preventDefault();
    const drugName = (drugOverride ?? drug).trim();
    const foodName = (foodOverride ?? food).trim();
    if (busyRef.current || !drugName || !foodName) return;

    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;
    const runId = ++runRef.current;
    const current = () => runRef.current === runId && !controller.signal.aborted;

    // Whole-food mode: the panel below fetches /predict_whole_food itself.
    // Returns before touching busy state — the compound pipeline (history,
    // AI narrative, busy spinner) stays compound-only.
    if (mode === 'whole') {
      setWhole({ drug: drugName, food: foodName, id: runId });
      setResult(null);
      setError('');
      setSuggestWhole(null);
      setAi({ status: 'idle' });
      return;
    }

    busyRef.current = true;
    setBusy(true);
    setResult(null);
    setError('');
    setSuggestWhole(null);
    setAi({ status: 'idle' });

    // Keep shareable URL in sync
    try {
      const url = `${window.location.pathname}?drug=${encodeURIComponent(drugName)}&food=${encodeURIComponent(foodName)}`;
      window.history.replaceState(null, '', url);
    } catch { /* ignore */ }

    try {
      const res = await fetch(`${API}/predict_interaction`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ drug_name: drugName, food_name: foodName }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.detail || `Server error (${res.status})`);
      }

      const data = await res.json();
      if (!current()) return;

      setResult(data);
      setHealth('ready');
      setHistory(prev => [{
        id: runId,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        result: data,
      }, ...prev].slice(0, 25));

      setAi({ status: 'loading' });
      try {
        const aiRes = await fetch(`${API}/ai/explain`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            predicted_class: data.interaction.combined_class,
            probabilities: data.interaction.probabilities,
          }),
          signal: controller.signal,
        });
        if (aiRes.ok) {
          const explanation = await aiRes.json();
          if (current()) setAi({ status: 'ready', summary: explanation.summary });
        } else {
          if (current()) setAi({ status: 'unavailable', error: 'AI summary endpoint returned non-200' });
        }
      } catch (aiErr) {
        if (current()) setAi({ status: 'unavailable', error: aiErr.message });
      }

    } catch (err) {
      if (current()) {
        setError(err.message || 'Interaction prediction failed');
        // Cross-mode guard: a food typed as a single chemical may be a
        // whole food instead — offer one-click mode switch when it matches.
        const msg = err.message || '';
        if (mode === 'compound' && /pubchem/i.test(msg) && foodName) {
          const checkId = runId;
          fetch(`${API}/foods/whole/search?q=${encodeURIComponent(foodName)}`)
            .then(r => (r.ok ? r.json() : { results: [] }))
            .then(d => {
              if (runRef.current === checkId && Array.isArray(d.results) && d.results.length > 0) {
                setSuggestWhole({ query: foodName, matches: d.results.slice(0, 3) });
              }
            })
            .catch(() => { /* autocomplete backend down — stay silent */ });
        }
      }
    } finally {
      if (current()) {
        busyRef.current = false;
        setBusy(false);
      }
    }
  }

  function openHistoryItem(item) {
    setDrug(item.result.drug?.query || '');
    setFood(item.result.food?.query || '');
    setResult(item.result);
    setAi({ status: 'unavailable', error: 'Explanations not cached in local history' });
    setTab('analysis');
  }

  const interaction = result?.interaction;
  const cls = interaction?.combined_class;
  const classMeta = CLASS_CONFIG[cls] || CLASS_CONFIG[1];
  const ClassIcon = classMeta.icon;

  return (
    <div className="relative min-h-screen bg-[#0A0D12] text-[#E2E8F0] overflow-x-hidden selection:bg-accent selection:text-white font-sans body-medium">
      <div className="grain-overlay" aria-hidden="true" />

      <Header
        tab={tab}
        setTab={setTab}
        historyCount={history.length}
        health={health}
        textSize={textSize}
        onTextSize={setTextSize}
      />

      <main className="relative z-20">
        {tab === 'analysis' ? (
          <>
            {/* Hero Section */}
            <section className="w-full pt-14 pb-10 px-6 md:px-12 max-w-7xl mx-auto">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-bg-border mb-10">
                <span className="text-xs font-mono tracking-editorial text-accent uppercase font-medium">
                  [ PRECISION METABOLOMICS · FOLIO MMXXVI ]
                </span>
                <div className="flex items-center gap-3 flex-wrap">
                  <SessionStats history={history} />
                  <button
                    type="button"
                    onClick={() => setSimple(s => !s)}
                    aria-pressed={simple}
                    title={simple ? 'Show expert scientific terms' : 'Use everyday language'}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-sans transition-all btn-press cursor-pointer ${
                      simple
                        ? 'bg-accent/20 text-[#FAF8F5] border-accent/40'
                        : 'bg-bg-elevated/70 text-stone border-bg-border hover:text-[#FAF8F5] hover:border-accent/40'
                    }`}
                  >
                    <Languages size={14} />
                    {simple ? 'Simple words: on' : 'Simple words'}
                  </button>
                  <TextSizeControl value={textSize} onChange={setTextSize} />
                </div>
              </div>

              <div className="max-w-4xl">
                <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-serif text-[#FAF8F5] leading-[1.08] tracking-[-0.025em] font-normal">
                  <SplitText
                    text="Precision intelligence for food and drug interactions."
                    delay={35}
                    duration={1.1}
                    tag="span"
                    className="text-[#FAF8F5] font-serif"
                  />
                </h1>

                <p className="mt-6 text-base sm:text-lg text-stone-light max-w-2xl font-light leading-relaxed">
                  {simple
                    ? 'Check whether a medicine and a food compound clash inside your body — using the same chemistry and liver-enzyme science pharmacists rely on, explained in plain words.'
                    : 'Predicting biochemical collisions between pharmaceutical therapeutics and dietary compounds using 28 MOE descriptors, CYP450 clearance vectors, and local SHAP attributions.'}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-2 text-sm font-sans text-stone-light">
                  <span className="text-xs font-mono uppercase tracking-wider text-stone">Try:</span>
                  {['Warfarin', 'Simvastatin', 'Naringin', 'Berberine'].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => (drug ? setFood(s) : setDrug(s))}
                      className="px-3 py-1.5 rounded-full bg-bg-surface border border-bg-border hover:border-accent/50 hover:text-white transition-all btn-press cursor-pointer text-[0.9rem]"
                    >
                      {s}
                    </button>
                  ))}
                  <span className="text-xs font-mono text-stone-dark hidden sm:inline">Ctrl+Enter to run · Esc to reset</span>
                </div>

                <div className="mt-6 flex flex-wrap gap-2 text-xs font-mono text-stone-light">
                  {(simple
                    ? ['Chemical fingerprints', 'Liver-enzyme check', 'Explains its reasoning', '3D molecule view', 'Amount matters']
                    : ['18 Pairwise MOE Descriptors', '10 CYP450 Isoenzyme Flags', 'Local SHAP Attribution', 'Interactive 3D Conformations', 'Dose Sensitivity']
                  ).map((b) => (
                    <span key={b} className="px-3 py-1.5 bg-bg-surface border border-bg-border rounded-full">
                      {b}
                    </span>
                  ))}
                </div>
              </div>
            </section>

            {/* Interaction Query Panel */}
            <section className="w-full px-6 md:px-12 max-w-7xl mx-auto mb-14">
              <TiltCard maxTilt={3} className="p-6 md:p-10 rounded-2xl bg-bg-surface border border-bg-border shadow-2xl relative overflow-hidden surface-3d">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-bg-border mb-8">
                  <div>
                    <span className="text-xs font-mono tracking-widest text-accent uppercase flex items-center gap-1.5">
                      <FlaskConical size={14} />
                      {simple ? 'MEDICINE + FOOD CHECKER' : 'PAIRWISE MOLECULAR ANALYSIS LAB'}
                    </span>
                    <h2 className="card-title text-2xl text-[#FAF8F5] mt-1">
                      {simple ? 'Enter one medicine and one food compound' : 'Resolve two compounds to evaluate metabolic affinity'}
                    </h2>
                  </div>
                  <span className={`text-xs font-mono tracking-widest uppercase px-3 py-1.5 rounded-lg border ${busy ? 'text-minor border-minor/40 bg-minor/10' : 'text-stone border-bg-border bg-bg-elevated'}`}>
                    {busy ? '● INFERENCE ACTIVE' : '○ READY FOR INPUT'}
                  </span>
                </div>

                <div className="flex items-center gap-1 p-1 mb-8 w-fit rounded-xl bg-bg-elevated/70 border border-bg-border"
                  role="group" aria-label="Analysis mode">
                  {[
                    { id: 'compound', label: simple ? 'Single chemical' : 'Compound mode' },
                    { id: 'whole', label: simple ? 'Whole food' : 'Whole-food mode' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => { setMode(m.id); setError(''); setSuggestWhole(null); }}
                      aria-pressed={mode === m.id}
                      className={`px-4 py-2 rounded-lg text-xs font-sans transition-all btn-press cursor-pointer ${
                        mode === m.id
                          ? 'bg-accent/20 text-[#FAF8F5] border border-accent/40'
                          : 'text-stone hover:text-[#FAF8F5] border border-transparent hover:bg-white/5'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                <form onSubmit={runAnalysis} className="space-y-6">
                  <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4">
                    <CompoundInput kind="drug" value={drug} onChange={setDrug} disabled={busy} simple={simple} />

                    <button
                      type="button"
                      onClick={swapInputs}
                      disabled={busy || (!drug && !food)}
                      title="Swap drug and food"
                      aria-label="Swap drug and food inputs"
                      className="mx-auto md:mx-0 flex-shrink-0 w-11 h-11 rounded-xl bg-bg-elevated border border-bg-border flex items-center justify-center text-stone hover:text-white hover:border-accent/50 hover:rotate-180 transition-all duration-300 btn-press cursor-pointer disabled:opacity-40"
                    >
                      <ArrowLeftRight size={17} />
                    </button>

                    <CompoundInput
                      kind="food"
                      value={food}
                      onChange={setFood}
                      disabled={busy}
                      simple={simple}
                      suggestUrl={mode === 'whole' ? `${API}/foods/whole/search?q=` : undefined}
                      sourceTag={mode === 'whole' ? 'Whole food' : undefined}
                      placeholder={mode === 'whole' ? 'e.g. Grapefruit, Apple, Turmeric' : undefined}
                      helper={mode === 'whole'
                        ? (simple ? 'Type a whole food, not a chemical' : 'Whole-food database: 900+ mapped foods')
                        : undefined}
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-bg-border">
                    <div className="flex items-center space-x-2 text-sm font-sans text-stone">
                      <Info size={15} className="text-stone-light flex-shrink-0" />
                      <span>{simple ? 'One medicine and one food compound per check. Ctrl+Enter runs.' : 'One structure per query. Accepts PubChem or FooDB identifiers. Ctrl+Enter runs.'}</span>
                    </div>

                    <button
                      type="submit"
                      disabled={busy || !drug.trim() || !food.trim()}
                      className={`w-full sm:w-auto px-8 py-4 rounded-xl text-base font-sans font-bold tracking-wide transition-all duration-300 flex items-center justify-center space-x-3 cursor-pointer border btn-press ${busy ? 'bg-bg-elevated text-stone-light border-bg-border' : 'bg-gradient-to-r from-[#2DD4BF] to-[#10B981] text-[#04211B] border-emerald-200/70 shadow-[0_8px_32px_rgba(16,185,129,0.5)] hover:from-[#5EEAD4] hover:to-[#34D399] hover:shadow-[0_8px_40px_rgba(16,185,129,0.65)] hover:-translate-y-0.5 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:shadow-none'}`}
                    >
                      {busy ? (
                        <ThinkingOrb state="searching" size={20} theme="dark" aria-label="Analyzing compounds…" />
                      ) : (
                        <FlaskConical size={18} strokeWidth={2.5} />
                      )}
                      <span className="font-sans text-base font-bold tracking-wide">
                        {busy ? (simple ? 'Checking…' : 'Computing Affinity…') : (simple ? 'Check this mix' : 'Run Interaction Analysis')}
                      </span>
                      {!busy && <ArrowRight size={18} strokeWidth={2.5} />}
                    </button>
                  </div>
                </form>

                {mode === 'compound' && (
                  <PresetBar onSelect={handlePresetSelect} disabled={busy} simple={simple} />
                )}
              </TiltCard>
            </section>

            {mode === 'whole' && whole && (
              <section className="w-full px-6 md:px-12 max-w-7xl mx-auto mb-14 animate-fade-in">
                <WholeFoodPanel
                  key={whole.id}
                  drug={whole.drug}
                  food={whole.food}
                  simple={simple}
                />
              </section>
            )}

            {error && (
              <section className="w-full px-6 md:px-12 max-w-7xl mx-auto mb-10 animate-fade-in">
                <div className="p-4 rounded-xl bg-danger/10 border border-danger/20 flex items-center space-x-3 text-sm font-sans text-danger">
                  <Info size={17} className="flex-shrink-0" />
                  <span>{error}</span>
                </div>
              </section>
            )}

            {suggestWhole && (
              <section className="w-full px-6 md:px-12 max-w-7xl mx-auto -mt-6 mb-10 animate-fade-in">
                <div className="p-4 rounded-xl bg-safe/10 border border-safe/30 flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="flex items-center space-x-3 text-sm font-sans text-stone-light flex-1">
                    <Apple size={17} className="text-safe flex-shrink-0" />
                    <span>
                      ‘{suggestWhole.query}’ looks like a whole food
                      ({suggestWhole.matches.join(', ')}) — not a single chemical.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setMode('whole'); setError(''); setSuggestWhole(null); }}
                    className="px-4 py-2 rounded-lg bg-safe/20 hover:bg-safe/30 border border-safe/40 text-safe text-xs font-sans font-semibold transition-all btn-press cursor-pointer flex-shrink-0"
                  >
                    Switch to Whole-food mode
                  </button>
                </div>
              </section>
            )}

            {busy && (
              <section className="w-full px-6 md:px-12 max-w-7xl mx-auto mb-14">
                <div className="p-10 rounded-2xl bg-bg-surface border border-accent/20 flex flex-col items-center justify-center text-center space-y-4">
                  <div className="flex items-center gap-2.5 py-2" role="status" aria-label="Synthesizing pairwise descriptors…">
                    <ThinkingOrb state="weaving" size={64} theme="dark" aria-label="Synthesizing pairwise descriptors…" />
                  </div>
                  <h3 className="card-title text-xl text-[#FAF8F5]">
                    {simple ? 'Checking your mix…' : 'Synthesizing pairwise descriptors…'}
                  </h3>
                  <p className="text-sm font-sans text-stone max-w-md leading-relaxed">
                    {simple
                      ? 'Looking up both chemicals, comparing their chemistry, checking liver enzymes, and asking the AI model.'
                      : 'Querying PubChem & FooDB SMILES, computing 18 MOE topological metrics, evaluating 10 CYP450 vectors, and inferring XGBoost decision paths.'}
                  </p>
                  <div className="w-full max-w-md h-1.5 bg-[#080C12] rounded-full overflow-hidden loader-track">
                    <div className="h-full w-2/5 bg-accent rounded-full loader-bar" />
                  </div>
                </div>
              </section>
            )}

            {result && !busy && (
              <section ref={resultsRef} className="w-full px-6 md:px-12 max-w-7xl mx-auto space-y-8 mb-20 animate-fade-in scroll-mt-24">
                {/* Where the food compound lives */}
                {Array.isArray(result.food?.found_in) && result.food.found_in.length > 0 && (
                  <div className="px-5 py-3.5 rounded-2xl bg-bg-surface border border-bg-border surface-3d flex flex-wrap items-center gap-1.5 animate-rise-in">
                    <span className="inline-flex items-center gap-1.5 text-xs font-mono text-stone uppercase tracking-wider">
                      <Apple size={13} className="text-safe" />
                      This compound is found in these foods:
                    </span>
                    {result.food.found_in.map((f) => (
                      <span key={f} className="px-2.5 py-0.5 rounded-full text-xs font-sans bg-safe/10 border border-safe/25 text-safe">
                        {f}
                      </span>
                    ))}
                    {result.food.foodb_url && (
                      <a href={result.food.foodb_url} target="_blank" rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-mono text-accent-light hover:underline">
                        all sources on FooDB
                        <ExternalLink size={11} />
                      </a>
                    )}
                  </div>
                )}

                {/* Interaction Banner */}
                <div className="animate-rise-in">
                <TiltCard maxTilt={2.5} className={`p-6 md:p-8 rounded-2xl border ${classMeta.borderColor} ${classMeta.bgColor} surface-3d flex flex-col md:flex-row md:items-center justify-between gap-6`}>
                  <div className="space-y-2">
                    <div className="text-xs font-mono tracking-widest text-stone uppercase flex items-center gap-2">
                      <ClassIcon size={15} style={{ color: classMeta.color }} />
                      {simple ? `THE VERDICT · TYPE ${cls}` : `PREDICTED METABOLIC OUTCOME · CLASS ${cls}`}
                    </div>
                    <h2 className="text-3xl sm:text-4xl font-serif font-normal" style={{ color: classMeta.color }}>
                      {simple ? classMeta.simpleLabel : classMeta.label}
                    </h2>
                    <p className="text-[0.95rem] font-sans text-stone-light max-w-2xl leading-relaxed">
                      {simple ? classMeta.simpleDesc : classMeta.desc}
                    </p>
                  </div>

                  <div className="self-start md:self-center px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-right flex-shrink-0">
                    <span className="block text-xs font-mono text-stone uppercase">{simple ? 'YOU CHECKED' : 'PAIRING EVALUATED'}</span>
                    <span className="text-[0.95rem] font-mono text-[#FAF8F5]">
                      {result.drug?.query} × {result.food?.query}
                    </span>
                  </div>
                </TiltCard>
                </div>

                <ResultActions
                  drug={result.drug?.query || drug}
                  food={result.food?.query || food}
                  result={result}
                  onSwap={swapInputs}
                  onReset={reset}
                />

                {/* Primary Metrics Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-4 animate-rise-in" style={{ animationDelay: '60ms' }}>
                  <TiltCard maxTilt={5} className="h-full p-6 md:p-8 rounded-2xl bg-bg-surface border border-bg-border surface-3d flex flex-col items-center justify-between text-center">
                    <div className="w-full text-left">
                      <span className="text-xs font-mono tracking-widest text-stone uppercase block mb-1">
                        {simple ? 'RISK SCORE' : 'HEURISTIC INDEX'}
                      </span>
                      <h4 className="card-title text-xl text-[#FAF8F5]">
                        {simple ? 'How risky is this mix?' : 'Severity metric'}
                      </h4>
                    </div>
                    <div className="my-6">
                      <RiskGauge score={interaction.risk_score} accent={classMeta.color} />
                    </div>
                    <p className="text-sm font-sans text-stone leading-relaxed">
                      {simple ? 'One number from 0 to 100 summing up the danger.' : 'Weighted model index derived from severity weights and class probabilities.'}
                    </p>
                  </TiltCard>
                  </div>

                  <div className="lg:col-span-4 animate-rise-in" style={{ animationDelay: '140ms' }}>
                  <TiltCard maxTilt={5} className="h-full p-6 md:p-8 rounded-2xl bg-bg-surface border border-bg-border surface-3d flex flex-col justify-between">
                    <div>
                      <span className="text-xs font-mono tracking-widest text-stone uppercase block mb-1">
                        {simple ? 'HOW SURE IS THE AI?' : 'ENSEMBLE DISTRIBUTION'}
                      </span>
                      <h4 className="card-title text-xl text-[#FAF8F5] mb-6">
                        {simple ? 'Confidence per outcome' : 'Class probabilities'}
                      </h4>
                      <div className="space-y-4">
                        {[
                          { key: '0', name: simple ? 'Risky mix' : 'Negative / Adverse', color: '#E5566B' },
                          { key: '1', name: simple ? 'They interact' : 'Positive / Non-CYP', color: '#10B981' },
                          { key: '2', name: simple ? 'Fine together' : 'Non-significant', color: '#9AA3B2' },
                        ].map(({ key, name, color }) => {
                          const prob = interaction.probabilities?.[key] || 0;
                          const pct = (prob * 100).toFixed(1);
                          return (
                            <div key={key} className="space-y-1.5">
                              <div className="flex items-center justify-between text-sm font-sans">
                                <span className="text-stone-light">{name}</span>
                                <code className="font-mono font-semibold text-[0.9rem]" style={{ color }}>{pct}%</code>
                              </div>
                              <div className="w-full h-2.5 bg-[#080C12] rounded-full overflow-hidden" role="progressbar" aria-valuenow={Number(pct)} aria-valuemin={0} aria-valuemax={100} aria-label={name}>
                                <div
                                  className="h-full rounded-full transition-all duration-700"
                                  style={{ width: `${pct}%`, backgroundColor: color }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                    <p className="mt-6 text-xs font-mono text-stone leading-relaxed">
                      {simple ? 'How confident the model is in each possible answer.' : 'Probabilities describe model decision certainty across 28 topological features.'}
                    </p>
                  </TiltCard>
                  </div>

                  <div className="lg:col-span-4 animate-rise-in" style={{ animationDelay: '220ms' }}>
                  <TiltCard maxTilt={5} className="h-full p-6 md:p-8 rounded-2xl bg-bg-surface border border-bg-border surface-3d flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-mono tracking-widest text-accent uppercase flex items-center gap-1.5">
                          <Sparkles size={14} />
                          {simple ? 'IN PLAIN WORDS' : 'NARRATIVE SYNTHESIS'}
                        </span>
                        <span className="text-[10px] font-mono tracking-wider px-2 py-0.5 rounded bg-accent/10 text-accent border border-accent/20">
                          {ai.status === 'ready' ? 'GEMINI SYNTHESIS' : ai.status === 'loading' ? 'GENERATING' : 'DETERMINISTIC'}
                        </span>
                      </div>
                      <h4 className="card-title text-xl text-[#FAF8F5] mb-4">
                        {simple ? 'What it means' : 'Clinical perspective'}
                      </h4>
                      {ai.status === 'loading' ? (
                        <div className="py-8 flex items-center space-x-3 text-sm font-sans text-stone-light">
                          <ThinkingOrb state="composing" size={20} theme="dark" aria-label="Generating biochemical narrative…" />
                          <span>Generating biochemical narrative…</span>
                        </div>
                      ) : ai.status === 'ready' ? (
                        <p className="text-[0.95rem] font-sans text-stone-light leading-relaxed">
                          {ai.summary}
                        </p>
                      ) : (
                        <p className="text-[0.95rem] font-sans text-stone-light leading-relaxed">
                          The pairwise classifier resolved this pair as {classMeta.label}. The outcome reflects shared metabolic pathways, aromatic conjugation affinity, or competitive transport across systemic barriers.
                        </p>
                      )}
                    </div>
                    <p className="mt-6 text-xs font-mono text-stone uppercase">
                      DO NOT RELY ON AI FOR PHARMACOTHERAPY DECISIONS.
                    </p>
                  </TiltCard>
                  </div>
                </div>

                {/* Interactive clinical playbook */}
                <MechanismInsights
                  cls={cls}
                  drug={result.drug?.query}
                  food={result.food?.query}
                  probabilities={interaction.probabilities}
                />

                {/* CYP450 competitive pathways (live model flags) */}
                <CypMatrix drugName={result.drug?.query} foodName={result.food?.query} cyp={result.cyp} simple={simple} />

                {/* Metabolic clearance pathway map */}
                <PathwayDiagram
                  drugName={result.drug?.query}
                  foodName={result.food?.query}
                  cyp={result.cyp}
                  simple={simple}
                />

                {/* 3D Molecular Conformation Viewers */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <MoleculeViewer compound={result.drug} title="PHARMACEUTICAL DRUG LIGAND" kind="drug" />
                  <MoleculeViewer compound={result.food} title="DIETARY BIOACTIVE COMPOUND" kind="food" />
                </div>

                {/* Comparative descriptor telemetry */}
                <MolecularTelemetry drugName={result.drug?.query} foodName={result.food?.query} simple={simple} similarity={result.similarity} />

                {/* SHAP attribution */}
                <ShapAnalysis
                  compound={result.drug}
                  explainedClass={cls}
                  labels={interaction.class_labels}
                  simple={simple}
                />

                {/* Dose sensitivity */}
                <DosageSimulator
                  baseScore={interaction.risk_score}
                  drugName={result.drug?.query}
                  foodName={result.food?.query}
                  simple={simple}
                />

                {/* Safer alternatives */}
                <AlternativesPanel drug={result.drug?.query} />
              </section>
            )}

            <PipelineSection />
            <OntologyMarquee />
            <FaqSection />
          </>
        ) : (
          <div className="py-16 px-6 md:px-12">
            <HistoryDrawer
              history={history}
              onSelect={openHistoryItem}
              onClear={() => setHistory([])}
              onNewAnalysis={reset}
              simple={simple}
            />
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
