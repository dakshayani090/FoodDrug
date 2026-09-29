const DRUG = '#14B8A6';
const FOOD = '#10B981';
const BLOCKED = '#E5566B';
const IDLE = '#9AA3B2';

function Node({ x, y, w, label, sub, color, dashed = false }) {
  return (
    <g>
      <rect
        x={x} y={y} width={w} height={64} rx={12}
        fill="#0B0E14"
        stroke={color} strokeWidth={1.5}
        strokeDasharray={dashed ? '5 4' : undefined}
        opacity={dashed ? 0.75 : 1}
      />
      <text x={x + w / 2} y={y + 27} textAnchor="middle" fill="#FAF8F5"
        fontSize={13} fontWeight={600} fontFamily="Inter, sans-serif">
        {label.length > 18 ? `${label.slice(0, 17)}…` : label}
      </text>
      <text x={x + w / 2} y={y + 45} textAnchor="middle" fill={color}
        fontSize={10} fontFamily="'JetBrains Mono', monospace">
        {sub}
      </text>
    </g>
  );
}

function BlockerPill({ cx, cy, foodName }) {
  const short = (foodName || 'Food').length > 16
    ? `${(foodName || 'Food').slice(0, 15)}…`
    : (foodName || 'Food');
  const w = 220;
  return (
    <g>
      <rect x={cx - w / 2} y={cy - 15} width={w} height={30} rx={15}
        fill="rgba(229,86,107,0.08)" stroke={BLOCKED} strokeWidth={1} strokeDasharray="4 3" />
      <text x={cx} y={cy + 4} textAnchor="middle" fill={FOOD} fontSize={11} fontWeight={600}
        fontFamily="Inter, sans-serif">
        {short} blocks ✕
      </text>
    </g>
  );
}

export default function PathwayDiagram({ drugName, foodName, cyp, simple }) {
  const shared = cyp?.shared_enzymes || [];
  const rows = Math.max(shared.length, 1);
  const PITCH = 118;
  const TOP = 52;
  const H = TOP + rows * PITCH + 16;
  const drugX = 8;
  const enzX = 268;
  const outX = 528;
  const nodeW = 184;
  const enzCX = enzX + nodeW / 2;

  const step = (n, label) => (simple ? `${n} · ${label}` : label);

  return (
    <div className="p-6 md:p-8 rounded-2xl bg-bg-surface border border-bg-border surface-3d">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
        <div>
          <div className="text-xs font-mono tracking-widest text-accent uppercase">
            {simple ? 'WHAT HAPPENS INSIDE YOU' : 'METABOLIC PATHWAY · CLEARANCE MAP'}
          </div>
          <h3 className="card-title text-xl sm:text-2xl text-[#FAF8F5] mt-1">
            {simple ? 'Follow your medicine through the liver' : 'Drug clearance pathway'}
          </h3>
        </div>
        <span className="text-xs font-mono text-stone tracking-widest uppercase self-start sm:self-auto px-3 py-1 bg-bg-elevated rounded-lg border border-bg-border">
          {shared.length > 0
            ? (simple ? `${shared.length} BLOCKED EXIT${shared.length > 1 ? 'S' : ''}` : `${shared.length} SHARED ENZYME${shared.length > 1 ? 'S' : ''}`)
            : (simple ? 'SEPARATE ROUTES' : 'INDEPENDENT ROUTES')}
        </span>
      </div>

      <p className="text-[0.95rem] font-sans text-stone-light mb-6 max-w-3xl leading-relaxed">
        {shared.length > 0
          ? (simple
            ? 'Read each row left to right: ① your medicine, ② the liver exit it needs, ③ what happens — the food locks the exit, so the medicine piles up instead of draining away.'
            : 'Read each row left to right. The pharmaceutical is cleared through the shared cytochrome(s); the dietary inhibitor occupies the same active site, throttling clearance and raising systemic exposure.')
          : (simple
            ? 'Medicine and food use different exits, so neither blocks the other — both drain away normally.'
            : 'No cytochrome is used by both compounds. Clearance proceeds through independent routes with no competitive blockade.')}
      </p>

      <div className="overflow-x-auto">
        <svg viewBox={`0 0 720 ${H}`} className="min-w-[560px] w-full" role="img"
          aria-label={shared.length > 0 ? 'Blocked clearance pathway diagram' : 'Independent clearance pathway diagram'}>
          <defs>
            <marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8" fill="none" stroke="#9AA3B2" strokeWidth={1.5} />
            </marker>
            <marker id="arrow-blocked" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8" fill="none" stroke={BLOCKED} strokeWidth={1.5} />
            </marker>
          </defs>

          {/* column captions */}
          <text x={drugX + nodeW / 2} y={22} textAnchor="middle" fill="#7A8494" fontSize={10}
            fontFamily="'JetBrains Mono', monospace">
            {step(1, simple ? 'MEDICINE' : 'PHARMACEUTICAL')}
          </text>
          <text x={enzCX} y={22} textAnchor="middle" fill="#7A8494" fontSize={10}
            fontFamily="'JetBrains Mono', monospace">
            {step(2, simple ? 'LIVER EXIT' : 'CYP ENZYME')}
          </text>
          <text x={outX + nodeW / 2} y={22} textAnchor="middle" fill="#7A8494" fontSize={10}
            fontFamily="'JetBrains Mono', monospace">
            {step(3, simple ? 'WHAT LEAVES' : 'CLEARANCE')}
          </text>

          {(shared.length > 0 ? shared : [null]).map((enz, i) => {
            const rowTop = TOP + i * PITCH;
            const nodeY = rowTop + 42;
            const midY = nodeY + 32;
            const blocked = Boolean(enz);
            return (
              <g key={enz || 'clear'}>
                {/* ① medicine — repeated on every row so each row reads standalone */}
                <Node x={drugX} y={nodeY} w={nodeW} label={drugName || 'Drug'}
                  sub={simple ? 'needs the exit' : 'substrate'} color={DRUG} />

                {/* drug -> enzyme */}
                <line x1={drugX + nodeW} y1={midY} x2={enzX} y2={midY}
                  stroke={blocked ? BLOCKED : IDLE} strokeWidth={blocked ? 2 : 1.5}
                  className={blocked ? undefined : 'flow-dash'}
                  markerEnd={blocked ? 'url(#arrow-blocked)' : 'url(#arrow)'} />

                {/* ② the exit */}
                <Node x={enzX} y={nodeY} w={nodeW}
                  label={enz ? `CYP${enz}` : (simple ? 'Other exits' : 'Other CYPs')}
                  sub={enz ? (simple ? 'LOCKED' : 'INHIBITED') : (simple ? 'open' : 'unshared')}
                  color={enz ? BLOCKED : IDLE} dashed={!enz} />

                {/* food blocker sits in its own lane above the exit — never on captions */}
                {blocked && (
                  <g>
                    <BlockerPill cx={enzCX} cy={rowTop + 14} foodName={foodName} />
                    <line x1={enzCX} y1={rowTop + 29} x2={enzCX} y2={nodeY}
                      stroke={BLOCKED} strokeWidth={1.5} strokeDasharray="3 3" />
                  </g>
                )}

                {/* ③ outcome */}
                {blocked ? (
                  <g>
                    <line x1={enzX + nodeW} y1={midY} x2={outX} y2={midY}
                      stroke={BLOCKED} strokeWidth={2} strokeDasharray="4 4" />
                    <circle cx={(enzX + nodeW + outX) / 2} cy={midY} r={10}
                      fill="#0B0E14" stroke={BLOCKED} strokeWidth={1.5} />
                    <text x={(enzX + nodeW + outX) / 2} y={midY + 5} textAnchor="middle"
                      fill={BLOCKED} fontSize={13} fontWeight={700}>✕</text>
                    <text x={(enzX + nodeW + outX) / 2} y={midY + 28} textAnchor="middle"
                      fill={BLOCKED} fontSize={10} fontFamily="'JetBrains Mono', monospace">
                      {simple ? 'PILE-UP' : 'ACCUMULATION'}
                    </text>
                    <Node x={outX} y={nodeY} w={nodeW}
                      label={simple ? 'Buildup in blood' : 'Elevated exposure'}
                      sub={simple ? 'stronger effect' : 'AUC ↑ · t½ ↑'} color={BLOCKED} />
                  </g>
                ) : (
                  <g>
                    <line x1={enzX + nodeW} y1={midY} x2={outX} y2={midY}
                      stroke={IDLE} strokeWidth={1.5} className="flow-dash" markerEnd="url(#arrow)" />
                    <Node x={outX} y={nodeY} w={nodeW}
                      label={simple ? 'Drains away' : 'Cleared metabolites'}
                      sub={simple ? 'normal exit' : 'excretion'} color={IDLE} dashed />
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <p className="mt-4 text-xs font-mono text-stone leading-relaxed">
        {simple
          ? 'Simplified map of the main exit routes — real livers have more doors, backup paths, and dose effects.'
          : 'Schematic of primary clearance routes only; dose, timing, genetics, and parallel pathways modulate real outcomes.'}
      </p>
    </div>
  );
}
