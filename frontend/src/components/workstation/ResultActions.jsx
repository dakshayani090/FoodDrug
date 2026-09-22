import { useState } from 'react';
import {
  ArrowLeftRight, Copy, Check, Download, Printer, RotateCcw, Share2,
} from 'lucide-react';

export default function ResultActions({ drug, food, result, onSwap, onReset }) {
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);

  const interaction = result?.interaction;

  function buildReport() {
    const lines = [
      `Food_DrugAI Interaction Report — ${new Date().toLocaleString()}`,
      `Pairing: ${drug} x ${food}`,
      `Outcome: ${interaction?.class_label || `Class ${interaction?.combined_class}`} (Class ${interaction?.combined_class})`,
      `Risk index: ${interaction?.risk_score?.toFixed?.(1) ?? interaction?.risk_score} / 100`,
      '',
      'Class probabilities:',
      ...Object.entries(interaction?.probabilities || {}).map(
        ([k, v]) => `  Class ${k}: ${(Number(v) * 100).toFixed(1)}%`
      ),
      '',
      `Drug: ${result?.drug?.query} | source=${result?.drug?.source || 'n/a'} | SMILES=${result?.drug?.smiles || 'n/a'}`,
      `Food compound: ${result?.food?.query} | source=${result?.food?.source || 'n/a'} | SMILES=${result?.food?.smiles || 'n/a'}`,
      '',
      'Top SHAP features (drug side):',
      ...((result?.drug?.top_features || []).slice(0, 6).map(
        (f) => `  ${f.feature}: ${Number(f.shap_value).toFixed(4)}`
      )),
      '',
      'Research use only — not medical advice. Consult a clinician/pharmacist.',
    ];
    return lines.join('\n');
  }

  async function copyReport() {
    try {
      await navigator.clipboard.writeText(buildReport());
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  function downloadJSON() {
    const blob = new Blob([JSON.stringify({ drug, food, exportedAt: new Date().toISOString(), result }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `food-drugai_${drug}_${food}`.replace(/\s+/g, '-').toLowerCase() + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function shareLink() {
    const url = `${window.location.origin}${window.location.pathname}?drug=${encodeURIComponent(drug)}&food=${encodeURIComponent(food)}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setShared(true);
    setTimeout(() => setShared(false), 1800);
  }

  const btn =
    'inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-white/10 text-stone-light hover:text-white hover:border-accent/50 hover:bg-accent/10 text-xs font-sans transition-all btn-press cursor-pointer';

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={onSwap} className={btn} title="Swap drug and food inputs">
        <ArrowLeftRight size={14} />
        Swap
      </button>
      <button type="button" onClick={copyReport} className={btn} title="Copy a plain-text clinical summary">
        {copied ? <Check size={14} className="text-safe" /> : <Copy size={14} />}
        {copied ? 'Copied!' : 'Copy report'}
      </button>
      <button type="button" onClick={downloadJSON} className={btn} title="Download full result JSON">
        <Download size={14} />
        JSON
      </button>
      <button type="button" onClick={shareLink} className={btn} title="Copy a shareable link for this pair">
        {shared ? <Check size={14} className="text-safe" /> : <Share2 size={14} />}
        {shared ? 'Link copied' : 'Share'}
      </button>
      <button type="button" onClick={() => window.print()} className={btn} title="Print / save as PDF">
        <Printer size={14} />
        Print
      </button>
      <button type="button" onClick={onReset} className={btn} title="Clear and start a new analysis (Esc)">
        <RotateCcw size={14} />
        Reset
      </button>
    </div>
  );
}
