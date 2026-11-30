export const DOSAGE_TIERS = [
  {
    id: 'trace',
    label: 'Trace / culinary pinch',
    multiplier: 0.35,
    tone: 'accent',
    exposure: 'Negligible hepatic enzyme saturation (<15%).',
    desc: 'Occasional seasoning, trace food additive, or dilute garnish.',
  },
  {
    id: 'standard',
    label: 'Standard meal serving',
    multiplier: 1.0,
    tone: 'brass',
    exposure: 'Moderate competitive saturation (40–65%).',
    desc: 'Whole fruit serving, standard dietary portion, or daily tea brew.',
  },
  {
    id: 'megadose',
    label: 'Concentrated extract / megadose',
    multiplier: 2.4,
    tone: 'danger',
    exposure: 'Complete intestinal and hepatic enzyme blockade (>90%).',
    desc: 'Nutraceutical capsule, purified polyphenol extract, or high-potency tincture.',
  },
];
