interface Props {
  pose?: 'idle' | 'digging' | 'celebrating' | 'sleeping' | 'revealing';
  size?: number;
}

export function Raccoon({ pose = 'idle', size = 100 }: Props) {
  const s = size;
  const isDigging = pose === 'digging';
  const isCelebrating = pose === 'celebrating';
  const isSleeping = pose === 'sleeping';
  const isRevealing = pose === 'revealing';

  return (
    <div
      className={`inline-block transition-all duration-300 ${
        isDigging ? 'animate-[shakeReveal_0.4s_ease-in-out] scale-110' :
        isCelebrating ? 'animate-bounce' :
        isSleeping ? 'opacity-70' :
        isRevealing ? 'animate-[scaleIn_0.5s_ease-out]' :
        'animate-[float_3s_ease-in-out_infinite]'
      }`}
      style={{ width: s, height: s, transformStyle: 'preserve-3d', perspective: '600px' }}
    >
      <svg viewBox="0 0 120 120" width={s} height={s} xmlns="http://www.w3.org/2000/svg">
        {/* Hat */}
        <rect x="35" y="2" width="50" height="18" rx="3" fill="#1a1a2e" stroke="#000" strokeWidth="3" />
        <rect x="25" y="18" width="70" height="8" rx="2" fill="#1a1a2e" stroke="#000" strokeWidth="3" />
        {isCelebrating && (
          <text x="60" y="5" fontSize="14" textAnchor="middle" fill="#FF2A7A" stroke="#000" strokeWidth="1">🎉</text>
        )}

        {/* Head */}
        <ellipse cx="60" cy="52" rx="30" ry="28" fill="#8B7355" stroke="#000" strokeWidth="3" />

        {/* Ears */}
        <circle cx="35" cy="30" r="9" fill="#8B7355" stroke="#000" strokeWidth="2" />
        <circle cx="85" cy="30" r="9" fill="#8B7355" stroke="#000" strokeWidth="2" />
        <circle cx="35" cy="30" r="5" fill="#FFB6C1" />
        <circle cx="85" cy="30" r="5" fill="#FFB6C1" />

        {/* Eye masks */}
        <rect x="38" y="42" width="16" height="16" rx="8" fill="#FF2A7A" stroke="#000" strokeWidth="2" />
        <rect x="66" y="42" width="16" height="16" rx="8" fill="#FF2A7A" stroke="#000" strokeWidth="2" />

        {/* Eyes (sleeping = closed) */}
        {isSleeping ? (
          <>
            <line x1="42" y1="52" x2="50" y2="52" stroke="#000" strokeWidth="2" strokeLinecap="round" />
            <line x1="70" y1="52" x2="78" y2="52" stroke="#000" strokeWidth="2" strokeLinecap="round" />
            <text x="48" y="44" fontSize="8" fill="#000" textAnchor="middle">Z</text>
            <text x="80" y="38" fontSize="6" fill="#000" textAnchor="middle">z</text>
          </>
        ) : (
          <>
            <circle cx="46" cy="50" r="4" fill="#000" />
            <circle cx="74" cy="50" r="4" fill="#000" />
            <circle cx="47" cy="49" r="1.5" fill="#FFF" />
            <circle cx="75" cy="49" r="1.5" fill="#FFF" />
          </>
        )}

        {/* Star glasses */}
        {!isSleeping && (
          <>
            <text x="46" y="54" fontSize="8" fill="#CCFF00" textAnchor="middle">★</text>
            <text x="74" y="54" fontSize="8" fill="#CCFF00" textAnchor="middle">★</text>
          </>
        )}

        {/* Bridge */}
        <rect x="54" y="49" width="12" height="2" rx="1" fill="#000" />

        {/* Muzzle */}
        <ellipse cx="60" cy="66" rx="13" ry="8" fill="#D2B48C" stroke="#000" strokeWidth="2" />
        <ellipse cx="60" cy="64" rx="4" ry="2.5" fill="#000" />

        {/* Blush */}
        {isCelebrating && (
          <>
            <circle cx="42" cy="68" r="5" fill="#FF2A7A" opacity="0.3" />
            <circle cx="78" cy="68" r="5" fill="#FF2A7A" opacity="0.3" />
          </>
        )}

        {/* Body */}
        <rect x="40" y="80" width="40" height="28" rx="10" fill="#8B7355" stroke="#000" strokeWidth="3" />

        {/* Arms */}
        <g>
          <rect x="28" y="82" width="14" height="20" rx="6" fill="#8B7355" stroke="#000" strokeWidth="2"
            transform={isDigging ? 'rotate(-25 35 82)' : isCelebrating ? 'rotate(-40 35 82)' : 'rotate(0)'} />
          <rect x="78" y="82" width="14" height="20" rx="6" fill="#8B7355" stroke="#000" strokeWidth="2"
            transform={isDigging ? 'rotate(25 85 82)' : isCelebrating ? 'rotate(40 85 82)' : 'rotate(0)'} />
        </g>

        {/* Props */}
        {isDigging && (
          <g>
            <text x="30" y="95" fontSize="10" fill="#CCFF00" className="animate-bounce">✨</text>
            <text x="80" y="98" fontSize="8" fill="#CCFF00" className="animate-bounce" style={{ animationDelay: '0.2s' }}>✨</text>
          </g>
        )}
        {isRevealing && (
          <g>
            <rect x="55" y="85" width="10" height="14" rx="1" fill="#FFF" stroke="#000" strokeWidth="1"
              transform="rotate(-10 60 92)" />
            <text x="60" y="94" fontSize="6" fill="#000" textAnchor="middle">✓</text>
          </g>
        )}
      </svg>
    </div>
  );
}
