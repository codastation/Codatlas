import React, { useState } from 'react';
import {
  Sparkles,
  Copy,
  Loader2,
  Compass,
} from 'lucide-react';
import { MotionButton } from './MotionButton';
import { CoupleIllustration } from './CoupleIllustrations';
import {
  type CoupleSyncState,
  type PartnerMeta,
  type CoupleSyncResult,
} from '../data/mbtiData';

interface CoupleInsightResponse {
  headline: string;
  deepDynamic: string;
  superpower: string;
  blindSpot: string;
  customBridgePhrase: string;
  microRitual: string;
}

interface GeminiLabPanelProps {
  state: CoupleSyncState;
  metaA: PartnerMeta;
  metaB: PartnerMeta;
  sync: CoupleSyncResult;
  onApplyPhotoToStories?: (dataUrl: string) => void;
  onToast: (msg: string) => void;
}

export const GeminiLabPanel: React.FC<GeminiLabPanelProps> = ({
  state,
  metaA,
  metaB,
  sync,
  onToast,
}) => {
  const [insightLoading, setInsightLoading] = useState(false);
  const [insight, setInsight] = useState<CoupleInsightResponse | null>(null);
  const [insightError, setInsightError] = useState<string | null>(null);

  const rel = sync.relationship;

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onToast(label);
    } catch {
      onToast('Não foi possível copiar automaticamente.');
    }
  };

  const handleGenerateInsight = async () => {
    setInsightLoading(true);
    setInsightError(null);
    try {
      const res = await fetch('/api/gemini/couple-insight', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nameA: metaA.config.name,
          nameB: metaB.config.name,
          mbtiA: metaA.mbti.code,
          mbtiB: metaB.mbti.code,
          socialClassA: `${metaA.cls.short} (${metaA.cls.full})`,
          socialClassB: `${metaB.cls.short} (${metaB.cls.full})`,
          cidsA: metaA.cids.map((c) => `${c.code} · ${c.popularName} (${c.name}): ${c.human}`),
          cidsB: metaB.cids.map((c) => `${c.code} · ${c.popularName} (${c.name}): ${c.human}`),
          notes: state.notes,
          syncScore: sync.score,
          archetype: sync.archetype,
          relationshipType: rel.key,
          relationshipLabel: rel.label,
          relationshipLiterature: rel.literatureRefs.join(' · '),
          relationshipSummary: rel.literatureSummary,
          symmetryLabel: rel.symmetryLabel,
          roleA: rel.roleALabel,
          roleB: rel.roleBLabel,
          structuralWeight: rel.weights.structuralWeight,
          weightBreakdown: sync.weightBreakdown,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Erro ao gerar leitura inteligente.');
      }
      setInsight(data);
    } catch (err) {
      setInsightError(err instanceof Error ? err.message : 'Erro ao conectar com a IA.');
    } finally {
      setInsightLoading(false);
    }
  };

  return (
    <section id="ia-lab" className="space-y-5">
      {/* Section Header with Icon BEFORE Title */}
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-[var(--title-violet)] shrink-0">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--ink)] tracking-tight">
            Leitura com IA
          </h2>
          <p className="text-sm text-[var(--ink-secondary)]">
            Explicação personalizada e frase pronta para o vínculo {rel.shortLabel}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5">
        {/* Card 1: Deep Relationship Reading */}
        <div className="bento-glass rounded-[24px] sm:rounded-[32px] p-4 sm:p-6 lg:p-7 flex flex-col justify-between gap-4 sm:gap-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 mono-label">
                  <Compass className="w-3.5 h-3.5 text-[var(--title-violet)]" />
                  <span>
                    {rel.shortLabel} · {metaA.config.name} × {metaB.config.name}
                  </span>
                </div>
                <h3 className="card-title-mono text-base sm:text-lg text-[var(--title-violet)]">
                  Resumo inteligente feito para vocês dois
                </h3>
              </div>
              <div className="w-24 shrink-0">
                <CoupleIllustration scene="ai-insight" className="w-full h-14" />
              </div>
            </div>
            <p className="text-sm sm:text-[15px] text-[var(--ink-secondary)] leading-relaxed">
              Com um clique, gere uma explicação sob medida para{' '}
              <strong className="text-[var(--ink)]">{metaA.config.name}</strong> e{' '}
              <strong className="text-[var(--ink)]">{metaB.config.name}</strong> no vínculo{' '}
              <strong className="text-[var(--ink)]">{rel.shortLabel}</strong>, considerando o jeito de cada um, a rotina, cuidados emocionais marcados e as notas salvas.
            </p>
          </div>

          {insightError && (
            <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-600 dark:text-rose-200">
              {insightError}
            </div>
          )}

          {insight ? (
            <div className="space-y-4 text-sm">
              <div className="text-base font-bold text-[var(--ink)] leading-snug">
                {insight.headline}
              </div>
              <p className="text-[var(--ink-secondary)] leading-relaxed">{insight.deepDynamic}</p>

              <div className="grid sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl surface-soft space-y-1">
                  <div className="text-xs font-bold text-[var(--title-emerald)]">Superpoder da Dupla</div>
                  <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">{insight.superpower}</p>
                </div>
                <div className="p-3.5 rounded-2xl surface-soft space-y-1">
                  <div className="text-xs font-bold text-[var(--title-gold)]">Ponto Cego</div>
                  <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">{insight.blindSpot}</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl surface-soft space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[var(--ink)]">Frase-Ponte Personalizada</span>
                  <button
                    type="button"
                    onClick={() => copyText(insight.customBridgePhrase, 'Frase-ponte copiada!')}
                    className="text-xs font-bold text-[var(--title-rose)] hover:opacity-80 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copiar
                  </button>
                </div>
                <p className="text-sm text-[var(--ink)] italic leading-relaxed">
                  {insight.customBridgePhrase}
                </p>
                <div className="text-xs text-[var(--ink-muted)] pt-1">
                  <span className="font-semibold text-[var(--ink-secondary)]">Ritual de 10 min:</span>{' '}
                  {insight.microRitual}
                </div>
              </div>
            </div>
          ) : (
            <div className="py-6 px-4 text-center text-xs sm:text-sm text-[var(--ink-muted)] border border-dashed border-[var(--border-strong)] rounded-2xl">
              Toque abaixo para gerar a leitura relacional ({rel.shortLabel}) de {metaA.config.name} &amp; {metaB.config.name}.
            </div>
          )}

          <MotionButton
            type="button"
            onClick={handleGenerateInsight}
            disabled={insightLoading}
            className="w-full min-h-[48px] px-5 py-3 rounded-full tinder-gradient text-sm font-bold text-white inline-flex items-center justify-center gap-2 shadow-md shadow-[#2563EB]/20 cursor-pointer disabled:opacity-60"
          >
            {insightLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>{insight ? 'Gerar Nova Leitura' : `Gerar Leitura · ${rel.shortLabel}`}</span>
          </MotionButton>
        </div>
      </div>
    </section>
  );
};
