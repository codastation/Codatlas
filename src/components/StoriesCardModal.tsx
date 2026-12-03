import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, X, ImagePlus, Trash2, Check, Loader2, Crown, Lock } from 'lucide-react';
import {
  type PartnerMeta,
  type CoupleSyncResult,
  computeRadarPoints,
} from '../data/mbtiData';
import { downloadStoryPng, getFirstName, type StoryResolution } from '../lib/storyCanvas';
import { MotionButton } from './MotionButton';

interface StoriesCardPreviewProps {
  metaA: PartnerMeta;
  metaB: PartnerMeta;
  sync: CoupleSyncResult;
  backdropImageUrl?: string | null;
  compact?: boolean;
}

export const StoriesCardPreview: React.FC<StoriesCardPreviewProps> = ({
  metaA,
  metaB,
  sync,
  backdropImageUrl,
  compact = false,
}) => {
  const polyA = computeRadarPoints(metaA, 150, 115, 0.65);
  const polyB = computeRadarPoints(metaB, 150, 115, 0.65);
  const firstNameA = getFirstName(metaA.config.name, 'Pessoa A');
  const firstNameB = getFirstName(metaB.config.name, 'Pessoa B');
  const sevenTags = sync.viralTags.slice(0, 7);

  return (
    <div
      className={`relative w-full ${
        compact ? 'max-w-[250px] sm:max-w-[290px]' : 'max-w-[265px] sm:max-w-[320px]'
      } mx-auto aspect-[9/16] rounded-[28px] sm:rounded-[36px] overflow-hidden flex flex-col justify-between p-4 sm:p-5 select-none text-white shadow-[0_24px_54px_-12px_rgba(37,99,235,0.42)]`}
      style={{
        background: `linear-gradient(135deg, #1D4ED8 0%, #4338CA 52%, #0D9488 100%)`,
      }}
    >
      {/* Subtle MBTI chromatic glow inflection */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle at 12% 16%, ${metaA.palette.primary}38, transparent 52%), radial-gradient(circle at 88% 86%, ${metaB.palette.primary}32, transparent 54%)`,
        }}
      />

      {/* Editorial Noise Grain Texture */}
      <div
        aria-hidden="true"
        className="story-noise-overlay absolute inset-0 opacity-15 pointer-events-none mix-blend-overlay"
      />

      {backdropImageUrl && (
        <>
          <img
            src={backdropImageUrl}
            alt="Fundo da dupla"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#1D4ED8]/75 via-black/35 to-[#0B101B]/80 pointer-events-none" />
        </>
      )}

      {/* Top Header */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="text-[8.5px] font-extrabold tracking-[0.18em] opacity-90 uppercase truncate">
          CODA HUMAN ATLAS · {sync.relationship.shortLabel}
        </div>
        <div className="text-[10px] font-mono-tabular font-bold opacity-95 shrink-0">
          {metaA.mbti.code} × {metaB.mbti.code}
        </div>
      </div>

      {/* Center Archetype + Giant Score + First Names + Mini Radar + 7 Tags */}
      <div className="relative z-10 flex-1 flex flex-col justify-between gap-2 my-1.5">
        <div>
          <div className="font-display text-[1.45rem] font-extrabold leading-[1.04] tracking-[-0.03em] text-white">
            {sync.archetype}
          </div>
          <div className="h-[2px] w-9 bg-white my-2" />
          <div className="flex items-baseline gap-2.5">
            <div className="font-display text-[2.8rem] font-extrabold leading-none tracking-[-0.04em] text-white tabular-nums">
              {sync.score}%
            </div>
            <div className="min-w-0">
              <div className="text-[10.5px] font-extrabold tracking-[0.04em] uppercase text-white truncate">
                {firstNameA} ({metaA.mbti.code}) &amp; {firstNameB} ({metaB.mbti.code})
              </div>
              <div className="text-[8.5px] font-mono-tabular uppercase tracking-[0.12em] text-white/80 truncate">
                {sync.relationship.shortLabel} · {metaA.mbti.group} × {metaB.mbti.group}
              </div>
            </div>
          </div>
        </div>

        {/* Mini Translucent Radar */}
        <div className="rounded-2xl bg-black/22 border border-white/25 px-2 py-1.5 backdrop-blur-sm">
          <svg viewBox="0 0 300 200" className="w-full max-w-[150px] mx-auto h-auto">
            <polygon
              points="150,26 245,81 218,183 82,183 55,81"
              fill="none"
              stroke="rgba(255,255,255,0.34)"
              strokeWidth="1"
            />
            <polygon
              points="150,56 213,93 195,160 105,160 87,93"
              fill="none"
              stroke="rgba(255,255,255,0.18)"
              strokeWidth="1"
              strokeDasharray="3,3"
            />
            <line x1="150" y1="115" x2="150" y2="26" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
            <line x1="150" y1="115" x2="245" y2="81" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
            <line x1="150" y1="115" x2="218" y2="183" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
            <line x1="150" y1="115" x2="82" y2="183" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
            <line x1="150" y1="115" x2="55" y2="81" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />

            <polygon
              points={polyA}
              fill="rgba(255,255,255,0.3)"
              stroke="#FFFFFF"
              strokeWidth="2.4"
            />
            <polygon
              points={polyB}
              fill="rgba(255,224,130,0.24)"
              stroke="#FFE082"
              strokeWidth="2.4"
            />

            <text x="150" y="16" textAnchor="middle" fill="rgba(255,255,255,0.92)" fontSize="9.5" fontWeight="600">
              Urgência
            </text>
            <text x="251" y="84" textAnchor="start" fill="rgba(255,255,255,0.92)" fontSize="9" fontWeight="600">
              Fala
            </text>
            <text x="222" y="196" textAnchor="middle" fill="rgba(255,255,255,0.92)" fontSize="9.5" fontWeight="600">
              Silêncio
            </text>
            <text x="78" y="196" textAnchor="middle" fill="rgba(255,255,255,0.92)" fontSize="9.5" fontWeight="600">
              Autonomia
            </text>
            <text x="49" y="84" textAnchor="end" fill="rgba(255,255,255,0.92)" fontSize="9" fontWeight="600">
              Vínculo
            </text>
          </svg>
        </div>

        {/* 7 Viral Quick Tags */}
        <div className="grid grid-cols-2 gap-1">
          {sevenTags.map((tag, idx) => (
            <div
              key={tag}
              className={`flex items-center gap-1.5 px-2 py-1 rounded-lg bg-black/24 border border-white/20 ${
                idx === 6 ? 'col-span-2' : ''
              }`}
            >
              <span className="font-mono-tabular text-[8px] font-bold text-[#FFE082] shrink-0">
                0{idx + 1}
              </span>
              <span className="text-[9px] font-semibold text-white truncate">
                {tag}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Watermark */}
      <div className="relative z-10 flex items-center justify-between text-[8.5px] font-medium text-white/85 pt-1">
        <span className="font-mono-tabular">
          {firstNameA} × {firstNameB}
        </span>
        <span>Coda Human Atlas • @codastation_</span>
      </div>
    </div>
  );
};

interface StoriesCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  metaA: PartnerMeta;
  metaB: PartnerMeta;
  sync: CoupleSyncResult;
  premiumUnlocked: boolean;
  onOpenPixModal: () => void;
  backdropImageUrl: string | null;
  onBackdropChange: (url: string | null) => void;
  onToast: (msg: string) => void;
}

export const StoriesCardModal: React.FC<StoriesCardModalProps> = ({
  isOpen,
  onClose,
  metaA,
  metaB,
  sync,
  premiumUnlocked,
  onOpenPixModal,
  backdropImageUrl,
  onBackdropChange,
  onToast,
}) => {
  const [resolution, setResolution] = useState<StoryResolution>('4K');
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const locked = !premiumUnlocked;

  const handleDownload = async () => {
    if (locked) {
      onOpenPixModal();
      return;
    }
    try {
      setDownloading(true);
      await downloadStoryPng({
        metaA,
        metaB,
        sync,
        resolution,
        backdropImageUrl,
      });
      setDownloaded(true);
      onToast(`Card 9:16 (${resolution}) baixado com sucesso!`);
      setTimeout(() => setDownloaded(false), 2400);
    } catch {
      onToast('Erro ao gerar imagem PNG. Tente novamente.');
    } finally {
      setDownloading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onBackdropChange(reader.result);
        onToast('Foto aplicada ao fundo do Card 9:16.');
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-2.5 sm:p-4 bg-black/50 dark:bg-black/80 backdrop-blur-md overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Compartilhar seus resultados"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-4xl bento-glass-elevated rounded-[24px] sm:rounded-[32px] p-4 sm:p-7 max-h-[94dvh] overflow-y-auto my-auto"
          >
            <div className="flex items-center justify-between gap-3 pb-4 sm:pb-5 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl premium-rose-gold-icon flex items-center justify-center shrink-0">
                  <Crown className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="mono-label text-[var(--title-gold)] truncate">
                    Edição Premium · Formato 9:16 Vertical (7 Tags)
                  </div>
                  <h2 className="font-display text-lg sm:text-2xl font-extrabold text-[var(--ink)] mt-0.5 tracking-tight truncate">
                    Compartilhar seus resultados
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar modal"
                className="min-h-[40px] min-w-[40px] sm:min-h-[44px] sm:min-w-[44px] rounded-full surface-soft hover:bg-[var(--surface-hover)] flex items-center justify-center text-[var(--ink-secondary)] hover:text-[var(--ink)] transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative rounded-3xl overflow-hidden mt-4 sm:mt-6">
              <div
                className={`grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-6 items-center transition-all duration-300 ${
                  locked ? 'blur-[8px] opacity-45 pointer-events-none select-none min-h-[440px]' : ''
                }`}
                aria-hidden={locked}
              >
                <div className="md:col-span-6">
                  <StoriesCardPreview
                    metaA={metaA}
                    metaB={metaB}
                    sync={sync}
                    backdropImageUrl={backdropImageUrl}
                  />
                </div>

                <div className="md:col-span-6 space-y-6">
                  <div className="space-y-2">
                    <h3 className="font-display text-lg font-extrabold text-[var(--ink)]">
                      Card 9:16 para Instagram Stories
                    </h3>
                    <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                      Primeiros nomes da dupla, arquétipo{' '}
                      <strong className="text-[var(--ink)]">{sync.archetype}</strong>, mini radar de{' '}
                      {metaA.mbti.code} × {metaB.mbti.code}, 7 tags rápidas e marca d&apos;água discreta.
                    </p>
                  </div>

                  {/* Resolution Selector (1K, 2K, 4K) */}
                  <div className="space-y-2">
                    <div className="mono-label">Qualidade de Exportação (9:16)</div>
                    <div className="grid grid-cols-3 gap-2 p-1 rounded-2xl surface-soft">
                      {(
                        [
                          { id: '1K', sub: '1080×1920' },
                          { id: '2K', sub: '1440×2560' },
                          { id: '4K', sub: '2160×3840' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setResolution(opt.id)}
                          className={`min-h-[44px] rounded-xl px-2 py-2 text-center transition-colors cursor-pointer ${
                            resolution === opt.id
                              ? 'tinder-gradient text-white font-bold shadow-sm'
                              : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                          }`}
                        >
                          <div className="text-xs font-mono-tabular">{opt.id}</div>
                          <div className="text-[10px] opacity-85 font-mono-tabular">{opt.sub}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Optional Pair Photo Backdrop */}
                  <div className="space-y-2">
                    <div className="mono-label">Foto da dupla ao fundo (opcional)</div>
                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <div className="flex items-center gap-2">
                      <MotionButton
                        type="button"
                        onClick={() => fileRef.current?.click()}
                        className="flex-1 min-h-[44px] px-4 py-2.5 rounded-full surface-soft hover:bg-[var(--surface-hover)] text-xs font-semibold text-[var(--ink)] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        <ImagePlus className="w-4 h-4 text-[var(--accent)]" />
                        {backdropImageUrl ? 'Trocar foto de fundo' : 'Adicionar foto de fundo'}
                      </MotionButton>
                      {backdropImageUrl && (
                        <MotionButton
                          type="button"
                          onClick={() => onBackdropChange(null)}
                          aria-label="Remover foto"
                          className="min-h-[44px] min-w-[44px] rounded-full bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-600 dark:text-rose-400 flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </MotionButton>
                      )}
                    </div>
                  </div>

                  <MotionButton
                    type="button"
                    onClick={handleDownload}
                    disabled={downloading}
                    className="w-full min-h-[52px] px-6 py-3.5 rounded-full tinder-gradient text-white font-bold text-sm inline-flex items-center justify-center gap-2.5 shadow-lg shadow-[#2563EB]/25 cursor-pointer disabled:opacity-60"
                  >
                    {downloading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : downloaded ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Download className="w-4 h-4" />
                    )}
                    <span>
                      {downloading
                        ? 'Renderizando PNG...'
                        : downloaded
                        ? 'Imagem Baixada!'
                        : `Baixar Imagem para Stories (PNG ${resolution})`}
                    </span>
                  </MotionButton>
                </div>
              </div>

              {/* FREEMIUM BLUR OVERLAY WHEN LOCKED */}
              {locked && (
                <div className="absolute inset-0 z-20 flex items-center justify-center p-3 sm:p-5 bg-[var(--bg)]/70 backdrop-blur-[3px] overflow-y-auto">
                  <div className="max-w-md w-full bento-glass-elevated rounded-[24px] sm:rounded-[28px] p-5 sm:p-7 text-center space-y-3.5 sm:space-y-4">
                    <div className="w-11 h-11 sm:w-12 sm:h-12 mx-auto rounded-2xl premium-rose-gold-icon flex items-center justify-center">
                      <Crown className="w-5 h-5 sm:w-6 sm:h-6" />
                    </div>
                    <div className="space-y-1.5">
                      <div className="mono-label text-[var(--title-gold)]">
                        Promoção de Fase Inicial · App Ainda Não Finalizado
                      </div>
                      <h3 className="font-display text-base sm:text-xl font-extrabold text-[var(--ink)] leading-snug">
                        Desbloqueie o Gerador de Stories + Área VIP por R$ 6,99 no Pix
                      </h3>
                      <p className="text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed">
                        Valor promocional (de <span className="line-through">R$ 14,90</span> por <strong>R$ 6,99</strong>) por o aplicativo ainda não estar na fase final. Exporte o card 9:16 oficial com as 7 tags da dupla.
                      </p>
                    </div>
                    <MotionButton
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenPixModal();
                      }}
                      className="w-full min-h-[46px] px-5 py-3 rounded-full tinder-gradient text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-[#2563EB]/25 cursor-pointer"
                    >
                      <Lock className="w-4 h-4 shrink-0" />
                      <span>Desbloquear por R$ 6,99 (Promo)</span>
                    </MotionButton>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
