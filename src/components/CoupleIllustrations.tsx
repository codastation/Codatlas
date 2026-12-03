import React from 'react';

export type CoupleSceneType =
  | 'profiles'
  | 'sync'
  | 'radar'
  | 'waves'
  | 'stories'
  | 'ai-insight'
  | 'ai-photo'
  | 'conflict'
  | 'pause'
  | 'hug'
  | 'low-energy'
  | 'money'
  | 'mbti-test';

interface CoupleIllustrationProps {
  scene: CoupleSceneType;
  accentA?: string;
  accentB?: string;
  className?: string;
}

/**
 * Isometric Low-Poly Two-Person Relationship Scenes
 * Flat Geometric Vector Style with faceted triangles & 30° isometric platforms.
 */
export const CoupleIllustration: React.FC<CoupleIllustrationProps> = ({
  scene,
  accentA = '#2563EB',
  accentB = '#0D9488',
  className = 'w-full h-24',
}) => {
  // Helper to render an isometric low-poly person at (cx, cy)
  const renderIsoPerson = (
    cx: number,
    cy: number,
    primary: string,
    secondary: string,
    facing: 'right' | 'left' = 'right',
    seated = false
  ) => {
    const dir = facing === 'right' ? 1 : -1;
    const torsoH = seated ? 20 : 26;
    return (
      <g>
        {/* Isometric Low-Poly Torso Prism */}
        <polygon
          points={`${cx},${cy - 8} ${cx - 13},${cy} ${cx - 10},${cy + torsoH} ${cx},${cy + torsoH + 4}`}
          fill={primary}
        />
        <polygon
          points={`${cx},${cy - 8} ${cx + 13},${cy} ${cx + 10},${cy + torsoH} ${cx},${cy + torsoH + 4}`}
          fill={secondary}
        />
        {/* Chest highlight facet */}
        <polygon
          points={`${cx},${cy - 8} ${cx - 5},${cy + 6} ${cx},${cy + torsoH} ${cx + 5},${cy + 6}`}
          fill="#FFFFFF"
          fillOpacity="0.2"
        />
        {/* Low-Poly Head Octagon */}
        <polygon
          points={`${cx},${cy - 30} ${cx - 10},${cy - 24} ${cx - 9},${cy - 11} ${cx},${cy - 7}`}
          fill="#FFEDD5"
        />
        <polygon
          points={`${cx},${cy - 30} ${cx + 10},${cy - 24} ${cx + 9},${cy - 11} ${cx},${cy - 7}`}
          fill="#FDBA74"
        />
        {/* Hair Crown Facets */}
        <polygon
          points={`${cx},${cy - 34} ${cx - 11},${cy - 26} ${cx},${cy - 22}`}
          fill={primary}
        />
        <polygon
          points={`${cx},${cy - 34} ${cx + 11},${cy - 26} ${cx},${cy - 22}`}
          fill={secondary}
        />
        {/* Geometric eye facet */}
        <polygon
          points={`${cx + dir * 2},${cy - 19} ${cx + dir * 6},${cy - 19} ${cx + dir * 4},${cy - 16}`}
          fill="#18181B"
        />
      </g>
    );
  };

  // Helper to render an isometric 3D platform base
  const renderIsoPlatform = (cx = 110, cy = 84, rx = 74, ry = 18) => (
    <g>
      <polygon
        points={`${cx},${cy - ry} ${cx + rx},${cy} ${cx},${cy + ry} ${cx - rx},${cy}`}
        fill={accentA}
        fillOpacity="0.16"
        stroke={accentA}
        strokeOpacity="0.35"
        strokeWidth="1"
      />
      <polygon
        points={`${cx - rx},${cy} ${cx},${cy + ry} ${cx},${cy + ry + 6} ${cx - rx},${cy + 6}`}
        fill={accentA}
        fillOpacity="0.38"
      />
      <polygon
        points={`${cx + rx},${cy} ${cx},${cy + ry} ${cx},${cy + ry + 6} ${cx + rx},${cy + 6}`}
        fill={accentB}
        fillOpacity="0.52"
      />
    </g>
  );

  // Helper to render a low-poly faceted Human Atlas compass star at (hx, hy)
  const renderLowPolyHeart = (hx: number, hy: number, scale = 1) => (
    <g transform={`translate(${hx}, ${hy}) scale(${scale})`}>
      <polygon points="0,-13 -11,0 0,13" fill={accentA} />
      <polygon points="0,-13 11,0 0,13" fill={accentB} />
      <polygon points="0,-13 -4,-3 0,-1 4,-3" fill="#E0F2FE" fillOpacity="0.85" />
      <polygon points="0,13 -4,3 0,1 4,3" fill="#CCFBF1" fillOpacity="0.65" />
    </g>
  );

  return (
    <div className={`relative select-none overflow-hidden ${className}`} aria-hidden="true">
      <svg viewBox="0 0 220 110" className="w-full h-full">
        {renderIsoPlatform()}

        {scene === 'profiles' && (
          <g>
            {renderIsoPerson(66, 54, accentA, '#C026D3', 'right')}
            {renderIsoPerson(154, 54, accentB, '#EA580C', 'left')}
            {/* Isometric bridge beam connecting both */}
            <polygon points="82,58 110,48 138,58 110,66" fill="#FDE047" fillOpacity="0.35" />
            {renderLowPolyHeart(110, 42, 1.1)}
          </g>
        )}

        {scene === 'sync' && (
          <g>
            {renderIsoPerson(74, 54, accentA, '#BE185D', 'right')}
            {renderIsoPerson(146, 54, accentB, '#D97706', 'left')}
            {/* Low-poly hands meeting in the center */}
            <polygon points="87,58 110,50 110,56 87,63" fill={accentA} />
            <polygon points="133,58 110,50 110,56 133,63" fill={accentB} />
            {renderLowPolyHeart(110, 32, 1.25)}
          </g>
        )}

        {scene === 'radar' && (
          <g>
            {renderIsoPerson(56, 56, accentA, '#9333EA', 'right')}
            {renderIsoPerson(164, 56, accentB, '#0284C7', 'left')}
            {/* Isometric low-poly radar pentagon in center */}
            <polygon
              points="110,18 134,34 125,62 95,62 86,34"
              fill={accentA}
              fillOpacity="0.22"
              stroke={accentA}
              strokeWidth="1.5"
            />
            <polygon
              points="110,24 128,40 118,58 98,54 92,36"
              fill={accentB}
              fillOpacity="0.35"
              stroke="#FDE047"
              strokeWidth="1.5"
            />
            {renderLowPolyHeart(110, 42, 0.65)}
          </g>
        )}

        {scene === 'waves' && (
          <g>
            {renderIsoPerson(54, 56, accentA, '#BE185D', 'right')}
            {renderIsoPerson(166, 56, accentB, '#EA580C', 'left')}
            {/* Low-poly geometric wave ribbons */}
            <polygon points="72,52 94,32 110,46 128,28 148,50 128,40 110,54 94,42" fill={accentA} />
            <polygon points="72,58 94,70 110,48 128,68 148,54 128,58 110,42 94,60" fill={accentB} />
            {renderLowPolyHeart(110, 24, 0.75)}
          </g>
        )}

        {scene === 'stories' && (
          <g>
            {/* Isometric vertical 9:16 monolith frame */}
            <polygon points="92,14 128,14 128,76 92,76" fill="#18181B" stroke={accentA} strokeWidth="2" />
            <polygon points="94,16 126,16 110,46" fill={accentA} fillOpacity="0.35" />
            {renderIsoPerson(64, 56, accentA, '#BE185D', 'right')}
            {renderIsoPerson(156, 56, accentB, '#EA580C', 'left')}
            {renderLowPolyHeart(110, 42, 0.9)}
          </g>
        )}

        {scene === 'ai-insight' && (
          <g>
            {renderIsoPerson(66, 56, accentA, '#7C3AED', 'right')}
            {renderIsoPerson(154, 56, accentB, '#2563EB', 'left')}
            {/* Floating isometric diamond crystal */}
            <polygon points="110,14 96,34 110,40" fill="#DDD6FE" />
            <polygon points="110,14 124,34 110,40" fill="#A855F7" />
            <polygon points="110,56 96,34 110,40" fill="#7C3AED" />
            <polygon points="110,56 124,34 110,40" fill="#4C1D95" />
          </g>
        )}

        {scene === 'ai-photo' && (
          <g>
            {renderIsoPerson(82, 56, accentA, '#BE185D', 'right')}
            {renderIsoPerson(138, 56, accentB, '#EA580C', 'left')}
            {/* Isometric camera frame corners */}
            <polygon points="50,18 66,18 66,22 54,22 54,32 50,32" fill="#FDE047" />
            <polygon points="170,18 154,18 154,22 166,22 166,32 170,32" fill="#FDE047" />
            {renderLowPolyHeart(110, 30, 0.95)}
          </g>
        )}

        {scene === 'conflict' && (
          <g>
            {renderIsoPerson(64, 56, accentA, '#BE185D', 'right')}
            {renderIsoPerson(156, 56, accentB, '#EA580C', 'left')}
            {/* Low-poly lightning bolt between them */}
            <polygon points="114,16 98,40 110,42 104,64 124,36 112,34" fill="#F59E0B" />
            {/* Calming heart shield */}
            {renderLowPolyHeart(110, 42, 0.7)}
          </g>
        )}

        {scene === 'pause' && (
          <g>
            {renderIsoPerson(64, 60, accentA, '#059669', 'right', true)}
            {renderIsoPerson(156, 60, accentB, '#0284C7', 'left', true)}
            {/* Isometric hourglass prism */}
            <polygon points="98,20 122,20 110,38" fill="#6EE7B7" />
            <polygon points="98,56 122,56 110,38" fill="#10B981" />
          </g>
        )}

        {scene === 'hug' && (
          <g>
            {/* Two low-poly figures embracing close in center */}
            {renderIsoPerson(95, 54, accentA, '#BE185D', 'right')}
            {renderIsoPerson(125, 54, accentB, '#EA580C', 'left')}
            <polygon points="95,52 125,52 110,64" fill="#FDE047" fillOpacity="0.6" />
            {renderLowPolyHeart(110, 22, 1.15)}
          </g>
        )}

        {scene === 'low-energy' && (
          <g>
            {renderIsoPerson(76, 60, accentA, '#7C3AED', 'right', true)}
            {renderIsoPerson(144, 60, accentB, '#059669', 'left', true)}
            {/* Isometric battery prism recharging with heart */}
            <polygon points="98,26 122,26 122,40 98,40" fill="#10B981" fillOpacity="0.35" stroke="#10B981" strokeWidth="1.5" />
            <polygon points="100,28 114,28 114,38 100,38" fill="#10B981" />
            {renderLowPolyHeart(110, 18, 0.65)}
          </g>
        )}

        {scene === 'money' && (
          <g>
            {renderIsoPerson(66, 56, accentA, '#BE185D', 'right')}
            {renderIsoPerson(154, 56, accentB, '#EA580C', 'left')}
            {/* Isometric balance scale & gold prism */}
            <polygon points="110,20 126,30 110,40 94,30" fill="#FDE047" />
            <polygon points="94,30 110,40 110,54 94,44" fill="#F59E0B" />
            <polygon points="126,30 110,40 110,54 126,44" fill="#B45309" />
          </g>
        )}

        {scene === 'mbti-test' && (
          <g>
            {renderIsoPerson(64, 56, accentA, '#9333EA', 'right')}
            {renderIsoPerson(156, 56, accentB, '#10B981', 'left')}
            {/* Isometric 4-quadrant MBTI prism cube in center */}
            <polygon points="110,18 128,28 110,38 92,28" fill="#FDE047" />
            <polygon points="92,28 110,38 110,58 92,48" fill={accentA} />
            <polygon points="128,28 110,38 110,58 128,48" fill={accentB} />
          </g>
        )}
      </svg>
    </div>
  );
};
