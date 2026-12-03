import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ShieldCheck, Heart, FileText, Lock, Info } from 'lucide-react';
import { MotionButton } from './MotionButton';

interface TermsPageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onReturnToPix: () => void;
  onAcceptAndReturnToPix?: () => void;
}

/**
 * Hidden legal & disclaimers page (not listed in any navigation menu).
 * Accessible only via link inside the Pix checkout modal or discreet legal link,
 * always offering a direct button back to the Pix payment box.
 */
export const TermsPageModal: React.FC<TermsPageModalProps> = ({
  isOpen,
  onClose,
  onReturnToPix,
  onAcceptAndReturnToPix,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[60] bg-[var(--bg)] text-[var(--ink)] overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Termos de Uso, Avisos e Privacidade"
        >
          {/* Sticky Top Return Bar */}
          <div className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--surface-elevated)] backdrop-blur-xl">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
              <MotionButton
                type="button"
                onClick={onReturnToPix}
                className="min-h-[42px] px-4 py-2 rounded-full tinder-gradient text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-md shadow-[#2563EB]/20 cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Voltar para o pagamento (Pix)</span>
              </MotionButton>

              <button
                type="button"
                onClick={onClose}
                className="min-h-[40px] px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink)] hover:bg-[var(--surface-soft)] transition-colors cursor-pointer"
              >
                Voltar ao início
              </button>
            </div>
          </div>

          {/* Legal & Disclaimers Content */}
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
            <header className="space-y-3">
              <div className="inline-flex items-center gap-2 mono-label text-[var(--title-rose)]">
                <FileText className="w-3.5 h-3.5" />
                <span>Documento Legal &amp; Transparência</span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--ink)] tracking-tight">
                Termos de Uso, Avisos &amp; Privacidade
              </h1>
              <p className="text-sm sm:text-base text-[var(--ink-secondary)] leading-relaxed">
                Leia com atenção antes de concluir seu pagamento via Pix no{' '}
                <strong className="text-[var(--ink)]">Coda Human Atlas (Atlas das Relações Humanas)</strong>.
              </p>
            </header>

            <div className="space-y-5">
              <article className="bento-glass rounded-[28px] p-6 space-y-3">
                <div className="flex items-center gap-2.5">
                  <Info className="w-5 h-5 text-[var(--title-rose)] shrink-0" />
                  <h2 className="card-title-mono text-base sm:text-lg text-[var(--title-rose)]">
                    1. Natureza Educativa e Relacional (Aviso Não-Clínico)
                  </h2>
                </div>
                <p className="text-sm sm:text-[15px] text-[var(--ink-secondary)] leading-relaxed">
                  Todo o conteúdo disponibilizado nesta plataforma — incluindo o Teste MBTI, índices de sincronia,
                  gráficos de ritmo emocional, leituras assistidas por inteligência artificial, referências educativas
                  à CID-11 (Capítulo 06), simuladores de conflito e o Guia Completo para os Dois — possui caráter
                  exclusivamente <strong className="text-[var(--ink)]">educativo, reflexivo e de autoconhecimento relacional</strong>.
                </p>
                <p className="text-sm sm:text-[15px] text-[var(--ink-secondary)] leading-relaxed">
                  Este aplicativo <strong className="text-[var(--ink)]">não realiza diagnósticos médicos ou psicológicos</strong> e
                  não substitui psicoterapia, terapia de casal, avaliação psiquiátrica ou atendimento de emergência em saúde mental.
                  Em caso de sofrimento intenso ou risco, procure um profissional habilitado ou ligue 188 (CVV no Brasil).
                </p>
              </article>

              <article className="bento-glass rounded-[28px] p-6 space-y-3">
                <div className="flex items-center gap-2.5">
                  <Lock className="w-5 h-5 text-[var(--title-gold)] shrink-0" />
                  <h2 className="card-title-mono text-base sm:text-lg text-[var(--title-gold)]">
                    2. Pagamento Único via Pix e Liberação do Guia Completo
                  </h2>
                </div>
                <p className="text-sm sm:text-[15px] text-[var(--ink-secondary)] leading-relaxed">
                  O acesso aos recursos VIP (<strong className="text-[var(--ink)]">Guia completo p/ os dois</strong>,
                  Card Stories 9:16 e <strong className="text-[var(--ink)]">Teste Juntos Ao Vivo</strong>) é concedido
                  mediante pagamento único via Pix no valor promocional de <strong className="text-[var(--ink)]">R$ 6,99</strong>{' '}
                  (desconto especial enquanto o aplicativo ainda não está na fase final, sem mensalidades ou cobranças recorrentes).
                </p>
                <p className="text-sm sm:text-[15px] text-[var(--ink-secondary)] leading-relaxed">
                  Após realizar o Pix utilizando o QR Code, a Chave Aleatória ou o código Copia e Cola, envie o comprovante
                  pelo WhatsApp indicado na tela de pagamento para receber ou confirmar seu código de liberação imediata.
                  Por se tratar de produto digital de consumo instantâneo, dúvidas ou solicitações de suporte são tratadas
                  diretamente pelo canal oficial de atendimento informado no checkout.
                </p>
              </article>

              <article className="bento-glass rounded-[28px] p-6 space-y-3">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-5 h-5 text-[var(--title-emerald)] shrink-0" />
                  <h2 className="card-title-mono text-base sm:text-lg text-[var(--title-emerald)]">
                    3. Privacidade, Dados Locais, Nuvem e Fotos
                  </h2>
                </div>
                <p className="text-sm sm:text-[15px] text-[var(--ink-secondary)] leading-relaxed">
                  Os nomes, tipos de relação, perfis MBTI, notas e configurações são salvos localmente no seu navegador
                  (<code className="font-mono text-xs">localStorage</code>). Caso você opte por entrar com sua conta Google,
                  seus dados também são armazenados de forma privada em sua conta via Firebase Firestore, acessíveis apenas por você.
                </p>
                <p className="text-sm sm:text-[15px] text-[var(--ink-secondary)] leading-relaxed">
                  Fotos enviadas opcionalmente para o Card 9:16 de Stories ou para análise visual são utilizadas
                  apenas durante a sessão solicitada para gerar o card ou a resposta visual e não são publicadas automaticamente
                  em nenhuma rede social.
                </p>
              </article>

              <article className="bento-glass rounded-[28px] p-6 space-y-3">
                <div className="flex items-center gap-2.5">
                  <Heart className="w-5 h-5 text-[var(--title-coral)] shrink-0" />
                  <h2 className="card-title-mono text-base sm:text-lg text-[var(--title-coral)]">
                    4. Propriedade Intelectual e Uso Pessoal
                  </h2>
                </div>
                <p className="text-sm sm:text-[15px] text-[var(--ink-secondary)] leading-relaxed">
                  O layout, ilustrações, textos do Guia Completo e identidade do{' '}
                  <strong className="text-[var(--ink)]">Coda Human Atlas • @codastation_</strong> destinam-se ao uso
                  pessoal e compartilhamento dos cards 9:16 em redes sociais. É proibida a revenda ou reprodução comercial
                  integral sem autorização prévia.
                </p>
              </article>
            </div>

            {/* Bottom Direct Return to Pix Payment CTA */}
            <div className="bento-glass rounded-[28px] p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-center sm:text-left">
                <div className="font-bold text-[var(--ink)] text-base">
                  Pronto para continuar com segurança?
                </div>
                <p className="text-xs sm:text-sm text-[var(--ink-secondary)]">
                  Volte direto para a tela de pagamento e marque a caixa de aceite para liberar o Pix.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                {onAcceptAndReturnToPix && (
                  <MotionButton
                    type="button"
                    onClick={onAcceptAndReturnToPix}
                    className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-full tinder-gradient text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-[#2563EB]/25 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Aceitar Termos e Liberar Pix</span>
                  </MotionButton>
                )}
                <MotionButton
                  type="button"
                  onClick={onReturnToPix}
                  className="w-full sm:w-auto min-h-[48px] px-5 py-3 rounded-full surface-soft hover:bg-[var(--surface-hover)] text-[var(--ink)] font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Voltar ao Pix</span>
                </MotionButton>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
