/** Hand-built botanical plates (SVG). No external images. */
import { useId } from 'react';

// Plates render twice (motion + reduced layouts): gradient ids must be unique per instance.
const useUid = () => useId().replace(/[^a-zA-Z0-9_-]/g, '');

const leaf = (len: number, w: number) =>
  `M0 0 C ${w} ${-len * 0.28} ${w * 0.9} ${-len * 0.72} 0 ${-len} C ${-w * 0.9} ${-len * 0.72} ${-w} ${-len * 0.28} 0 0 Z`;

export function OlivePlate() {
  const u = useUid();
  const leaves = [
    [120, 470, -58, 150, 26],
    [170, 430, 32, 160, 27],
    [215, 395, -62, 170, 28],
    [265, 360, 40, 165, 28],
    [305, 325, -48, 150, 25],
    [350, 292, 52, 160, 27],
    [392, 262, -40, 140, 24],
    [430, 232, 60, 130, 22],
    [470, 205, -30, 120, 20],
  ] as const;
  const olives = [
    [318, 352, 34, 26, -20, 'ol-a'],
    [372, 318, 30, 24, 15, 'ol-b'],
    [345, 392, 28, 22, -35, 'ol-a'],
    [420, 282, 24, 19, 10, 'ol-b'],
  ] as const;
  return (
    <svg viewBox="0 0 600 600" className="h-full w-full" role="img" aria-label="Rameau d'olivier et olives mûres">
      <defs>
        <radialGradient id={`ol-a${u}`} cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#8A7A8E" />
          <stop offset="0.45" stopColor="#4B3B4E" />
          <stop offset="1" stopColor="#1F1820" />
        </radialGradient>
        <radialGradient id={`ol-b${u}`} cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#B7B56A" />
          <stop offset="0.5" stopColor="#7D7E3A" />
          <stop offset="1" stopColor="#3F421D" />
        </radialGradient>
        <linearGradient id={`ol-leaf${u}`} x1="0" x2="1">
          <stop offset="0" stopColor="#5E6B48" />
          <stop offset="1" stopColor="#8E9A72" />
        </linearGradient>
      </defs>
      <circle cx="300" cy="300" r="250" fill="#DADBB9" opacity="0.55" />
      <path d="M70 520 C 200 420, 330 330, 520 180" stroke="#5B4C38" strokeWidth="7" fill="none" strokeLinecap="round" />
      {leaves.map(([x, y, r, l, w], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
          <path d={leaf(l, w)} fill={`url(#ol-leaf${u})`} />
          <path d={`M0 0 L0 ${-l * 0.94}`} stroke="#C9CFAE" strokeWidth="1.4" opacity="0.7" />
        </g>
      ))}
      {olives.map(([x, y, rx, ry, r, g], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
          <path d={`M0 ${-ry} L0 ${-ry - 14}`} stroke="#5B4C38" strokeWidth="3" />
          <ellipse rx={rx} ry={ry} fill={`url(#${g}${u})`} />
          <ellipse cx={-rx * 0.35} cy={-ry * 0.4} rx={rx * 0.22} ry={ry * 0.14} fill="#fff" opacity="0.55" transform="rotate(-25)" />
        </g>
      ))}
    </svg>
  );
}

export function LavenderPlate() {
  const stems = [
    { x: 230, top: 120, lean: -40, buds: 13 },
    { x: 300, top: 80, lean: 0, buds: 15 },
    { x: 372, top: 130, lean: 36, buds: 12 },
  ];
  return (
    <svg viewBox="0 0 600 600" className="h-full w-full" role="img" aria-label="Trois tiges de lavande fine en fleur">
      <circle cx="300" cy="300" r="250" fill="#DCD5EA" opacity="0.6" />
      {stems.map((s, si) => {
        const baseX = 300 + (s.x - 300) * 0.25;
        return (
          <g key={si}>
            <path d={`M${baseX} 560 Q ${(s.x + baseX) / 2} 380 ${s.x + s.lean * 0.2} ${s.top}`} stroke="#6E7F5C" strokeWidth="5" fill="none" strokeLinecap="round" />
            {Array.from({ length: s.buds }, (_, b) => {
              const t = b / (s.buds - 1);
              const y = s.top + t * 210;
              const x = s.x + s.lean * 0.2 * (1 - t) + s.lean * 0.05 * t;
              const size = 1 - t * 0.25;
              const gap = b > s.buds * 0.65 ? 8 : 0;
              return (
                <g key={b} transform={`translate(${x} ${y + gap})`}>
                  {[-1, 1].map((side) => (
                    <ellipse
                      key={side}
                      cx={side * 9 * size}
                      cy={0}
                      rx={8 * size}
                      ry={11 * size}
                      transform={`rotate(${side * 28})`}
                      fill={b % 3 === 0 ? '#6E5F93' : b % 3 === 1 ? '#8576AE' : '#9A8CC2'}
                    />
                  ))}
                  <ellipse cx="0" cy="-4" rx={7 * size} ry={10 * size} fill="#5B4D80" />
                  <circle cx={-3 * size} cy={-8 * size} r={2.2 * size} fill="#C9C0E2" opacity="0.8" />
                </g>
              );
            })}
            {[0, 1].map((k) => (
              <g key={k} transform={`translate(${baseX + (s.x - baseX) * 0.25} ${470 - k * 40}) rotate(${k ? 40 : -40})`}>
                <path d={leaf(80, 7)} fill="#7D8C6A" />
              </g>
            ))}
          </g>
        );
      })}
    </svg>
  );
}

export function SheaPlate() {
  const u = useUid();
  const nuts = [
    [190, 410, 62, 44, -18],
    [285, 455, 56, 40, 12],
    [140, 485, 50, 36, 30],
  ] as const;
  return (
    <svg viewBox="0 0 600 600" className="h-full w-full" role="img" aria-label="Noix de karité et beurre brut">
      <defs>
        <radialGradient id={`sh-nut${u}`} cx="35%" cy="30%" r="80%">
          <stop offset="0" stopColor="#A9805A" />
          <stop offset="0.6" stopColor="#6E4B30" />
          <stop offset="1" stopColor="#3C2717" />
        </radialGradient>
        <radialGradient id={`sh-butter${u}`} cx="40%" cy="30%" r="80%">
          <stop offset="0" stopColor="#FFF9E6" />
          <stop offset="0.55" stopColor="#F1E2B8" />
          <stop offset="1" stopColor="#CDB37C" />
        </radialGradient>
      </defs>
      <circle cx="300" cy="300" r="250" fill="#EFE4C2" opacity="0.65" />
      <ellipse cx="380" cy="420" rx="150" ry="36" fill="#8B7346" opacity="0.18" />
      <path
        d="M250 400 C 230 330, 280 250, 350 240 C 390 200, 470 215, 485 280 C 520 300, 525 370, 480 400 C 430 430, 300 432, 250 400 Z"
        fill={`url(#sh-butter${u})`}
      />
      <path d="M300 300 C 330 280, 380 270, 420 290" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" fill="none" opacity="0.7" />
      <path d="M330 350 C 360 330, 420 330, 450 350" stroke="#D4BC86" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.6" />
      {nuts.map(([x, y, rx, ry, r], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
          <ellipse rx={rx} ry={ry} fill={`url(#sh-nut${u})`} />
          <path d={`M${-rx * 0.7} 0 Q 0 ${-ry * 0.3} ${rx * 0.7} 0`} stroke="#2E1E12" strokeWidth="2" fill="none" opacity="0.5" />
          <ellipse cx={-rx * 0.3} cy={-ry * 0.45} rx={rx * 0.25} ry={ry * 0.12} fill="#fff" opacity="0.35" />
        </g>
      ))}
    </svg>
  );
}
