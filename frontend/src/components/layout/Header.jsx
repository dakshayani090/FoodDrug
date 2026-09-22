import { Atom, FlaskConical, History, WifiOff } from 'lucide-react';
import TextSizeControl from '../workstation/TextSizeControl';

export default function Header({ tab, setTab, historyCount, health, textSize, onTextSize }) {
  return (
    <header className="sticky top-0 left-0 w-full z-30 bg-[#0A0D12]/90 backdrop-blur-md border-b border-bg-border transition-colors">
      <div className="max-w-7xl mx-auto px-6 md:px-12 h-20 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center space-x-5">
          <button
            type="button"
            onClick={() => setTab('analysis')}
            className="flex items-center space-x-3 text-left cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-xl bg-accent/15 border border-accent/30 flex items-center justify-center text-accent group-hover:scale-105 transition-transform">
              <Atom size={20} className="animate-[spin_12s_linear_infinite]" />
            </div>
            <div>
              <span className="text-lg font-serif tracking-tight text-[#FAF8F5] font-semibold group-hover:text-accent-light transition-colors">
                Food_Drug<span className="text-accent">AI</span>
              </span>
              <span className="block text-[9px] font-mono tracking-widest text-stone uppercase -mt-0.5">
                PRECISION BIOCHEMICAL LAB
              </span>
            </div>
          </button>
        </div>

        {/* Center Folio Locus */}
        <div className="hidden lg:block text-[11px] font-mono tracking-editorial text-stone uppercase">
          CYP450 &amp; MOE DESCRIPTOR INTELLIGENCE
        </div>

        {/* Right Navigation & Backend Health Status */}
        <div className="flex items-center space-x-3 sm:space-x-4">
          {onTextSize && (
            <div className="hidden xl:block">
              <TextSizeControl value={textSize} onChange={onTextSize} />
            </div>
          )}
          <div className="flex items-center space-x-2 text-xs font-mono tracking-wider">
            <button
              type="button"
              onClick={() => setTab('analysis')}
              className={`px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1.5 cursor-pointer ${
                tab === 'analysis'
                  ? 'bg-white/10 text-[#FAF8F5] border border-white/10'
                  : 'text-stone hover:text-[#FAF8F5]'
              }`}
            >
              <FlaskConical size={14} />
              <span>Lab</span>
            </button>

            <button
              type="button"
              onClick={() => setTab('history')}
              className={`px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1.5 cursor-pointer ${
                tab === 'history'
                  ? 'bg-white/10 text-[#FAF8F5] border border-white/10'
                  : 'text-stone hover:text-[#FAF8F5]'
              }`}
            >
              <History size={14} />
              <span>History</span>
              {historyCount > 0 && (
                <span className="ml-1 px-1.5 py-0.2 rounded-full bg-accent/20 text-accent-light text-[10px]">
                  {historyCount}
                </span>
              )}
            </button>
          </div>

          {/* Backend Health Badge */}
          <div className="hidden sm:flex items-center space-x-1.5 px-3 py-1 rounded-full border border-bg-border text-[10px] font-mono tracking-widest uppercase">
            {health === 'ready' ? (
              <>
                <span className="w-2 h-2 rounded-full bg-safe animate-pulse" />
                <span className="text-safe">BACKEND LIVE</span>
              </>
            ) : health === 'checking' ? (
              <>
                <span className="w-2 h-2 rounded-full bg-minor animate-ping" />
                <span className="text-minor">CHECKING</span>
              </>
            ) : (
              <>
                <WifiOff size={11} className="text-stone" />
                <span className="text-stone">STANDALONE DEMO</span>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
