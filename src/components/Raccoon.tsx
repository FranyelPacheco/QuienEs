interface Props {
  isDigging: boolean;
  size?: number;
}

export function Raccoon({ isDigging, size = 100 }: Props) {
  const s = size;
  return (
    <div
      className={`inline-block transition-transform duration-200 ${isDigging ? 'animate-bounce scale-110' : 'scale-100'}`}
      style={{ width: s, height: s }}
    >
      <svg viewBox="0 0 120 120" width={s} height={s} xmlns="http://www.w3.org/2000/svg">
        {/* Hat */}
        <rect x="35" y="2" width="50" height="18" rx="3" fill="#1a1a2e" stroke="#000" strokeWidth="3" />
        <rect x="25" y="18" width="70" height="8" rx="2" fill="#1a1a2e" stroke="#000" strokeWidth="3" />

        {/* Head */}
        <ellipse cx="60" cy="52" rx="30" ry="28" fill="#8B7355" stroke="#000" strokeWidth="3" />

        {/* Ears */}
        <circle cx="35" cy="30" r="9" fill="#8B7355" stroke="#000" strokeWidth="2" />
        <circle cx="85" cy="30" r="9" fill="#8B7355" stroke="#000" strokeWidth="2" />
        <circle cx="35" cy="30" r="5" fill="#FFB6C1" />
        <circle cx="85" cy="30" r="5" fill="#FFB6C1" />

        {/* Eye masks / star glasses */}
        <rect x="38" y="42" width="16" height="16" rx="8" fill="#FF2A7A" stroke="#000" strokeWidth="2" />
        <rect x="66" y="42" width="16" height="16" rx="8" fill="#FF2A7A" stroke="#000" strokeWidth="2" />
        <text x="46" y="54" fontSize="10" fill="#CCFF00" textAnchor="middle">★</text>
        <text x="74" y="54" fontSize="10" fill="#CCFF00" textAnchor="middle">★</text>

        {/* Bridge */}
        <rect x="54" y="49" width="12" height="2" rx="1" fill="#000" />

        {/* Muzzle */}
        <ellipse cx="60" cy="66" rx="13" ry="8" fill="#D2B48C" stroke="#000" strokeWidth="2" />
        <ellipse cx="60" cy="64" rx="4" ry="2.5" fill="#000" />

        {/* Body */}
        <rect x="40" y="80" width="40" height="28" rx="10" fill="#8B7355" stroke="#000" strokeWidth="3" />

        {/* Arms - animate based on isDigging */}
        <g className={isDigging ? 'origin-top animate-pulse' : ''}>
          <rect x="28" y="82" width="14" height="20" rx="6" fill="#8B7355" stroke="#000" strokeWidth="2"
            transform={isDigging ? 'rotate(-25 35 82)' : 'rotate(0)'} />
          <rect x="78" y="82" width="14" height="20" rx="6" fill="#8B7355" stroke="#000" strokeWidth="2"
            transform={isDigging ? 'rotate(25 85 82)' : 'rotate(0)'} />
        </g>
      </svg>
    </div>
  );
}
