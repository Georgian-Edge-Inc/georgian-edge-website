// Seasonal Christmas light strand hung under the announcement bar.
// Pure SVG + CSS twinkle; remove with the rest of the Dec 2026 flair in January.

const SAGS = 8; // 8 wire swags across a 1440-wide viewBox
const SEG = 180;
const COLOURS = ['#c8433a', '#e3c98d', '#8fbf7f', '#fff3d6'];

// Bulb anchor points within one swag: x offset, wire height at that x, drop length.
const ANCHORS = [
  { x: 36, wireY: 11.6, drop: 5 },
  { x: 90, wireY: 16.5, drop: 7 },
  { x: 144, wireY: 11.6, drop: 5 },
];

export default function ChristmasLights() {
  const wire =
    `M 0 3 ` +
    Array.from({ length: SAGS }, (_, i) => `Q ${i * SEG + 90} 30 ${(i + 1) * SEG} 3`).join(' ');

  const bulbs: React.ReactNode[] = [];
  let n = 0;
  for (let s = 0; s < SAGS; s++) {
    for (const a of ANCHORS) {
      const x = s * SEG + a.x;
      const cy = a.wireY + a.drop + 3.4;
      const colour = COLOURS[n % COLOURS.length];
      bulbs.push(
        <g key={n}>
          <line x1={x} y1={a.wireY} x2={x} y2={a.wireY + a.drop} stroke="rgba(20,28,24,.55)" strokeWidth="1.2" />
          <rect x={x - 1.6} y={a.wireY + a.drop - 0.5} width="3.2" height="3.4" rx="1" fill="#243028" />
          <circle
            className="xmasBulb"
            cx={x}
            cy={cy}
            r="3.6"
            fill={colour}
            style={{ color: colour, animationDelay: `${(n * 0.37) % 2.8}s` }}
          />
        </g>,
      );
      n++;
    }
  }

  return (
    <svg
      className="xmasLights"
      viewBox="0 0 1440 34"
      preserveAspectRatio="xMidYMin slice"
      aria-hidden="true"
      focusable="false"
    >
      <path d={wire} fill="none" stroke="rgba(20,28,24,.55)" strokeWidth="1.6" />
      {bulbs}
    </svg>
  );
}
