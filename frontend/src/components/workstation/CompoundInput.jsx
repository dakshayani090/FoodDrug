import { useEffect, useId, useRef, useState } from 'react';
import { Pill, Leaf } from 'lucide-react';

const API = (import.meta.env.VITE_API_BASE || 'http://localhost:8000').replace(/\/$/, '');

async function request(url, { signal, timeout = 10000, ...options } = {}) {
  const controller = new AbortController();
  const onAbort = () => controller.abort();
  if (signal?.aborted) controller.abort();
  signal?.addEventListener('abort', onAbort, { once: true });

  const timer = setTimeout(() => controller.abort(), timeout);

  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    if (!res.ok) throw new Error(`Request failed (${res.status})`);
    return await res.json();
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
}

export default function CompoundInput({ kind, value, onChange, disabled, simple, suggestUrl, sourceTag, placeholder, helper }) {
  const id = useId();
  const [suggestions, setSuggestions] = useState([]);
  const [lookupError, setLookupError] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const wrapRef = useRef(null);
  const Icon = kind === 'drug' ? Pill : Leaf;

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    setSuggestions([]);
    setActiveIdx(-1);
    setLookupError(false);

    if (disabled || value.trim().length < 2) {
      return () => {
        active = false;
        controller.abort();
      };
    }

    const timer = setTimeout(async () => {
      const query = encodeURIComponent(value.trim());
      const url = kind === 'drug'
        ? `${API}/drugs/search?q=${query}`
        : (suggestUrl ? `${suggestUrl}${query}` : `${API}/foods/search?q=${query}`);

      try {
        const data = await request(url, { signal: controller.signal });
        const items = data.results;

        if (active) {
          setSuggestions(
            Array.isArray(items)
              ? items.filter(item => typeof item === 'string').slice(0, 8)
              : []
          );
        }
      } catch (error) {
        if (active && error.name !== 'AbortError') setLookupError(true);
      }
    }, 250);

    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [kind, value, disabled, suggestUrl]);

  useEffect(() => {
    function onDocClick(e) {
      if (!wrapRef.current?.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  function choose(item) {
    onChange(item);
    setOpen(false);
    setActiveIdx(-1);
  }

  function onKeyDown(e) {
    if (!open || !suggestions.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx(i => Math.min(i + 1, suggestions.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx(i => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && activeIdx >= 0) {
      e.preventDefault();
      choose(suggestions[activeIdx]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  }

  const showDropdown =
    open &&
    !disabled &&
    value.trim().length >= 2 &&
    (suggestions.length > 0 || lookupError);

  return (
    <div className="relative flex-1" ref={wrapRef}>
      <label htmlFor={id} className="block text-xs font-mono tracking-widest text-stone uppercase mb-2">
        {kind === 'drug'
          ? (simple ? '1 / YOUR MEDICINE' : '01 / PHARMACEUTICAL AGENT')
          : (simple ? '2 / FOOD COMPOUND' : '02 / DIETARY METABOLITE')}
      </label>

      <div className="relative flex items-center">
        <div className="absolute left-4 pointer-events-none text-stone-light">
          <Icon size={18} className={kind === 'drug' ? 'text-accent-light' : 'text-safe'} />
        </div>

        <input
          id={id}
          value={value}
          onChange={e => {
            onChange(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder={placeholder || (kind === 'drug' ? 'e.g. Warfarin, Simvastatin, Metformin' : 'e.g. Phytonadione, Naringin, Berberine')}
          maxLength={100}
          required
          disabled={disabled}
          autoComplete="off"
          spellCheck={false}
          className="w-full pl-12 pr-4 py-3.5 bg-bg-surface border border-bg-border rounded-xl text-[0.95rem] font-sans text-[#FAF8F5] placeholder:text-stone-dark focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all duration-200"
        />
      </div>

      {showDropdown && (
        <div className="absolute top-full left-0 w-full mt-1.5 bg-[#111622] border border-bg-border rounded-xl shadow-2xl z-50 overflow-hidden py-1 max-h-60 overflow-y-auto">
          {lookupError ? (
            <div className="px-4 py-3 text-xs font-mono text-stone-light">
              Autocomplete unavailable. Type exact compound name.
            </div>
          ) : (
            suggestions.map((item, i) => (
              <button
                type="button"
                key={item}
                className={`w-full px-4 py-2.5 flex items-center justify-between text-left text-sm font-sans transition-colors cursor-pointer ${
                  i === activeIdx ? 'bg-accent/20 text-[#FAF8F5]' : 'text-stone-light hover:bg-white/5 hover:text-[#FAF8F5]'
                }`}
                onMouseEnter={() => setActiveIdx(i)}
                onClick={() => choose(item)}
              >
                <span className="font-medium truncate mr-2">{item}</span>
                <span className="text-[10px] font-mono tracking-wider text-stone uppercase flex-shrink-0">
                  {kind === 'drug' ? 'Local' : (sourceTag || 'FooDB')}
                </span>
              </button>
            ))
          )}
        </div>
      )}

      <div className="mt-1.5 flex items-center justify-between text-xs font-mono text-stone">
        <span>
          {helper || (kind === 'drug'
            ? (simple ? 'Type any medicine name' : 'NCBI PubChem verified SMILES')
            : (simple ? 'A food chemical, not a whole meal' : 'FoodB chemical compound, not whole food'))}
        </span>
      </div>
    </div>
  );
}
