import { useId } from 'react';

// Palette-only colourways. Each scent tag gets its own jar so the catalogue reads at a glance
// even when a product has no photo (the seed data points at example.com images).
const WAYS = {
  vanilla: { panel: '#354024', jar: '#CFBB99', band: '#E5D7C4' },
  floral: { panel: '#CFBB99', jar: '#889063', band: '#E5D7C4' },
  citrus: { panel: '#4C3D19', jar: '#E5D7C4', band: '#889063' },
  woody: { panel: '#E5D7C4', jar: '#4C3D19', band: '#CFBB99' },
  fresh: { panel: '#889063', jar: '#354024', band: '#E5D7C4' },
  spicy: { panel: '#CFBB99', jar: '#4C3D19', band: '#889063' },
  coffee: { panel: '#889063', jar: '#4C3D19', band: '#CFBB99' },
};
const FALLBACK = Object.values(WAYS);

export function colourway(tag) {
  const key = (tag || '').toLowerCase();
  if (WAYS[key]) return WAYS[key];
  const sum = [...key].reduce((n, ch) => n + ch.charCodeAt(0), 0);
  return FALLBACK[sum % FALLBACK.length];
}

export default function CandleArt({ tag, lit = false, withPanel = true, className = '' }) {
  const way = colourway(tag);
  const id = useId().replace(/:/g, '');
  return (
    <svg
      className={`candle-art ${className}`}
      viewBox="0 0 240 300"
      role="img"
      aria-label={tag ? `${tag} candle illustration` : 'Candle illustration'}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <radialGradient id={`glow-${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#E5D7C4" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#E5D7C4" stopOpacity="0" />
        </radialGradient>
      </defs>
      {withPanel && <rect width="240" height="300" fill={way.panel} />}
      {lit && <circle cx="120" cy="104" r="96" fill={`url(#glow-${id})`} className="candle-glow" />}
      <ellipse cx="120" cy="262" rx="62" ry="8" fill="#000" opacity="0.16" />
      <rect x="62" y="130" width="116" height="130" rx="18" fill={way.jar} />
      <rect x="62" y="130" width="116" height="16" rx="8" fill="#000" opacity="0.1" />
      <rect x="62" y="178" width="116" height="40" fill={way.band} />
      <rect x="94" y="190" width="52" height="4" rx="2" fill={way.jar} opacity="0.7" />
      <rect x="104" y="199" width="32" height="4" rx="2" fill={way.jar} opacity="0.45" />
      <ellipse cx="120" cy="136" rx="48" ry="8" fill="#E5D7C4" opacity="0.92" />
      <rect x="118.5" y="112" width="3" height="26" rx="1.5" fill="#4C3D19" />
      {lit && (
        <g className="candle-flame">
          <path d="M120 64c10 12 16 20 16 31a16 16 0 0 1-32 0c0-11 6-19 16-31z" fill="#CFBB99" />
          <path d="M120 80c5 6 8 10 8 15a8 8 0 0 1-16 0c0-5 3-9 8-15z" fill="#E5D7C4" />
        </g>
      )}
    </svg>
  );
}
