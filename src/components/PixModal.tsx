import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Copy,
  Check,
  MessageCircle,
  LockOpen,
  Lock,
  ShieldCheck,
  Crown,
  FileText,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { MotionButton, TACTILE_BUTTON_MOTION } from './MotionButton';

interface PixModalProps {
  isOpen: boolean;
  onClose: () => void;
  coupleLabel: string;
  initialAcceptedTerms?: boolean;
  onUnlockSuccess: () => void;
  onOpenTerms: () => void;
  onToast: (msg: string) => void;
}

// Chave Pix Aleatória oficial configurada
const PIX_CHAVE_ALEATORIA = '3f7a8e2c-ed39-4895-82d4-47fe94bb891c';

// Código Pix Copia e Cola oficial com valor promocional de R$ 6,99 (CRC16 validado)
const PIX_COPIA_E_COLA =
  '00020126580014BR.GOV.BCB.PIX01363f7a8e2c-ed39-4895-82d4-47fe94bb891c52040000530398654046.995802BR5924LABORATORIO DE SINCRONIA6014RIO DE JANEIRO62200516SINCRONIAVIP06996304C896';

// Substitua pelo seu número de WhatsApp com DDI + DDD (ex: 5521999999999)
const WHATSAPP_NUMBER = '5521999999999';

export const PixModal: React.FC<PixModalProps> = ({
  isOpen,
  onClose,
  coupleLabel,
  initialAcceptedTerms = false,
  onUnlockSuccess,
  onOpenTerms,
  onToast,
}) => {
  const [acceptedTerms, setAcceptedTerms] = useState(initialAcceptedTerms);
  const [copiedRandom, setCopiedRandom] = useState(false);
  const [copiedPayload, setCopiedPayload] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [codeError, setCodeError] = useState('');
  const [verifyingCode, setVerifyingCode] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setAcceptedTerms(initialAcceptedTerms);
      setCodeError('');
    }
  }, [isOpen, initialAcceptedTerms]);

  const handleCopyRandomKey = async () => {
    if (!acceptedTerms) {
      onToast('Marque "Li e aceito os Termos e Condições" para tirar o blur do Pix.');
      return;
    }
    try {
      await navigator.clipboard.writeText(PIX_CHAVE_ALEATORIA);
      setCopiedRandom(true);
      onToast('Chave Pix aleatória copiada!');
      setTimeout(() => setCopiedRandom(false), 2600);
    } catch {
      onToast('Copie a chave aleatória manualmente no campo exibido.');
    }
  };

  const handleCopyPayload = async () => {
    if (!acceptedTerms) {
      onToast('Marque "Li e aceito os Termos e Condições" para tirar o blur do Pix.');
      return;
    }
    try {
      await navigator.clipboard.writeText(PIX_COPIA_E_COLA);
      setCopiedPayload(true);
      onToast('Pix Copia e Cola de R$ 6,99 copiado!');
      setTimeout(() => setCopiedPayload(false), 2600);
    } catch {
      onToast('Copie o código Pix manualmente no campo exibido.');
    }
  };

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Olá! Acabei de fazer o Pix promocional de R$ 6,99 para desbloquear os recursos VIP (${coupleLabel}) no Coda Human Atlas. Segue meu comprovante:`
  )}`;

  const handleActivateCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!acceptedTerms) {
      setCodeError('Você precisa marcar e aceitar os Termos e Condições antes de validar o código.');
      return;
    }
    const cleaned = codeInput.trim().toUpperCase();
    if (!cleaned) {
      setCodeError('Digite o código de liberação enviado após o pagamento via Pix.');
      return;
    }

    setVerifyingCode(true);
    setCodeError('');
    try {
      const res = await fetch('/api/premium/verify-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: cleaned, acceptedTerms }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.valid === true) {
        setCodeError('');
        setCodeInput('');
        onUnlockSuccess();
        onClose();
      } else {
        setCodeError(
          data.error ||
            'Código inválido ou não reconhecido. Envie o comprovante do Pix no WhatsApp para receber seu código de liberação.'
        );
      }
    } catch {
      setCodeError('Erro ao verificar o código. Tente novamente em instantes.');
    } finally {
      setVerifyingCode(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-2.5 sm:p-4 bg-black/50 dark:bg-black/80 backdrop-blur-md overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Desbloquear Área Premium via Pix"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-lg bento-glass-elevated rounded-[24px] sm:rounded-[32px] p-4 sm:p-6 space-y-4 sm:space-y-5 max-h-[94dvh] overflow-y-auto my-auto"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5 sm:gap-3 min-w-0">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl premium-gold-icon flex items-center justify-center shrink-0">
                  <Crown className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="mono-label text-[var(--title-gold)] inline-flex items-center gap-1 flex-wrap">
                    <Sparkles className="w-3 h-3 shrink-0" />
                    <span>Promoção Beta · Pagamento Único via Pix</span>
                  </div>
                  <h2 className="font-display text-lg sm:text-2xl font-extrabold text-[var(--ink)] mt-0.5 tracking-tight leading-snug">
                    Desbloquear Recursos VIP
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar modal Pix"
                className="min-h-[40px] min-w-[40px] sm:min-h-[44px] sm:min-w-[44px] rounded-full bg-[var(--surface-soft)] hover:bg-[var(--surface-hover)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--ink-secondary)] hover:text-[var(--ink)] shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* PROMO BANNER EXPLAINING EARLY STAGE APP DISCOUNT */}
            <div className="px-3.5 py-2.5 rounded-2xl bg-amber-500/12 border border-amber-500/35 text-xs text-[var(--ink)] leading-relaxed flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-[var(--title-gold)] shrink-0 mt-0.5" />
              <span>
                <strong className="text-[var(--title-gold)]">Preço promocional (R$ 6,99):</strong>{' '}
                como o aplicativo ainda não está na fase final, você garante todos os recursos VIP com desconto especial de lançamento (de{' '}
                <span className="line-through opacity-70">R$ 14,90</span> por{' '}
                <strong className="text-[var(--title-rose)]">R$ 6,99</strong>).
              </span>
            </div>

            {/* MANDATORY TERMS & CONDITIONS CHECKBOX GATE */}
            <div
              className={`p-3.5 sm:p-4 rounded-2xl border transition-colors ${
                acceptedTerms
                  ? 'bg-emerald-500/10 border-emerald-500/35'
                  : 'bg-amber-500/10 border-amber-500/35'
              }`}
            >
              <label className="flex items-start gap-2.5 sm:gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-0.5 w-5 h-5 rounded accent-[#2563EB] shrink-0 cursor-pointer"
                />
                <span className="text-xs sm:text-sm text-[var(--ink)] leading-relaxed">
                  <strong>Li e aceito os Termos e Condições de Uso</strong> e compreendo que o
                  conteúdo tem caráter educativo e relacional.{' '}
                  <button
                    type="button"
                    onClick={onOpenTerms}
                    className="inline-flex items-center gap-1 font-bold text-[var(--title-rose)] underline underline-offset-4 hover:opacity-80 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Ler Termos e Condições gerados</span>
                  </button>
                </span>
              </label>
            </div>

            {/* GATED PIX PAYMENT SECTION (BLURRED UNTIL TERMS ARE CHECKED) */}
            <div className="relative rounded-2xl overflow-hidden">
              <div
                className={`space-y-3.5 sm:space-y-4 transition-all duration-300 ${
                  !acceptedTerms
                    ? 'blur-[10px] opacity-35 select-none pointer-events-none min-h-[340px]'
                    : ''
                }`}
                aria-hidden={!acceptedTerms}
              >
                {/* Price & QR Code */}
                <div className="flex items-center justify-between gap-3 p-3.5 sm:p-4 rounded-2xl surface-soft">
                  <div className="space-y-1 min-w-0">
                    <div className="inline-flex flex-wrap items-center gap-1.5 text-[11px] font-mono-tabular">
                      <span className="line-through text-[var(--ink-muted)]">R$ 14,90</span>
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-[var(--title-gold)] font-bold">
                        PROMO FASE INICIAL
                      </span>
                    </div>
                    <div className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--title-rose)] tabular-nums leading-none">
                      R$ 6,99
                    </div>
                    <div className="text-[11px] sm:text-xs text-[var(--ink-secondary)] leading-snug">
                      Guia Completo · Stories 9:16 · Teste Juntos Ao Vivo
                    </div>
                  </div>

                  {/* QR Code Pix */}
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white p-1.5 sm:p-2 border border-black/10 shadow-sm shrink-0 flex items-center justify-center">
                    <svg viewBox="0 0 29 29" className="w-full h-full" aria-label="QR Code Pix">
                      <rect width="29" height="29" fill="#FFFFFF" />
                      <path
                        fill="#111113"
                        d="M1,1h7v7h-7zM2,2v5h5v-5zM3,3h3v3h-3zM21,1h7v7h-7zM22,2v5h5v-5zM23,3h3v3h-3zM1,21h7v7h-7zM2,22v5h5v-5zM3,23h3v3h-3zM10,2h2v2h-2zM14,1h3v2h-3zM11,6h4v2h-4zM17,5h2v4h-2zM10,10h3v3h-3zM15,10h4v2h-4zM2,11h3v2h-3zM7,12h2v4h-2zM12,14h5v3h-5zM20,11h3v3h-3zM25,10h3v4h-3zM19,16h4v2h-4zM25,16h3v3h-3zM10,19h3v4h-3zM15,20h3v2h-3zM20,21h4v3h-4zM26,22h2v5h-2zM14,24h4v3h-4zM21,26h3v2h-3z"
                      />
                    </svg>
                  </div>
                </div>

                {/* Random Pix Key */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[var(--ink-secondary)]">
                    <span>Chave Pix Aleatória</span>
                    <button
                      type="button"
                      disabled={!acceptedTerms}
                      onClick={handleCopyRandomKey}
                      className="inline-flex items-center gap-1 text-[var(--title-rose)] font-bold hover:opacity-80 cursor-pointer disabled:opacity-40 shrink-0"
                    >
                      {copiedRandom ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedRandom ? 'Copiada!' : 'Copiar chave'}</span>
                    </button>
                  </div>
                  <div className="p-2.5 sm:p-3 rounded-xl surface-soft font-mono-tabular text-[11px] sm:text-xs font-semibold text-[var(--ink)] break-all select-all">
                    {PIX_CHAVE_ALEATORIA}
                  </div>
                </div>

                {/* Pix Copia e Cola */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[var(--ink-secondary)]">
                    Pix Copia e Cola (R$ 6,99 promocional)
                  </div>
                  <div className="p-2.5 sm:p-3 rounded-xl surface-soft font-mono-tabular text-[10px] sm:text-[11px] text-[var(--ink-secondary)] break-all select-all">
                    {PIX_COPIA_E_COLA}
                  </div>
                  <MotionButton
                    type="button"
                    disabled={!acceptedTerms}
                    onClick={handleCopyPayload}
                    className="w-full min-h-[46px] px-4 py-2.5 rounded-full bg-[var(--ink)] text-[var(--bg)] hover:opacity-90 font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-opacity cursor-pointer shadow-md disabled:opacity-40"
                  >
                    {copiedPayload ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>
                      {copiedPayload ? 'Pix Copia e Cola Copiado!' : 'Copiar Pix Copia e Cola'}
                    </span>
                  </MotionButton>
                </div>

                {/* WhatsApp Receipt CTA */}
                <motion.a
                  href={acceptedTerms ? whatsappUrl : '#'}
                  target={acceptedTerms ? '_blank' : undefined}
                  rel={acceptedTerms ? 'noopener noreferrer' : undefined}
                  onClick={(e) => {
                    if (!acceptedTerms) {
                      e.preventDefault();
                      onToast('Aceite os Termos e Condições primeiro.');
                    }
                  }}
                  {...TACTILE_BUTTON_MOTION}
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-full tinder-gradient text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-[#2563EB]/20"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>Enviar Comprovante no WhatsApp</span>
                </motion.a>

                {/* Code Unlock Form (Strict server-side validation, no free bypass) */}
                <form
                  onSubmit={handleActivateCode}
                  className="pt-3.5 border-t border-[var(--border-subtle)] space-y-2.5"
                >
                  <div className="text-xs text-[var(--ink-muted)]">
                    Após enviar o comprovante do Pix no WhatsApp, insira seu código de ativação:
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      disabled={!acceptedTerms || verifyingCode}
                      value={codeInput}
                      onChange={(e) => setCodeInput(e.target.value)}
                      placeholder="Código de liberação do WhatsApp"
                      className="flex-1 min-h-[44px] surface-soft focus:border-[var(--accent)] rounded-full px-4 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] outline-none uppercase font-mono-tabular disabled:opacity-50"
                    />
                    <MotionButton
                      type="submit"
                      disabled={!acceptedTerms || verifyingCode}
                      className="min-h-[44px] px-5 rounded-full bg-[var(--surface-soft)] hover:bg-[var(--surface-hover)] border border-[var(--border-strong)] text-xs font-bold text-[var(--ink)] inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors disabled:opacity-50"
                    >
                      {verifyingCode ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--accent)]" />
                      ) : (
                        <LockOpen className="w-3.5 h-3.5 text-[var(--accent)]" />
                      )}
                      {verifyingCode ? 'Validando...' : 'Desbloquear'}
                    </MotionButton>
                  </div>
                  {codeError && <p className="text-xs text-rose-600 dark:text-rose-300">{codeError}</p>}
                  <div className="flex items-center gap-1.5 text-[11px] text-[var(--ink-muted)] pt-0.5">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span>Liberação salva automaticamente após confirmação do pagamento.</span>
                  </div>
                </form>
              </div>

              {/* Lock Overlay when Terms & Conditions Not Accepted */}
              {!acceptedTerms && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center p-4 sm:p-5 text-center bg-[var(--surface)]/65 backdrop-blur-[2px]">
                  <div className="w-11 h-11 rounded-2xl bg-[var(--surface)] border border-[var(--border-strong)] shadow-lg flex items-center justify-center text-[var(--title-rose)] mb-2.5">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div className="font-bold text-sm sm:text-base text-[var(--ink)] max-w-xs">
                    QR Code e Chave Pix bloqueados
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--ink-secondary)] mt-1 max-w-xs leading-relaxed">
                    Marque a caixa <strong>“Li e aceito os Termos e Condições de Uso”</strong> acima para tirar o blur e exibir o Pix de <strong>R$ 6,99</strong>.
                  </p>
                  <button
                    type="button"
                    onClick={onOpenTerms}
                    className="mt-3 min-h-[38px] px-4 py-1.5 rounded-full surface-soft hover:bg-[var(--surface-hover)] text-xs font-bold text-[var(--title-rose)] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Abrir Termos e Condições</span>
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
