import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HeartHandshake,
  Link2,
  Smartphone,
  EyeOff,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Copy,
  Check,
  MessageCircle,
  Radio,
  UserPlus,
  Sparkles,
  Lock,
  Unlock,
  Clock,
  ArrowLeftRight,
} from 'lucide-react';
import { type PartnerMeta, getPartnerMeta } from '../data/mbtiData';
import {
  COUPLE_LIKERT_SCALE,
  buildCidMbtiCoupleQuestions,
  computeCoupleSessionSummary,
  getLikertOption,
} from '../data/coupleCidMbtiQuizData';
import { MbtiCharacterArt } from './MbtiCharacterArt';
import { MotionButton, TACTILE_BUTTON_MOTION } from './MotionButton';

interface SanitizedSlotView {
  name: string;
  mbti: string;
  cids: string[];
  connected: boolean;
  currentQuestion: number;
  votedQuestionIds: number[];
  updatedAt: string;
}

interface SanitizedCoupleSession {
  roomId: string;
  createdAt: string;
  updatedAt: string;
  partnerA: SanitizedSlotView;
  partnerB: SanitizedSlotView;
  selfAnswers: Record<number, number>;
  revealedAnswers: Record<number, { a: number; b: number }>;
}

interface CoupleCidMbtiSessionProps {
  metaA: PartnerMeta;
  metaB: PartnerMeta;
  onToast: (msg: string) => void;
}

export const CoupleCidMbtiSession: React.FC<CoupleCidMbtiSessionProps> = ({
  metaA,
  metaB,
  onToast,
}) => {
  const initialUrlRoom = useMemo(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const code = (params.get('dinamica') || '').toUpperCase().trim();
      const slotParam = (params.get('parceiro') || 'B').toUpperCase();
      const slot: 'A' | 'B' = slotParam === 'A' ? 'A' : 'B';
      return code ? { roomId: code, slot } : null;
    } catch {
      return null;
    }
  }, []);

  const [sessionMode, setSessionMode] = useState<'same-device' | 'live'>(
    initialUrlRoom ? 'live' : 'live'
  );
  const [currentIdx, setCurrentIdx] = useState(0);

  // Same-device blind turn-taking state
  const [localVotesA, setLocalVotesA] = useState<Record<number, number>>({});
  const [localVotesB, setLocalVotesB] = useState<Record<number, number>>({});
  const [localActiveSlot, setLocalActiveSlot] = useState<'A' | 'B'>('A');

  // Live SSE Room state
  const [roomId, setRoomId] = useState<string>(initialUrlRoom?.roomId || '');
  const [liveSlot, setLiveSlot] = useState<'A' | 'B'>(initialUrlRoom?.slot || 'A');
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [creatingRoom, setCreatingRoom] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [sessionState, setSessionState] = useState<SanitizedCoupleSession | null>(null);
  const [myLiveName, setMyLiveName] = useState<string>(
    initialUrlRoom?.slot === 'B'
      ? metaB.config.name || 'Parceiro B'
      : metaA.config.name || 'Parceiro A'
  );

  // Resolve effective partner metadata (in Live Room, use room's shared CID/MBTI config so both phones share the exact 20 questions)
  const effectiveMetaA = useMemo(() => {
    if (sessionMode === 'live' && sessionState) {
      return getPartnerMeta({
        name: sessionState.partnerA.name || metaA.config.name,
        mbti: sessionState.partnerA.mbti || metaA.mbti.code,
        socialClass: metaA.config.socialClass,
        cids:
          sessionState.partnerA.cids.length > 0
            ? sessionState.partnerA.cids
            : metaA.config.cids,
      });
    }
    return metaA;
  }, [sessionMode, sessionState, metaA]);

  const effectiveMetaB = useMemo(() => {
    if (sessionMode === 'live' && sessionState) {
      return getPartnerMeta({
        name: sessionState.partnerB.name || metaB.config.name,
        mbti: sessionState.partnerB.mbti || metaB.mbti.code,
        socialClass: metaB.config.socialClass,
        cids:
          sessionState.partnerB.cids.length > 0
            ? sessionState.partnerB.cids
            : metaB.config.cids,
      });
    }
    return metaB;
  }, [sessionMode, sessionState, metaB]);

  const questions = useMemo(
    () => buildCidMbtiCoupleQuestions(effectiveMetaA, effectiveMetaB),
    [effectiveMetaA, effectiveMetaB]
  );

  const totalQuestions = questions.length; // Always 20
  const currentQ = questions[currentIdx] || questions[0];

  // Connect SSE stream in Live mode
  useEffect(() => {
    if (sessionMode !== 'live' || !roomId) return;

    const es = new EventSource(
      `/api/couple-sessions/${encodeURIComponent(roomId)}/stream?slot=${liveSlot}`
    );

    es.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data);
        if (parsed.type === 'session:state' && parsed.session) {
          setSessionState(parsed.session);
        }
      } catch {
        // ignore malformed frames
      }
    };

    return () => {
      es.close();
    };
  }, [sessionMode, roomId, liveSlot]);

  const pushLiveSessionUpdate = useCallback(
    async (
      activeRoomId: string,
      slot: 'A' | 'B',
      payload: {
        name?: string;
        questionId?: number;
        vote?: number;
        currentQuestion?: number;
        reset?: boolean;
      }
    ) => {
      if (!activeRoomId) return;
      try {
        const res = await fetch(`/api/couple-sessions/${activeRoomId}/update`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ slot, ...payload }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.session) {
            setSessionState(data.session);
          }
        }
      } catch {
        // SSE reconciles on reconnect
      }
    },
    []
  );

  const handleCreateLiveRoom = async () => {
    setCreatingRoom(true);
    try {
      const res = await fetch('/api/couple-sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nameA: metaA.config.name || 'Parceiro A',
          mbtiA: metaA.mbti.code,
          cidsA: metaA.cids.map((c) => c.code),
          nameB: metaB.config.name || 'Parceiro B',
          mbtiB: metaB.mbti.code,
          cidsB: metaB.cids.map((c) => c.code),
        }),
      });
      const data = await res.json();
      if (res.ok && data.roomId) {
        setRoomId(data.roomId);
        setSessionState(data.session);
        setLiveSlot('A');
        setMyLiveName(metaA.config.name || 'Parceiro A');
        setCurrentIdx(0);
        const nextUrl = `${window.location.pathname}?dinamica=${data.roomId}&parceiro=A#sessao-cid-mbti`;
        window.history.replaceState({}, '', nextUrl);
        onToast(`Sala ${data.roomId} criada! Envie o link para seu par responderem juntos.`);
      } else {
        onToast('Não foi possível criar a sala conjunta agora.');
      }
    } catch {
      onToast('Erro de conexão ao criar a sala.');
    } finally {
      setCreatingRoom(false);
    }
  };

  const handleJoinLiveRoom = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = joinCodeInput.trim().toUpperCase();
    if (cleaned.length < 4) {
      onToast('Digite o código da sala (ex: A7K9P2).');
      return;
    }
    setRoomId(cleaned);
    setLiveSlot('B');
    setMyLiveName(metaB.config.name || 'Parceiro B');
    setCurrentIdx(0);
    const nextUrl = `${window.location.pathname}?dinamica=${cleaned}&parceiro=B#sessao-cid-mbti`;
    window.history.replaceState({}, '', nextUrl);
    onToast(`Conectado à sala ${cleaned} como Parceiro B!`);
  };

  const shareablePartnerLink = useMemo(() => {
    if (!roomId) return '';
    const partnerSlot = liveSlot === 'A' ? 'B' : 'A';
    return `${window.location.origin}${window.location.pathname}?dinamica=${roomId}&parceiro=${partnerSlot}#sessao-cid-mbti`;
  }, [roomId, liveSlot]);

  const handleCopyPartnerLink = async () => {
    if (!shareablePartnerLink) return;
    try {
      await navigator.clipboard.writeText(shareablePartnerLink);
      setCopiedLink(true);
      onToast('Link da Sessão CID-11 & MBTI copiado!');
      setTimeout(() => setCopiedLink(false), 2600);
    } catch {
      onToast('Copie o link exibido abaixo.');
    }
  };

  const whatsappInviteUrl = useMemo(() => {
    if (!shareablePartnerLink) return '#';
    const text = `Olá! Abri nossa Sessão Conjunta de 20 situações (CID-11 & MBTI) no Coda Human Atlas! Os votos ficam secretos e só revelam quando nós dois votamos. Entre na sala ${roomId}: ${shareablePartnerLink}`;
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  }, [shareablePartnerLink, roomId]);

  // Unified map of revealed answers (ONLY populated when BOTH A and B voted on a question)
  const revealedAnswers: Record<number, { a: number; b: number }> = useMemo(() => {
    if (sessionMode === 'live') {
      return sessionState?.revealedAnswers || {};
    }
    const map: Record<number, { a: number; b: number }> = {};
    for (const q of questions) {
      const va = localVotesA[q.id];
      const vb = localVotesB[q.id];
      if (typeof va === 'number' && typeof vb === 'number') {
        map[q.id] = { a: va, b: vb };
      }
    }
    return map;
  }, [sessionMode, sessionState, questions, localVotesA, localVotesB]);

  const summary = useMemo(
    () => computeCoupleSessionSummary(questions, revealedAnswers),
    [questions, revealedAnswers]
  );

  // Per-question voting status (strictly hiding the partner's value until both vote)
  const qId = currentQ.id;
  const revealedCurrent = revealedAnswers[qId] || null;
  const isRevealed = Boolean(revealedCurrent);

  const votedABool =
    sessionMode === 'live'
      ? Boolean(sessionState?.partnerA.votedQuestionIds.includes(qId))
      : typeof localVotesA[qId] === 'number';

  const votedBBool =
    sessionMode === 'live'
      ? Boolean(sessionState?.partnerB.votedQuestionIds.includes(qId))
      : typeof localVotesB[qId] === 'number';

  const myLiveVote = sessionState?.selfAnswers?.[qId];

  const handleVoteSameDevice = (slot: 'A' | 'B', val: number) => {
    if (slot === 'A') {
      const nextA = { ...localVotesA, [qId]: val };
      setLocalVotesA(nextA);
      if (typeof localVotesB[qId] !== 'number') {
        setLocalActiveSlot('B');
      }
    } else {
      const nextB = { ...localVotesB, [qId]: val };
      setLocalVotesB(nextB);
      if (typeof localVotesA[qId] !== 'number') {
        setLocalActiveSlot('A');
      }
    }
  };

  const handleVoteLive = (val: number) => {
    if (!roomId) {
      onToast('Crie ou entre em uma sala ao vivo primeiro (ou mude para Mesmo Aparelho).');
      return;
    }
    pushLiveSessionUpdate(roomId, liveSlot, {
      name: myLiveName,
      questionId: qId,
      vote: val,
      currentQuestion: currentIdx,
    });
  };

  const handleRestartAll = () => {
    setCurrentIdx(0);
    if (sessionMode === 'same-device') {
      setLocalVotesA({});
      setLocalVotesB({});
      setLocalActiveSlot('A');
      onToast('Sessão conjunta reiniciada do zero.');
    } else if (roomId) {
      pushLiveSessionUpdate(roomId, liveSlot, { reset: true });
      onToast('Votos da sala ao vivo zerados para recomeçarem juntos.');
    }
  };

  const renderMbtiScaleComparison = (
    voteA: number,
    voteB: number,
    question: (typeof questions)[number]
  ) => {
    const optA = getLikertOption(voteA);
    const optB = getLikertOption(voteB);
    const diff = Math.abs(voteA - voteB);
    const pctMatch = Math.round(((4 - diff) / 4) * 100);
    const sameSpot = voteA === voteB;

    const matchBadge =
      diff === 0
        ? {
            label: `Sintonia Exata · ${pctMatch}%`,
            cls: 'bg-emerald-500/15 text-[var(--title-emerald)] border-emerald-500/35',
          }
        : diff === 1
        ? {
            label: `Sintonia Próxima · ${pctMatch}%`,
            cls: 'bg-sky-500/15 text-sky-600 dark:text-sky-300 border-sky-500/35',
          }
        : diff === 2
        ? {
            label: `Equilíbrio / Meio-Termo · ${pctMatch}%`,
            cls: 'bg-amber-500/15 text-[var(--title-gold)] border-amber-500/35',
          }
        : {
            label: `Olhares Opostos · ${pctMatch}%`,
            cls: 'bg-rose-500/15 text-[var(--title-rose)] border-rose-500/35',
          };

    const minPct = Math.min(optA.pct, optB.pct);
    const maxPct = Math.max(optA.pct, optB.pct);

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-[#2563EB]/8 via-[var(--surface)] to-[#0D9488]/8 border-2 border-[#2563EB]/35 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-xs font-mono-tabular font-bold text-[var(--title-emerald)]">
            <Unlock className="w-4 h-4" />
            <span>OS DOIS VOTARAM · RESULTADO REVELADO NA ESCALA MBTI</span>
          </div>
          <span
            className={`px-3 py-1 rounded-full border text-xs font-mono-tabular font-bold ${matchBadge.cls}`}
          >
            {matchBadge.label}
          </span>
        </div>

        {/* Visual 5-Point MBTI Scale Track Comparing A and B */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--border-subtle)] space-y-4">
          <div className="flex items-center justify-between text-[11px] font-mono-tabular text-[var(--ink-muted)]">
            <span>Discordo totalmente</span>
            <span className="hidden sm:inline">Neutro / Depende</span>
            <span>Concordo totalmente</span>
          </div>

          <div className="relative pt-7 pb-6 px-2 sm:px-4">
            {/* Base track */}
            <div className="h-2.5 rounded-full bg-[var(--border-subtle)] relative">
              {/* Highlighted gap segment between A and B */}
              <div
                className="absolute top-0 bottom-0 rounded-full tinder-gradient opacity-80 transition-all duration-300"
                style={{
                  left: `${minPct}%`,
                  width: `${Math.max(3, maxPct - minPct)}%`,
                }}
              />
            </div>

            {/* 5 MBTI Likert Nodes */}
            <div className="grid grid-cols-5 mt-3 gap-1">
              {COUPLE_LIKERT_SCALE.map((step) => {
                const hasA = voteA === step.value;
                const hasB = voteB === step.value;
                return (
                  <div
                    key={step.value}
                    className="flex flex-col items-center text-center relative"
                  >
                    {/* Top floating markers for A and B aligned over this node */}
                    <div className="absolute -top-11 flex items-center justify-center gap-1 min-h-[26px]">
                      {hasA && (
                        <span
                          className="px-2 py-0.5 rounded-full text-[10px] font-mono-tabular font-extrabold text-white shadow-sm"
                          style={{ backgroundColor: effectiveMetaA.palette.primary }}
                        >
                          {effectiveMetaA.config.name.split(' ')[0]}
                        </span>
                      )}
                      {hasB && (
                        <span
                          className="px-2 py-0.5 rounded-full text-[10px] font-mono-tabular font-extrabold text-white shadow-sm"
                          style={{ backgroundColor: effectiveMetaB.palette.primary }}
                        >
                          {effectiveMetaB.config.name.split(' ')[0]}
                        </span>
                      )}
                    </div>

                    {/* Dot on the scale */}
                    <span
                      className={`w-4 h-4 rounded-full border-2 -mt-6 transition-transform ${
                        hasA || hasB
                          ? 'scale-125 border-white shadow-md'
                          : 'border-[var(--surface)] opacity-60'
                      }`}
                      style={{ backgroundColor: step.color }}
                    />

                    <span
                      className={`mt-2 text-[10px] sm:text-[11px] leading-tight ${
                        hasA || hasB
                          ? 'font-bold text-[var(--ink)]'
                          : 'text-[var(--ink-muted)]'
                      }`}
                    >
                      {step.shortLabel}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {sameSpot && (
            <div className="text-center text-xs font-semibold text-[var(--title-emerald)]">
              Os dois marcaram exatamente o mesmo ponto na escala: “{optA.label}”!
            </div>
          )}
        </div>

        {/* Exact Vote Readout Cards for Partner A and Partner B */}
        <div className="grid sm:grid-cols-2 gap-3.5">
          <div className="p-4 rounded-2xl surface-soft space-y-2 border border-[var(--border-subtle)]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <MbtiCharacterArt code={effectiveMetaA.mbti.code} size="sm" />
                <div className="min-w-0">
                  <div
                    className="text-xs font-mono-tabular font-extrabold truncate"
                    style={{ color: effectiveMetaA.palette.primary }}
                  >
                    {effectiveMetaA.config.name} ({effectiveMetaA.mbti.code})
                  </div>
                  <div className="text-[11px] text-[var(--ink-muted)]">Voto de A</div>
                </div>
              </div>
              <span
                className="px-2.5 py-1 rounded-full text-xs font-bold text-white shrink-0"
                style={{ backgroundColor: optA.color }}
              >
                {optA.label}
              </span>
            </div>
            <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
              “{question.promptA}”
            </p>
            <div className="h-1.5 rounded-full bg-[var(--border-subtle)] overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${Math.max(8, optA.pct)}%`,
                  backgroundColor: optA.color,
                }}
              />
            </div>
          </div>

          <div className="p-4 rounded-2xl surface-soft space-y-2 border border-[var(--border-subtle)]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <MbtiCharacterArt code={effectiveMetaB.mbti.code} size="sm" />
                <div className="min-w-0">
                  <div
                    className="text-xs font-mono-tabular font-extrabold truncate"
                    style={{ color: effectiveMetaB.palette.primary }}
                  >
                    {effectiveMetaB.config.name} ({effectiveMetaB.mbti.code})
                  </div>
                  <div className="text-[11px] text-[var(--ink-muted)]">Voto de B</div>
                </div>
              </div>
              <span
                className="px-2.5 py-1 rounded-full text-xs font-bold text-white shrink-0"
                style={{ backgroundColor: optB.color }}
              >
                {optB.label}
              </span>
            </div>
            <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
              “{question.promptB}”
            </p>
            <div className="h-1.5 rounded-full bg-[var(--border-subtle)] overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${Math.max(8, optB.pct)}%`,
                  backgroundColor: optB.color,
                }}
              />
            </div>
          </div>
        </div>

        {/* Dynamic CID-11 + MBTI Bridge Tip */}
        <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-xs sm:text-sm text-[var(--ink)] leading-relaxed">
          <span className="font-bold text-[var(--title-emerald)]">Ponte CID-11 × MBTI: </span>
          {question.bridgeTip}
        </div>
      </motion.div>
    );
  };

  return (
    <section id="sessao-cid-mbti" className="space-y-6">
      {/* Header & Mode Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 mono-label text-[var(--title-rose)]">
            <HeartHandshake className="w-3.5 h-3.5" />
            <span>Sessão Conjunta · 20 Situações de CID-11 &amp; MBTI</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl tinder-gradient text-white shadow-md shadow-[#2563EB]/20 flex items-center justify-center shrink-0">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--ink)] tracking-tight">
                Sessão A &amp; B: CID-11 + MBTI ao Mesmo Tempo
              </h2>
              <p className="text-xs sm:text-sm text-[var(--ink-secondary)]">
                Voto secreto na escala MBTI — o resultado de A e B só aparece depois que os dois votarem.
              </p>
            </div>
          </div>
        </div>

        {/* Mode Switcher: Live 2-Phone Link vs Same-Device Secret Turn */}
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl surface-soft w-full md:w-auto">
          <button
            type="button"
            onClick={() => setSessionMode('live')}
            className={`flex-1 md:flex-none justify-center min-h-[40px] px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              sessionMode === 'live'
                ? 'tinder-gradient text-white shadow-sm'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
            }`}
          >
            <Link2 className="w-4 h-4 shrink-0" />
            <span>Ao Vivo (2 Celulares)</span>
          </button>
          <button
            type="button"
            onClick={() => setSessionMode('same-device')}
            className={`flex-1 md:flex-none justify-center min-h-[40px] px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              sessionMode === 'same-device'
                ? 'tinder-gradient text-white shadow-sm'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
            }`}
          >
            <Smartphone className="w-4 h-4 shrink-0" />
            <span>Mesmo Aparelho (Sigilo)</span>
          </button>
        </div>
      </div>

      {/* LIVE ROOM PANEL (AO VIVO POR LINK) */}
      {sessionMode === 'live' && (
        <div className="bento-glass rounded-[32px] p-5 sm:p-7 space-y-5 border-2 border-[#2563EB]/30">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-xs font-mono-tabular font-bold text-[var(--title-rose)]">
                <Radio className="w-4 h-4 animate-pulse" />
                <span>SALA AO VIVO · VOTOS OCULTOS ATÉ OS DOIS VOTAREM</span>
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[var(--ink)]">
                {roomId
                  ? `Sala Conjunta Ativa: #${roomId}`
                  : 'Façam as 20 questões juntos, cada um no seu celular'}
              </h3>
              <p className="text-xs sm:text-sm text-[var(--ink-secondary)]">
                {roomId
                  ? 'Envie o link para a outra pessoa. Os CIDs-11 e MBTIs de vocês já estão carregados na sala!'
                  : 'Gere uma sala para responderem juntos. Ninguém vê a resposta do outro até os dois votarem na questão.'}
              </p>
            </div>

            {!roomId ? (
              <MotionButton
                type="button"
                onClick={handleCreateLiveRoom}
                disabled={creatingRoom}
                className="min-h-[48px] px-6 py-3 rounded-full tinder-gradient text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-[#2563EB]/25 cursor-pointer shrink-0"
              >
                <Link2 className="w-4 h-4" />
                <span>{creatingRoom ? 'Criando sala...' : 'Criar Sala para Os Dois'}</span>
              </MotionButton>
            ) : (
              <MotionButton
                type="button"
                onClick={handleCreateLiveRoom}
                className="min-h-[40px] px-4 py-2 rounded-full surface-soft hover:bg-[var(--surface-hover)] text-xs font-bold text-[var(--ink)] inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Nova Sala</span>
              </MotionButton>
            )}
          </div>

          {!roomId ? (
            <form
              onSubmit={handleJoinLiveRoom}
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
                  <span>Entrar</span>
                </MotionButton>
              </div>
            </form>
          ) : (
            <div className="space-y-4 pt-3 border-t border-[var(--border-subtle)]">
              <div className="p-4 rounded-2xl surface-soft space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[var(--ink)]">
                    Link de convite para {liveSlot === 'A' ? 'Parceiro B' : 'Parceiro A'}:
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[var(--ink-muted)]">Você está votando como:</span>
                    <div className="inline-flex rounded-full p-0.5 bg-[var(--surface)] border border-[var(--border-subtle)]">
                      {(['A', 'B'] as const).map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => {
                            setLiveSlot(s);
                            setMyLiveName(
                              s === 'A'
                                ? sessionState?.partnerA.name || metaA.config.name || 'Parceiro A'
                                : sessionState?.partnerB.name || metaB.config.name || 'Parceiro B'
                            );
                          }}
                          className={`px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                            liveSlot === s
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
                      <span>{copiedLink ? 'Copiado!' : 'Copiar Link'}</span>
                    </MotionButton>

                    <motion.a
                      href={whatsappInviteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      {...TACTILE_BUTTON_MOTION}
                      className="flex-1 sm:flex-none min-h-[44px] px-4 py-2.5 rounded-xl tinder-gradient text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>WhatsApp</span>
                    </motion.a>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-1">
                  <label className="text-xs font-semibold text-[var(--ink-secondary)] shrink-0">
                    Seu nome na sala (Parceiro {liveSlot}):
                  </label>
                  <input
                    type="text"
                    maxLength={50}
                    value={myLiveName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setMyLiveName(val);
                      pushLiveSessionUpdate(roomId, liveSlot, { name: val });
                    }}
                    placeholder={`Nome do Parceiro ${liveSlot}`}
                    className="max-w-xs min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[var(--surface)] border border-[var(--border-subtle)] text-xs sm:text-sm font-bold text-[var(--ink)] outline-none focus:border-[var(--accent)]"
                  />
                </div>
              </div>

              {sessionState && (
                <div className="grid sm:grid-cols-2 gap-3.5">
                  {(
                    [
                      {
                        slot: 'A' as const,
                        data: sessionState.partnerA,
                        color: effectiveMetaA.palette.primary,
                      },
                      {
                        slot: 'B' as const,
                        data: sessionState.partnerB,
                        color: effectiveMetaB.palette.primary,
                      },
                    ] as const
                  ).map(({ slot, data, color }) => {
                    const votedCount = data.votedQuestionIds.length;
                    const pct = Math.round((votedCount / totalQuestions) * 100);
                    const isMe = liveSlot === slot;
                    return (
                      <div
                        key={slot}
                        className={`p-3.5 rounded-2xl border ${
                          isMe
                            ? 'bg-[var(--surface)] border-[#2563EB]/45 shadow-sm'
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
                              {data.name} ({data.mbti}){isMe ? ' · Você' : ''}
                            </span>
                          </div>
                          <span className="text-[11px] font-mono-tabular text-[var(--ink-muted)] shrink-0">
                            {votedCount}/{totalQuestions} votos
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-[var(--border-subtle)] overflow-hidden">
                          <div
                            className="h-full transition-all duration-300 rounded-full"
                            style={{ width: `${pct}%`, backgroundColor: color }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* MAIN 20-QUESTION DUAL VOTING WORKSPACE */}
      <div className="bento-glass rounded-[32px] p-5 sm:p-8 space-y-6">
        {/* Progress & 20-Question Dot Navigator */}
        <div className="space-y-3 pb-5 border-b border-[var(--border-subtle)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-mono-tabular font-bold text-[var(--title-gold)]">
              <Sparkles className="w-4 h-4" />
              <span>
                Questão {String(currentIdx + 1).padStart(2, '0')} de {totalQuestions} ·{' '}
                {summary.totalRevealed}/{totalQuestions} reveladas pelos dois
              </span>
            </div>

            {summary.totalRevealed > 0 && (
              <button
                type="button"
                onClick={handleRestartAll}
                className="text-xs font-mono-tabular text-[var(--ink-muted)] hover:text-[var(--ink)] underline underline-offset-4 cursor-pointer"
              >
                Zerar 20 questões
              </button>
            )}
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-10 lg:grid-cols-20 gap-1.5">
            {questions.map((q, idx) => {
              const rev = Boolean(revealedAnswers[q.id]);
              const vA =
                sessionMode === 'live'
                  ? Boolean(sessionState?.partnerA.votedQuestionIds.includes(q.id))
                  : typeof localVotesA[q.id] === 'number';
              const vB =
                sessionMode === 'live'
                  ? Boolean(sessionState?.partnerB.votedQuestionIds.includes(q.id))
                  : typeof localVotesB[q.id] === 'number';
              const partial = !rev && (vA || vB);
              const isCurr = idx === currentIdx;

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  title={`Questão ${q.id}`}
                  className={`min-h-[38px] lg:min-h-[32px] rounded-lg text-[11px] font-mono-tabular font-bold transition-all cursor-pointer border ${
                    isCurr
                      ? 'ring-2 ring-[#2563EB] border-transparent scale-105 '
                      : 'border-[var(--border-subtle)] '
                  }${
                    rev
                      ? 'bg-emerald-500/20 text-[var(--title-emerald)] border-emerald-500/40'
                      : partial
                      ? 'bg-amber-500/20 text-[var(--title-gold)] border-amber-500/40'
                      : 'surface-soft text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {q.id}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Situation Header */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQ.id}
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -14 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            <div className="p-5 sm:p-6 rounded-3xl surface-soft space-y-2.5">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-tabular">
                <span className="px-2.5 py-0.5 rounded-md bg-[#2563EB]/12 text-[var(--title-rose)] font-bold">
                  {currentQ.cidTag}
                </span>
                <span className="text-[var(--ink-muted)]">·</span>
                <span className="font-bold text-[var(--ink-secondary)]">
                  MBTI {currentQ.mbtiTag}
                </span>
              </div>
              <h3 className="font-display text-lg sm:text-xl font-extrabold text-[var(--ink)]">
                {currentQ.title}
              </h3>
              <p className="text-sm sm:text-[15px] text-[var(--ink-secondary)] leading-relaxed">
                {currentQ.scenario}
              </p>
            </div>

            {/* VOTING INTERACTION: STRICTLY HIDDEN UNTIL BOTH A AND B VOTE */}
            {!isRevealed && (
              <div className="space-y-5">
                {sessionMode === 'same-device' && (
                  <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--border-subtle)]">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink)]">
                      <EyeOff className="w-4 h-4 text-[var(--title-rose)] shrink-0" />
                      <span>
                        Modo Sigilo no Mesmo Aparelho: quem já votou fica oculto até os dois votarem.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setLocalActiveSlot((s) => (s === 'A' ? 'B' : 'A'))
                      }
                      className="min-h-[36px] px-3.5 py-1.5 rounded-full surface-soft hover:bg-[var(--surface-hover)] text-xs font-bold text-[var(--ink)] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <ArrowLeftRight className="w-3.5 h-3.5" />
                      <span>
                        Alternar para{' '}
                        {localActiveSlot === 'A'
                          ? effectiveMetaB.config.name
                          : effectiveMetaA.config.name}
                      </span>
                    </button>
                  </div>
                )}

                {/* Dual Status Cards for A and B */}
                <div className="grid md:grid-cols-2 gap-4">
                  {/* Card for A */}
                  {(() => {
                    const isMyTurn =
                      sessionMode === 'live'
                        ? liveSlot === 'A'
                        : localActiveSlot === 'A';
                    const sealedOnSameDevice =
                      sessionMode === 'same-device' && votedABool && localActiveSlot !== 'A';

                    return (
                      <div
                        className={`p-5 rounded-3xl border space-y-4 transition-all ${
                          isMyTurn
                            ? 'bg-[var(--surface)] border-[#2563EB]/50 shadow-sm'
                            : 'surface-soft opacity-90'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <MbtiCharacterArt code={effectiveMetaA.mbti.code} size="sm" />
                            <div className="min-w-0">
                              <div
                                className="text-xs font-mono-tabular font-extrabold truncate"
                                style={{ color: effectiveMetaA.palette.primary }}
                              >
                                Para {effectiveMetaA.config.name} ({effectiveMetaA.mbti.code})
                              </div>
                              <div className="text-[11px] text-[var(--ink-muted)]">
                                Questão de A
                              </div>
                            </div>
                          </div>

                          <span
                            className={`px-2.5 py-1 rounded-full text-[11px] font-mono-tabular font-bold shrink-0 inline-flex items-center gap-1 ${
                              votedABool
                                ? 'bg-emerald-500/15 text-[var(--title-emerald)]'
                                : 'bg-amber-500/15 text-[var(--title-gold)]'
                            }`}
                          >
                            {votedABool ? (
                              <>
                                <Lock className="w-3 h-3" /> Votou (oculto)
                              </>
                            ) : (
                              <>
                                <Clock className="w-3 h-3" /> Aguardando
                              </>
                            )}
                          </span>
                        </div>

                        <p className="text-sm font-semibold text-[var(--ink)] leading-relaxed">
                          “{currentQ.promptA}”
                        </p>

                        {isMyTurn && !sealedOnSameDevice ? (
                          <div className="space-y-2 pt-1">
                            <div className="text-[11px] font-mono-tabular text-[var(--ink-muted)]">
                              Vote na escala MBTI:
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-5 gap-1.5">
                              {COUPLE_LIKERT_SCALE.map((opt) => {
                                const selected =
                                  sessionMode === 'live'
                                    ? myLiveVote === opt.value
                                    : localVotesA[qId] === opt.value;
                                return (
                                  <MotionButton
                                    key={opt.value}
                                    type="button"
                                    onClick={() =>
                                      sessionMode === 'live'
                                        ? handleVoteLive(opt.value)
                                        : handleVoteSameDevice('A', opt.value)
                                    }
                                    className={`min-h-[48px] px-2.5 py-2 rounded-xl border text-left sm:text-center flex sm:flex-col items-center justify-between sm:justify-center gap-1.5 transition-colors cursor-pointer ${
                                      selected
                                        ? 'tinder-gradient border-transparent text-white shadow-sm'
                                        : 'surface-soft hover:bg-[var(--surface-hover)] text-[var(--ink)]'
                                    }`}
                                  >
                                    <span
                                      className="w-3 h-3 rounded-full shrink-0"
                                      style={{
                                        backgroundColor: selected ? '#FFFFFF' : opt.color,
                                      }}
                                    />
                                    <span className="text-xs sm:text-[10.5px] font-semibold leading-tight">
                                      {opt.label}
                                    </span>
                                  </MotionButton>
                                );
                              })}
                            </div>
                          </div>
                        ) : (
                          <div className="p-3.5 rounded-2xl bg-[var(--surface)] border border-dashed border-[var(--border-strong)] flex items-center justify-between gap-2 text-xs text-[var(--ink-secondary)]">
                            <span className="inline-flex items-center gap-2">
                              <EyeOff className="w-4 h-4 text-[var(--title-rose)] shrink-0" />
                              {votedABool
                                ? `Voto de ${effectiveMetaA.config.name} salvo em sigilo — só aparece quando ${effectiveMetaB.config.name} votar.`
                                : sessionMode === 'live'
                                ? `Aguardando ${effectiveMetaA.config.name} votar no celular dele(a).`
                                : `Passe para ${effectiveMetaA.config.name} votar nesta questão.`}
                            </span>
                            {sessionMode === 'same-device' && !votedABool && (
                              <button
                                type="button"
                                onClick={() => setLocalActiveSlot('A')}
                                className="px-3 py-1.5 rounded-full tinder-gradient text-white font-bold text-[11px] shrink-0 cursor-pointer"
                              >
                                Votar como A
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Card for B */}
                  {(() => {
                    const isMyTurn =
                      sessionMode === 'live'
                        ? liveSlot === 'B'
                        : localActiveSlot === 'B';
                    const sealedOnSameDevice =
                      sessionMode === 'same-device' && votedBBool && localActiveSlot !== 'B';

                    return (
                      <div
                        className={`p-5 rounded-3xl border space-y-4 transition-all ${
                          isMyTurn
                            ? 'bg-[var(--surface)] border-[#FF655B]/50 shadow-sm'
                            : 'surface-soft opacity-90'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <MbtiCharacterArt code={effectiveMetaB.mbti.code} size="sm" />
                            <div className="min-w-0">
                              <div
                                className="text-xs font-mono-tabular font-extrabold truncate"
                                style={{ color: effectiveMetaB.palette.primary }}
                              >
                                Para {effectiveMetaB.config.name} ({effectiveMetaB.mbti.code})
                              </div>
                              <div className="text-[11px] text-[var(--ink-muted)]">
                                Questão de B
                              </div>
                            </div>
                          </div>

                          <span
                            className={`px-2.5 py-1 rounded-full text-[11px] font-mono-tabular font-bold shrink-0 inline-flex items-center gap-1 ${
                              votedBBool
                                ? 'bg-emerald-500/15 text-[var(--title-emerald)]'
                                : 'bg-amber-500/15 text-[var(--title-gold)]'
                            }`}
                          >
                            {votedBBool ? (
                              <>
                                <Lock className="w-3 h-3" /> Votou (oculto)
                              </>
                            ) : (
                              <>
                                <Clock className="w-3 h-3" /> Aguardando
                              </>
                            )}
                          </span>
                        </div>

                        <p className="text-sm font-semibold text-[var(--ink)] leading-relaxed">
                          “{currentQ.promptB}”
                        </p>

                        {isMyTurn && !sealedOnSameDevice ? (
                          <div className="space-y-2 pt-1">
                            <div className="text-[11px] font-mono-tabular text-[var(--ink-muted)]">
                              Vote na escala MBTI:
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-5 gap-1.5">
                              {COUPLE_LIKERT_SCALE.map((opt) => {
                                const selected =
                                  sessionMode === 'live'
                                    ? myLiveVote === opt.value
                                    : localVotesB[qId] === opt.value;
                                return (
                                  <MotionButton
                                    key={opt.value}
                                    type="button"
                                    onClick={() =>
                                      sessionMode === 'live'
                                        ? handleVoteLive(opt.value)
                                        : handleVoteSameDevice('B', opt.value)
                                    }
                                    className={`min-h-[48px] px-2.5 py-2 rounded-xl border text-left sm:text-center flex sm:flex-col items-center justify-between sm:justify-center gap-1.5 transition-colors cursor-pointer ${
                                      selected
                                        ? 'tinder-gradient border-transparent text-white shadow-sm'
                                        : 'surface-soft hover:bg-[var(--surface-hover)] text-[var(--ink)]'
                                    }`}
                                  >
                                    <span
                                      className="w-3 h-3 rounded-full shrink-0"
                                      style={{
                                        backgroundColor: selected ? '#FFFFFF' : opt.color,
                                      }}
                                    />
                                    <span className="text-xs sm:text-[10.5px] font-semibold leading-tight">
                                      {opt.label}
                                    </span>
                                  </MotionButton>
                                );
                              })}
                            </div>
                          </div>
                        ) : (
                          <div className="p-3.5 rounded-2xl bg-[var(--surface)] border border-dashed border-[var(--border-strong)] flex items-center justify-between gap-2 text-xs text-[var(--ink-secondary)]">
                            <span className="inline-flex items-center gap-2">
                              <EyeOff className="w-4 h-4 text-[var(--title-rose)] shrink-0" />
                              {votedBBool
                                ? `Voto de ${effectiveMetaB.config.name} salvo em sigilo — só aparece quando ${effectiveMetaA.config.name} votar.`
                                : sessionMode === 'live'
                                ? `Aguardando ${effectiveMetaB.config.name} votar no celular dele(a).`
                                : `Passe para ${effectiveMetaB.config.name} votar nesta questão.`}
                            </span>
                            {sessionMode === 'same-device' && !votedBBool && (
                              <button
                                type="button"
                                onClick={() => setLocalActiveSlot('B')}
                                className="px-3 py-1.5 rounded-full tinder-gradient text-white font-bold text-[11px] shrink-0 cursor-pointer"
                              >
                                Votar como B
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              </div>
            )}

            {/* REVEALED RESULT (APPEARS ONLY WHEN BOTH A AND B VOTED) */}
            {isRevealed &&
              revealedCurrent &&
              renderMbtiScaleComparison(revealedCurrent.a, revealedCurrent.b, currentQ)}

            {/* Question Navigation Footer */}
            <div className="flex items-center justify-between gap-3 pt-2">
              <MotionButton
                type="button"
                onClick={() => {
                  const next = Math.max(0, currentIdx - 1);
                  setCurrentIdx(next);
                  if (sessionMode === 'live' && roomId) {
                    pushLiveSessionUpdate(roomId, liveSlot, { currentQuestion: next });
                  }
                }}
                disabled={currentIdx === 0}
                className="min-h-[44px] px-4 py-2 rounded-full surface-soft hover:bg-[var(--surface-hover)] text-xs sm:text-sm font-semibold text-[var(--ink)] inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
                Anterior
              </MotionButton>

              <MotionButton
                type="button"
                onClick={() => {
                  const next = Math.min(totalQuestions - 1, currentIdx + 1);
                  setCurrentIdx(next);
                  if (sessionMode === 'live' && roomId) {
                    pushLiveSessionUpdate(roomId, liveSlot, { currentQuestion: next });
                  }
                }}
                disabled={currentIdx >= totalQuestions - 1}
                className={`min-h-[44px] px-5 py-2 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                  isRevealed
                    ? 'tinder-gradient text-white shadow-md'
                    : 'surface-soft hover:bg-[var(--surface-hover)] text-[var(--ink)]'
                }`}
              >
                Próxima Situação
                <ChevronRight className="w-4 h-4" />
              </MotionButton>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* FINAL 20/20 SYNTHESIS REPORT (WITH MBTI-STYLE 4-AXIS BARS) */}
      {summary.totalRevealed > 0 && (
        <div className="bento-glass rounded-[32px] p-5 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--border-subtle)]">
            <div>
              <div className="mono-label text-[var(--title-emerald)]">
                {summary.totalRevealed === totalQuestions
                  ? 'Sessão Concluída · 20 de 20 Situações Reveladas'
                  : `Painel Parcial em Tempo Real · ${summary.totalRevealed} de ${totalQuestions} Reveladas`}
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[var(--ink)] mt-1">
                Comparativo A × B na Escala MBTI (CID-11 &amp; Dinâmica)
              </h3>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-3xl sm:text-4xl font-extrabold font-mono-tabular text-[var(--title-rose)]">
                  {summary.alignmentPercent}%
                </div>
                <div className="text-[11px] font-mono-tabular text-[var(--ink-muted)]">
                  Sintonia nas {summary.totalRevealed} reveladas
                </div>
              </div>
              <CheckCircle2 className="w-9 h-9 text-[var(--title-emerald)] shrink-0" />
            </div>
          </div>

          {/* 4-Axis Percentage Bars (Matching MBTI Test Scale Style) */}
          <div className="grid sm:grid-cols-2 gap-4">
            {summary.axisPercentages.map((ax) => (
              <div
                key={ax.id}
                className="p-4 rounded-2xl surface-soft space-y-2.5 border border-[var(--border-subtle)]"
              >
                <div className="flex justify-between text-xs font-mono-tabular font-bold text-[var(--ink)]">
                  <span>{ax.leftPole}</span>
                  <span>{ax.rightPole}</span>
                </div>

                {/* Partner A Bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-mono-tabular text-[var(--ink-secondary)]">
                    <span style={{ color: effectiveMetaA.palette.primary }}>
                      {effectiveMetaA.config.name}: {ax.pctA}%
                    </span>
                    <span>{100 - ax.pctA}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-[var(--border-subtle)] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${ax.pctA}%`,
                        backgroundColor: effectiveMetaA.palette.primary,
                      }}
                    />
                  </div>
                </div>

                {/* Partner B Bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-mono-tabular text-[var(--ink-secondary)]">
                    <span style={{ color: effectiveMetaB.palette.primary }}>
                      {effectiveMetaB.config.name}: {ax.pctB}%
                    </span>
                    <span>{100 - ax.pctB}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-[var(--border-subtle)] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${ax.pctB}%`,
                        backgroundColor: effectiveMetaB.palette.primary,
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Counters + Top Alignments/Contrasts */}
          <div className="grid sm:grid-cols-3 gap-3">
            <div className="p-4 rounded-2xl surface-soft text-center">
              <div className="text-2xl font-extrabold font-mono-tabular text-[var(--title-emerald)]">
                {summary.exactMatches}
              </div>
              <div className="text-xs text-[var(--ink-secondary)]">Mesmo ponto exato</div>
            </div>
            <div className="p-4 rounded-2xl surface-soft text-center">
              <div className="text-2xl font-extrabold font-mono-tabular text-[var(--title-gold)]">
                {summary.closeMatches}
              </div>
              <div className="text-xs text-[var(--ink-secondary)]">Diferença leve (1 nível)</div>
            </div>
            <div className="p-4 rounded-2xl surface-soft text-center">
              <div className="text-2xl font-extrabold font-mono-tabular text-[var(--title-rose)]">
                {summary.strongContrasts}
              </div>
              <div className="text-xs text-[var(--ink-secondary)]">Contrastes para alinhar</div>
            </div>
          </div>

          {summary.topContrasts.length > 0 && (
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2">
              <div className="text-xs font-mono-tabular font-bold text-[var(--title-gold)]">
                PRINCIPAIS SITUAÇÕES PARA CONVERSAR COM CARINHO:
              </div>
              <ul className="space-y-1.5 text-xs sm:text-sm text-[var(--ink)]">
                {summary.topContrasts.map((q) => {
                  const r = revealedAnswers[q.id];
                  if (!r) return null;
                  return (
                    <li key={q.id}>
                      · <strong>{q.title}</strong> ({effectiveMetaA.config.name}:{' '}
                      {getLikertOption(r.a).shortLabel} × {effectiveMetaB.config.name}:{' '}
                      {getLikertOption(r.b).shortLabel})
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
