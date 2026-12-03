import React, { useState, useEffect, useCallback, useLayoutEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Users,
  Sparkles,
  BrainCircuit,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Compass,
  MousePointerClick,
} from 'lucide-react';
import { MotionButton } from './MotionButton';

export type TourSectionId = 'inicio' | 'resultado' | 'testes';

interface TourStepItem {
  id: TourSectionId;
  navLabel: string;
  title: string;
  oneLiner: string;
  actionHint: string;
  iconBgClass: string;
  icon: React.ComponentType<{ className?: string }>;
}

const TOUR_STEPS: TourStepItem[] = [
  {
    id: 'inicio',
    navLabel: 'Início',
    title: '1. Escolha o vínculo e os dois nomes',
    oneLiner:
      'Use o botão "Começar em 4 passos rápidos" ou preencha direto na tela inicial. Inclui relação, nomes, estilo, classe social e CIDs.',
    actionHint: 'Leva cerca de 1 minuto para configurar',
    iconBgClass: 'bg-[#2563EB]/12 text-[#2563EB] dark:bg-[#38BDF8]/18 dark:text-[#60A5FA]',
    icon: Users,
  },
  {
    id: 'resultado',
    navLabel: 'Resultado',
    title: '2. Veja a nota, dicas práticas e leitura com IA',
    oneLiner:
      'Aqui ficam o mapa de sintonia, o simulador de conversas, o card 9:16 para Stories e a leitura feita por IA — tudo em abas fáceis.',
    actionHint: 'Mapa & Nota · Guia Prático · Leitura com IA',
    iconBgClass: 'bg-[#0D9488]/12 text-[#0F766E] dark:bg-[#2DD4BF]/18 dark:text-[#2DD4BF]',
    icon: Compass,
  },
  {
    id: 'testes',
    navLabel: 'Testes & Jogos',
    title: '3. Descubra os perfis ou jogue em dupla',
    oneLiner:
      'Não sabe o jeito de pensar de alguém? Faça o teste grátis (sozinho ou ao vivo por link) ou jogue as 20 situações secretas.',
    actionHint: 'Funciona no celular de cada pessoa',
    iconBgClass: 'bg-sky-500/12 text-sky-700 dark:bg-sky-400/18 dark:text-sky-300',
    icon: BrainCircuit,
  },
];

/** Visual miniature UI diagram showing WHAT the user will see & click in each of the 3 sections */
const TourVisualPreview: React.FC<{ sectionId: TourSectionId }> = ({ sectionId }) => {
  switch (sectionId) {
    case 'inicio':
      return (
        <div className="w-full rounded-2xl bg-[var(--surface)] border border-[var(--border-subtle)] p-3.5 space-y-2.5 select-none">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-[var(--ink-muted)]">
              Escolha a relação
            </span>
            <span className="text-[10px] font-semibold text-[#2563EB] dark:text-[#60A5FA] inline-flex items-center gap-1">
              <MousePointerClick className="w-3 h-3" />
              4 passos rápidos
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {[
              { label: 'Casal', active: false },
              { label: 'Pais/Filhos', active: true },
              { label: 'Amigos', active: false },
              { label: 'Trabalho', active: false },
            ].map((chip) => (
              <div
                key={chip.label}
                className={`px-2 py-2 rounded-xl text-center text-[10.5px] font-bold border ${
                  chip.active
                    ? 'bg-[#2563EB]/12 border-[#2563EB] text-[#2563EB] dark:text-[#60A5FA] ring-2 ring-[#2563EB]/25'
                    : 'bg-[var(--surface-soft)] border-[var(--border-subtle)] text-[var(--ink-muted)]'
                }`}
              >
                {chip.label}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-[var(--surface-soft)] border border-[var(--border-subtle)] p-2 flex items-center justify-between">
              <div>
                <div className="text-[9.5px] text-[var(--ink-muted)]">1ª pessoa</div>
                <div className="text-xs font-bold text-[var(--ink)]">Ana</div>
              </div>
              <span className="w-6 h-6 rounded-lg bg-[#2563EB]/15 text-[#2563EB] dark:text-[#60A5FA] text-[10px] font-extrabold flex items-center justify-center">
                A
              </span>
            </div>
            <div className="rounded-xl bg-[var(--surface-soft)] border border-[var(--border-subtle)] p-2 flex items-center justify-between">
              <div>
                <div className="text-[9.5px] text-[var(--ink-muted)]">2ª pessoa</div>
                <div className="text-xs font-bold text-[var(--ink)]">Lucas</div>
              </div>
              <span className="w-6 h-6 rounded-lg bg-[#0D9488]/15 text-[#0D9488] dark:text-[#2DD4BF] text-[10px] font-extrabold flex items-center justify-center">
                B
              </span>
            </div>
          </div>
          <div className="flex justify-end">
            <span className="px-3 py-1 rounded-full tinder-gradient text-white text-[10.5px] font-bold shadow-sm">
              Salvar e ver resultado
            </span>
          </div>
        </div>
      );

    case 'resultado':
      return (
        <div className="w-full rounded-2xl bg-[var(--surface)] border border-[var(--border-subtle)] p-3.5 space-y-2.5 select-none">
          {/* Mini 3-tab strip */}
          <div className="flex items-center gap-1.5">
            <span className="px-2.5 py-1 rounded-lg tinder-gradient text-white text-[10px] font-bold">
              Mapa &amp; Nota
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-[var(--surface-soft)] text-[var(--ink-muted)] text-[10px] font-bold">
              Guia &amp; Stories
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-[var(--surface-soft)] text-[var(--ink-muted)] text-[10px] font-bold inline-flex items-center gap-1">
              <Sparkles className="w-2.5 h-2.5" />
              IA
            </span>
          </div>
          <div className="grid grid-cols-12 gap-3 items-center">
            <div className="col-span-5 flex flex-col items-center justify-center">
              <svg viewBox="0 0 96 96" className="w-20 h-20">
                <circle
                  cx="48"
                  cy="48"
                  r="38"
                  fill="none"
                  stroke="currentColor"
                  className="text-[var(--border-strong)]"
                  strokeWidth="8"
                />
                <circle
                  cx="48"
                  cy="48"
                  r="38"
                  fill="none"
                  stroke="url(#tourGaugeGrad3)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray="238.76"
                  strokeDashoffset="38"
                  transform="rotate(-90 48 48)"
                />
                <defs>
                  <linearGradient id="tourGaugeGrad3" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#2563EB" />
                    <stop offset="100%" stopColor="#0D9488" />
                  </linearGradient>
                </defs>
                <text
                  x="48"
                  y="46"
                  textAnchor="middle"
                  className="fill-[var(--ink)] font-extrabold text-[19px]"
                  style={{ fontFamily: 'JetBrains Mono, monospace' }}
                >
                  84%
                </text>
                <text
                  x="48"
                  y="60"
                  textAnchor="middle"
                  className="fill-[var(--ink-muted)] text-[8.5px] font-semibold"
                >
                  SINTONIA
                </text>
              </svg>
            </div>
            <div className="col-span-7 space-y-2">
              {[
                { label: 'Diálogo', pct: 88, color: '#2563EB' },
                { label: 'Rotina', pct: 74, color: '#0D9488' },
                { label: 'Acolhimento', pct: 91, color: '#4F46E5' },
              ].map((bar) => (
                <div key={bar.label} className="space-y-1">
                  <div className="flex justify-between text-[10px] font-semibold text-[var(--ink-secondary)]">
                    <span>{bar.label}</span>
                    <span className="font-mono-tabular text-[var(--ink)]">{bar.pct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-[var(--surface-soft)] overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${bar.pct}%`, backgroundColor: bar.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      );

    case 'testes':
    default:
      return (
        <div className="w-full rounded-2xl bg-[var(--surface)] border border-[var(--border-subtle)] p-3.5 space-y-2.5 select-none">
          <div className="flex items-center gap-1.5">
            <span className="px-2.5 py-1 rounded-lg tinder-gradient text-white text-[10px] font-bold">
              Descobrir Jeito de Pensar
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-[var(--surface-soft)] text-[var(--ink-muted)] text-[10px] font-bold">
              20 Situações (A &amp; B)
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex-1 rounded-xl bg-[var(--surface-soft)] border border-[var(--border-subtle)] p-2.5 space-y-1.5 text-center">
              <div className="text-[10px] font-bold text-[#2563EB] dark:text-[#60A5FA]">
                Celular A
              </div>
              <div className="h-1.5 rounded-full bg-[var(--border-strong)] overflow-hidden">
                <div className="h-full w-3/4 bg-[#2563EB] rounded-full" />
              </div>
              <div className="text-[10px] font-semibold text-[var(--ink)]">Respondendo...</div>
            </div>

            <div className="flex flex-col items-center gap-1 shrink-0 px-1">
              <span className="px-2 py-0.5 rounded-full bg-[#0284C7]/15 text-[#0284C7] dark:text-sky-300 text-[9.5px] font-bold">
                Link ao vivo
              </span>
              <div className="w-9 border-t-2 border-dashed border-[#0284C7]/50" />
            </div>

            <div className="flex-1 rounded-xl bg-[var(--surface-soft)] border border-[var(--border-subtle)] p-2.5 space-y-1.5 text-center">
              <div className="text-[10px] font-bold text-[#0D9488] dark:text-[#2DD4BF]">
                Celular B
              </div>
              <div className="h-1.5 rounded-full bg-[var(--border-strong)] overflow-hidden">
                <div className="h-full w-full bg-[#0D9488] rounded-full" />
              </div>
              <div className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                Pronto!
              </div>
            </div>
          </div>
        </div>
      );
  }
};

interface SpotlightRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface GuidedTourModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeSection: TourSectionId;
  onNavigateSection: (sectionId: TourSectionId) => void;
  onHighlightSectionChange?: (sectionId: TourSectionId | null) => void;
  isDailyAutoOpen?: boolean;
}

export const GuidedTourModal: React.FC<GuidedTourModalProps> = ({
  isOpen,
  onClose,
  activeSection,
  onNavigateSection,
  onHighlightSectionChange,
  isDailyAutoOpen = false,
}) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [targetRect, setTargetRect] = useState<SpotlightRect | null>(null);
  const [viewport, setViewport] = useState({ width: 1024, height: 768 });

  const currentStep = TOUR_STEPS[stepIndex];

  useEffect(() => {
    if (isOpen) {
      setStepIndex(0);
      setDirection(1);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!onHighlightSectionChange) return;
    onHighlightSectionChange(isOpen ? currentStep.id : null);
    return () => {
      onHighlightSectionChange(null);
    };
  }, [isOpen, currentStep.id, onHighlightSectionChange]);

  const measureSpotlight = useCallback(() => {
    if (!isOpen) return;
    setViewport({ width: window.innerWidth, height: window.innerHeight });
    const el = document.querySelector<HTMLElement>(`[data-tour-nav="${currentStep.id}"]`);
    if (el) {
      const r = el.getBoundingClientRect();
      setTargetRect({
        left: r.left,
        top: r.top,
        width: r.width,
        height: r.height,
      });
    } else {
      setTargetRect(null);
    }
  }, [isOpen, currentStep.id]);

  useLayoutEffect(() => {
    if (!isOpen) return;
    measureSpotlight();
    const raf = window.requestAnimationFrame(measureSpotlight);
    window.addEventListener('resize', measureSpotlight);
    window.addEventListener('scroll', measureSpotlight, true);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', measureSpotlight);
      window.removeEventListener('scroll', measureSpotlight, true);
    };
  }, [isOpen, measureSpotlight]);

  const handleSelectStep = useCallback(
    (nextIndex: number) => {
      if (nextIndex < 0 || nextIndex >= TOUR_STEPS.length || nextIndex === stepIndex) return;
      setDirection(nextIndex > stepIndex ? 1 : -1);
      setStepIndex(nextIndex);
    },
    [stepIndex]
  );

  const handlePrev = useCallback(() => {
    if (stepIndex > 0) {
      setDirection(-1);
      setStepIndex((prev) => prev - 1);
    }
  }, [stepIndex]);

  const handleNext = useCallback(() => {
    if (stepIndex < TOUR_STEPS.length - 1) {
      setDirection(1);
      setStepIndex((prev) => prev + 1);
    } else {
      onClose();
    }
  }, [stepIndex, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleNext();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handlePrev();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, handleNext, handlePrev]);

  const StepIcon = currentStep.icon;
  const isLastStep = stepIndex === TOUR_STEPS.length - 1;
  const isCurrentActiveSection = activeSection === currentStep.id;

  const cardWidth = Math.min(440, Math.max(300, viewport.width - 24));
  const spotlightCenterX = targetRect
    ? targetRect.left + targetRect.width / 2
    : viewport.width / 2;
  const cardLeft = Math.max(
    12,
    Math.min(spotlightCenterX - cardWidth / 2, viewport.width - cardWidth - 12)
  );
  const cardTop = targetRect
    ? Math.min(targetRect.top + targetRect.height + 24, Math.max(120, viewport.height - 450))
    : 132;
  const arrowOffsetLeft = Math.max(24, Math.min(spotlightCenterX - cardLeft - 8, cardWidth - 40));

  const holePadX = 7;
  const holePadY = 5;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="guided-tour-title"
        >
          {/* SVG Spotlight Cutout Over the Active Nav Button */}
          <svg
            className="fixed inset-0 w-full h-full cursor-pointer"
            onClick={onClose}
            aria-hidden="true"
          >
            <defs>
              <mask id="tour-spotlight-mask">
                <rect x="0" y="0" width="100%" height="100%" fill="white" />
                {targetRect && (
                  <rect
                    x={Math.max(0, targetRect.left - holePadX)}
                    y={Math.max(0, targetRect.top - holePadY)}
                    width={targetRect.width + holePadX * 2}
                    height={targetRect.height + holePadY * 2}
                    rx="999"
                    ry="999"
                    fill="black"
                  />
                )}
              </mask>
            </defs>
            <rect
              x="0"
              y="0"
              width="100%"
              height="100%"
              fill="rgba(9, 14, 28, 0.64)"
              mask="url(#tour-spotlight-mask)"
            />
          </svg>

          {/* Animated Spotlight Halo Directly Around the Live Nav Button */}
          {targetRect && (
            <motion.button
              type="button"
              aria-label={`Abrir ${currentStep.navLabel}`}
              onClick={() => {
                onNavigateSection(currentStep.id);
                onClose();
              }}
              initial={false}
              animate={{
                x: targetRect.left - holePadX,
                y: targetRect.top - holePadY,
                width: targetRect.width + holePadX * 2,
                height: targetRect.height + holePadY * 2,
              }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              className="fixed top-0 left-0 rounded-full border-2 border-[#38BDF8] shadow-[0_0_0_5px_rgba(37,99,235,0.32)] cursor-pointer bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            />
          )}

          {/* Anchored Visual Guide Card Pointing Up at the Spotlighted Button */}
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            style={{
              left: cardLeft,
              top: cardTop,
              width: cardWidth,
            }}
            onClick={(e) => e.stopPropagation()}
            className="fixed z-10"
          >
            {targetRect && (
              <div
                aria-hidden="true"
                style={{ left: arrowOffsetLeft }}
                className="absolute -top-2 w-4 h-4 rotate-45 bg-[var(--surface-elevated)] border-l border-t border-[var(--border-strong)] z-20"
              />
            )}

            <div className="bento-glass-elevated rounded-[26px] p-4 sm:p-5 max-h-[calc(100dvh-160px)] overflow-y-auto space-y-4 shadow-2xl relative z-10">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${currentStep.iconBgClass}`}
                  >
                    <StepIcon className="w-4.5 h-4.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-[var(--accent)] truncate">
                      {isDailyAutoOpen ? 'Guia visual rápido' : 'Como usar'} · {stepIndex + 1} de{' '}
                      {TOUR_STEPS.length}
                    </div>
                    <div className="text-xs font-semibold text-[var(--ink-muted)] truncate">
                      Menu destacado acima: <strong className="text-[var(--ink)]">{currentStep.navLabel}</strong>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Fechar guia visual"
                  className="min-h-[38px] min-w-[38px] rounded-full bg-[var(--surface-soft)] hover:bg-[var(--surface-hover)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--ink-secondary)] hover:text-[var(--ink)] transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* 3-Step Visual Progress Dots */}
              <div className="flex items-center gap-1.5" role="tablist" aria-label="Etapas do guia">
                {TOUR_STEPS.map((step, idx) => {
                  const isSelected = idx === stepIndex;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      aria-label={step.navLabel}
                      onClick={() => handleSelectStep(idx)}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        isSelected
                          ? 'flex-[2] tinder-gradient'
                          : idx < stepIndex
                            ? 'flex-1 bg-[#2563EB]/45 dark:bg-[#38BDF8]/45'
                            : 'flex-1 bg-[var(--border-strong)] hover:bg-[var(--ink-muted)]/40'
                      }`}
                    />
                  );
                })}
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={currentStep.id}
                  initial={{ opacity: 0, x: direction * 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: direction * -14 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-3"
                >
                  <TourVisualPreview sectionId={currentStep.id} />

                  <div className="space-y-1">
                    <h2
                      id="guided-tour-title"
                      className="font-display text-base sm:text-lg font-extrabold text-[var(--ink)] tracking-tight leading-snug"
                    >
                      {currentStep.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed">
                      {currentStep.oneLiner}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-[var(--border-subtle)]">
                    <span className="text-[11px] font-medium text-[var(--ink-muted)]">
                      {currentStep.actionHint}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigateSection(currentStep.id);
                        onClose();
                      }}
                      className="min-h-[34px] px-3 py-1 rounded-full bg-[var(--surface-soft)] hover:bg-[var(--surface-hover)] border border-[var(--border-strong)] text-[11.5px] font-bold text-[var(--ink)] inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                    >
                      <span>{isCurrentActiveSection ? 'Já estou aqui' : 'Abrir tela'}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[var(--accent)]" />
                    </button>
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[40px] px-3 py-1.5 rounded-full text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-soft)] transition-colors cursor-pointer"
                >
                  Pular
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrev}
                    disabled={stepIndex === 0}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-full surface-soft hover:bg-[var(--surface-hover)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--ink)] inline-flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Voltar</span>
                  </button>

                  <MotionButton
                    type="button"
                    onClick={handleNext}
                    className="min-h-[40px] px-4 py-1.5 rounded-full tinder-gradient text-white text-xs font-bold inline-flex items-center gap-1 shadow-md shadow-[#2563EB]/25 cursor-pointer"
                  >
                    <span>{isLastStep ? 'Começar' : 'Próximo'}</span>
                    {!isLastStep && <ChevronRight className="w-4 h-4" />}
                  </MotionButton>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
