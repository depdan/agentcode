'use client';

export type MascotMood = 'idle' | 'analyst' | 'uiux' | 'programmer' | 'qa' | 'done';

interface MascotLogoProps {
  size?: number;
  mood?: MascotMood;
  className?: string;
}

/**
 * Maskot ProjectInDong tanpa kotak/border dengan animasi berbeda tiap tugas:
 * - idle       : melayang santai & berkedip
 * - analyst    : miring berpikir + gelembung pikiran di atas kepala
 * - uiux       : goyang kreatif + titik palet warna mengorbit
 * - programmer : ketukan ritmis + tanda kode < / > melayang
 * - qa         : garis scanner biru menyapu tubuh maskot
 * - done       : lompatan selebrasi + kilau bintang
 */
export default function MascotLogo({ size = 56, mood = 'idle', className = '' }: MascotLogoProps) {
  const bodyAnimClass =
    mood === 'analyst'
      ? 'animate-mascot-think'
      : mood === 'uiux'
        ? 'animate-mascot-design'
        : mood === 'programmer'
          ? 'animate-mascot-code'
          : mood === 'done'
            ? 'animate-mascot-celebrate'
            : 'animate-mascot-squish';

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative inline-flex shrink-0 items-center justify-center select-none ${className}`}
      aria-label={`Maskot ProjectInDong (${mood})`}
    >
      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`h-full w-full overflow-visible ${bodyAnimClass}`}
      >
        <defs>
          <radialGradient id="mascotBody" cx="50%" cy="56%" r="54%">
            <stop offset="0%" stopColor="#00A8FF" />
            <stop offset="58%" stopColor="#38BDF8" />
            <stop offset="88%" stopColor="#BAE6FD" />
            <stop offset="100%" stopColor="#FFFFFF" />
          </radialGradient>
          <linearGradient id="mascotGloss" x1="35%" y1="16%" x2="55%" y2="55%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
          <filter id="mascotDrop" x="-20%" y="-15%" width="140%" height="145%">
            <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#0284C7" floodOpacity="0.22" />
          </filter>
        </defs>

        {/* Soft ground shadow */}
        <ellipse
          cx="60"
          cy="108"
          rx="30"
          ry="5.5"
          fill="#0284C7"
          fillOpacity="0.14"
          className="animate-mascot-shadow"
        />

        {/* STAGE FX: ANALYST THINKING BUBBLES */}
        {mood === 'analyst' && (
          <g className="animate-mascot-orbit">
            <circle cx="88" cy="24" r="4" fill="#38BDF8" />
            <circle cx="98" cy="12" r="6" fill="#0284C7" fillOpacity="0.85" />
            <circle cx="110" cy="-2" r="8.5" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.8" />
            <circle cx="107" cy="-2" r="1.4" fill="#0284C7" />
            <circle cx="110" cy="-2" r="1.4" fill="#0284C7" />
            <circle cx="113" cy="-2" r="1.4" fill="#0284C7" />
          </g>
        )}

        {/* STAGE FX: UI/UX COLOR PALETTE ORBIT */}
        {mood === 'uiux' && (
          <g className="animate-mascot-spin-slow" style={{ transformOrigin: '60px 58px' }}>
            <circle cx="12" cy="30" r="6" fill="#007AFF" stroke="#FFFFFF" strokeWidth="2" />
            <circle cx="108" cy="32" r="6" fill="#0EA5E9" stroke="#FFFFFF" strokeWidth="2" />
            <circle cx="60" cy="4" r="5.5" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="2" />
          </g>
        )}

        {/* STAGE FX: PROGRAMMER CODE BRACKETS */}
        {mood === 'programmer' && (
          <g className="animate-pulse">
            <text
              x="60"
              y="10"
              textAnchor="middle"
              fill="#0284C7"
              fontSize="16"
              fontWeight="700"
              fontFamily="monospace"
            >
              &lt;/&gt;
            </text>
          </g>
        )}

        {/* STAGE FX: DONE CELEBRATION SPARKS */}
        {mood === 'done' && (
          <g>
            <path d="M22 14L24 20L30 22L24 24L22 30L20 24L14 22L20 20L22 14Z" fill="#007AFF" />
            <path d="M98 10L100 15L105 17L100 19L98 24L96 19L91 17L96 15L98 10Z" fill="#38BDF8" />
          </g>
        )}

        {/* Borderless Cute Dome Blob Body */}
        <g filter="url(#mascotDrop)">
          <path
            d="M16 74C16 40 34 18 60 18C86 18 104 40 104 74C104 91 90 100 60 100C30 100 16 91 16 74Z"
            fill="url(#mascotBody)"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeOpacity="0.9"
          />
          <ellipse cx="52" cy="34" rx="22" ry="10" fill="url(#mascotGloss)" transform="rotate(-10 52 34)" />
        </g>

        {/* Expressive Oval White Eyes */}
        <g className="animate-mascot-eyes">
          <ellipse
            cx={mood === 'analyst' ? 49 : 47}
            cy={mood === 'analyst' ? 60 : 63}
            rx="8.5"
            ry={mood === 'done' ? 7 : 11.5}
            transform={`rotate(${mood === 'analyst' ? -14 : -8} 47 63)`}
            fill="#FFFFFF"
          />
          <ellipse
            cx={mood === 'analyst' ? 75 : 73}
            cy={mood === 'analyst' ? 56 : 59}
            rx="8.5"
            ry={mood === 'done' ? 7 : 11.5}
            transform={`rotate(${mood === 'analyst' ? -14 : -8} 73 59)`}
            fill="#FFFFFF"
          />
        </g>

        {/* STAGE FX: QA SCANNER BEAM */}
        {mood === 'qa' && (
          <rect
            x="16"
            y="56"
            width="88"
            height="4"
            rx="2"
            fill="#0284C7"
            fillOpacity="0.85"
            className="animate-mascot-scan"
          />
        )}
      </svg>
    </div>
  );
}
