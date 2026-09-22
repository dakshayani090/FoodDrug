import { ALargeSmall, CaseSensitive, Type } from 'lucide-react';

const SIZES = [
  { id: 'compact', label: 'Compact', icon: CaseSensitive, hint: '14.5px' },
  { id: 'medium', label: 'Medium', icon: Type, hint: '16px' },
  { id: 'comfortable', label: 'Large', icon: ALargeSmall, hint: '17.5px' },
];

export default function TextSizeControl({ value, onChange }) {
  return (
    <div
      className="inline-flex items-center gap-1 p-1 rounded-xl bg-bg-elevated/70 border border-bg-border"
      role="group"
      aria-label="Text size"
      title="Adjust interface text size"
    >
      {SIZES.map(({ id, label, icon: Icon, hint }) => {
        const active = value === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            aria-pressed={active}
            title={`${label} (${hint})`}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-sans transition-all btn-press cursor-pointer ${
              active
                ? 'bg-accent/20 text-[#FAF8F5] border border-accent/40'
                : 'text-stone hover:text-[#FAF8F5] border border-transparent hover:bg-white/5'
            }`}
          >
            <Icon size={14} />
            <span className="hidden md:inline">{label}</span>
          </button>
        );
      })}
    </div>
  );
}
