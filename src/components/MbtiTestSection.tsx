import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BrainCircuit,
  Heart,
  RotateCcw,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Users,
  Sparkles,
  Link2,
  Copy,
  Check,
  MessageCircle,
  Radio,
  UserPlus,
  Crown,
  Lock,
} from 'lucide-react';
import { MBTI_DB, getMbti, GROUP_PALETTES, computeCoupleSync, getPartnerMeta } from '../data/mbtiData';
import {
  MBTI_TEST_QUESTIONS,
  MBTI_LOVE_SIGNATURES,
  calculateMbtiTestResult,
} from '../data/mbtiTestData';
import { MbtiCharacterArt } from './MbtiCharacterArt';
import { CoupleIllustration } from './CoupleIllustrations';
import { HorizontalDragRail } from './HorizontalDragRail';
import { MotionButton, TACTILE_BUTTON_MOTION } from './MotionButton';

interface PartnerTestSlotState {
  name: string;
  connected: boolean;
  answers: Record<number, number>;
  currentQuestion: number;
  finished: boolean;
  resultCode: string | null;
  percentages: {
    E: number;
    S: number;
    T: number;
    J: number;
  } | null;
  updatedAt: string;
}

interface CollaborativeTestRoom {
  roomId: string;
  createdAt: string;
  updatedAt: string;
  partnerA: PartnerTestSlotState;
  partnerB: PartnerTestSlotState;
}

interface MbtiTestSectionProps {
  partnerAName: string;
  partnerBName: string;
  premiumUnlocked: boolean;
  forceTogetherNonce?: number;
  onOpenPixModal: () => void;
  onApplyMbtiToPartner: (slot: 'A' | 'B', mbtiCode: string) => void;
  onApplyCoupleFromLiveTest: (data: {
    nameA: string;
    mbtiA: string;
    nameB: string;
    mbtiB: string;
  }) => void;
  onToast: (msg: string) => void;
}

const LIKERT_OPTIONS = [
  { value: -2, label: 'Discordo totalmente', shortLabel: 'Discordo muito', color: '#88619A', sizeClass: 'w-14 h-14 sm:w-16 sm:h-16', iconSize: 'w-6 h-6' },
  { value: -1, label: 'Discordo um pouco', shortLabel: 'Discordo', color: '#88619A', sizeClass: 'w-11 h-11 sm:w-12 sm:h-12', iconSize: 'w-5 h-5' },
  { value: 0, label: 'Neutro / Depende', shortLabel: 'Neutro', color: '#94A3B8', sizeClass: 'w-9 h-9 sm:w-10 sm:h-10', iconSize: 'w-4 h-4' },
  { value: 1, label: 'Concordo um pouco', shortLabel: 'Concordo', color: '#33A474', sizeClass: 'w-11 h-11 sm:w-12 sm:h-12', iconSize: 'w-5 h-5' },
  { value: 2, label: 'Concordo totalmente', shortLabel: 'Concordo muito', color: '#33A474', sizeClass: 'w-14 h-14 sm:w-16 sm:h-16', iconSize: 'w-6 h-6' },
] as const;

export const MbtiTestSection: React.FC<MbtiTestSectionProps> = ({
  partnerAName,
  partnerBName,
  premiumUnlocked,
  forceTogetherNonce,
  onOpenPixModal,
  onApplyMbtiToPartner,
  onApplyCoupleFromLiveTest,
  onToast,
}) => {
  // Check URL params on mount for shared room invite (?sala=CODE&parceiro=B)
  const initialUrlRoom = useMemo(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const sala = (params.get('sala') || params.get('room') || '').toUpperCase().trim();
      const slotParam = (params.get('parceiro') || params.get('slot') || 'B').toUpperCase();
      const slot: 'A' | 'B' = slotParam === 'A' ? 'A' : 'B';
      return sala ? { roomId: sala, slot } : null;
    } catch {
      return null;
    }
  }, []);

  const [testMode, setTestMode] = useState<'individual' | 'together'>(
    initialUrlRoom ? 'together' : 'individual'
  );
  useEffect(() => {
    if (forceTogetherNonce && forceTogetherNonce > 0) {
      setTestMode('together');
    }
  }, [forceTogetherNonce]);
  const [targetSlot, setTargetSlot] = useState<'A' | 'B'>(
    initialUrlRoom ? initialUrlRoom.slot : 'A'
  );
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [finished, setFinished] = useState(false);

  // Collaborative Live Room state
  const [roomId, setRoomId] = useState<string>(initialUrlRoom?.roomId || '');
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [roomState, setRoomState] = useState<CollaborativeTestRoom | null>(null);
  const [creatingRoom, setCreatingRoom] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [myLiveName, setMyLiveName] = useState<string>(
    initialUrlRoom?.slot === 'B' ? partnerBName || 'Parceiro B' : partnerAName || 'Parceiro A'
  );
  const [hoveredLikert, setHoveredLikert] = useState<number | null>(null);

  const answeredCount = Object.keys(answers).length;
  const totalQuestions = MBTI_TEST_QUESTIONS.length;
  const currentQ = MBTI_TEST_QUESTIONS[currentIdx];

  const result = useMemo(() => {
    if (!finished) return null;
    return calculateMbtiTestResult(answers);
  }, [finished, answers]);

  const resultMbti = result ? getMbti(result.code) : null;
  const resultPalette = resultMbti ? GROUP_PALETTES[resultMbti.group] : null;

  // Sync local answers & progress to server when in live room
  const pushLiveUpdate = useCallback(
    async (
      activeRoomId: string,
      slot: 'A' | 'B',
      payload: {
        name?: string;
        answers?: Record<number, number>;
        currentQuestion?: number;
        finished?: boolean;
        resultCode?: string | null;
        percentages?: { E: number; S: number; T: number; J: number } | null;
      }
    ) => {
      if (!activeRoomId) return;
      try {
        const res = await fetch(`/api/test-rooms/${activeRoomId}/update`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            slot,
            ...payload,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.room) {
            setRoomState(data.room);
          }
        }
      } catch {
        // SSE stream will reconcile on reconnect
      }
    },
    []
  );

  // Connect to Server-Sent Events (SSE) stream whenever roomId, together mode & premium are active
  useEffect(() => {
    if (testMode !== 'together' || !roomId || !premiumUnlocked) return;

    const es = new EventSource(
      `/api/test-rooms/${encodeURIComponent(roomId)}/stream?slot=${targetSlot}`
    );

    es.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data);
        if (parsed.type === 'room:state' && parsed.room) {
          setRoomState(parsed.room);
        }
      } catch {
        // ignore malformed frames
      }
    };

    return () => {
      es.close();
    };
  }, [testMode, roomId, targetSlot, premiumUnlocked]);

  // Create a brand new live test room
  const handleCreateLiveRoom = async () => {
    if (!premiumUnlocked) {
      onToast('Recurso Premium: desbloqueie para fazer o Teste Juntos ao vivo por link!');
      onOpenPixModal();
      return;
    }
    setCreatingRoom(true);
    try {
      const res = await fetch('/api/test-rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nameA: partnerAName || 'Parceiro A',
          nameB: partnerBName || 'Parceiro B',
        }),
      });
      const data = await res.json();
      if (res.ok && data.roomId) {
        setRoomId(data.roomId);
        setRoomState(data.room);
        setTargetSlot('A');
        setMyLiveName(partnerAName || 'Parceiro A');
        setAnswers({});
        setCurrentIdx(0);
        setFinished(false);
        // Update browser URL cleanly without reload so user can also copy from address bar
        const nextUrl = `${window.location.pathname}?sala=${data.roomId}&parceiro=A#teste-mbti`;
        window.history.replaceState({}, '', nextUrl);
        onToast(`Sala ao vivo ${data.roomId} criada! Envie o link para seu par.`);
      } else {
        onToast('Não foi possível criar a sala ao vivo agora.');
      }
    } catch {
      onToast('Erro de conexão ao criar a sala.');
    } finally {
      setCreatingRoom(false);
    }
  };

  const handleJoinExistingRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!premiumUnlocked) {
      onToast('Recurso Premium: desbloqueie para entrar na sala ao vivo com seu par!');
      onOpenPixModal();
      return;
    }
    const cleaned = joinCodeInput.trim().toUpperCase();
    if (cleaned.length < 4) {
      onToast('Digite o código da sala (ex: A7K9P2).');
      return;
    }
    setRoomId(cleaned);
    setTargetSlot('B');
    setMyLiveName(partnerBName || 'Parceiro B');
    setAnswers({});
    setCurrentIdx(0);
    setFinished(false);
    const nextUrl = `${window.location.pathname}?sala=${cleaned}&parceiro=B#teste-mbti`;
    window.history.replaceState({}, '', nextUrl);
    onToast(`Conectado à sala ${cleaned} como Parceiro B!`);
  };

  const shareablePartnerLink = useMemo(() => {
    if (!roomId) return '';
    const partnerSlot = targetSlot === 'A' ? 'B' : 'A';
    return `${window.location.origin}${window.location.pathname}?sala=${roomId}&parceiro=${partnerSlot}#teste-mbti`;
  }, [roomId, targetSlot]);

  const handleCopyPartnerLink = async () => {
    if (!shareablePartnerLink) return;
    try {
      await navigator.clipboard.writeText(shareablePartnerLink);
      setCopiedLink(true);
      onToast('Link do teste conjunto copiado! Envie para seu par.');
      setTimeout(() => setCopiedLink(false), 2600);
    } catch {
      onToast('Copie o link exibido no campo abaixo.');
    }
  };

  const whatsappInviteUrl = useMemo(() => {
    if (!shareablePartnerLink) return '#';
    const text = `Olá! Criei uma sala ao vivo no Coda Human Atlas para fazermos o Teste MBTI juntos ao mesmo tempo! Entre por este link (Sala ${roomId}): ${shareablePartnerLink}`;
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  }, [shareablePartnerLink, roomId]);

  const handleAnswer = (val: number) => {
    const nextAnswers = { ...answers, [currentQ.id]: val };
    setAnswers(nextAnswers);

    const isLastQuestion = currentIdx >= totalQuestions - 1;
    const nextIdx = isLastQuestion ? currentIdx : currentIdx + 1;

    if (!isLastQuestion) {
      setCurrentIdx(nextIdx);
    } else {
      setFinished(true);
    }

    if (testMode === 'together' && roomId) {
      const calculated = isLastQuestion ? calculateMbtiTestResult(nextAnswers) : null;
      pushLiveUpdate(roomId, targetSlot, {
        name: myLiveName,
        answers: nextAnswers,
        currentQuestion: nextIdx,
        finished: isLastQuestion,
        resultCode: calculated ? calculated.code : null,
        percentages: calculated ? calculated.percentages : null,
      });
    }
  };

  const handleRestart = () => {
    setAnswers({});
    setCurrentIdx(0);
    setFinished(false);
    if (testMode === 'together' && roomId) {
      pushLiveUpdate(roomId, targetSlot, {
        name: myLiveName,
        answers: {},
        currentQuestion: 0,
        finished: false,
        resultCode: null,
        percentages: null,
      });
    }
  };

  // Combined live result when both Partner A & Partner B finish in the live room
  const bothFinishedSync = useMemo(() => {
    if (!roomState?.partnerA.resultCode || !roomState?.partnerB.resultCode) return null;
    const mA = getPartnerMeta({
      name: roomState.partnerA.name || 'Parceiro A',
      mbti: roomState.partnerA.resultCode,
      socialClass: 'media',
      cids: [],
    });
    const mB = getPartnerMeta({
      name: roomState.partnerB.name || 'Parceiro B',
      mbti: roomState.partnerB.resultCode,
      socialClass: 'media',
      cids: [],
    });
    return {
      metaA: mA,
      metaB: mB,
      sync: computeCoupleSync(mA, mB),
    };
  }, [roomState]);

  return (
    <section id="teste-mbti" className="space-y-6">
      {/* Section Header with Icon BEFORE Title & Mode Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 mono-label text-[var(--title-rose)]">
            <Heart className="w-3.5 h-3.5 fill-[var(--title-rose)]" />
            <span>Autoconhecimento Individual ou Ao Vivo com Link · 20 Perguntas</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl tinder-gradient text-white shadow-md shadow-[#4298B4]/25 flex items-center justify-center shrink-0">
              <BrainCircuit className="w-5 h-5" />
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--ink)] tracking-tight">
              Teste MBTI &amp; Arquétipos Low-Poly
            </h2>
          </div>
        </div>

        {/* Mode Switcher: Individual vs. Fazer Juntos via Link */}
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-full surface-soft w-full md:w-auto">
          <button
            type="button"
            onClick={() => setTestMode('individual')}
            className={`flex-1 md:flex-none justify-center min-h-[40px] px-4 py-2 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
              testMode === 'individual'
                ? 'tinder-gradient text-white shadow-sm'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
            }`}
          >
            <BrainCircuit className="w-4 h-4 shrink-0" />
            <span>Individual</span>
          </button>
          <button
            type="button"
            onClick={() => setTestMode('together')}
            className={`flex-1 md:flex-none justify-center min-h-[40px] px-4 py-2 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
              testMode === 'together'
                ? 'tinder-gradient text-white shadow-sm'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
            }`}
          >
            <Link2 className="w-4 h-4 shrink-0" />
            <span className="truncate">Fazer Juntos</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono-tabular shrink-0 ${
                testMode === 'together'
                  ? 'bg-black/20 text-white'
                  : 'bg-[#E4AE3A]/20 text-[var(--title-gold)]'
              }`}
            >
              {premiumUnlocked ? 'VIP' : 'PRO'}
            </span>
          </button>
        </div>
      </div>

      {/* PREMIUM GATE WHEN "FAZER JUNTOS" MODE IS SELECTED AND NOT UNLOCKED */}
      <div
        className={`relative rounded-[24px] sm:rounded-[32px] ${
          testMode === 'together' && !premiumUnlocked ? 'overflow-hidden' : ''
        }`}
      >
        <div
          className={`space-y-6 transition-all duration-300 ${
            testMode === 'together' && !premiumUnlocked
              ? 'blur-[9px] opacity-40 pointer-events-none select-none min-h-[500px] sm:min-h-[480px] max-h-[680px] overflow-hidden'
              : ''
          }`}
          aria-hidden={testMode === 'together' && !premiumUnlocked}
        >
          {/* LIVE COLLABORATIVE ROOM PANEL (WHEN IN "FAZER JUNTOS" MODE) */}
          {testMode === 'together' && (
            <div className="bento-glass rounded-3xl p-5 sm:p-7 space-y-5 border-2 border-[#4298B4]/35">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-xs font-mono-tabular font-bold text-[var(--title-rose)]">
                <Radio className="w-4 h-4 animate-pulse" />
                <span>SALA DE SINCRONIA AO VIVO · DUAS PESSOAS AO MESMO TEMPO</span>
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[var(--ink)]">
                {roomId
                  ? `Sala Conectada: #${roomId}`
                  : 'Façam o Teste MBTI juntos, cada um no seu celular'}
              </h3>
              <p className="text-xs sm:text-sm text-[var(--ink-secondary)]">
                {roomId
                  ? 'Copie o link abaixo e envie para a outra pessoa. Vocês verão o progresso um do outro em tempo real!'
                  : 'Gere um link exclusivo em 1 clique para responderem as 20 perguntas simultaneamente.'}
              </p>
            </div>

            {!roomId ? (
              <MotionButton
                type="button"
                onClick={handleCreateLiveRoom}
                disabled={creatingRoom}
                className="min-h-[48px] px-6 py-3 rounded-full tinder-gradient text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-[#4298B4]/25 cursor-pointer shrink-0"
              >
                <Link2 className="w-4 h-4" />
                <span>{creatingRoom ? 'Criando sala...' : 'Gerar Link para Fazer Juntos'}</span>
              </MotionButton>
            ) : (
              <div className="flex items-center gap-2">
                <MotionButton
                  type="button"
                  onClick={handleCreateLiveRoom}
                  className="min-h-[40px] px-4 py-2 rounded-full surface-soft hover:bg-[var(--surface-hover)] text-xs font-bold text-[var(--ink)] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Nova Sala</span>
                </MotionButton>
              </div>
            )}
          </div>

          {!roomId ? (
            <form
              onSubmit={handleJoinExistingRoom}
              className="pt-4 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
            >
              <div className="text-xs sm:text-sm font-semibold text-[var(--ink-secondary)]">
                Já recebeu um código do seu par?
              </div>
              <div className="flex items-center gap-2 flex-1 max-w-sm">
                <input
                  type="text"
                  maxLength={10}
                  value={joinCodeInput}
                  onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                  placeholder="Código (ex: A7K9P2)"
                  className="flex-1 min-h-[44px] surface-soft rounded-full px-4 text-sm font-mono-tabular font-bold text-[var(--ink)] uppercase outline-none focus:border-[var(--accent)]"
                />
                <MotionButton
                  type="submit"
                  className="min-h-[44px] px-5 rounded-full bg-[var(--ink)] text-[var(--bg)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Entrar na Sala</span>
                </MotionButton>
              </div>
            </form>
          ) : (
            <div className="space-y-5 pt-3 border-t border-[var(--border-subtle)]">
              {/* Shareable Link Box + WhatsApp Button */}
              <div className="p-4 rounded-2xl surface-soft space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[var(--ink)]">
                    Link de convite para o seu par ({targetSlot === 'A' ? 'Parceiro B' : 'Parceiro A'}):
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[var(--ink-muted)]">Você está respondendo como:</span>
                    <div className="inline-flex rounded-full p-0.5 bg-[var(--surface)] border border-[var(--border-subtle)]">
                      {(['A', 'B'] as const).map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => {
                            setTargetSlot(s);
                            const defaultName =
                              s === 'A'
                                ? roomState?.partnerA.name || partnerAName || 'Parceiro A'
                                : roomState?.partnerB.name || partnerBName || 'Parceiro B';
                            setMyLiveName(defaultName);
                          }}
                          className={`px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                            targetSlot === s
                              ? 'tinder-gradient text-white'
                              : 'text-[var(--ink-secondary)]'
                          }`}
                        >
                          Parceiro {s}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  <div className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border-subtle)] font-mono-tabular text-xs text-[var(--ink)] truncate flex items-center select-all">
                    {shareablePartnerLink}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <MotionButton
                      type="button"
                      onClick={handleCopyPartnerLink}
                      className="flex-1 sm:flex-none min-h-[44px] px-4 py-2.5 rounded-xl bg-[var(--ink)] text-[var(--bg)] font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      <span>{copiedLink ? 'Link Copiado!' : 'Copiar Link'}</span>
                    </MotionButton>

                    <motion.a
                      href={whatsappInviteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      {...TACTILE_BUTTON_MOTION}
                      className="flex-1 sm:flex-none min-h-[44px] px-4 py-2.5 rounded-xl tinder-gradient text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Enviar no WhatsApp</span>
                    </motion.a>
                  </div>
                </div>

                {/* Live Name Input for Current Partner */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-1">
                  <label className="text-xs font-semibold text-[var(--ink-secondary)] shrink-0">
                    Seu nome na sala (Parceiro {targetSlot}):
                  </label>
                  <input
                    type="text"
                    maxLength={50}
                    value={myLiveName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setMyLiveName(val);
                      pushLiveUpdate(roomId, targetSlot, { name: val });
                    }}
                    placeholder={`Nome do Parceiro ${targetSlot}`}
                    className="max-w-xs min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[var(--surface)] border border-[var(--border-subtle)] text-xs sm:text-sm font-bold text-[var(--ink)] outline-none focus:border-[var(--accent)]"
                  />
                </div>
              </div>

              {/* REAL-TIME DUAL PROGRESS DASHBOARD (Partner A & Partner B) */}
              {roomState && (
                <div className="grid sm:grid-cols-2 gap-4">
                  {(
                    [
                      { slot: 'A' as const, data: roomState.partnerA, color: '#88619A' },
                      { slot: 'B' as const, data: roomState.partnerB, color: '#33A474' },
                    ] as const
                  ).map(({ slot, data, color }) => {
                    const count = Object.keys(data.answers || {}).length;
                    const pct = data.finished
                      ? 100
                      : Math.round((count / totalQuestions) * 100);
                    const isMe = targetSlot === slot;
                    return (
                      <div
                        key={slot}
                        className={`p-4 rounded-2xl border transition-all ${
                          isMe
                            ? 'bg-[var(--surface)] border-[#4298B4]/45 shadow-sm'
                            : 'surface-soft'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                                data.connected
                                  ? 'bg-emerald-500 animate-pulse'
                                  : 'bg-amber-400'
                              }`}
                            />
                            <span className="font-bold text-sm text-[var(--ink)] truncate">
                              {data.name || `Parceiro ${slot}`}
                              {isMe ? ' (Você)' : ''}
                            </span>
                          </div>
                          <span className="text-[11px] font-mono-tabular text-[var(--ink-muted)] shrink-0">
                            {data.finished
                              ? `Concluído · ${data.resultCode}`
                              : data.connected
                              ? `Ao vivo · ${count}/${totalQuestions}`
                              : 'Aguardando entrar...'}
                          </span>
                        </div>

                        <div className="h-2 rounded-full bg-[var(--border-subtle)] overflow-hidden">
                          <div
                            className="h-full transition-all duration-300 rounded-full"
                            style={{ width: `${pct}%`, backgroundColor: color }}
                          />
                        </div>

                        {data.finished && data.resultCode && (
                          <div className="mt-3 pt-2.5 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <MbtiCharacterArt code={data.resultCode} size="sm" />
                              <div>
                                <div
                                  className="font-mono-tabular font-extrabold text-sm"
                                  style={{ color }}
                                >
                                  {data.resultCode}
                                </div>
                                <div className="text-xs text-[var(--ink-secondary)]">
                                  {getMbti(data.resultCode).name}
                                </div>
                              </div>
                            </div>
                            <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-[var(--title-emerald)] text-[10px] font-bold">
                              Pronto!
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* COMBINED COUPLE RESULT BANNER WHEN BOTH PARTNERS FINISH IN THE LIVE ROOM */}
              {bothFinishedSync && roomState && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-[#88619A]/12 via-[#4298B4]/12 to-[#33A474]/12 border-2 border-[#4298B4]/40 flex flex-col md:flex-row items-center justify-between gap-5"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex -space-x-3 shrink-0">
                      <MbtiCharacterArt code={bothFinishedSync.metaA.mbti.code} size="sm" />
                      <MbtiCharacterArt code={bothFinishedSync.metaB.mbti.code} size="sm" />
                    </div>
                    <div className="space-y-1">
                      <div className="text-xs font-mono-tabular font-bold text-[var(--title-rose)] uppercase">
                        OS DOIS CONCLUÍRAM O TESTE AO VIVO!
                      </div>
                      <h4 className="font-display text-xl sm:text-2xl font-extrabold text-[var(--ink)]">
                        {bothFinishedSync.sync.score}% · {bothFinishedSync.sync.archetype}
                      </h4>
                      <p className="text-xs sm:text-sm text-[var(--ink-secondary)]">
                        {roomState.partnerA.name} ({bothFinishedSync.metaA.mbti.code}) ×{' '}
                        {roomState.partnerB.name} ({bothFinishedSync.metaB.mbti.code})
                      </p>
                    </div>
                  </div>

                  <MotionButton
                    type="button"
                    onClick={() =>
                      onApplyCoupleFromLiveTest({
                        nameA: roomState.partnerA.name || 'Pessoa A',
                        mbtiA: bothFinishedSync.metaA.mbti.code,
                        nameB: roomState.partnerB.name || 'Pessoa B',
                        mbtiB: bothFinishedSync.metaB.mbti.code,
                      })
                    }
                    className="w-full md:w-auto min-h-[48px] px-6 py-3 rounded-full tinder-gradient text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-[#4298B4]/25 cursor-pointer shrink-0"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Aplicar Sincronia da Dupla &amp; Ver Mapas</span>
                  </MotionButton>
                </motion.div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Sticky 16Personalities Top Progress Bar while taking the test */}
      <div className="sticky top-[106px] sm:top-[116px] z-30 rounded-2xl bg-[var(--surface)]/95 backdrop-blur-md border border-[var(--border-subtle)] shadow-sm px-4 sm:px-6 py-3 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 font-bold text-[var(--ink)]">
              <span className="w-2 h-2 rounded-full bg-[#33A474]" />
              {finished
                ? 'Teste Concluído'
                : `Pergunta ${String(currentIdx + 1).padStart(2, '0')} de ${totalQuestions}`}
            </span>
            <span className="hidden sm:inline text-[var(--ink-muted)]">·</span>
            <span className="hidden sm:inline text-[var(--ink-secondary)] font-medium">
              {testMode === 'together'
                ? myLiveName || `Parceiro ${targetSlot}`
                : targetSlot === 'A'
                ? partnerAName || 'Pessoa A'
                : partnerBName || 'Pessoa B'}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {testMode === 'individual' && !finished && (
              <div className="inline-flex items-center gap-0.5 p-0.5 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setTargetSlot('A')}
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                    targetSlot === 'A'
                      ? 'bg-[#88619A] text-white shadow-xs'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                  }`}
                >
                  {partnerAName || 'Pessoa A'}
                </button>
                <button
                  type="button"
                  onClick={() => setTargetSlot('B')}
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                    targetSlot === 'B'
                      ? 'bg-[#33A474] text-white shadow-xs'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                  }`}
                >
                  {partnerBName || 'Pessoa B'}
                </button>
              </div>
            )}
            <span className="font-mono-tabular font-extrabold text-[var(--accent)]">
              {finished ? '100%' : `${Math.round((answeredCount / totalQuestions) * 100)}%`}
            </span>
          </div>
        </div>

        {/* Clean 4-Temperament Gradient Progress Track */}
        <div className="h-2 rounded-full bg-[var(--border-subtle)] overflow-hidden">
          <motion.div
            className="h-full rounded-full mbti-spectrum-bar"
            animate={{
              width: `${finished ? 100 : Math.max(4, Math.round((answeredCount / totalQuestions) * 100))}%`,
            }}
            transition={{ type: 'spring', stiffness: 260, damping: 28 }}
          />
        </div>
      </div>

      {/* Main Interactive 20-Question Test Card */}
      <div className="bento-glass rounded-3xl p-5 sm:p-8 lg:p-10 space-y-7">
        <div className="grid md:grid-cols-12 gap-5 items-center pb-5 border-b border-[var(--border-subtle)]">
          <div className="md:col-span-8 space-y-1.5">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-[var(--title-violet)] shrink-0" />
              <h3 className="card-title-mono text-sm sm:text-base text-[var(--title-violet)]">
                {finished && resultMbti
                  ? `Arquétipo Revelado: ${resultMbti.code} — ${resultMbti.name}`
                  : `Eixo em análise · ${currentQ.context}`}
              </h3>
            </div>
            <p className="text-sm sm:text-[15px] text-[var(--ink-secondary)] leading-relaxed">
              {finished
                ? 'Veja a distribuição percentual de cada traço da sua personalidade e aplique direto no Atlas.'
                : 'Responda com sinceridade pensando em como você conversa, decide e se relaciona no dia a dia.'}
            </p>
          </div>
          <div className="md:col-span-4">
            <CoupleIllustration scene="mbti-test" className="w-full h-24" />
          </div>
        </div>

        <AnimatePresence mode="wait">
          {!finished ? (
            <motion.div
              key={currentQ.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-8"
            >
              {/* Question Statement — 16Personalities Centered Editorial Statement */}
              <div className="py-4 sm:py-6 px-4 sm:px-8 rounded-3xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-center">
                <span className="inline-block px-3 py-1 rounded-full bg-[var(--surface)] border border-[var(--border-subtle)] text-[11px] font-mono-tabular font-bold text-[var(--ink-muted)] mb-3">
                  Afirmação {currentIdx + 1} / {totalQuestions}
                </span>
                <p className="font-display text-xl sm:text-2xl font-extrabold text-[var(--ink)] leading-snug max-w-2xl mx-auto">
                  “{currentQ.statement}”
                </p>
              </div>

              {/* 16Personalities Progressive-Size Circle Likert Scale */}
              <div className="space-y-4">
                <div className="flex items-center justify-center gap-3 sm:gap-5 md:gap-7 py-2">
                  {/* Left Endpoint Label (Desktop) */}
                  <span className="hidden sm:inline-block text-sm font-extrabold uppercase tracking-wider text-[#88619A] min-w-[92px] text-right select-none">
                    Discordo
                  </span>

                  {/* 5 Progressive Circles */}
                  <div
                    className="flex items-center justify-center gap-3 sm:gap-5 md:gap-6"
                    role="radiogroup"
                    aria-label="Escala de concordância"
                  >
                    {LIKERT_OPTIONS.map((opt) => {
                      const selected = answers[currentQ.id] === opt.value;
                      const isHovered = hoveredLikert === opt.value;
                      return (
                        <motion.button
                          key={opt.value}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          aria-label={opt.label}
                          title={opt.label}
                          onMouseEnter={() => setHoveredLikert(opt.value)}
                          onMouseLeave={() => setHoveredLikert(null)}
                          onFocus={() => setHoveredLikert(opt.value)}
                          onBlur={() => setHoveredLikert(null)}
                          whileHover={{ scale: 1.12 }}
                          whileTap={{ scale: 0.92 }}
                          transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                          onClick={() => handleAnswer(opt.value)}
                          className={`${opt.sizeClass} rounded-full border-[3px] flex items-center justify-center cursor-pointer transition-shadow focus-visible:outline-2 focus-visible:outline-offset-4`}
                          style={{
                            borderColor: opt.color,
                            backgroundColor: selected
                              ? opt.color
                              : isHovered
                              ? `${opt.color}22`
                              : 'transparent',
                            boxShadow: selected
                              ? `0 10px 24px -6px ${opt.color}70`
                              : isHovered
                              ? `0 6px 16px -6px ${opt.color}45`
                              : 'none',
                          }}
                        >
                          <motion.span
                            initial={false}
                            animate={{ scale: selected ? 1 : 0, opacity: selected ? 1 : 0 }}
                            transition={{ type: 'spring', stiffness: 500, damping: 26 }}
                            className="text-white flex items-center justify-center"
                          >
                            <Check className={`${opt.iconSize} stroke-[3]`} />
                          </motion.span>
                        </motion.button>
                      );
                    })}
                  </div>

                  {/* Right Endpoint Label (Desktop) */}
                  <span className="hidden sm:inline-block text-sm font-extrabold uppercase tracking-wider text-[#33A474] min-w-[92px] text-left select-none">
                    Concordo
                  </span>
                </div>

                {/* Mobile Endpoint Labels */}
                <div className="flex sm:hidden items-center justify-between px-4 text-xs font-extrabold uppercase tracking-wider">
                  <span className="text-[#88619A]">Discordo</span>
                  <span className="text-[var(--ink-muted)]">Neutro</span>
                  <span className="text-[#33A474]">Concordo</span>
                </div>

                {/* Active / Hovered Choice Readout Pill */}
                <div className="flex justify-center min-h-[28px]">
                  {(() => {
                    const activeVal =
                      hoveredLikert !== null ? hoveredLikert : answers[currentQ.id];
                    const activeOpt = LIKERT_OPTIONS.find((o) => o.value === activeVal);
                    if (!activeOpt) {
                      return (
                        <span className="text-xs text-[var(--ink-muted)] font-medium">
                          Toque em um círculo para responder e avançar automaticamente
                        </span>
                      );
                    }
                    return (
                      <motion.span
                        key={activeOpt.value}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold border"
                        style={{
                          color: activeOpt.color,
                          borderColor: `${activeOpt.color}40`,
                          backgroundColor: `${activeOpt.color}14`,
                        }}
                      >
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: activeOpt.color }}
                        />
                        {activeOpt.label}
                      </motion.span>
                    );
                  })()}
                </div>
              </div>

              {/* Question Navigation Footer */}
              <div className="flex items-center justify-between gap-3 pt-4 border-t border-[var(--border-subtle)]">
                <MotionButton
                  type="button"
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  disabled={currentIdx === 0}
                  className="min-h-[44px] px-5 py-2 rounded-full surface-soft hover:bg-[var(--surface-hover)] text-xs sm:text-sm font-bold text-[var(--ink)] inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Anterior
                </MotionButton>

                <div className="flex items-center gap-2.5">
                  {answeredCount > 0 && (
                    <button
                      type="button"
                      onClick={handleRestart}
                      className="text-xs font-mono-tabular text-[var(--ink-muted)] hover:text-[var(--ink)] underline underline-offset-4 px-2 py-2 cursor-pointer"
                    >
                      Reiniciar
                    </button>
                  )}
                  {answeredCount === totalQuestions ? (
                    <MotionButton
                      type="button"
                      onClick={() => setFinished(true)}
                      className="min-h-[44px] px-6 py-2 rounded-full tinder-gradient text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-md"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Ver Meu Arquétipo
                    </MotionButton>
                  ) : (
                    <MotionButton
                      type="button"
                      onClick={() => setCurrentIdx((i) => Math.min(totalQuestions - 1, i + 1))}
                      disabled={answers[currentQ.id] === undefined}
                      className="min-h-[44px] px-5 py-2 rounded-full surface-soft hover:bg-[var(--surface-hover)] text-xs sm:text-sm font-bold text-[var(--ink)] inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                    >
                      Próxima
                      <ChevronRight className="w-4 h-4" />
                    </MotionButton>
                  )}
                </div>
              </div>
            </motion.div>
          ) : (
            result &&
            resultMbti &&
            resultPalette && (
              <motion.div
                key="result"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.28 }}
                className="space-y-6"
              >
                <div
                  className="grid md:grid-cols-12 gap-6 items-center p-5 sm:p-8 rounded-3xl border"
                  style={{
                    borderColor: `${resultPalette.primary}35`,
                    background: `linear-gradient(135deg, ${resultPalette.primary}12 0%, transparent 65%)`,
                  }}
                >
                  <div className="md:col-span-4 flex flex-col items-center text-center gap-3">
                    <MbtiCharacterArt code={resultMbti.code} size="lg" />
                    <span
                      className="px-4 py-1.5 rounded-full text-white font-mono-tabular font-extrabold text-xs shadow-sm"
                      style={{ backgroundColor: resultPalette.primary }}
                    >
                      {resultMbti.code} · {resultMbti.group}
                    </span>
                  </div>

                  <div className="md:col-span-8 space-y-5">
                    <div>
                      <h4
                        className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight"
                        style={{ color: resultPalette.primary }}
                      >
                        {resultMbti.name}
                      </h4>
                      <p className="text-sm sm:text-base text-[var(--ink)] mt-2 leading-relaxed">
                        {MBTI_LOVE_SIGNATURES[resultMbti.code]}
                      </p>
                      <p className="text-sm text-[var(--ink-secondary)] mt-1.5 leading-relaxed">
                        <strong className="text-[var(--ink)]">Sob tensão:</strong> {resultMbti.need}
                      </p>
                    </div>

                    {/* 16Personalities Segmented 4-Trait Dual-Pole Bars */}
                    <div className="grid sm:grid-cols-2 gap-4 pt-2">
                      {(
                        [
                          {
                            axis: 'Energia',
                            left: 'Extroversão (E)',
                            right: 'Introversão (I)',
                            leftPct: result.percentages.E,
                            color: '#4298B4',
                          },
                          {
                            axis: 'Mente',
                            left: 'Intuição (N)',
                            right: 'Sensação (S)',
                            leftPct: 100 - result.percentages.S,
                            color: '#E4AE3A',
                          },
                          {
                            axis: 'Natureza',
                            left: 'Pensamento (T)',
                            right: 'Sentimento (F)',
                            leftPct: result.percentages.T,
                            color: '#33A474',
                          },
                          {
                            axis: 'Tática',
                            left: 'Julgamento (J)',
                            right: 'Percepção (P)',
                            leftPct: result.percentages.J,
                            color: '#88619A',
                          },
                        ] as const
                      ).map((bar) => {
                        const rightPct = 100 - bar.leftPct;
                        const dominantLeft = bar.leftPct >= 50;
                        const filledSegments = Math.max(1, Math.min(10, Math.round(bar.leftPct / 10)));
                        return (
                          <div
                            key={bar.axis}
                            className="p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--border-subtle)] space-y-2"
                          >
                            <div className="flex items-center justify-between text-[11px] font-mono-tabular">
                              <span
                                className={dominantLeft ? 'font-extrabold' : 'text-[var(--ink-muted)]'}
                                style={dominantLeft ? { color: bar.color } : undefined}
                              >
                                {bar.leftPct}% {bar.left.split(' ')[0]}
                              </span>
                              <span
                                className={!dominantLeft ? 'font-extrabold' : 'text-[var(--ink-muted)]'}
                                style={!dominantLeft ? { color: bar.color } : undefined}
                              >
                                {bar.right.split(' ')[0]} {rightPct}%
                              </span>
                            </div>

                            {/* 10-Segment Horizontal Trait Bar */}
                            <div className="grid grid-cols-10 gap-1">
                              {Array.from({ length: 10 }).map((_, idx) => {
                                const active = dominantLeft
                                  ? idx < filledSegments
                                  : idx >= filledSegments;
                                return (
                                  <span
                                    key={idx}
                                    className="h-2.5 rounded-full transition-colors"
                                    style={{
                                      backgroundColor: active ? bar.color : 'var(--border-subtle)',
                                      opacity: active ? 1 : 0.65,
                                    }}
                                  />
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Direct Apply to Human Atlas Studio */}
                    <div className="flex flex-wrap items-center gap-2.5 pt-2">
                      <MotionButton
                        type="button"
                        onClick={() => onApplyMbtiToPartner('A', resultMbti.code)}
                        className="min-h-[46px] px-5 py-2.5 rounded-full bg-[#88619A] hover:brightness-110 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 transition-all cursor-pointer shadow-sm"
                      >
                        <Users className="w-4 h-4" />
                        Aplicar em {partnerAName || 'Pessoa A'}
                      </MotionButton>
                      <MotionButton
                        type="button"
                        onClick={() => onApplyMbtiToPartner('B', resultMbti.code)}
                        className="min-h-[46px] px-5 py-2.5 rounded-full bg-[#33A474] hover:brightness-110 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 transition-all cursor-pointer shadow-sm"
                      >
                        <Users className="w-4 h-4" />
                        Aplicar em {partnerBName || 'Pessoa B'}
                      </MotionButton>
                      <MotionButton
                        type="button"
                        onClick={handleRestart}
                        className="min-h-[46px] px-4 py-2.5 rounded-full bg-[var(--surface)] hover:bg-[var(--surface-hover)] border border-[var(--border-strong)] text-[var(--ink)] font-semibold text-xs sm:text-sm inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                        Refazer
                      </MotionButton>
                    </div>
                  </div>
                </div>
              </motion.div>
            )
          )}
        </AnimatePresence>
      </div>
        </div>

        {testMode === 'together' && !premiumUnlocked && (
          <div className="absolute inset-0 z-20 flex items-center justify-center p-3 sm:p-5 bg-gradient-to-b from-[var(--bg)]/35 via-[var(--bg)]/78 to-[var(--bg)]/98 overflow-y-auto">
            <div className="max-w-lg w-full bento-glass-elevated rounded-[24px] sm:rounded-[32px] p-5 sm:p-8 text-center space-y-3.5 sm:space-y-5">
              <div className="w-12 h-12 sm:w-14 sm:h-14 mx-auto rounded-2xl premium-gold-icon flex items-center justify-center">
                <Crown className="w-6 h-6 sm:w-7 sm:h-7" />
              </div>
              <div className="space-y-2">
                <div className="mono-label text-[var(--title-gold)]">
                  Promoção de Fase Inicial · App Ainda Não Finalizado
                </div>
                <h3 className="font-display text-lg sm:text-2xl font-extrabold text-[var(--ink)] leading-snug">
                  Desbloqueie o Teste MBTI Juntos Ao Vivo por R$ 6,99 no Pix
                </h3>
                <p className="text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed">
                  Valor promocional (de <span className="line-through">R$ 14,90</span> por{' '}
                  <strong>R$ 6,99</strong>) por o aplicativo ainda não estar na fase final. Gere um link para os dois responderem ao vivo e libere também o Guia Completo e o Card Stories 9:16.
                </p>
              </div>
              <div className="flex flex-col gap-2 pt-1">
                <MotionButton
                  type="button"
                  onClick={onOpenPixModal}
                  className="w-full min-h-[48px] px-6 py-3 rounded-full tinder-gradient text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-xl shadow-[#4298B4]/25 cursor-pointer"
                >
                  <Lock className="w-4 h-4 shrink-0" />
                  <span>Desbloquear Tudo · R$ 6,99 (Promo)</span>
                </MotionButton>
                <button
                  type="button"
                  onClick={() => setTestMode('individual')}
                  className="min-h-[38px] px-4 py-1.5 rounded-full text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink)] underline underline-offset-4 cursor-pointer"
                >
                  Voltar para o Teste Individual (Grátis)
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Gallery of All 16 Low-Poly Isometric Archetype Characters */}
      <div className="space-y-4 pt-2">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center text-[var(--title-gold)] shrink-0">
            <Users className="w-4 h-4" />
          </div>
          <div>
            <h3 className="card-title-mono text-base sm:text-lg text-[var(--title-gold)]">
              Galeria dos 16 Arquétipos (Low-Poly &amp; Isométrico)
            </h3>
            <p className="text-xs sm:text-sm text-[var(--ink-secondary)]">
              Explore cada personagem vetorial geométrico e aplique em Parceiro A ou Parceiro B.
            </p>
          </div>
        </div>

        <HorizontalDragRail
          ariaLabel="Galeria dos 16 Arquétipos MBTI Low-Poly Isométricos"
          hintText="Deslize ou clique nas setas para ver os 16 personagens"
        >
          {MBTI_DB.map((item) => {
            const p = GROUP_PALETTES[item.group];
            return (
              <div
                key={item.code}
                className="w-[265px] sm:w-[285px] shrink-0 bento-glass card-lift rounded-3xl overflow-hidden flex flex-col justify-between"
              >
                {/* 16Personalities Soft Temperament Header Band */}
                <div
                  className="px-5 pt-5 pb-3 flex flex-col gap-2"
                  style={{
                    background: `linear-gradient(180deg, ${p.primary}18 0%, transparent 100%)`,
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="px-2.5 py-0.5 rounded-full text-[11px] font-mono-tabular font-extrabold text-white"
                      style={{ backgroundColor: p.primary }}
                    >
                      {item.code}
                    </span>
                    <span
                      className="text-[11px] font-mono-tabular font-bold"
                      style={{ color: p.primary }}
                    >
                      {item.group}
                    </span>
                  </div>
                  <div className="font-display text-lg font-extrabold text-[var(--ink)] leading-tight">
                    {item.name.split('/')[0].trim()}
                  </div>
                  <div className="flex justify-center py-1">
                    <MbtiCharacterArt code={item.code} size="md" />
                  </div>
                </div>

                <div className="px-5 pb-5 pt-2 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-mono-tabular text-[var(--ink-muted)]">
                      Pilha cognitiva: {item.stack}
                    </div>
                    <p className="text-sm text-[var(--ink-secondary)] leading-relaxed min-h-[60px]">
                      {MBTI_LOVE_SIGNATURES[item.code]}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[var(--border-subtle)]">
                    <MotionButton
                      type="button"
                      onClick={() => onApplyMbtiToPartner('A', item.code)}
                      className="min-h-[40px] px-2.5 py-1.5 rounded-full bg-[#88619A]/12 hover:bg-[#88619A] border border-[#88619A]/35 text-[#88619A] dark:text-[#C49FD6] hover:text-white text-xs font-bold transition-colors cursor-pointer truncate"
                    >
                      Usar em A
                    </MotionButton>
                    <MotionButton
                      type="button"
                      onClick={() => onApplyMbtiToPartner('B', item.code)}
                      className="min-h-[40px] px-2.5 py-1.5 rounded-full bg-[#33A474]/12 hover:bg-[#33A474] border border-[#33A474]/35 text-[#33A474] dark:text-[#5CD6A1] hover:text-white text-xs font-bold transition-colors cursor-pointer truncate"
                    >
                      Usar em B
                    </MotionButton>
                  </div>
                </div>
              </div>
            );
          })}
        </HorizontalDragRail>
      </div>
    </section>
  );
};
