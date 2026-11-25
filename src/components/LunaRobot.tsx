// Robô da Luna: desenho próprio, nas cores da Keep Clin.
export function LunaRobot({ size = 56, title }: { size?: number; title?: string }) {
  const id = `lg${size}`;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#EC9453" />
          <stop offset=".5" stopColor="#BA726C" />
          <stop offset="1" stopColor="#6F3E90" />
        </linearGradient>
      </defs>
      {/* antena */}
      <line x1="32" y1="6" x2="32" y2="14" stroke="#6F3E90" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="32" cy="6" r="3.4" fill="#EC9453" />
      {/* orelhas */}
      <rect x="6" y="27" width="6" height="14" rx="3" fill="#6F3E90" />
      <rect x="52" y="27" width="6" height="14" rx="3" fill="#6F3E90" />
      {/* cabeça */}
      <rect x="10" y="14" width="44" height="38" rx="16" fill={`url(#${id})`} />
      {/* visor */}
      <rect x="16" y="22" width="32" height="20" rx="10" fill="#24152F" />
      {/* olhos */}
      <ellipse cx="25" cy="31" rx="3.6" ry="4.2" fill="#9BE7F0" />
      <ellipse cx="39" cy="31" rx="3.6" ry="4.2" fill="#9BE7F0" />
      <circle cx="26.2" cy="29.6" r="1.2" fill="#fff" />
      <circle cx="40.2" cy="29.6" r="1.2" fill="#fff" />
      {/* sorriso */}
      <path d="M27 37.2 Q32 40.6 37 37.2" fill="none" stroke="#9BE7F0" strokeWidth="2" strokeLinecap="round" />
      {/* bochechas */}
      <circle cx="18.5" cy="45.5" r="2.4" fill="#FFD2A8" opacity=".75" />
      <circle cx="45.5" cy="45.5" r="2.4" fill="#FFD2A8" opacity=".75" />
    </svg>
  );
}
