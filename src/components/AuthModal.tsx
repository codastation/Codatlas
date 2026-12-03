import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Smartphone, LogOut, CloudCheck, Sparkles } from 'lucide-react';
import { type User } from 'firebase/auth';
import { MotionButton } from './MotionButton';
import { BrandEmblemSvg } from './BrandLogo';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  authReady: boolean;
  onSignInGoogle: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onContinueLocal: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  user,
  authReady,
  onSignInGoogle,
  onSignOut,
  onContinueLocal,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-2.5 sm:p-4 overflow-y-auto bg-black/45 dark:bg-black/75 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Opções de acesso ao Coda Human Atlas"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bento-glass-elevated rounded-[24px] sm:rounded-[32px] p-4 sm:p-8 my-auto max-h-[94dvh] overflow-y-auto space-y-5 sm:space-y-6 relative"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar janela de entrada"
              className="absolute right-5 top-5 min-h-[42px] min-w-[42px] rounded-full bg-[var(--surface-soft)] hover:bg-[var(--surface-hover)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--ink-secondary)] hover:text-[var(--ink)] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Brand Atlas Emblem */}
            <div className="flex flex-col items-center text-center space-y-3 pt-2">
              <div className="w-14 h-14 rounded-2xl atlas-crest-shell flex items-center justify-center">
                <BrandEmblemSvg idPrefix="auth-atlas" className="w-11 h-11" />
              </div>
              <div className="space-y-1">
                <h2 className="font-display text-2xl font-extrabold text-[var(--ink)] tracking-tight">
                  {user ? 'Sua Conta Conectada' : 'Entrar no Coda Human Atlas'}
                </h2>
                <p className="text-sm text-[var(--ink-secondary)] leading-relaxed max-w-xs mx-auto">
                  {user
                    ? 'Os perfis e as sincronias das suas relações estão salvos com segurança na nuvem e neste aparelho.'
                    : 'Escolha como prefere guardar seus perfis, tipos de relação e histórico de sincronias.'}
                </p>
              </div>
            </div>

            {user ? (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl surface-soft flex items-center gap-3.5">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || 'Foto da conta'}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-full object-cover border-2 border-[#2563EB]/40 shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full tinder-gradient text-white font-bold flex items-center justify-center text-lg shrink-0">
                      {(user.displayName || 'U').charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="font-bold text-[var(--ink)] truncate">
                      {user.displayName || 'Conta Google'}
                    </div>
                    <div className="text-xs text-[var(--ink-muted)] truncate">
                      {user.email}
                    </div>
                    <div className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">
                      <CloudCheck className="w-3.5 h-3.5" />
                      <span>Sincronia na nuvem ativa</span>
                    </div>
                  </div>
                </div>

                <MotionButton
                  type="button"
                  onClick={async () => {
                    await onSignOut();
                    onClose();
                  }}
                  className="w-full min-h-[48px] px-5 py-3 rounded-full bg-rose-500/12 hover:bg-rose-500/20 border border-rose-500/30 text-rose-600 dark:text-rose-300 font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sair da Conta Google</span>
                </MotionButton>
              </div>
            ) : (
              <div className="space-y-3">
                {/* Option 1: Sign in with Google */}
                <MotionButton
                  type="button"
                  disabled={!authReady}
                  onClick={async () => {
                    await onSignInGoogle();
                    onClose();
                  }}
                  className="w-full min-h-[54px] px-5 py-3.5 rounded-full tinder-gradient text-white font-bold text-sm sm:text-[15px] inline-flex items-center justify-center gap-3 shadow-lg shadow-[#2563EB]/25 transition-all cursor-pointer disabled:opacity-60"
                >
                  <span className="w-6 h-6 rounded-full bg-white flex items-center justify-center shrink-0">
                    <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                    </svg>
                  </span>
                  <span>Entrar com o Google</span>
                </MotionButton>

                <div className="flex items-center gap-3 py-1">
                  <div className="h-px flex-1 bg-[var(--border-subtle)]" />
                  <span className="text-xs font-medium text-[var(--ink-muted)]">ou</span>
                  <div className="h-px flex-1 bg-[var(--border-subtle)]" />
                </div>

                {/* Option 2: Continue Locally without account */}
                <MotionButton
                  type="button"
                  onClick={() => {
                    onContinueLocal();
                    onClose();
                  }}
                  className="w-full min-h-[54px] px-5 py-3.5 rounded-full bg-[var(--surface-soft)] hover:bg-[var(--surface-hover)] border border-[var(--border-strong)] text-[var(--ink)] font-bold text-sm sm:text-[15px] inline-flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
                >
                  <Smartphone className="w-4 h-4 text-[var(--accent)] shrink-0" />
                  <span>Continuar sem conta (só neste aparelho)</span>
                </MotionButton>

                <div className="flex items-center justify-center gap-1.5 text-xs text-[var(--ink-muted)] pt-2 text-center">
                  <Sparkles className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                  <span>Com o Google, seu histórico de relações acompanha você em qualquer tela.</span>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
