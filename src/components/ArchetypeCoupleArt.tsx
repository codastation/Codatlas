import React from 'react';
import { motion } from 'framer-motion';
import type { PartnerMeta, SyncScoreTier } from '../data/mbtiData';

interface ArchetypeCoupleArtProps {
  metaA: PartnerMeta;
  metaB: PartnerMeta;
  archetype: string;
  scoreTier: SyncScoreTier;
  className?: string;
}

type OutfitTheme =
  | 'caos-profundidade'
  | 'arquitetos'
  | 'estrategia-porto'
  | 'laboratorio'
  | 'telepatia'
  | 'raizes-poesia'
  | 'chama-afeto'
  | 'fortaleza'
  | 'ancora-vento'
  | 'combustao'
  | 'espelho'
  | 'singular';

function resolveOutfitTheme(archetype: string): { theme: OutfitTheme; label: string } {
  const low = archetype.toLowerCase();
  if (low.includes('espelho')) return { theme: 'espelho', label: 'Traje Espelhado' };
  if (low.includes('caos criativo')) return { theme: 'caos-profundidade', label: 'Sobretudo Criativo & Manto Místico' };
  if (low.includes('arquitetos')) return { theme: 'arquitetos', label: 'Jaleco Geométrico & Visor' };
  if (low.includes('estratégia') || low.includes('porto seguro')) {
    return { theme: 'estrategia-porto', label: 'Casaco Tático & Colete Farol' };
  }
  if (low.includes('laboratório') || low.includes('voltagem')) {
    return { theme: 'laboratorio', label: 'Jaleco + Óculos & Jaqueta Elétrica' };
  }
  if (low.includes('telepatia')) return { theme: 'telepatia', label: 'Túnicas Astrais & Aura' };
  if (low.includes('raízes') || low.includes('poesia')) {
    return { theme: 'raizes-poesia', label: 'Cardigã Botânico & Boina Poética' };
  }
  if (low.includes('chama livre')) return { theme: 'chama-afeto', label: 'Túnica Solar & Jaqueta Festival' };
  if (low.includes('fortaleza')) return { theme: 'fortaleza', label: 'Armadura Guardiã & Escudo' };
  if (low.includes('âncora') || low.includes('vento')) {
    return { theme: 'ancora-vento', label: 'Casaco Capitão & Cachecol Aviador' };
  }
  if (low.includes('combustão')) return { theme: 'combustao', label: 'Jaquetas Moto & Chamas' };
  return { theme: 'singular', label: 'Estilo Studio Duplo' };
}

export const ArchetypeCoupleArt: React.FC<ArchetypeCoupleArtProps> = ({
  metaA,
  metaB,
  archetype,
  scoreTier,
  className = 'w-full',
}) => {
  const { theme, label: outfitLabel } = resolveOutfitTheme(archetype);
  const colA1 = metaA.palette.primary;
  const colA2 = metaA.palette.secondary;
  const colB1 = metaB.palette.primary;
  const colB2 = metaB.palette.secondary;

  const tierMoodLabel =
    scoreTier === 'alta'
      ? 'Pose: Conexão em Alta · Emoção: Radiante'
      : scoreTier === 'media'
      ? 'Pose: Hesitação & Tensão · Emoção: Alerta'
      : 'Pose: Recuo Defensivo · Emoção: Sobrecarga';

  // Character anchor positions & body lean based on scoreTier
  const leftX = scoreTier === 'alta' ? 112 : scoreTier === 'media' ? 98 : 84;
  const rightX = scoreTier === 'alta' ? 208 : scoreTier === 'media' ? 222 : 236;
  const leanA = scoreTier === 'alta' ? 6 : scoreTier === 'media' ? 2 : -10;
  const leanB = scoreTier === 'alta' ? -6 : scoreTier === 'media' ? 4 : 10;

  // Helper to render expressive face for A or B
  const renderFace = (side: 'A' | 'B') => {
    const dir = side === 'A' ? 1 : -1;
    // When baixa, characters look slightly outward/away
    const gazeShift = scoreTier === 'baixa' ? -dir * 3 : dir * 2;

    return (
      <g>
        {/* Cheeks */}
        {scoreTier === 'alta' && (
          <>
            <ellipse cx={-10 + gazeShift * 0.4} cy={-2} rx="4" ry="2.2" fill="#FB7185" fillOpacity="0.45" />
            <ellipse cx={10 + gazeShift * 0.4} cy={-2} rx="4" ry="2.2" fill="#FB7185" fillOpacity="0.45" />
          </>
        )}

        {/* Eyes & Brows */}
        {scoreTier === 'alta' && (
          <>
            {/* Happy curved crescent eyes */}
            <path
              d={`M ${-9 + gazeShift} -7 Q ${-6 + gazeShift} -12 ${-3 + gazeShift} -7`}
              fill="none"
              stroke="#18181B"
              strokeWidth="2.3"
              strokeLinecap="round"
            />
            <path
              d={`M ${3 + gazeShift} -7 Q ${6 + gazeShift} -12 ${9 + gazeShift} -7`}
              fill="none"
              stroke="#18181B"
              strokeWidth="2.3"
              strokeLinecap="round"
            />
            {/* Happy brows */}
            <path d={`M ${-10 + gazeShift} -14 Q ${-6 + gazeShift} -16 ${-2 + gazeShift} -14`} fill="none" stroke="#18181B" strokeWidth="1.6" strokeLinecap="round" />
            <path d={`M ${2 + gazeShift} -14 Q ${6 + gazeShift} -16 ${10 + gazeShift} -14`} fill="none" stroke="#18181B" strokeWidth="1.6" strokeLinecap="round" />
            {/* Radiant smile */}
            <path
              d={`M ${-5 + gazeShift} 0 Q ${gazeShift} 6 ${5 + gazeShift} 0`}
              fill="none"
              stroke="#18181B"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </>
        )}

        {scoreTier === 'media' && (
          <>
            {/* Tense eyes */}
            <circle cx={-6 + gazeShift} cy={-8} r="2.2" fill="#18181B" />
            <circle cx={6 + gazeShift} cy={-8} r="2.2" fill="#18181B" />
            {/* Furrowed asymmetrical brows */}
            <path d={`M ${-10 + gazeShift} -13 L ${-2 + gazeShift} -11.5`} stroke="#18181B" strokeWidth="1.8" strokeLinecap="round" />
            <path d={`M ${2 + gazeShift} -11.5 L ${10 + gazeShift} -14`} stroke="#18181B" strokeWidth="1.8" strokeLinecap="round" />
            {/* Wavy uncertain mouth */}
            <path
              d={`M ${-5 + gazeShift} 1 Q ${-2 + gazeShift} -1 ${gazeShift} 1 Q ${2 + gazeShift} 3 ${5 + gazeShift} 1`}
              fill="none"
              stroke="#18181B"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {/* Sweat drop on right temple */}
            <path
              d={`M ${14 * dir} -16 Q ${17 * dir} -11 ${14 * dir} -9 Q ${11 * dir} -11 ${14 * dir} -16 Z`}
              fill="#38BDF8"
            />
          </>
        )}

        {scoreTier === 'baixa' && (
          <>
            {/* Stressed / hurt eyes */}
            <circle cx={-6 + gazeShift} cy={-8} r="2.1" fill="#18181B" />
            <circle cx={6 + gazeShift} cy={-8} r="2.1" fill="#18181B" />
            {/* Sharp angry/hurt angled brows */}
            <path d={`M ${-10 + gazeShift} -14 L ${-2 + gazeShift} -10.5`} stroke="#18181B" strokeWidth="2.1" strokeLinecap="round" />
            <path d={`M ${10 + gazeShift} -14 L ${2 + gazeShift} -10.5`} stroke="#18181B" strokeWidth="2.1" strokeLinecap="round" />
            {/* Inverted frown */}
            <path
              d={`M ${-5 + gazeShift} 3 Q ${gazeShift} -2 ${5 + gazeShift} 3`}
              fill="none"
              stroke="#18181B"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </>
        )}

        {/* Archetype eyewear accessories */}
        {(theme === 'arquitetos' || theme === 'laboratorio' || theme === 'combustao') && (
          <g>
            {theme === 'arquitetos' && (
              <>
                <rect x={-12 + gazeShift * 0.5} y={-12} width="10" height="7" rx="2" fill="#38BDF8" fillOpacity="0.22" stroke="#18181B" strokeWidth="1.5" />
                <rect x={2 + gazeShift * 0.5} y={-12} width="10" height="7" rx="2" fill="#38BDF8" fillOpacity="0.22" stroke="#18181B" strokeWidth="1.5" />
                <line x1={-2 + gazeShift * 0.5} y1={-9} x2={2 + gazeShift * 0.5} y2={-9} stroke="#18181B" strokeWidth="1.5" />
              </>
            )}
            {theme === 'laboratorio' && side === 'A' && (
              /* Lab goggles pushed onto forehead */
              <g transform="translate(0, -19)">
                <rect x="-13" y="-4" width="11" height="7" rx="3" fill="#BAE6FD" stroke="#0F172A" strokeWidth="1.5" />
                <rect x="2" y="-4" width="11" height="7" rx="3" fill="#BAE6FD" stroke="#0F172A" strokeWidth="1.5" />
                <line x1="-2" y1="-1" x2="2" y2="-1" stroke="#0F172A" strokeWidth="1.5" />
              </g>
            )}
            {theme === 'combustao' && side === 'B' && (
              /* Cool visor shades */
              <path
                d="M -13 -11 L 13 -11 L 10 -4 L 2 -4 L 0 -7 L -2 -4 L -10 -4 Z"
                fill="#0F172A"
                fillOpacity="0.82"
                stroke="#FBBF24"
                strokeWidth="1.2"
              />
            )}
          </g>
        )}
      </g>
    );
  };

  // Helper to render Archetype Headgear / Hair
  const renderHairAndHat = (side: 'A' | 'B', primary: string, secondary: string) => {
    const isB = side === 'B';
    return (
      <g>
        {/* Base Hair Silhouette */}
        {side === 'A' ? (
          <path
            d="M -20 -12 C -21 -29, -8 -35, 2 -33 C 14 -33, 22 -24, 20 -10 C 14 -17, 6 -20, -2 -18 C -10 -16, -15 -15, -20 -12 Z"
            fill={primary}
          />
        ) : (
          <path
            d="M -21 -8 C -22 -27, -10 -35, 0 -35 C 12 -35, 22 -26, 21 -6 C 18 -14, 10 -19, 0 -19 C -10 -19, -17 -14, -21 -8 Z"
            fill={primary}
          />
        )}
        {/* Hair highlight */}
        <path d="M -10 -27 Q 0 -32 10 -26" fill="none" stroke={secondary} strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />

        {/* Archetype Hats & Crowns */}
        {theme === 'raizes-poesia' && isB && (
          <g transform="translate(3, -29) rotate(12)">
            <ellipse cx="0" cy="0" rx="19" ry="7" fill={secondary} />
            <circle cx="2" cy="-7" r="2.5" fill={primary} />
          </g>
        )}
        {theme === 'ancora-vento' && !isB && (
          <g transform="translate(0, -30)">
            <path d="M -16 2 L -12 -9 L 12 -9 L 16 2 Z" fill="#1E293B" />
            <rect x="-17" y="0" width="34" height="4" rx="2" fill="#FBBF24" />
            <circle cx="0" cy="-4" r="2.5" fill="#FBBF24" />
          </g>
        )}
        {theme === 'fortaleza' && (
          <g transform="translate(0, -34)">
            <polygon points="-10,4 -6,-5 0,1 6,-5 10,4" fill="#FBBF24" stroke="#92400E" strokeWidth="1" />
          </g>
        )}
        {theme === 'telepatia' && (
          <ellipse
            cx="0"
            cy="-34"
            rx="15"
            ry="3.5"
            fill="none"
            stroke={secondary}
            strokeWidth="2"
            opacity="0.85"
          />
        )}
      </g>
    );
  };

  // Helper to render Archetype Outfit Torso
  const renderOutfit = (side: 'A' | 'B', primary: string, secondary: string) => {
    const isB = side === 'B';
    return (
      <g>
        {/* Base Torso */}
        <path
          d="M -20 12 C -22 22, -21 48, -17 60 L 17 60 C 21 48, 22 22, 20 12 C 13 6, -13 6, -20 12 Z"
          fill={theme === 'laboratorio' && !isB ? '#F8FAFC' : primary}
          stroke={theme === 'laboratorio' && !isB ? '#CBD5E1' : 'none'}
          strokeWidth="1.2"
        />

        {/* Archetype Clothing Details */}
        {theme === 'caos-profundidade' && !isB && (
          <>
            {/* Avant-garde open lapel + lightning tie */}
            <polygon points="-12,10 0,32 -16,58 -19,20" fill={secondary} />
            <polygon points="12,10 0,32 16,58 19,20" fill={secondary} />
            <polygon points="0,14 4,28 0,30 3,42 -4,26 0,24" fill="#FDE047" />
          </>
        )}

        {theme === 'caos-profundidade' && isB && (
          <>
            {/* Flowing mystical shawl + star crystal brooch */}
            <path d="M -22 14 Q 0 34 22 14 L 18 42 Q 0 50 -18 42 Z" fill={secondary} fillOpacity="0.9" />
            <polygon points="0,20 5,26 0,33 -5,26" fill="#FDE047" />
          </>
        )}

        {theme === 'arquitetos' && (
          <>
            {/* Geometric blazer V-collar + blueprint grid */}
            <polygon points="-10,10 0,34 10,10" fill="#0F172A" fillOpacity="0.35" />
            <line x1="-11" y1="36" x2="11" y2="36" stroke="#38BDF8" strokeWidth="1.5" strokeDasharray="3 2" />
            <line x1="0" y1="28" x2="0" y2="54" stroke="#38BDF8" strokeWidth="1.2" opacity="0.7" />
          </>
        )}

        {theme === 'estrategia-porto' && (
          <>
            {!isB ? (
              <>
                {/* Double-breasted commander coat */}
                <rect x="-4" y="12" width="8" height="46" fill={secondary} opacity="0.85" />
                <circle cx="-6" cy="24" r="2" fill="#FDE047" />
                <circle cx="6" cy="24" r="2" fill="#FDE047" />
                <circle cx="-6" cy="36" r="2" fill="#FDE047" />
                <circle cx="6" cy="36" r="2" fill="#FDE047" />
              </>
            ) : (
              <>
                {/* Sentry cape collar & glowing beacon badge */}
                <path d="M -21 12 Q 0 28 21 12 L 16 26 Q 0 36 -16 26 Z" fill={secondary} />
                <circle cx="0" cy="38" r="5" fill="#FDE047" />
              </>
            )}
          </>
        )}

        {theme === 'laboratorio' && (
          <>
            {!isB ? (
              <>
                {/* Lab coat lapels + inner teal shirt */}
                <polygon points="-7,10 0,36 7,10" fill={primary} />
                <line x1="0" y1="36" x2="0" y2="58" stroke="#94A3B8" strokeWidth="1.4" />
                <rect x="6" y="30" width="8" height="9" rx="1.5" fill={secondary} fillOpacity="0.35" />
              </>
            ) : (
              <>
                {/* Electric bomber jacket stripe */}
                <rect x="-4" y="10" width="8" height="48" fill="#18181B" fillOpacity="0.45" />
                <path d="M -18 28 L 18 28" stroke="#FDE047" strokeWidth="3" />
              </>
            )}
          </>
        )}

        {theme === 'telepatia' && (
          <>
            <path d="M -16 12 Q 0 26 16 12" fill="none" stroke="#FDE047" strokeWidth="2" />
            <circle cx="0" cy="32" r="6" fill={secondary} fillOpacity="0.55" stroke="#FDE047" strokeWidth="1.2" />
          </>
        )}

        {theme === 'raizes-poesia' && (
          <>
            {!isB ? (
              /* Cozy cardigan V-neck + buttons */
              <>
                <polygon points="-8,10 0,32 8,10" fill="#FEF3C7" />
                <circle cx="0" cy="38" r="2" fill="#FDE68A" />
                <circle cx="0" cy="48" r="2" fill="#FDE68A" />
              </>
            ) : (
              /* Poet scarf tail */
              <>
                <rect x="-15" y="10" width="30" height="8" rx="4" fill={secondary} />
                <path d="M 4 16 L 13 46 L 4 48 L -2 18 Z" fill={secondary} />
              </>
            )}
          </>
        )}

        {(theme === 'chama-afeto' || theme === 'singular') && (
          <>
            <path d="M -12 11 Q 0 23 12 11" fill="none" stroke={secondary} strokeWidth="3" strokeLinecap="round" />
            <circle cx="0" cy="30" r="4.5" fill="#FDE047" fillOpacity="0.9" />
          </>
        )}

        {theme === 'fortaleza' && (
          <>
            {/* Pauldrons + shield emblem */}
            <ellipse cx="-18" cy="14" rx="7" ry="5" fill={secondary} />
            <ellipse cx="18" cy="14" rx="7" ry="5" fill={secondary} />
            <path d="M -7 24 L 7 24 L 6 38 L 0 44 L -6 38 Z" fill="#FDE047" />
          </>
        )}

        {theme === 'ancora-vento' && (
          <>
            {!isB ? (
              <>
                <rect x="-14" y="12" width="28" height="4" fill="#FDE047" />
                <circle cx="0" cy="32" r="5" fill="none" stroke="#FDE047" strokeWidth="2" />
                <line x1="0" y1="25" x2="0" y2="39" stroke="#FDE047" strokeWidth="2" />
              </>
            ) : (
              /* Flowing aviator wind scarf */
              <path d="M -16 12 Q 0 22 18 14 Q 34 10 38 20 Q 24 26 8 22 Z" fill={secondary} />
            )}
          </>
        )}

        {theme === 'combustao' && (
          <>
            {/* Moto jacket diagonal zipper & flame badge */}
            <line x1="-10" y1="12" x2="8" y2="54" stroke="#FDE047" strokeWidth="2.2" />
            <path d="M -9 34 Q -6 25 -2 32 Q 1 26 3 34 Q -3 40 -9 34 Z" fill="#F97316" />
          </>
        )}

        {theme === 'espelho' && (
          <>
            <polygon points="-14,10 0,34 14,10" fill={secondary} fillOpacity="0.85" />
            <polygon points="0,34 -7,48 0,56 7,48" fill="#FFFFFF" fillOpacity="0.3" />
          </>
        )}
      </g>
    );
  };

  // Dynamic Arms Pose based on scoreTier
  const renderArms = (side: 'A' | 'B', primary: string) => {
    const isA = side === 'A';
    const dir = isA ? 1 : -1;

    if (scoreTier === 'alta') {
      // Reaching joyfully toward center / celebrating together
      return (
        <g>
          {/* Outer raised arm */}
          <path
            d={`M ${-18 * dir} 16 Q ${-30 * dir} 2 ${-24 * dir} -10`}
            fill="none"
            stroke={primary}
            strokeWidth="7.5"
            strokeLinecap="round"
          />
          <circle cx={-24 * dir} cy={-11} r="4.2" fill="#FED7AA" />
          {/* Inner arm reaching out toward partner */}
          <path
            d={`M ${17 * dir} 18 Q ${32 * dir} 26 ${44 * dir} 20`}
            fill="none"
            stroke={primary}
            strokeWidth="7.5"
            strokeLinecap="round"
          />
          <circle cx={45 * dir} cy={20} r="4.2" fill="#FED7AA" />
        </g>
      );
    }

    if (scoreTier === 'media') {
      // Asymmetric hesitant stance: A reaches cautiously, B holds hand on chin/chest guardedly
      if (isA) {
        return (
          <g>
            <path d="M -17 18 Q -24 34 -18 48" fill="none" stroke={primary} strokeWidth="7.2" strokeLinecap="round" />
            <circle cx="-18" cy="49" r="4" fill="#FED7AA" />
            <path d="M 17 18 Q 30 22 38 14" fill="none" stroke={primary} strokeWidth="7.2" strokeLinecap="round" />
            <circle cx="39" cy="13" r="4" fill="#FED7AA" />
          </g>
        );
      }
      return (
        <g>
          <path d="M 17 18 Q 25 34 18 48" fill="none" stroke={primary} strokeWidth="7.2" strokeLinecap="round" />
          <circle cx="18" cy="49" r="4" fill="#FED7AA" />
          {/* Guarded hand raised near chest/chin */}
          <path d="M -17 18 Q -26 24 -12 8" fill="none" stroke={primary} strokeWidth="7.2" strokeLinecap="round" />
          <circle cx="-11" cy="7" r="4" fill="#FED7AA" />
        </g>
      );
    }

    // Baixa: crossed / defensive barrier arms
    return (
      <g>
        <path
          d={`M ${-18 * dir} 18 Q ${-6 * dir} 34 ${10 * dir} 32`}
          fill="none"
          stroke={primary}
          strokeWidth="7.2"
          strokeLinecap="round"
        />
        <path
          d={`M ${17 * dir} 18 Q ${4 * dir} 36 ${-10 * dir} 34`}
          fill="none"
          stroke={primary}
          strokeWidth="7.2"
          strokeLinecap="round"
        />
        <circle cx={10 * dir} cy={32} r="3.8" fill="#FED7AA" />
        <circle cx={-10 * dir} cy={34} r="3.8" fill="#FED7AA" />
      </g>
    );
  };

  // Archetype Floating Prop + Tier Emotional FX in center
  const renderCenterFx = () => {
    if (scoreTier === 'alta') {
      return (
        <g>
          {/* Warm glowing aura behind joined hands */}
          <motion.circle
            cx="160"
            cy="88"
            r="24"
            fill="#10B981"
            fillOpacity="0.16"
            animate={{ scale: [0.95, 1.12, 0.95] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          />
          {/* Floating Human Atlas Compass Star Emblem */}
          <motion.g
            animate={{ y: [-2, 3, -2] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <circle cx="160" cy="48" r="16" fill="#2563EB" fillOpacity="0.16" stroke="#38BDF8" strokeOpacity="0.55" strokeWidth="1.4" />
            <polygon
              points="160,30 164.5,43.5 178,48 164.5,52.5 160,66 155.5,52.5 142,48 155.5,43.5"
              fill="#2563EB"
            />
            <polygon points="160,30 164.5,43.5 160,48 155.5,43.5" fill="#38BDF8" />
            <polygon points="160,66 164.5,52.5 160,48 155.5,52.5" fill="#0D9488" />
            <circle cx="160" cy="48" r="3.4" fill="#FBBF24" />
            {/* Sparkles */}
            <polygon points="128,34 131,40 137,43 131,46 128,52 125,46 119,43 125,40" fill="#FBBF24" />
            <polygon points="192,30 194,35 199,37 194,39 192,44 190,39 185,37 190,35" fill="#34D399" />
          </motion.g>
        </g>
      );
    }

    if (scoreTier === 'media') {
      return (
        <g>
          <motion.g
            animate={{ opacity: [0.65, 1, 0.65] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          >
            {/* Crossed wavy friction lines + warning triangle */}
            <path d="M 142 74 Q 151 66 160 74 Q 169 82 178 74" fill="none" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M 144 84 Q 152 92 160 84 Q 168 76 176 84" fill="none" stroke="#EA580C" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="4 3" />
            <polygon points="160,28 174,52 146,52" fill="#F59E0B" fillOpacity="0.24" stroke="#F59E0B" strokeWidth="2" />
            <line x1="160" y1="36" x2="160" y2="44" stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="160" cy="48" r="1.4" fill="#F59E0B" />
          </motion.g>
        </g>
      );
    }

    // Baixa: Jagged crimson fracture & lightning sparks
    return (
      <g>
        <motion.g
          animate={{ x: [-1.5, 1.5, -1.5] }}
          transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
        >
          <polygon points="164,26 148,54 160,56 152,86 174,50 162,48" fill="#EF4444" />
          <line x1="160" y1="90" x2="160" y2="128" stroke="#EF4444" strokeWidth="2.5" strokeDasharray="5 4" />
          {/* Cracked shield / fracture */}
          <path d="M 138 66 L 147 72 L 141 80" fill="none" stroke="#FCA5A5" strokeWidth="2" strokeLinecap="round" />
          <path d="M 182 66 L 173 72 L 179 80" fill="none" stroke="#FCA5A5" strokeWidth="2" strokeLinecap="round" />
        </motion.g>
      </g>
    );
  };

  const renderCharacter = (
    side: 'A' | 'B',
    cx: number,
    leanDeg: number,
    primary: string,
    secondary: string,
    code: string,
    name: string
  ) => (
    <motion.g
      transform={`translate(${cx}, 68) rotate(${leanDeg})`}
      animate={{ y: scoreTier === 'alta' ? [0, -3, 0] : scoreTier === 'media' ? [0, -1, 0] : [0, 1, 0] }}
      transition={{ duration: side === 'A' ? 3 : 3.4, repeat: Infinity, ease: 'easeInOut' }}
    >
      {/* Legs */}
      <rect x="-12" y="56" width="8" height="22" rx="4" fill="#1E293B" />
      <rect x="4" y="56" width="8" height="22" rx="4" fill="#1E293B" />
      <ellipse cx="-8" cy="79" rx="7" ry="3.5" fill={secondary} />
      <ellipse cx="8" cy="79" rx="7" ry="3.5" fill={secondary} />

      {/* Outfit Torso */}
      {renderOutfit(side, primary, secondary)}

      {/* Dynamic Pose Arms */}
      {renderArms(side, primary)}

      {/* Head */}
      <g transform="translate(0, -10)">
        <circle cx="0" cy="-6" r="20" fill="#FED7AA" />
        <path d="M -18 -2 A 20 20 0 0 0 18 -2 A 20 18 0 0 1 -18 -2 Z" fill="#FDBA74" fillOpacity="0.45" />
        {renderHairAndHat(side, primary, secondary)}
        {renderFace(side)}
      </g>

      {/* Name + MBTI mini tag beneath foot */}
      <g transform="translate(0, 96)">
        <rect x="-34" y="-9" width="68" height="17" rx="8.5" fill={primary} fillOpacity="0.18" stroke={primary} strokeOpacity="0.5" strokeWidth="1" />
        <text x="0" y="3" textAnchor="middle" fill="var(--svg-ink)" fontSize="9.5" fontWeight="800">
          {name.slice(0, 7)} · {code}
        </text>
      </g>
    </motion.g>
  );

  const stageBgGradient =
    scoreTier === 'alta'
      ? 'from-emerald-500/12 via-teal-500/8 to-amber-500/12 border-emerald-500/30'
      : scoreTier === 'media'
      ? 'from-amber-500/14 via-orange-500/10 to-rose-500/12 border-amber-500/35'
      : 'from-rose-600/16 via-red-600/12 to-orange-600/10 border-red-500/40';

  return (
    <div
      className={`rounded-3xl border bg-gradient-to-br ${stageBgGradient} p-3 sm:p-4 flex flex-col justify-between gap-2 ${className}`}
    >
      <div className="flex items-center justify-between gap-2 px-1">
        <span className="text-[10px] sm:text-[11px] font-mono-tabular font-bold text-[var(--ink-secondary)] truncate">
          {outfitLabel}
        </span>
        <span
          className={`text-[10px] font-mono-tabular font-extrabold uppercase tracking-wider shrink-0 ${
            scoreTier === 'alta'
              ? 'text-emerald-600 dark:text-emerald-400'
              : scoreTier === 'media'
              ? 'text-amber-600 dark:text-amber-400'
              : 'text-red-600 dark:text-red-400'
          }`}
        >
          {scoreTier === 'alta' ? 'Sintonia Viva' : scoreTier === 'media' ? 'Equilíbrio Tenso' : 'Choque Ativo'}
        </span>
      </div>

      <svg
        viewBox="0 0 320 176"
        className="w-full h-auto max-h-[195px] overflow-visible select-none"
        role="img"
        aria-label={`Bonequinhos do arquétipo ${archetype}: ${metaA.config.name} e ${metaB.config.name}`}
      >
        {/* Floor Shadow Platform */}
        <ellipse
          cx="160"
          cy="148"
          rx="124"
          ry="16"
          fill={
            scoreTier === 'alta'
              ? 'rgba(16, 185, 129, 0.14)'
              : scoreTier === 'media'
              ? 'rgba(245, 158, 11, 0.16)'
              : 'rgba(239, 68, 68, 0.18)'
          }
        />

        {renderCenterFx()}
        {renderCharacter('A', leftX, leanA, colA1, colA2, metaA.mbti.code, metaA.config.name)}
        {renderCharacter('B', rightX, leanB, colB1, colB2, metaB.mbti.code, metaB.config.name)}
      </svg>

      <div className="text-[10px] sm:text-[11px] text-center font-medium text-[var(--ink-muted)] px-1">
        {tierMoodLabel}
      </div>
    </div>
  );
};
