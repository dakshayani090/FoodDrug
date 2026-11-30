import { BookOpen, FlaskConical, History, HelpCircle, WifiOff } from 'lucide-react';
import TextSizeControl from '../workstation/TextSizeControl';

const NAV = [
  { id: 'analysis', label: 'Check', icon: FlaskConical },
  { id: 'history', label: 'History', icon: History },
  { id: 'method', label: 'Method', icon: BookOpen },
  { id: 'guide', label: 'Guide', icon: HelpCircle },
];

export default function Header({ tab, setTab, historyCount, health, textSize, onTextSize }) {
  const navButton = (item, mobile = false) => {
    const { id, label, icon: Icon } = item;
    const active = tab === id;
    return (
      <button
        key={id}
        type="button"
        onClick={() => setTab(id)}
        aria-current={active ? 'page' : undefined}
        className={`inline-flex items-center justify-center rounded-md font-medium transition-colors cursor-pointer ${
          mobile
            ? 'w-full min-w-0 gap-1.5 px-1.5 py-2 text-xs'
            : 'gap-2 px-3 py-2 text-sm'
        } ${
          active
            ? 'bg-accent/15 text-ink ring-1 ring-inset ring-accent/40'
            : 'text-stone-light hover:bg-white/5 hover:text-ink'
        }`}
      >
        <Icon size={mobile ? 14 : 15} className="flex-shrink-0" />
        <span className="truncate">{label}</span>
        {id === 'history' && historyCount > 0 && !mobile ? (
          <span className={`rounded bg-white/10 font-mono text-stone-light ${
            mobile ? 'px-1 py-0.5 text-[9px]' : 'px-1.5 py-0.5 text-[10px]'
          }`}>
            {historyCount}
          </span>
        ) : null}
      </button>
    );
  };

  return (
    <header className="sticky top-0 z-30 w-full border-b border-bg-border bg-bg">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 md:px-8">
        <button
          type="button"
          onClick={() => setTab('analysis')}
          className="flex items-center gap-2.5 text-left cursor-pointer"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-accent/30 bg-accent/10 text-accent">
            <FlaskConical size={18} />
          </span>
          <span className="leading-tight">
            <span className="block text-base font-semibold tracking-tight text-ink">
              Food_Drug<span className="text-accent">AI</span>
            </span>
            <span className="block font-mono text-[10px] uppercase tracking-wider text-stone">
              Interaction workstation
            </span>
          </span>
        </button>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {NAV.map(item => navButton(item))}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-1.5 rounded-md border border-bg-border px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wide sm:flex">
            {health === 'ready' ? (
              <>
                <span className="h-1.5 w-1.5 rounded-full bg-safe" />
                <span className="text-safe">API ready</span>
              </>
            ) : health === 'checking' ? (
              <>
                <span className="h-1.5 w-1.5 rounded-full bg-brass" />
                <span className="text-brass">Checking</span>
              </>
            ) : (
              <>
                <WifiOff size={11} className="text-stone" />
                <span className="text-stone">Demo mode</span>
              </>
            )}
          </div>
          {onTextSize ? (
            <div className="hidden lg:block">
              <TextSizeControl value={textSize} onChange={onTextSize} />
            </div>
          ) : null}
        </div>
      </div>

      <nav className="grid grid-cols-4 gap-1 border-t border-bg-border px-2 py-1.5 md:hidden" aria-label="Primary mobile">
        {NAV.map(item => navButton(item, true))}
      </nav>
    </header>
  );
}
