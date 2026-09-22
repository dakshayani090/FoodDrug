export default function RiskGauge({ score, accent = '#0D9488' }) {
  const available = Number.isFinite(score) && score >= 0 && score <= 100;
  const radius = 74;
  const circumference = 2 * Math.PI * radius;
  const offset = available ? circumference * (1 - score / 100) : circumference;

  return (
    <div className="relative w-44 h-44 mx-auto flex items-center justify-center">
      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 180 180">
        {/* Track */}
        <circle
          cx="90"
          cy="90"
          r={radius}
          className="stroke-white/5 fill-none"
          strokeWidth="10"
        />
        {/* Gauge Value */}
        {available && (
          <circle
            cx="90"
            cy="90"
            r={radius}
            stroke={accent}
            strokeWidth="10"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="fill-none transition-all duration-1000 ease-out"
          />
        )}
      </svg>

      {/* Center Readout */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-4xl font-serif font-normal text-[#FAF8F5]">
          {available ? score.toFixed(1) : '—'}
        </span>
        <span className="text-[10px] font-mono tracking-widest text-stone uppercase mt-0.5">
          {available ? 'INDEX / 100' : 'NOT CONFIGURED'}
        </span>
      </div>
    </div>
  );
}
