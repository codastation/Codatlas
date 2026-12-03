import React from 'react';
import { getMbti, GROUP_PALETTES } from '../data/mbtiData';

interface MbtiCharacterArtProps {
  code: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Reimagined 16 MBTI Archetype Characters in
 * FLAT GEOMETRIC VECTOR ILLUSTRATION STYLE with strong LOW-POLY facets & ISOMETRIC 3D PERSPECTIVE.
 */
export const MbtiCharacterArt: React.FC<MbtiCharacterArtProps> = ({
  code,
  size = 'md',
  className = '',
}) => {
  const upper = code.toUpperCase();
  const info = getMbti(upper);
  const palette = GROUP_PALETTES[info.group];

  const dims =
    size === 'sm'
      ? 'w-16 h-16'
      : size === 'lg'
      ? 'w-32 h-32'
      : 'w-24 h-24';

  const p1 = palette.primary;
  const p2 = palette.secondary;

  // Render isometric low-poly signature prop & crown per archetype
  const renderIsometricPropAndCrown = () => {
    switch (upper) {
      case 'INTJ': // Arquiteto: Isometric floating low-poly blueprint cube + angular crown
        return (
          <g>
            {/* Low-poly angular crown */}
            <polygon points="48,26 60,15 60,24" fill={p1} />
            <polygon points="72,26 60,15 60,24" fill={p2} />
            {/* Isometric floating cube on right */}
            <polygon points="94,40 106,33 118,40 106,47" fill="#E9D5FF" />
            <polygon points="94,40 106,47 106,61 94,54" fill={p1} />
            <polygon points="118,40 106,47 106,61 118,54" fill={p2} />
          </g>
        );
      case 'INTP': // Lógico: Isometric low-poly octahedron crystal + geometric visor
        return (
          <g>
            {/* Geometric low-poly visor */}
            <polygon points="46,42 60,40 60,46 46,47" fill="#F8FAFC" opacity="0.9" />
            <polygon points="74,42 60,40 60,46 74,47" fill="#CBD5E1" opacity="0.9" />
            {/* Floating isometric octahedron */}
            <polygon points="105,28 96,42 105,46" fill="#DDD6FE" />
            <polygon points="105,28 114,42 105,46" fill={p1} />
            <polygon points="105,58 96,42 105,46" fill={p2} />
            <polygon points="105,58 114,42 105,46" fill="#4C1D95" />
          </g>
        );
      case 'ENTJ': // Comandante: Sovereign low-poly gold diadem + isometric scepter prism
        return (
          <g>
            {/* Low-poly sovereign crown */}
            <polygon points="42,27 50,14 60,23" fill="#FDE047" />
            <polygon points="60,23 60,11 70,14 78,27" fill="#F59E0B" />
            <polygon points="50,14 60,11 60,23" fill="#FEF08A" />
            {/* Isometric command prism */}
            <polygon points="104,30 112,35 104,40 96,35" fill="#FEF08A" />
            <polygon points="96,35 104,40 104,68 96,63" fill="#F59E0B" />
            <polygon points="112,35 104,40 104,68 112,63" fill="#B45309" />
          </g>
        );
      case 'ENTP': // Inovador: Asymmetric low-poly lightning crest + isometric spark prism
        return (
          <g>
            {/* Low-poly electric crest */}
            <polygon points="44,25 58,12 62,24" fill="#FDE047" />
            <polygon points="62,24 75,14 73,27" fill={p1} />
            {/* Isometric lightning crystal */}
            <polygon points="106,24 96,42 105,44" fill="#FEF08A" />
            <polygon points="106,24 115,38 105,44" fill="#F59E0B" />
            <polygon points="105,44 98,60 114,42" fill={p1} />
          </g>
        );
      case 'INFJ': // Conselheiro: Isometric low-poly halo diamond + floating lantern prism
        return (
          <g>
            {/* Isometric diamond halo */}
            <polygon points="60,8 74,15 60,20 46,15" fill="#A7F3D0" opacity="0.85" />
            {/* Isometric lantern prism */}
            <polygon points="104,32 114,38 104,44 94,38" fill="#FEF08A" />
            <polygon points="94,38 104,44 104,58 94,52" fill={p1} />
            <polygon points="114,38 104,44 104,58 114,52" fill={p2} />
          </g>
        );
      case 'INFP': // Mediador: Low-poly origami butterfly + faceted flower crown
        return (
          <g>
            {/* Faceted flower crown */}
            <polygon points="46,24 54,16 60,23" fill="#F472B6" />
            <polygon points="60,23 66,16 74,24" fill="#FB7185" />
            {/* Low-poly origami butterfly */}
            <polygon points="104,42 93,31 97,46" fill="#F472B6" />
            <polygon points="104,42 115,31 111,46" fill={p1} />
            <polygon points="104,42 96,54 104,49" fill="#EC4899" />
            <polygon points="104,42 112,54 104,49" fill={p2} />
          </g>
        );
      case 'ENFJ': // Protagonista: Low-poly sunburst crown + isometric shield heart
        return (
          <g>
            {/* Low-poly sunburst rays */}
            <polygon points="44,24 52,13 60,22" fill="#FDE047" />
            <polygon points="60,22 60,10 68,13 76,24" fill="#F59E0B" />
            {/* Isometric compass shield */}
            <polygon points="96,38 104,33 112,38 104,56" fill="#2563EB" />
            <polygon points="104,33 112,38 104,56" fill="#0D9488" />
          </g>
        );
      case 'ENFP': // Ativista: Low-poly star polygons + vibrant faceted hair spikes
        return (
          <g>
            <polygon points="40,26 52,13 60,23" fill="#38BDF8" />
            <polygon points="60,23 70,12 80,26" fill={p1} />
            {/* Low-poly isometric star */}
            <polygon points="105,28 112,39 105,43 98,39" fill="#FEF08A" />
            <polygon points="98,39 105,43 105,55 95,48" fill="#F59E0B" />
            <polygon points="112,39 105,43 105,55 115,48" fill="#2563EB" />
          </g>
        );
      case 'ISTJ': // Logístico: Crisp isometric pillar + low-poly visor cap
        return (
          <g>
            <polygon points="44,25 60,18 76,25 60,29" fill={p1} />
            {/* Isometric pillar */}
            <polygon points="104,30 113,35 104,40 95,35" fill="#BAE6FD" />
            <polygon points="95,35 104,40 104,66 95,61" fill={p1} />
            <polygon points="113,35 104,40 104,66 113,61" fill="#1D4ED8" />
          </g>
        );
      case 'ISFJ': // Defensor: Isometric hexagonal guardian shield + warm low-poly hood
        return (
          <g>
            {/* Isometric guardian shield */}
            <polygon points="104,30 114,36 114,50 104,58 104,44" fill={p2} />
            <polygon points="104,30 94,36 94,50 104,58 104,44" fill={p1} />
            <polygon points="104,35 110,39 104,52 98,39" fill="#E0F2FE" />
          </g>
        );
      case 'ESTJ': // Executivo: Isometric trophy/compass block + angular crest
        return (
          <g>
            <polygon points="46,24 60,15 74,24" fill={p1} />
            <polygon points="104,32 114,38 104,44 94,38" fill="#93C5FD" />
            <polygon points="94,38 104,44 104,60 94,54" fill={p1} />
            <polygon points="114,38 104,44 104,60 114,54" fill="#1E3A8A" />
          </g>
        );
      case 'ESFJ': // Cônsul: Dual connected isometric heart prisms
        return (
          <g>
            <polygon points="98,35 105,30 112,35 105,49" fill="#FB7185" />
            <polygon points="105,30 112,35 105,49" fill="#E11D48" />
            <polygon points="92,47 98,43 104,47 98,58" fill="#FDE047" />
          </g>
        );
      case 'ISTP': // Virtuoso: Isometric low-poly gear prism + angular goggles
        return (
          <g>
            <polygon points="45,41 59,40 59,46 45,46" fill="#FDE68A" />
            <polygon points="75,41 61,40 61,46 75,46" fill="#F59E0B" />
            {/* Isometric hexagonal gear block */}
            <polygon points="104,32 114,38 104,44 94,38" fill="#FDE68A" />
            <polygon points="94,38 104,44 104,56 94,50" fill={p1} />
            <polygon points="114,38 104,44 104,56 114,50" fill="#B45309" />
          </g>
        );
      case 'ISFP': // Aventureiro: Low-poly beret + faceted color prism
        return (
          <g>
            <polygon points="40,26 58,15 76,23 60,28" fill={p2} />
            <polygon points="104,29 95,45 104,49" fill="#F472B6" />
            <polygon points="104,29 113,45 104,49" fill="#FBBF24" />
            <polygon points="95,45 113,45 104,60" fill="#34D399" />
          </g>
        );
      case 'ESTP': // Empresário: Low-poly aerodynamic shades + isometric bolt prism
        return (
          <g>
            <polygon points="45,41 60,43 75,41 71,47 49,47" fill="#18181B" />
            <polygon points="106,26 95,43 104,45" fill="#FEF08A" />
            <polygon points="106,26 115,43 104,45" fill="#F97316" />
            <polygon points="95,43 115,43 102,61" fill="#E11D48" />
          </g>
        );
      case 'ESFP': // Animador: Low-poly star crown + faceted gem
      default:
        return (
          <g>
            <polygon points="44,24 54,13 60,22 66,13 76,24" fill="#FBBF24" />
            <polygon points="104,30 114,40 104,50 94,40" fill="#FB7185" />
            <polygon points="104,30 114,40 104,50" fill="#E11D48" />
          </g>
        );
    }
  };

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${dims} ${className}`}
      title={`${info.code} — ${info.name} (Low-Poly Isometric)`}
    >
      <svg
        viewBox="0 0 120 120"
        className="w-full h-full overflow-visible"
        aria-label={`Personagem Low-Poly Isométrico ${info.code} ${info.name}`}
      >
        <defs>
          <linearGradient id={`iso-bg-${upper}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={p1} stopOpacity="0.25" />
            <stop offset="100%" stopColor={p2} stopOpacity="0.08" />
          </linearGradient>
        </defs>

        {/* Isometric Background Hexagonal Tile */}
        <polygon
          points="60,6 108,33 108,87 60,114 12,87 12,33"
          fill={`url(#iso-bg-${upper})`}
          stroke={p1}
          strokeOpacity="0.35"
          strokeWidth="1.5"
        />

        {/* Isometric Grid Lines inside Hex */}
        <line x1="60" y1="6" x2="60" y2="114" stroke={p1} strokeOpacity="0.14" strokeWidth="1" />
        <line x1="12" y1="33" x2="108" y2="87" stroke={p1} strokeOpacity="0.14" strokeWidth="1" />
        <line x1="108" y1="33" x2="12" y2="87" stroke={p1} strokeOpacity="0.14" strokeWidth="1" />

        {/* ISOMETRIC 3D LOW-POLY PEDESTAL BASE */}
        {/* Top diamond plane */}
        <polygon points="60,84 96,96 60,108 24,96" fill={p1} fillOpacity="0.32" />
        {/* Left front facet */}
        <polygon points="24,96 60,108 60,115 24,103" fill={p1} fillOpacity="0.65" />
        {/* Right front facet */}
        <polygon points="96,96 60,108 60,115 96,103" fill={p2} fillOpacity="0.85" />

        {/* LOW-POLY ISOMETRIC TORSO (Multi-Faceted Geometric Prism) */}
        {/* Left shoulder & chest facet (Lightest) */}
        <polygon points="60,58 34,68 40,96 60,102" fill={p1} />
        {/* Right shoulder & chest facet (Shadowed) */}
        <polygon points="60,58 86,68 80,96 60,102" fill={p2} />
        {/* Center geometric tie / core facet */}
        <polygon points="60,58 50,74 60,98 70,74" fill="#FFFFFF" fillOpacity="0.22" />
        {/* Collar left & right low-poly triangles */}
        <polygon points="48,56 60,64 60,56" fill="#F8FAFC" fillOpacity="0.85" />
        <polygon points="72,56 60,64 60,56" fill="#CBD5E1" fillOpacity="0.85" />

        {/* LOW-POLY ISOMETRIC COMPASS EMBLEM ON CHEST */}
        <polygon points="60,67 52,75 60,83" fill="#2563EB" />
        <polygon points="60,67 68,75 60,83" fill="#0D9488" />
        <polygon points="60,71 56,75 60,79 64,75" fill="#E0F2FE" />

        {/* LOW-POLY FACETED HEAD (Isometric Octagonal Prism) */}
        {/* Neck facet */}
        <polygon points="53,52 67,52 64,60 56,60" fill="#FDBA74" />
        {/* Left cheek & temple facet (Light warm skin) */}
        <polygon points="60,26 42,34 44,51 60,57" fill="#FFEDD5" />
        {/* Right cheek & jaw facet (Mid warm skin) */}
        <polygon points="60,26 78,34 76,51 60,57" fill="#FDBA74" />
        {/* Lower chin triangles */}
        <polygon points="44,51 60,57 60,49" fill="#FED7AA" />
        <polygon points="76,51 60,57 60,49" fill="#FB923C" fillOpacity="0.45" />

        {/* LOW-POLY HAIR / HELMET CROWN FACETS */}
        <polygon points="60,18 40,28 42,36 60,29" fill={p1} />
        <polygon points="60,18 80,28 78,36 60,29" fill={p2} />
        <polygon points="48,21 60,15 72,21 60,27" fill={p1} />

        {/* FACETED GEOMETRIC EYES & EXPRESSION */}
        <polygon points="48,41 55,40 54,44 49,44" fill="#18181B" />
        <polygon points="72,41 65,40 66,44 71,44" fill="#18181B" />
        {/* Crisp eye highlight triangles */}
        <polygon points="50,41 53,41 51,43" fill="#FFFFFF" />
        <polygon points="67,41 70,41 68,43" fill="#FFFFFF" />
        {/* Geometric smile */}
        <polygon points="55,49 60,52 65,49 60,50.5" fill="#E11D48" />

        {/* ISOMETRIC FLOATING LOW-POLY COMPASS CRYSTAL (Left side) */}
        <g>
          <polygon points="22,31 14,41 22,51" fill="#2563EB" />
          <polygon points="22,31 30,41 22,51" fill="#0D9488" />
          <polygon points="22,31 14,41 22,38" fill="#DBEAFE" opacity="0.75" />
        </g>

        {/* ARCHETYPE-SPECIFIC ISOMETRIC LOW-POLY PROP & CROWN */}
        {renderIsometricPropAndCrown()}
      </svg>
    </div>
  );
};
