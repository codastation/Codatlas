import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Heart,
  Activity,
  Compass,
  Flame,
  Waves,
  Crown,
  HeartHandshake,
  AlertTriangle,
  ShieldAlert,
  Sparkles,
  CheckCircle2,
  XCircle,
  Eye,
  FileText,
  BarChart3,
  TrendingUp,
  BookOpen,
  Scale,
  ChevronDown,
} from 'lucide-react';
import { MotionButton } from './MotionButton';
import { CoupleIllustration } from './CoupleIllustrations';
import { ArchetypeCoupleArt } from './ArchetypeCoupleArt';
import {
  type PartnerMeta,
  type CoupleSyncResult,
  computeRadarPoints,
} from '../data/mbtiData';

interface CoupleChartsProps {
  metaA: PartnerMeta;
  metaB: PartnerMeta;
  sync: CoupleSyncResult;
  onOpenStoriesModal: () => void;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, startAngle);
  const end = polarToCartesian(cx, cy, r, endAngle);
  const largeArc = Math.abs(endAngle - startAngle) > 180 ? 1 : 0;
  return `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} A ${r} ${r} 0 ${largeArc} 1 ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
}

export const CoupleCharts: React.FC<CoupleChartsProps> = ({
  metaA,
  metaB,
  sync,
  onOpenStoriesModal,
}) => {
  const [showScientificDetails, setShowScientificDetails] = useState(false);
  const polyA = computeRadarPoints(metaA);
  const polyB = computeRadarPoints(metaB);

  const isHigh = sync.scoreTier === 'alta';
  const isMedium = sync.scoreTier === 'media';

  const tierTheme = isHigh
    ? {
        cardBorder: 'border-emerald-500/35 shadow-lg shadow-emerald-500/10',
        scoreGradient: 'from-emerald-400 via-teal-400 to-amber-300',
        pillClass: 'bg-emerald-500/15 border border-emerald-500/40 text-emerald-600 dark:text-emerald-300',
        verdictBox: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-200',
        TierIcon: Sparkles,
        shortTier: 'ALTA SINTONIA',
      }
    : isMedium
    ? {
        cardBorder: 'border-amber-500/45 shadow-lg shadow-orange-500/15',
        scoreGradient: 'from-amber-400 via-orange-500 to-red-500',
        pillClass: 'bg-amber-500/15 border border-amber-500/45 text-amber-700 dark:text-amber-300',
        verdictBox: 'bg-amber-500/12 border-amber-500/40 text-amber-800 dark:text-amber-200',
        TierIcon: AlertTriangle,
        shortTier: 'DESGASTE CRÔNICO',
      }
    : {
        cardBorder: 'border-red-500/55 shadow-lg shadow-red-600/20',
        scoreGradient: 'from-red-500 via-rose-600 to-red-800',
        pillClass: 'bg-red-500/18 border border-red-500/50 text-red-700 dark:text-red-300',
        verdictBox: 'bg-red-500/14 border-red-500/45 text-red-800 dark:text-red-200',
        TierIcon: ShieldAlert,
        shortTier: 'ALERTA CRÍTICO',
      };

  const TierIcon = tierTheme.TierIcon;

  // Semicircle Gauge geometry (180 deg -> 360 deg across top)
  const gaugeAngle = 180 + (sync.score / 100) * 180;
  const needleTip = polarToCartesian(110, 96, 62, gaugeAngle);

  // Trend sparkline SVG coordinates (260 x 110 plot)
  const trendW = 260;
  const trendH = 92;
  const padX = 18;
  const padY = 12;
  const plotW = trendW - padX * 2;
  const plotH = trendH - padY * 2;
  const pointsCount = Math.max(2, sync.trendCurve.length);

  const harmonyPts = sync.trendCurve.map((pt, idx) => {
    const x = padX + (idx / (pointsCount - 1)) * plotW;
    const y = padY + ((100 - pt.harmony) / 100) * plotH;
    return { x, y, ...pt };
  });

  const frictionPts = sync.trendCurve.map((pt, idx) => {
    const x = padX + (idx / (pointsCount - 1)) * plotW;
    const y = padY + ((100 - pt.friction) / 100) * plotH;
    return { x, y, ...pt };
  });

  const harmonyLine = harmonyPts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const frictionLine = frictionPts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const harmonyArea = `${padX},${padY + plotH} ${harmonyLine} ${padX + plotW},${padY + plotH}`;

  const rel = sync.relationship;

  const relationshipScenes = [
    {
      scene: 'sync' as const,
      title: `Conexão & Ritmo (${rel.shortLabel})`,
      colorVar: 'var(--title-rose)',
      desc: `${metaA.config.name} (${metaA.mbti.code}) e ${metaB.config.name} (${metaB.mbti.code}) formam um vínculo de ${sync.score}% chamado “${sync.archetype}”.`,
    },
    {
      scene: 'conflict' as const,
      title: 'Quando Bate a Tensão',
      colorVar: 'var(--title-gold)',
      desc:
        metaA.isE !== metaB.isE
          ? 'Enquanto um quer conversar na hora para aliviar a pressão, o outro precisa organizar a mente em silêncio — não é falta de respeito.'
          : 'Os dois compartilham um ritmo parecido de fala, mas precisam cuidar para não se sobrecarregarem no mesmo instante.',
    },
    {
      scene: 'pause' as const,
      title: 'A Pausa que Protege',
      colorVar: 'var(--title-emerald)',
      desc: 'Combinar 15 a 20 minutos para respirar e voltar com hora marcada impede que o cansaço fale no lugar da consideração.',
    },
    {
      scene: 'hug' as const,
      title: 'Reparo & Base Segura',
      colorVar: 'var(--title-coral)',
      desc: `${rel.carePrinciple}`,
    },
  ];

  return (
    <section id="sincronia" className="space-y-8">
      {/* Section Header with Icon BEFORE Title */}
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl tinder-gradient text-white shadow-md shadow-[#2563EB]/20 flex items-center justify-center shrink-0">
          {rel.key === 'casal' ? (
            <Heart className="w-5 h-5 fill-white" />
          ) : (
            <Compass className="w-5 h-5" />
          )}
        </div>
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--ink)] tracking-tight">
            Mapa de Sintonia
          </h2>
          <p className="text-sm text-[var(--ink-secondary)]">
            {rel.label} · Nota geral, pontos fortes, gráficos e leitura do dia a dia
          </p>
        </div>
      </div>

      {/* Flagship Sincronia Card + 7 Tags Grid */}
      <div className="grid lg:grid-cols-12 gap-5">
        <motion.div
          key={`${rel.key}-${metaA.mbti.code}-${metaB.mbti.code}-${sync.score}-${sync.notesAnalysis.rawExcerpt}`}
          initial={{ opacity: 0.78, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className={`lg:col-span-12 bento-glass rounded-[24px] sm:rounded-[32px] p-4 sm:p-6 lg:p-7 flex flex-col gap-5 sm:gap-6 relative overflow-hidden border ${tierTheme.cardBorder}`}
        >
          {/* Card Header */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[var(--title-rose)] shrink-0" />
              <h3 className="card-title-mono text-sm sm:text-base text-[var(--title-rose)]">
                Como vocês dois funcionam juntos · {rel.shortLabel}
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className={`px-2.5 sm:px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-mono-tabular font-extrabold inline-flex items-center gap-1.5 ${tierTheme.pillClass}`}>
                <TierIcon className="w-3.5 h-3.5 shrink-0" />
                <span>{tierTheme.shortTier}</span>
              </span>
              <span className="text-[11px] sm:text-xs font-mono-tabular font-semibold text-[var(--accent)] px-2.5 py-1 rounded-full surface-soft">
                {metaA.mbti.code} × {metaB.mbti.code}
              </span>
            </div>
          </div>

          {/* Hero Row: Score & Verdict + Dynamic Dressed Archetype Characters */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex flex-wrap items-end gap-3 sm:gap-4">
                  <div
                    className={`font-display text-5xl sm:text-6xl lg:text-[5.2rem] font-extrabold tracking-[-0.05em] leading-none bg-gradient-to-r ${tierTheme.scoreGradient} bg-clip-text text-transparent tabular-nums`}
                  >
                    {sync.score}%
                  </div>
                  <div className="pb-1.5 space-y-0.5">
                    <div className="text-[11px] font-mono-tabular font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                      Classificação Real
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-[var(--ink)]">
                      {isHigh
                        ? 'Zona Saudável (80–98%)'
                        : isMedium
                        ? 'Zona Instável (55–79%)'
                        : 'Zona Crítica (18–54%)'}
                    </div>
                  </div>
                </div>

                {/* Consequential Verdict Banner */}
                <div className={`p-3.5 rounded-2xl border text-xs sm:text-sm leading-relaxed space-y-1 ${tierTheme.verdictBox}`}>
                  <div className="font-mono-tabular text-[11px] font-extrabold tracking-wide flex items-center gap-1.5">
                    <TierIcon className="w-3.5 h-3.5 shrink-0" />
                    <span>{sync.scoreVerdictTitle}</span>
                  </div>
                  <p className="font-medium">{sync.scoreVerdictSummary}</p>
                </div>

                <div className="pt-1">
                  <div className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)]">
                    {sync.archetype}
                  </div>
                  <p className="text-sm sm:text-[15px] text-[var(--ink-secondary)] leading-relaxed mt-1">
                    {sync.archetypeSubtitle}
                  </p>
                </div>
              </div>
            </div>

            {/* Dynamic Dressed & Expressive Characters Stage */}
            <div className="lg:col-span-6 flex flex-col">
              <ArchetypeCoupleArt
                metaA={metaA}
                metaB={metaB}
                archetype={sync.archetype}
                scoreTier={sync.scoreTier}
                className="flex-1"
              />
            </div>
          </div>

          {/* Embedded Multi-Chart Row (Gauge + 5-Pillar Bars + Trend Sparkline) */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5 sm:gap-4">
            {/* Chart 1: Semicircle Sync Dial Gauge */}
            <div className="p-4 rounded-2xl surface-soft flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono-tabular font-bold text-[var(--ink)] inline-flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-[var(--title-rose)]" />
                  Termômetro de Risco
                </span>
                <span className="text-[11px] font-mono-tabular font-bold text-[var(--ink-muted)]">
                  {sync.score}/100
                </span>
              </div>

              <svg viewBox="0 0 220 116" className="w-full max-w-[240px] mx-auto h-auto">
                {/* Zone 1: Critical Red (0 - 54%) */}
                <path
                  d={describeArc(110, 96, 74, 180, 277)}
                  fill="none"
                  stroke="#EF4444"
                  strokeWidth="12"
                  strokeLinecap="round"
                  opacity="0.85"
                />
                {/* Zone 2: Unstable Medium Amber (55 - 79%) */}
                <path
                  d={describeArc(110, 96, 74, 281, 322)}
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="12"
                  strokeLinecap="round"
                  opacity="0.9"
                />
                {/* Zone 3: High Harmony Emerald (80 - 100%) */}
                <path
                  d={describeArc(110, 96, 74, 326, 360)}
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="12"
                  strokeLinecap="round"
                  opacity="0.92"
                />

                {/* Needle */}
                <line
                  x1="110"
                  y1="96"
                  x2={needleTip.x}
                  y2={needleTip.y}
                  stroke="var(--svg-ink)"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <circle cx="110" cy="96" r="6" fill="var(--svg-ink)" />
                <circle
                  cx="110"
                  cy="96"
                  r="2.5"
                  fill={isHigh ? '#10B981' : isMedium ? '#F59E0B' : '#EF4444'}
                />

                <text x="24" y="112" fontSize="9.5" fontWeight="700" fill="#EF4444">
                  Crítico
                </text>
                <text x="110" y="112" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#F59E0B">
                  Instável
                </text>
                <text x="196" y="112" textAnchor="end" fontSize="9.5" fontWeight="700" fill="#10B981">
                  Alta
                </text>
              </svg>

              <p className="text-[11px] text-[var(--ink-secondary)] text-center leading-snug">
                {isHigh
                  ? 'Pontuação na faixa verde: base sólida de entendimento.'
                  : isMedium
                  ? 'Faixa amarela/laranja: risco elevado de erosão contínua.'
                  : 'Faixa vermelha: choque de estilos exigindo intervenção imediata.'}
              </p>
            </div>

            {/* Chart 2: 5-Pillar Sub-Metrics Bar Breakdown */}
            <div className="p-4 rounded-2xl surface-soft flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono-tabular font-bold text-[var(--ink)] inline-flex items-center gap-1.5">
                  <BarChart3 className="w-3.5 h-3.5 text-[var(--title-sky)]" />
                  5 Pilares da Dupla
                </span>
                <span className="text-[11px] font-mono-tabular text-[var(--ink-muted)]">
                  Por eixo + contexto
                </span>
              </div>

              <div className="space-y-2.5">
                {sync.subMetrics.map((m) => {
                  const barColor =
                    m.status === 'bom'
                      ? 'bg-emerald-500'
                      : m.status === 'cautela'
                      ? 'bg-amber-500'
                      : 'bg-red-500';
                  const txtColor =
                    m.status === 'bom'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : m.status === 'cautela'
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-red-600 dark:text-red-400';
                  return (
                    <div key={m.id} className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-semibold text-[var(--ink)] truncate">
                          {m.label}
                        </span>
                        <span className={`font-mono-tabular font-extrabold shrink-0 ${txtColor}`}>
                          {m.value}%
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${m.value}%` }}
                          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                          className={`h-full rounded-full ${barColor}`}
                        />
                      </div>
                      <div className="flex items-center justify-between gap-2 text-[10px] text-[var(--ink-muted)]">
                        <span className="truncate">{m.detail}</span>
                        {m.weightLabel && (
                          <span className="font-mono-tabular font-semibold text-[var(--ink-secondary)] shrink-0">
                            {m.weightLabel}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Chart 3: Harmony vs Friction Trend Curve */}
            <div className="md:col-span-2 xl:col-span-1 p-4 rounded-2xl surface-soft flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono-tabular font-bold text-[var(--ink)] inline-flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-[var(--title-emerald)]" />
                  Resiliência × Atrito
                </span>
                <div className="flex items-center gap-2 text-[10px] font-bold">
                  <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    Sintonia
                  </span>
                  <span className="inline-flex items-center gap-1 text-red-600 dark:text-red-400">
                    <span className="w-2 h-2 rounded-full bg-red-500" />
                    Atrito
                  </span>
                </div>
              </div>

              <svg viewBox={`0 0 ${trendW} ${trendH + 18}`} className="w-full h-auto">
                {/* Horizontal guide lines */}
                <line x1={padX} y1={padY + plotH * 0.5} x2={padX + plotW} y2={padY + plotH * 0.5} stroke="var(--svg-grid-soft)" strokeDasharray="3 3" />
                <line x1={padX} y1={padY + plotH} x2={padX + plotW} y2={padY + plotH} stroke="var(--svg-grid)" />

                {/* Harmony fill & line */}
                <polygon points={harmonyArea} fill="rgba(16, 185, 129, 0.14)" />
                <polyline
                  points={harmonyLine}
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Friction line */}
                <polyline
                  points={frictionLine}
                  fill="none"
                  stroke="#EF4444"
                  strokeWidth="2.2"
                  strokeDasharray="4 3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Points & stage labels */}
                {harmonyPts.map((pt, i) => (
                  <g key={pt.stage}>
                    <circle cx={pt.x} cy={pt.y} r="3.2" fill="#10B981" />
                    <circle cx={frictionPts[i].x} cy={frictionPts[i].y} r="2.8" fill="#EF4444" />
                    <text
                      x={pt.x}
                      y={trendH + 10}
                      textAnchor="middle"
                      fontSize="8.5"
                      fontWeight="700"
                      fill="var(--svg-ink-muted)"
                    >
                      {pt.stage}
                    </text>
                  </g>
                ))}
              </svg>

              <p className="text-[11px] text-[var(--ink-secondary)] leading-snug">
                Simula como a sintonia e o atrito respondem nos momentos-chave de {rel.pairNoun}.
              </p>
            </div>
          </div>

          {/* Friendly Summary + Expandable Scientific Literature & Applied Weights */}
          <div className="p-4 sm:p-5 rounded-3xl surface-soft border border-[var(--border-subtle)] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[var(--accent)] shrink-0" />
                <h4 className="card-title-mono text-xs sm:text-sm text-[var(--accent)]">
                  Por que a nota muda no vínculo {rel.shortLabel}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setShowScientificDetails((v) => !v)}
                aria-expanded={showScientificDetails}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent)] hover:underline cursor-pointer"
              >
                <Scale className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {showScientificDetails
                    ? 'Ocultar detalhes científicos'
                    : 'Ver detalhes científicos e pesos'}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    showScientificDetails ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>

            <p className="text-xs sm:text-[13px] text-[var(--ink-secondary)] leading-relaxed">
              {rel.literatureSummary}
            </p>

            {showScientificDetails && (
              <div className="space-y-3 pt-2 border-t border-[var(--border-subtle)]">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-tabular font-bold text-[var(--ink-muted)]">
                  <span>{rel.symmetryLabel}</span>
                  <span className="text-[var(--accent)]">
                    Peso estrutural: {rel.weights.structuralWeight.toFixed(2)}×
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                  {sync.weightBreakdown.map((wb) => (
                    <div
                      key={wb.axis}
                      className="p-2.5 rounded-2xl bg-[var(--surface)] border border-[var(--border-subtle)] space-y-0.5"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] font-mono-tabular font-bold text-[var(--ink-muted)]">
                          {wb.axis}
                        </span>
                        <span
                          className={`text-xs font-mono-tabular font-extrabold ${
                            wb.multiplier >= 1.25
                              ? 'text-[var(--accent)]'
                              : wb.multiplier <= 0.8
                              ? 'text-[var(--ink-muted)]'
                              : 'text-[var(--ink)]'
                          }`}
                        >
                          {wb.multiplier.toFixed(2)}×
                        </span>
                      </div>
                      <div className="text-[10px] text-[var(--ink-secondary)] leading-snug">
                        {wb.note}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)] text-[11px] text-[var(--ink-muted)]">
                  <span>
                    <strong className="text-[var(--ink-secondary)]">Literatura:</strong>{' '}
                    {rel.literatureRefs.join(' · ')}
                  </span>
                  <span className="text-[var(--title-emerald)] font-semibold shrink-0">
                    Foco principal: {rel.keyDynamicFocus}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Personalized Notes Analysis: Bom / Ruim / Cautela */}
          <div className="p-4 sm:p-5 rounded-3xl surface-soft border border-[var(--border-subtle)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[var(--title-violet)] shrink-0" />
                <h4 className="card-title-mono text-xs sm:text-sm text-[var(--title-violet)]">
                  Leitura das Notas &amp; Características de {metaA.config.name} × {metaB.config.name}
                </h4>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {sync.notesAnalysis.detectedThemes.map((theme) => (
                  <span
                    key={theme}
                    className="px-2.5 py-0.5 rounded-full text-[10px] font-mono-tabular font-bold bg-[var(--surface)] border border-[var(--border-subtle)] text-[var(--ink-secondary)]"
                  >
                    {theme}
                  </span>
                ))}
              </div>
            </div>

            <div className="px-3.5 py-2.5 rounded-2xl bg-[var(--surface)] border border-[var(--border-subtle)] text-xs text-[var(--ink-secondary)] italic">
              “{sync.notesAnalysis.rawExcerpt}”
            </div>

            <div className="grid md:grid-cols-3 gap-3.5">
              {/* BOM */}
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-mono-tabular font-extrabold text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Por que isso é BOM</span>
                </div>
                <p className="text-xs sm:text-[13px] text-[var(--ink)] leading-relaxed">
                  {sync.notesAnalysis.good}
                </p>
              </div>

              {/* RUIM */}
              <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/25 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-mono-tabular font-extrabold text-red-700 dark:text-red-300">
                  <XCircle className="w-4 h-4 shrink-0" />
                  <span>Por que pode ser RUIM</span>
                </div>
                <p className="text-xs sm:text-[13px] text-[var(--ink)] leading-relaxed">
                  {sync.notesAnalysis.bad}
                </p>
              </div>

              {/* CAUTELA */}
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-mono-tabular font-extrabold text-amber-700 dark:text-amber-300">
                  <Eye className="w-4 h-4 shrink-0" />
                  <span>Onde ter CAUTELA</span>
                </div>
                <p className="text-xs sm:text-[13px] text-[var(--ink)] leading-relaxed">
                  {sync.notesAnalysis.caution}
                </p>
              </div>
            </div>
          </div>

          {/* Card Footer */}
          <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs sm:text-sm font-semibold text-[var(--ink-secondary)]">
              {metaA.config.name} ({metaA.mbti.code} · {rel.roleALabel}) {rel.key === 'casal' ? '♥' : '×'} {metaB.config.name} ({metaB.mbti.code} · {rel.roleBLabel})
            </span>
            <MotionButton
              type="button"
              onClick={onOpenStoriesModal}
              className="min-h-[44px] px-5 py-2.5 rounded-full premium-rose-gold-icon text-xs sm:text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Crown className="w-3.5 h-3.5" />
              <span>Compartilhar seus resultados</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </MotionButton>
          </div>
        </motion.div>

        {/* 7 Viral Quick Signals Card */}
        <div className="lg:col-span-12 bento-glass rounded-[32px] p-6 sm:p-7 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Flame className="w-4 h-4 text-[var(--title-coral)] shrink-0" />
                <h3 className="card-title-mono text-sm sm:text-base text-[var(--title-coral)]">
                  7 Tags Rápidas da Dupla
                </h3>
              </div>
              <span className="text-xs font-mono-tabular text-[var(--ink-muted)]">
                {metaA.mbti.group} × {metaB.mbti.group}
              </span>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {sync.viralTags.slice(0, 7).map((tag, idx) => (
                <div
                  key={tag}
                  className={`flex items-center gap-2.5 p-3 rounded-2xl surface-soft ${
                    idx === 6 ? 'sm:col-span-2 lg:col-span-2' : ''
                  }`}
                >
                  <span className="font-mono-tabular text-xs font-extrabold text-[var(--title-rose)] shrink-0">
                    0{idx + 1}
                  </span>
                  <span className="text-xs sm:text-sm font-semibold text-[var(--ink)] truncate">
                    {tag}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
            <span className="truncate font-mono-tabular">
              Pilhas: {metaA.mbti.stack} × {metaB.mbti.stack}
            </span>
            <span className="font-mono-tabular text-[var(--ink-secondary)] font-semibold shrink-0">
              Sincronia ponderada por vínculo ({rel.shortLabel}), notas, classes e CIDs
            </span>
          </div>
        </div>
      </div>

      {/* 4 Low-Poly Isometric Relationship Scenes Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {relationshipScenes.map((item) => (
          <div
            key={item.title}
            className="bento-glass rounded-[28px] p-5 flex flex-col justify-between gap-4"
          >
            <CoupleIllustration scene={item.scene} className="w-full h-24" />
            <div className="space-y-1.5">
              <h4
                className="card-title-mono text-sm sm:text-base"
                style={{ color: item.colorVar }}
              >
                {item.title}
              </h4>
              <p className="text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed">
                {item.desc}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Contextual Guidance Card (Social Class + Up to 8 CIDs per Partner) */}
      <div className="bento-glass rounded-[32px] p-6 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-[var(--title-emerald)] shrink-0">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <div>
              <h3 className="card-title-mono text-base sm:text-lg text-[var(--title-emerald)]">
                Dicas Aprimoradas: Classes Sociais &amp; CIDs
              </h3>
              <p className="text-xs sm:text-sm text-[var(--ink-secondary)]">
                {sync.socialClassSummary} · {metaA.cids.length + metaB.cids.length} CID(s) ativo(s)
              </p>
            </div>
          </div>
          <span className="text-xs font-mono-tabular text-[var(--ink-muted)]">
            {metaA.config.name} ({metaA.cids.length}/8) · {metaB.config.name} ({metaB.cids.length}/8)
          </span>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {sync.contextTips.map((tip) => {
            const colorVar =
              tip.category === 'classe'
                ? 'var(--title-gold)'
                : tip.category === 'cid'
                ? 'var(--title-rose)'
                : 'var(--title-emerald)';
            return (
              <div
                key={tip.id}
                className="p-5 rounded-2xl surface-soft space-y-2.5 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="text-[11px] font-mono-tabular font-bold" style={{ color: colorVar }}>
                    {tip.badge}
                  </div>
                  <h4 className="font-display text-base font-extrabold text-[var(--ink)]">
                    {tip.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed">
                    {tip.text}
                  </p>
                </div>
                <div className="pt-2.5 border-t border-[var(--border-subtle)] text-xs sm:text-sm text-[var(--title-emerald)] leading-relaxed">
                  <strong>Dica prática:</strong> {tip.actionTip}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Radar & Synchronization Waves Charts Grid */}
      <div id="arquetipos" className="space-y-4 pt-2">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-[var(--title-sky)] shrink-0">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--ink)] tracking-tight">
              Mapas de Ritmo Emocional
            </h2>
            <p className="text-sm text-[var(--ink-secondary)]">
              Radar de Sensibilidades em 5 Eixos e Ondas de Sincronia na Conversa
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-5">
          {/* SVG Radar Chart Card */}
          <div className="bento-glass rounded-[32px] p-5 sm:p-7 flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Compass className="w-4 h-4 text-[var(--title-sky)] shrink-0" />
                  <h3 className="card-title-mono text-base sm:text-lg text-[var(--title-sky)]">
                    Radar de Sensibilidades
                  </h3>
                </div>
                <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                  Onde cada pessoa coloca energia quando o dia aperta em {rel.pairNoun}.
                </p>
              </div>
              <div className="w-24 shrink-0 hidden sm:block">
                <CoupleIllustration scene="radar" className="w-full h-14" />
              </div>
            </div>

            <div className="w-full flex justify-center py-1">
              <svg viewBox="0 0 430 315" className="w-full max-w-md h-auto">
                <polygon
                  points="210,40 350,120 310,270 110,270 70,120"
                  fill="none"
                  stroke="var(--svg-grid)"
                  strokeWidth="1.2"
                />
                <polygon
                  points="210,83 303,137 277,237 143,237 117,137"
                  fill="none"
                  stroke="var(--svg-grid-soft)"
                  strokeWidth="1"
                  strokeDasharray="3,3"
                />
                <polygon
                  points="210,127 257,153 243,203 177,203 163,153"
                  fill="none"
                  stroke="var(--svg-grid-soft)"
                  strokeWidth="1"
                  strokeDasharray="3,3"
                />

                <line x1="210" y1="170" x2="210" y2="40" stroke="var(--svg-grid-soft)" strokeWidth="1" />
                <line x1="210" y1="170" x2="350" y2="120" stroke="var(--svg-grid-soft)" strokeWidth="1" />
                <line x1="210" y1="170" x2="310" y2="270" stroke="var(--svg-grid-soft)" strokeWidth="1" />
                <line x1="210" y1="170" x2="110" y2="270" stroke="var(--svg-grid-soft)" strokeWidth="1" />
                <line x1="210" y1="170" x2="70" y2="120" stroke="var(--svg-grid-soft)" strokeWidth="1" />

                <polygon
                  points={polyA}
                  fill="rgba(37, 99, 235, 0.22)"
                  stroke="#2563EB"
                  strokeWidth="3"
                  className="transition-all duration-500 ease-out"
                />
                <polygon
                  points={polyB}
                  fill="rgba(13, 148, 136, 0.22)"
                  stroke="#0D9488"
                  strokeWidth="3"
                  className="transition-all duration-500 ease-out"
                />

                <text x="210" y="24" textAnchor="middle" fill="var(--svg-ink)" fontSize="12" fontWeight="700">
                  Urgência &amp; Ação
                </text>
                <text x="358" y="118" textAnchor="start" fill="var(--svg-ink)" fontSize="11.5" fontWeight="700">
                  Falar Alto
                </text>
                <text x="315" y="294" textAnchor="middle" fill="var(--svg-ink)" fontSize="12" fontWeight="700">
                  Silêncio
                </text>
                <text x="105" y="294" textAnchor="middle" fill="var(--svg-ink)" fontSize="12" fontWeight="700">
                  Autonomia
                </text>
                <text x="64" y="118" textAnchor="end" fill="var(--svg-ink)" fontSize="11.5" fontWeight="700">
                  Vínculo
                </text>
              </svg>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-6 text-xs sm:text-sm text-[var(--ink)] font-medium pt-3 border-t border-[var(--border-subtle)]">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#2563EB] inline-block" />
                <span>
                  {metaA.config.name} ({metaA.mbti.code})
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#0D9488] inline-block" />
                <span>
                  {metaB.config.name} ({metaB.mbti.code})
                </span>
              </div>
            </div>
          </div>

          {/* Synchronization Waves Card */}
          <div className="bento-glass rounded-[32px] p-5 sm:p-7 flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Waves className="w-4 h-4 text-[var(--title-coral)] shrink-0" />
                  <h3 className="card-title-mono text-base sm:text-lg text-[var(--title-coral)]">
                    {sync.seesaw.title}
                  </h3>
                </div>
                <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                  {sync.seesaw.subtitle}
                </p>
              </div>
              <div className="w-24 shrink-0 hidden sm:block">
                <CoupleIllustration scene="waves" className="w-full h-14" />
              </div>
            </div>

            <div className="w-full py-2">
              <svg viewBox="0 0 440 230" className="w-full h-auto">
                <line x1="35" y1="190" x2="420" y2="190" stroke="var(--svg-grid)" strokeWidth="1.2" />
                <line x1="35" y1="25" x2="35" y2="190" stroke="var(--svg-grid)" strokeWidth="1.2" />
                <line
                  x1="35"
                  y1="108"
                  x2="420"
                  y2="108"
                  stroke="var(--svg-grid-soft)"
                  strokeWidth="1"
                  strokeDasharray="4,4"
                />

                <rect
                  x="135"
                  y="30"
                  width="145"
                  height="158"
                  rx="12"
                  fill="rgba(37, 99, 235, 0.08)"
                  stroke="rgba(37, 99, 235, 0.35)"
                  strokeDasharray="4,4"
                />
                <text x="207" y="49" textAnchor="middle" fill="var(--title-rose)" fontSize="11" fontWeight="700">
                  Pico de Desencontro
                </text>

                <path
                  d={sync.seesaw.curveA}
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                  className="transition-all duration-500 ease-out"
                />
                <path
                  d={sync.seesaw.curveB}
                  fill="none"
                  stroke="#0D9488"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                  opacity="0.92"
                  className="transition-all duration-500 ease-out"
                />

                <text
                  x="18"
                  y="110"
                  textAnchor="middle"
                  fill="var(--svg-ink-muted)"
                  fontSize="10.5"
                  fontWeight="600"
                  transform="rotate(-90 18 110)"
                >
                  Vontade de Falar
                </text>
                <text x="58" y="212" fill="var(--svg-ink-muted)" fontSize="11" fontWeight="600">
                  Início
                </text>
                <text x="207" y="212" textAnchor="middle" fill="var(--title-rose)" fontSize="11" fontWeight="700">
                  Tensão Máxima
                </text>
                <text x="392" y="212" textAnchor="end" fill="var(--title-emerald)" fontSize="11" fontWeight="700">
                  Após Pausa Segura
                </text>
              </svg>
            </div>

            <div className="p-4 rounded-2xl surface-soft text-sm text-[var(--ink-secondary)] leading-relaxed">
              <span className="font-bold text-[var(--title-gold)]">Chave de ajuste: </span>
              {sync.seesaw.tip}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
