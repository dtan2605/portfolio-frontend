type PlateKind = "grid" | "nodes" | "bars" | "rules" | "arcs";

type Props = {
  kind: PlateKind;
  index: string;
  className?: string;
};

const INK = "#f4f1eb";
const PINK = "#ff5c9a";
const PINK_DEEP = "#ff8db7";

function seeded(index: string, offset: number): number {
  const n = Number(index) * 37 + offset * 11;
  return Math.abs(Math.sin(n) * 1000) % 1;
}

export function ProjectPlate({ kind, index, className }: Props) {
  const id = `plate-${kind}-${index}`;
  return (
    <svg
      viewBox="0 0 320 200"
      role="img"
      aria-hidden="true"
      focusable="false"
      className={className}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern id={`${id}-grid`} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" stroke={INK} strokeOpacity="0.09" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="320" height="200" fill={`url(#${id}-grid)`} />

      {kind === "grid" && (
        <g>
          <rect x="40" y="34" width="96" height="132" fill={PINK} />
          <rect x="168" y="34" width="112" height="60" fill="none" stroke={INK} strokeOpacity="0.5" />
          <rect x="168" y="106" width="56" height="60" fill={INK} fillOpacity="0.82" />
          <rect x="232" y="106" width="48" height="60" fill="none" stroke={INK} strokeOpacity="0.5" />
          <line x1="40" y1="178" x2="280" y2="178" stroke={INK} strokeOpacity="0.35" />
        </g>
      )}

      {kind === "nodes" && (
        <g>
          {[0, 1, 2, 3, 4].map((i) => {
            const x = 48 + i * 56;
            const y = 56 + Math.round(seeded(index, i) * 88);
            return (
              <g key={i}>
                {i < 4 && (
                  <line
                    x1={x}
                    y1={y}
                    x2={x + 56}
                    y2={56 + Math.round(seeded(index, i + 1) * 88)}
                    stroke={INK}
                    strokeOpacity="0.35"
                  />
                )}
                <circle cx={x} cy={y} r={i === 2 ? 13 : 6} fill={i === 2 ? PINK_DEEP : PINK} />
              </g>
            );
          })}
          <rect x="40" y="26" width="240" height="148" fill="none" stroke={INK} strokeOpacity="0.18" />
        </g>
      )}

      {kind === "bars" && (
        <g>
          {Array.from({ length: 9 }).map((_, i) => {
            const h = 40 + Math.round(seeded(index, i) * 110);
            return (
              <rect
                key={i}
                x={42 + i * 27}
                y={172 - h}
                width="16"
                height={h}
                fill={i === 6 ? PINK_DEEP : i % 2 === 0 ? PINK : INK}
                fillOpacity={i % 2 === 0 || i === 6 ? 1 : 0.78}
              />
            );
          })}
          <line x1="36" y1="172" x2="284" y2="172" stroke={INK} strokeOpacity="0.5" />
        </g>
      )}

      {kind === "rules" && (
        <g>
          {Array.from({ length: 9 }).map((_, i) => {
            const y = 28 + i * 18;
            const w = 90 + Math.round(seeded(index, i) * 150);
            return (
              <g key={i}>
                <line x1="40" y1={y} x2="280" y2={y} stroke={INK} strokeOpacity="0.16" />
                <rect
                  x="40"
                  y={y - 5}
                  width={w}
                  height="10"
                  fill={i === 3 || i === 7 ? PINK : i === 5 ? INK : "none"}
                  fillOpacity={i === 5 ? 0.75 : 1}
                />
              </g>
            );
          })}
        </g>
      )}

      {kind === "arcs" && (
        <g fill="none">
          {[36, 62, 88, 114, 140].map((r, i) => (
            <path
              key={r}
              d={`M 56 178 A ${r} ${r} 0 0 1 ${56 + r} ${178 - r}`}
              stroke={i === 2 ? PINK_DEEP : INK}
              strokeOpacity={i === 2 ? 0.9 : 0.22}
              strokeWidth={i === 2 ? 10 : 1.5}
            />
          ))}
          <circle cx="56" cy="178" r="6" fill={PINK} />
          <rect x="214" y="34" width="66" height="66" fill={PINK} />
        </g>
      )}
    </svg>
  );
}
