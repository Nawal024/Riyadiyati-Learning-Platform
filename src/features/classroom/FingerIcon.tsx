/** يد تُظهر من إصبع إلى أربعة أصابع، بتدرجات لونية تعطي إحساسًا بالعمق */
export function FingerIcon({ count, size = 64 }: { count: number; size?: number }) {
  const fingers = [0, 1, 2, 3];
  const id = `fi-${count}`;
  return (
    <svg width={size} height={size * 1.15} viewBox="0 0 64 74" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-up`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffb3d3" />
          <stop offset="0.5" stopColor="#ff8fbf" />
          <stop offset="1" stopColor="#f06aa5" />
        </linearGradient>
        <linearGradient id={`${id}-palm`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff9cc6" />
          <stop offset="1" stopColor="#ea5f9d" />
        </linearGradient>
      </defs>
      {fingers.map((i) => {
        const up = i < count;
        const x = 12 + i * 11;
        const h = up ? 34 - Math.abs(i - 1.5) * 3 : 10;
        return (
          <g key={i}>
            <rect x={x} y={40 - h} width="9" height={h + 8} rx="4.5" fill={up ? `url(#${id}-up)` : '#ffd6e7'} />
            {up && <rect x={x + 2} y={42 - h} width="2.5" height={h * 0.6} rx="1.2" fill="#fff" opacity="0.45" />}
          </g>
        );
      })}
      <rect x="10" y="38" width="46" height="30" rx="12" fill={`url(#${id}-palm)`} />
      <rect x="14" y="41" width="30" height="5" rx="2.5" fill="#fff" opacity="0.3" />
      <rect x="52" y="44" width="10" height="16" rx="5" fill="#ffb3d3" transform="rotate(-25 57 52)" />
    </svg>
  );
}
