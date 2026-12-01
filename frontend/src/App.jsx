import { useEffect, useRef, useState } from 'react';
import {
  FlaskConical, ArrowRight, Info, Apple, ExternalLink,
  Sparkles, CheckCircle2, XCircle, ArrowLeftRight, Activity, Atom,
  SlidersHorizontal,
} from 'lucide-react';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import PipelineSection from './components/layout/PipelineSection';
import OntologyMarquee from './components/layout/OntologyMarquee';
import FaqSection from './components/layout/FaqSection';
import CompoundInput from './components/workstation/CompoundInput';
import PresetBar from './components/workstation/PresetBar';
import { WHOLE_FOOD_PRESETS } from './components/workstation/presets';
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
import { Badge, Button, Card, Tabs } from './components/ui';
import { API } from './lib/api';

const CLASS_CONFIG = {
  0: {
    label: 'Negative',
    glyph: '▲',
    color: '#E5566B',
    icon: XCircle,
    tone: 'danger',
    desc: 'A harmful pharmacokinetic interaction, typically CYP450 blockade raising systemic exposure. Treat as high caution and confirm with a clinician.',
  },
  1: {
    label: 'Positive',
    glyph: '◆',
    color: '#10B981',
    icon: CheckCircle2,
    tone: 'safe',
    desc: 'A real interaction through non-CYP mechanisms such as chelation, synergy, or transport. It can be beneficial or additive, so check direction and timing.',
  },
  2: {
    label: 'Non-significant',
    glyph: '●',
    color: '#9AA3B2',
    icon: Info,
    tone: 'neutral',
    desc: 'No meaningful metabolic competition or absorption shift predicted for a standard serving.',
  },
};

// Deterministic notes, shaped per class, used when the AI layer is
// unavailable so the report still states the effect and outcome.
const NARRATIVE_FALLBACK = {
  0: 'These compounds compete for the same clearance route. The food can inhibit the enzyme that eliminates the drug, raising systemic exposure and the risk of dose-dependent adverse effects.',
  1: 'These compounds interact through a non-CYP mechanism such as chelation, transport, or additive pharmacodynamics. The effect is real, so confirm whether it strengthens or weakens the drug and monitor accordingly.',
  2: 'No meaningful metabolic competition or absorption shift is predicted for a standard serving. Exposure should remain within the usual range.',
};

const REPORT_TABS = [
  { id: 'overview', label: 'Overview', icon: Activity },
  { id: 'chemistry', label: 'Chemistry', icon: Atom },
  { id: 'evidence', label: 'Evidence', icon: FlaskConical },
  { id: 'tools', label: 'Research tools', icon: SlidersHorizontal },
];

const AI_EXPLANATION_TIMEOUT_MS = 15000;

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

function probabilityList(probabilities) {
  return [0, 1, 2].map((key) => {
    const meta = CLASS_CONFIG[key];
    const value = Number(probabilities?.[String(key)]) || 0;
    return { key, ...meta, value, pct: Math.round(value * 100) };
  });
}

function VerdictSummary({ classMeta, ClassIcon, risk, probabilities, drug, food }) {
  const riskText = Number.isFinite(risk) ? risk.toFixed(1) : '—';
  const entries = probabilityList(probabilities);

  return (
    <div
      aria-label="Verdict summary"
      className="sticky top-28 z-20 -mx-4 border-y border-bg-border bg-bg px-4 py-3 sm:-mx-6 md:top-16 md:mx-0 md:rounded-xl md:border md:px-5"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg border"
            style={{
              borderColor: `${classMeta.color}66`,
              backgroundColor: `${classMeta.color}14`,
              color: classMeta.color,
            }}
          >
            <ClassIcon size={18} />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-stone">Verdict</span>
              <Badge tone={classMeta.tone}>{classMeta.label}</Badge>
            </div>
            <p className="truncate text-sm font-medium text-ink">
              {drug} <span className="text-stone">×</span> {food}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md border border-bg-border bg-bg-surface px-2.5 py-1.5 font-mono text-[11px] text-stone">
            Risk <strong className="font-semibold text-ink">{riskText}</strong>/100
          </span>
          {entries.map((entry) => (
            <span
              key={entry.key}
              className="inline-flex items-center gap-1.5 rounded-md border border-bg-border bg-bg-surface px-2.5 py-1.5 font-mono text-[11px]"
            >
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: entry.color }} />
              <span className="text-stone">{entry.label}</span>
              <strong className="font-semibold text-ink">{entry.pct}%</strong>
            </span>
          ))}
        </div>
      </div>
      <p className="mt-2 font-mono text-[10px] uppercase tracking-wide text-stone">
        Research and education only. Not medical advice.
      </p>
    </div>
  );
}

function ProbabilityDetail({ probabilities }) {
  const entries = probabilityList(probabilities);
  return (
    <Card className="p-5 sm:p-6">
      <p className="font-mono text-xs uppercase tracking-wide text-accent">Class probabilities</p>
      <h3 className="mt-1 text-lg font-semibold text-ink">Model distribution</h3>
      <p className="mt-2 text-sm leading-relaxed text-ink-muted">
        Probabilities describe model decision certainty across the 28 pairwise descriptors and CYP450 flags.
      </p>
      <div className="mt-5 space-y-4">
        {entries.map((entry) => (
          <div key={entry.key}>
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 text-ink-muted">
                <span aria-hidden="true" style={{ color: entry.color }}>{entry.glyph}</span>
                {entry.label}
              </span>
              <span className="font-mono font-semibold" style={{ color: entry.color }}>{entry.pct}%</span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/5">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${entry.pct}%`, backgroundColor: entry.color }}
              />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

export default function App() {
  const initialParams = new URLSearchParams(window.location.search);
  const initialMode = initialParams.get('mode');
  const [tab, setTab] = useState('analysis');
  const [drug, setDrug] = useState(() => initialParams.get('drug') || '');
  const [food, setFood] = useState(() => initialParams.get('food') || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState(loadHistory);
  const [health, setHealth] = useState('checking');
  const [ai, setAi] = useState({ status: 'idle' });
  const [textSize, setTextSize] = useState(() => localStorage.getItem('fda-textsize') || 'medium');
  const [mode, setMode] = useState(() => (
    initialMode === 'whole' || initialMode === 'compound'
      ? initialMode
      : localStorage.getItem('fda-mode') || 'compound'
  ));
  const [whole, setWhole] = useState(null);
  const [suggestWhole, setSuggestWhole] = useState(null);
  const [reportTab, setReportTab] = useState('overview');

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
      .then((res) => res.json())
      .then((data) => {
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
    const m = params.get('mode');
    if (d && f && !autoRanRef.current) {
      const t = setTimeout(() => {
        if (autoRanRef.current) return;
        autoRanRef.current = true;
        runAnalysis(null, d, f, m === 'whole' ? 'whole' : m === 'compound' ? 'compound' : mode);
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
      } else if (e.key === 'Escape' && !e.defaultPrevented && !busyRef.current && (drug || food || result)) {
        reset();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drug, food, result, mode]);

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
    setReportTab('overview');
    window.history.replaceState(null, '', window.location.pathname);
  }

  function changeMode(nextMode) {
    if (nextMode === mode) return;
    requestRef.current?.abort();
    runRef.current += 1;
    busyRef.current = false;
    setBusy(false);
    setResult(null);
    setWhole(null);
    setAi({ status: 'idle' });
    setError('');
    setSuggestWhole(null);
    setReportTab('overview');
    setMode(nextMode);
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

  async function runAnalysis(e, drugOverride, foodOverride, modeOverride) {
    if (e) e.preventDefault();
    const activeMode = modeOverride ?? mode;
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
    if (activeMode === 'whole') {
      setWhole({ drug: drugName, food: foodName, id: runId });
      setResult(null);
      setError('');
      setSuggestWhole(null);
      setAi({ status: 'idle' });
      setReportTab('overview');
      return;
    }

    setWhole(null);
    busyRef.current = true;
    setBusy(true);
    setResult(null);
    setError('');
    setSuggestWhole(null);
    setAi({ status: 'idle' });
    setReportTab('overview');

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
      setHistory((prev) => [{
        id: runId,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        result: data,
      }, ...prev].slice(0, 25));

      setAi({ status: 'loading' });
      const aiController = new AbortController();
      let aiTimedOut = false;
      const abortAI = () => aiController.abort();
      controller.signal.addEventListener('abort', abortAI, { once: true });
      const aiTimeout = setTimeout(() => {
        aiTimedOut = true;
        aiController.abort();
      }, AI_EXPLANATION_TIMEOUT_MS);

      void (async () => {
        try {
          const aiRes = await fetch(`${API}/ai/explain`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              predicted_class: data.interaction.combined_class,
              probabilities: data.interaction.probabilities,
              drug: data.drug?.query || drugName,
              food: data.food?.query || foodName,
              mode: 'compound',
              shared_enzymes: data.cyp?.shared_enzymes || [],
            }),
            signal: aiController.signal,
          });
          if (!aiRes.ok) {
            throw new Error(`AI explanation request failed (${aiRes.status})`);
          }
          const explanation = await aiRes.json();
          if (current()) setAi({ status: 'ready', summary: explanation.summary });
        } catch (aiErr) {
          if (current()) {
            setAi({
              status: 'unavailable',
              error: aiTimedOut ? 'AI explanation timed out' : aiErr.message,
            });
          }
        } finally {
          clearTimeout(aiTimeout);
          controller.signal.removeEventListener('abort', abortAI);
        }
      })();
    } catch (err) {
      if (current()) {
        setError(err.message || 'Interaction prediction failed');
        // Cross-mode guard: a food typed as a single chemical may be a
        // whole food instead — offer one-click mode switch when it matches.
        const msg = err.message || '';
        if (activeMode === 'compound' && /pubchem/i.test(msg) && foodName) {
          const checkId = runId;
          fetch(`${API}/foods/whole/search?q=${encodeURIComponent(foodName)}`)
            .then((r) => (r.ok ? r.json() : { results: [] }))
            .then((d) => {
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
    setReportTab('overview');
    setTab('analysis');
  }

  const interaction = result?.interaction;
  const cls = interaction?.combined_class;
  const classMeta = CLASS_CONFIG[cls] || CLASS_CONFIG[1];
  const ClassIcon = classMeta.icon;
  const risk = interaction?.risk_score;

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-bg font-sans text-ink">
      <Header
        tab={tab}
        setTab={setTab}
        historyCount={history.length}
        health={health}
        textSize={textSize}
        onTextSize={setTextSize}
      />

      <main className="relative z-10 flex-1">
        {tab === 'analysis' && (
          <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 md:px-8 md:py-10">
            <section className="mb-6">
              <p className="font-mono text-xs font-medium uppercase tracking-editorial text-accent">
                {mode === 'whole' ? 'Whole-food analysis' : 'Compound analysis'}
              </p>
              <h1 className="mt-2 max-w-3xl text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                {mode === 'whole'
                  ? 'Check a medicine against a whole food'
                  : 'Check a medicine against a food compound'}
              </h1>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-muted">
                {mode === 'whole'
                  ? 'Decompose the food into its constituent compounds, score each against the medicine, and inspect the worst-case verdict.'
                  : 'Resolve both structures, score the pairwise interaction, and inspect the mechanism, confidence, and supporting evidence.'}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <SessionStats history={history} />
                <div className="lg:hidden">
                  <TextSizeControl value={textSize} onChange={setTextSize} />
                </div>
              </div>
            </section>

            <Card className="p-4 sm:p-6 md:p-8">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-bg-border pb-4">
                <div>
                  <p className="font-mono text-xs uppercase tracking-wide text-accent">
                    {mode === 'whole' ? 'Whole-food aggregate' : 'Pairwise interaction'}
                  </p>
                  <h2 className="mt-1 text-lg font-semibold text-ink">
                    {mode === 'whole' ? 'One medicine and one whole food' : 'One medicine and one food compound'}
                  </h2>
                </div>
                <Badge tone={busy ? 'brass' : 'neutral'}>
                  {busy ? 'Inference active' : 'Ready'}
                </Badge>
              </div>

              <div
                className="mb-6 inline-flex rounded-lg border border-bg-border bg-bg-elevated p-1"
                role="group"
                aria-label="Analysis mode"
              >
                {[
                  { id: 'compound', label: 'Single chemical' },
                  { id: 'whole', label: 'Whole food' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => changeMode(m.id)}
                    aria-pressed={mode === m.id}
                    className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      mode === m.id
                        ? 'border-accent/40 bg-accent/15 text-ink'
                        : 'border-transparent text-stone hover:bg-white/5 hover:text-ink'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <form onSubmit={runAnalysis} className="space-y-5">
                <div className="flex flex-col items-stretch gap-3 md:flex-row md:items-center">
                  <CompoundInput kind="drug" value={drug} onChange={setDrug} disabled={busy} />

                  <button
                    type="button"
                    onClick={swapInputs}
                    disabled={busy || (!drug && !food)}
                    title="Swap drug and food"
                    aria-label="Swap drug and food inputs"
                    className="mx-auto flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg border border-bg-border bg-bg-elevated text-stone transition-colors hover:border-accent/50 hover:text-ink disabled:opacity-40 md:mx-0 cursor-pointer"
                  >
                    <ArrowLeftRight size={16} />
                  </button>

                  <CompoundInput
                    kind="food"
                    value={food}
                    onChange={setFood}
                    disabled={busy}
                    suggestUrl={mode === 'whole' ? `${API}/foods/whole/search?q=` : undefined}
                    sourceTag={mode === 'whole' ? 'Whole food' : undefined}
                    placeholder={mode === 'whole' ? 'e.g. Grapefruit, Turmeric' : undefined}
                    helper={mode === 'whole' ? 'Whole-food database: 900+ mapped foods' : undefined}
                  />
                </div>

                <div className="flex flex-col gap-3 border-t border-bg-border pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2 text-sm text-stone">
                    <Info size={15} className="flex-shrink-0 text-stone-light" />
                    <span>
                      {mode === 'whole'
                        ? 'One medicine and one whole food per check. Ctrl/Cmd+Enter runs.'
                        : 'One medicine and one food compound per check. Ctrl/Cmd+Enter runs.'}
                    </span>
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    disabled={busy || !drug.trim() || !food.trim()}
                    className="w-full sm:w-auto"
                  >
                    <FlaskConical size={18} />
                    <span>{busy ? 'Checking…' : 'Run analysis'}</span>
                    {!busy && <ArrowRight size={18} />}
                  </Button>
                </div>
              </form>

              <PresetBar
                onSelect={handlePresetSelect}
                disabled={busy}
                presets={mode === 'whole' ? WHOLE_FOOD_PRESETS : undefined}
                title={mode === 'whole' ? 'WHOLE-FOOD EXAMPLES · ONE PER CLASS' : undefined}
              />
            </Card>

            {mode === 'whole' && whole && (
              <section id="whole-food-results" className="mt-6 scroll-mt-28 animate-fade-in md:scroll-mt-20">
                <WholeFoodPanel key={whole.id} drug={whole.drug} food={whole.food} />
              </section>
            )}

            {error && (
              <Card tone="danger" className="mt-4 flex items-start gap-3 p-4">
                <Info size={17} className="mt-0.5 flex-shrink-0 text-danger" />
                <p className="text-sm text-danger">{error}</p>
              </Card>
            )}

            {suggestWhole && (
              <Card tone="safe" className="mt-4 flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                <div className="flex flex-1 items-start gap-3">
                  <Apple size={17} className="mt-0.5 flex-shrink-0 text-safe" />
                  <p className="text-sm text-ink-muted">
                    “{suggestWhole.query}” looks like a whole food ({suggestWhole.matches.join(', ')}),
                    not a single chemical.
                  </p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => changeMode('whole')}
                >
                  Switch to whole food
                </Button>
              </Card>
            )}

            {busy && (
              <Card tone="accent" className="mt-6 p-6 animate-fade-in">
                <div className="flex items-center gap-3">
                  <FlaskConical size={20} className="flex-shrink-0 text-accent" />
                  <div>
                    <h3 className="text-base font-semibold text-ink">Checking your mix…</h3>
                    <p className="mt-1 text-sm text-ink-muted">
                      Looking up both chemicals, comparing their chemistry, checking liver enzymes,
                      and querying the model.
                    </p>
                  </div>
                </div>
                <div className="loader-track mt-4 h-1.5 rounded-full bg-bg-elevated">
                  <div className="loader-bar h-full w-2/5 rounded-full bg-accent" />
                </div>
              </Card>
            )}

            {result && !busy && (
              <section ref={resultsRef} className="mt-8 scroll-mt-32 md:scroll-mt-20">
                <VerdictSummary
                  classMeta={classMeta}
                  ClassIcon={ClassIcon}
                  risk={risk}
                  probabilities={interaction.probabilities}
                  drug={result.drug?.query || drug}
                  food={result.food?.query || food}
                />

                <div className="mt-3">
                  <ResultActions
                    drug={result.drug?.query || drug}
                    food={result.food?.query || food}
                    result={result}
                    onSwap={swapInputs}
                    onReset={reset}
                  />
                </div>

                {Array.isArray(result.food?.found_in) && result.food.found_in.length > 0 && (
                  <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-bg-border bg-bg-surface px-3 py-2.5">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wide text-stone">
                      <Apple size={13} className="text-safe" />
                      Found in
                    </span>
                    {result.food.found_in.map((f) => (
                      <Badge key={f} tone="safe">{f}</Badge>
                    ))}
                    {result.food.foodb_url && (
                      <a
                        href={result.food.foodb_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-accent-light hover:underline"
                      >
                        FooDB sources <ExternalLink size={11} />
                      </a>
                    )}
                  </div>
                )}

                <div className="mt-4">
                  <Tabs
                    tabs={REPORT_TABS}
                    value={reportTab}
                    onChange={setReportTab}
                    ariaLabel="Result report sections"
                  />
                </div>

                <div className="mt-4">
                  {reportTab === 'overview' && (
                    <div className="space-y-4 animate-fade-in">
                      <div className="grid gap-4 lg:grid-cols-12">
                        <Card tone="accent" className="p-5 sm:p-6 lg:col-span-8">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="flex items-center gap-2 font-mono text-xs uppercase tracking-wide text-accent">
                              <Sparkles size={14} />
                              Interpretation
                            </span>
                            <Badge tone={ai.status === 'ready' ? 'accent' : 'neutral'}>
                              {ai.status === 'ready' ? 'Gemini' : ai.status === 'loading' ? 'Generating' : 'Deterministic'}
                            </Badge>
                          </div>
                          <h3 className="mt-3 text-lg font-semibold text-ink">
                            {cls === 0
                              ? 'Effects of this combination'
                              : cls === 1
                                ? 'Positive interaction through a non-CYP mechanism'
                                : 'No meaningful interaction predicted'}
                          </h3>
                          {ai.status === 'loading' ? (
                            <div className="mt-4 flex items-center gap-3 text-sm text-ink-muted">
                              <FlaskConical size={18} className="text-accent" />
                              <span>Generating biochemical narrative…</span>
                            </div>
                          ) : (
                            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                              {ai.status === 'ready'
                                ? ai.summary
                                : (NARRATIVE_FALLBACK[cls] ?? NARRATIVE_FALLBACK[2])}
                            </p>
                          )}
                          <p className="mt-4 border-t border-bg-border pt-3 font-mono text-[10px] uppercase tracking-wide text-stone">
                            Do not rely on AI for pharmacotherapy decisions.
                          </p>
                        </Card>

                        <Card className="p-5 sm:p-6 lg:col-span-4">
                          <RiskGauge score={risk} accent={classMeta.color} />
                          <div className="mt-4 border-t border-bg-border pt-4">
                            <p className="font-mono text-xs uppercase tracking-wide text-stone">Outcome</p>
                            <h3 className="mt-1 text-xl font-semibold" style={{ color: classMeta.color }}>
                              {classMeta.label}
                            </h3>
                            <p className="mt-2 text-sm leading-relaxed text-ink-muted">{classMeta.desc}</p>
                          </div>
                        </Card>
                      </div>

                      <MechanismInsights cls={cls} drug={result.drug?.query} food={result.food?.query} probabilities={interaction.probabilities} />

                      <div className="grid gap-4 lg:grid-cols-12">
                        <div className="lg:col-span-7">
                          <CypMatrix drugName={result.drug?.query} foodName={result.food?.query} cyp={result.cyp} />
                        </div>
                        <div className="lg:col-span-5">
                          <PathwayDiagram drugName={result.drug?.query} foodName={result.food?.query} cyp={result.cyp} />
                        </div>
                      </div>
                    </div>
                  )}

                  {reportTab === 'chemistry' && (
                    <div className="space-y-4 animate-fade-in">
                      <div className="grid gap-4 md:grid-cols-2">
                        <MoleculeViewer compound={result.drug} title="Pharmaceutical ligand" kind="drug" />
                        <MoleculeViewer compound={result.food} title="Dietary compound" kind="food" />
                      </div>
                      <MolecularTelemetry
                        drugName={result.drug?.query}
                        foodName={result.food?.query}
                        similarity={result.similarity}
                      />
                    </div>
                  )}

                  {reportTab === 'evidence' && (
                    <div className="grid gap-4 animate-fade-in lg:grid-cols-12">
                      <div className="lg:col-span-5">
                        <ProbabilityDetail probabilities={interaction.probabilities} />
                      </div>
                      <div className="lg:col-span-7">
                        <ShapAnalysis
                          compound={result.drug}
                          explainedClass={cls}
                          labels={interaction.class_labels}
                        />
                      </div>
                    </div>
                  )}

                  {reportTab === 'tools' && (
                    <div className="space-y-4 animate-fade-in">
                      <DosageSimulator
                        baseScore={interaction.risk_score}
                        drugName={result.drug?.query}
                        foodName={result.food?.query}
                        basisNote="Base = model heuristic index (0–100) for this pair. Illustrative scaling, not a pharmacokinetic model."
                      />
                      <AlternativesPanel key={result.drug?.query} drug={result.drug?.query} />
                    </div>
                  )}
                </div>
              </section>
            )}
          </div>
        )}

        {tab === 'history' && (
          <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 md:px-8 md:py-10">
            <HistoryDrawer
              history={history}
              onSelect={openHistoryItem}
              onClear={() => setHistory([])}
              onNewAnalysis={reset}
            />
          </div>
        )}

        {tab === 'method' && (
          <div className="animate-fade-in">
            <PipelineSection />
            <OntologyMarquee />
          </div>
        )}

        {tab === 'guide' && (
          <div className="animate-fade-in py-10">
            <FaqSection />
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
