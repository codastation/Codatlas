import React from 'react';

export const BRAND_NAME = 'Coda Human Atlas';
export const BRAND_SHORT_NAME = 'Coda Human Atlas';
export const BRAND_HANDLE = '@codastation_';
export const BRAND_FULL_WATERMARK = 'Coda Human Atlas • @codastation_';

interface BrandEmblemSvgProps {
  className?: string;
  idPrefix?: string;
}

/**
 * Bespoke Brand Logo for "Coda Human Atlas"
 * Two expressive explorers reaching toward a faceted Human Atlas Compass Star
 * in Royal Cobalt, Indigo, Compass Teal & Warm Amber — representing any human bond.
 */
export const BrandEmblemSvg: React.FC<BrandEmblemSvgProps> = ({
  className = 'w-9 h-9 sm:w-11 sm:h-11',
  idPrefix = 'human-atlas-logo',
}) => {
  const glowId = `${idPrefix}-glow`;
  const ringGradId = `${idPrefix}-ring`;

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={glowId} cx="50%" cy="48%" r="50%">
          <stop offset="0%" stopColor="#2563EB" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#0D9488" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={ringGradId} x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="55%" stopColor="#4F46E5" />
          <stop offset="100%" stopColor="#0D9488" />
        </linearGradient>
      </defs>

      {/* Subtle Ambient Aura */}
      <circle cx="24" cy="24" r="22" fill={`url(#${glowId})`} />

      {/* Atlas Meridian Dashed Orbit + Subtle `<` `>` Lab Caliper Ticks */}
      <circle
        cx="24"
        cy="23.5"
        r="19.5"
        stroke={`url(#${ringGradId})`}
        strokeWidth="1"
        strokeOpacity="0.42"
        strokeDasharray="2.5 2.5"
      />
      <path
        d="M5.6 21.2L3.4 23.5L5.6 25.8"
        stroke="#2563EB"
        strokeOpacity="0.7"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M42.4 21.2L44.6 23.5L42.4 25.8"
        stroke="#0D9488"
        strokeOpacity="0.75"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Shared Floor Platform Shadow */}
      <ellipse cx="24" cy="41.2" rx="16.5" ry="3.6" fill="#2563EB" fillOpacity="0.18" />

      {/* ================= PERSON A (Left — Coda Researcher) ================= */}
      <g transform="translate(13.8, 25.2) rotate(5)">
        <path
          d="M -6.2 4.5 C -7 8.5, -6.6 13, -5.5 16.5 L 5.5 16.5 C 6.6 13, 7 8.5, 6.2 4.5 C 4 2.6, -4 2.6, -6.2 4.5 Z"
          fill="#F8FAFC"
          stroke="#CBD5E1"
          strokeWidth="0.9"
        />
        <polygon points="-2.4,3.8 0,10.8 2.4,3.8" fill="#2563EB" />
        <line x1="0" y1="10.8" x2="0" y2="16.2" stroke="#94A3B8" strokeWidth="0.7" />

        <path
          d="M 5.4 7.2 Q 8.6 8.2 10.2 5.4"
          fill="none"
          stroke="#F8FAFC"
          strokeWidth="3.1"
          strokeLinecap="round"
        />
        <path
          d="M 5.4 7.2 Q 8.6 8.2 10.2 5.4"
          fill="none"
          stroke="#CBD5E1"
          strokeWidth="0.6"
          strokeLinecap="round"
        />
        <circle cx="10.4" cy="5.2" r="1.75" fill="#FED7AA" />

        <g transform="translate(0, -6.2)">
          <circle cx="0" cy="0" r="7.4" fill="#FED7AA" />
          <path d="M -6.6 1.8 A 7.4 7.4 0 0 0 6.6 1.8 A 7.4 6.2 0 0 1 -6.6 1.8 Z" fill="#FDBA74" fillOpacity="0.45" />

          <path
            d="M -7.5 -1.4 C -7.8 -7.8, -2.8 -9.8, 0.8 -9.2 C 5.2 -9.2, 8.2 -5.8, 7.4 -0.6 C 5.2 -3.2, 2.2 -4.2, -0.8 -3.6 C -3.8 -3, -5.6 -2.4, -7.5 -1.4 Z"
            fill="#1D4ED8"
          />
          <path d="M -3.5 -7.2 Q 0 -8.8 3.6 -6.8" fill="none" stroke="#93C5FD" strokeWidth="1.1" strokeLinecap="round" />

          <g transform="translate(0, -5.6)">
            <rect x="-5.2" y="-1.7" width="4.4" height="2.9" rx="1.2" fill="#BAE6FD" stroke="#0F172A" strokeWidth="0.85" />
            <rect x="0.8" y="-1.7" width="4.4" height="2.9" rx="1.2" fill="#BAE6FD" stroke="#0F172A" strokeWidth="0.85" />
            <line x1="-0.8" y1="-0.3" x2="0.8" y2="-0.3" stroke="#0F172A" strokeWidth="0.85" />
          </g>

          <ellipse cx="-3.3" cy="2.1" rx="1.5" ry="0.85" fill="#FB7185" fillOpacity="0.42" />
          <ellipse cx="4.1" cy="2.1" rx="1.5" ry="0.85" fill="#FB7185" fillOpacity="0.42" />

          <path d="M -3.4 0.3 Q -2 -1.4 -0.6 0.3" fill="none" stroke="#18181B" strokeWidth="1.15" strokeLinecap="round" />
          <path d="M 1.4 0.3 Q 2.8 -1.4 4.2 0.3" fill="none" stroke="#18181B" strokeWidth="1.15" strokeLinecap="round" />
          <path d="M -1.3 2.8 Q 0.5 4.7 2.3 2.8" fill="none" stroke="#18181B" strokeWidth="1.1" strokeLinecap="round" />
        </g>
      </g>

      {/* ================= PERSON B (Right — Human Atlas Explorer) ================= */}
      <g transform="translate(34.2, 25.2) rotate(-5)">
        <path
          d="M -6.2 4.5 C -7 8.5, -6.6 13, -5.5 16.5 L 5.5 16.5 C 6.6 13, 7 8.5, 6.2 4.5 C 4 2.6, -4 2.6, -6.2 4.5 Z"
          fill="#0D9488"
        />
        <path d="M -5.4 4.2 Q 0 8.5 5.4 4.2 L 4.2 7.4 Q 0 10.4 -4.2 7.4 Z" fill="#FDE047" />
        <circle cx="0" cy="11.4" r="1.45" fill="#CCFBF1" />

        <path
          d="M -5.4 7.2 Q -8.6 8.2 -10.2 5.4"
          fill="none"
          stroke="#0D9488"
          strokeWidth="3.1"
          strokeLinecap="round"
        />
        <circle cx="-10.4" cy="5.2" r="1.75" fill="#FED7AA" />

        <g transform="translate(0, -6.2)">
          <circle cx="0" cy="0" r="7.4" fill="#FED7AA" />
          <path d="M -6.6 1.8 A 7.4 7.4 0 0 0 6.6 1.8 A 7.4 6.2 0 0 1 -6.6 1.8 Z" fill="#FDBA74" fillOpacity="0.45" />

          <path
            d="M -7.6 -0.8 C -8 -7.4, -3.5 -9.8, 0 -9.8 C 4.2 -9.8, 8 -6.6, 7.6 0 C 6.4 -2.8, 3.6 -4.6, 0 -4.6 C -3.6 -4.6, -6.2 -2.8, -7.6 -0.8 Z"
            fill="#4F46E5"
          />
          <path d="M -3.6 -7.4 Q 0 -9 3.6 -7.2" fill="none" stroke="#C7D2FE" strokeWidth="1.1" strokeLinecap="round" />

          <g transform="translate(1.4, -8.5) rotate(11)">
            <ellipse cx="0" cy="0" rx="6.2" ry="2.2" fill="#F59E0B" />
            <circle cx="0.6" cy="-2.2" r="0.9" fill="#FDE68A" />
          </g>

          <ellipse cx="-4.1" cy="2.1" rx="1.5" ry="0.85" fill="#FB7185" fillOpacity="0.42" />
          <ellipse cx="3.3" cy="2.1" rx="1.5" ry="0.85" fill="#FB7185" fillOpacity="0.42" />

          <path d="M -4.2 0.3 Q -2.8 -1.4 -1.4 0.3" fill="none" stroke="#18181B" strokeWidth="1.15" strokeLinecap="round" />
          <path d="M 0.6 0.3 Q 2 -1.4 3.4 0.3" fill="none" stroke="#18181B" strokeWidth="1.15" strokeLinecap="round" />
          <path d="M -2.3 2.8 Q -0.5 4.7 1.3 2.8" fill="none" stroke="#18181B" strokeWidth="1.1" strokeLinecap="round" />
        </g>
      </g>

      {/* ================= CENTER HUMAN ATLAS COMPASS CRYSTAL ================= */}
      <g transform="translate(24, 15.2)">
        <circle cx="0" cy="0" r="6.4" fill="#EFF6FF" fillOpacity="0.9" stroke="#2563EB" strokeOpacity="0.35" strokeWidth="0.9" />
        <polygon points="0,-6.2 1.8,-1.8 6.2,0 1.8,1.8 0,6.2 -1.8,1.8 -6.2,0 -1.8,-1.8" fill="#2563EB" />
        <polygon points="0,-6.2 1.8,-1.8 0,0 -1.8,-1.8" fill="#38BDF8" />
        <polygon points="0,6.2 1.8,1.8 0,0 -1.8,1.8" fill="#0D9488" />
        <circle cx="0" cy="0" r="1.45" fill="#FBBF24" />
      </g>

      {/* Golden 4-Point Atlas North Star */}
      <polygon
        points="24,2.8 24.8,5.1 27.1,5.9 24.8,6.7 24,9 23.2,6.7 20.9,5.9 23.2,5.1"
        fill="#FBBF24"
      />
    </svg>
  );
};
