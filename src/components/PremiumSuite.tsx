import React, { useState, useEffect, useMemo } from 'react';
import {
  Lock,
  Play,
  Pause,
  RotateCcw,
  Copy,
  Check,
  BookOpen,
  Flame,
  HeartHandshake,
  Crown,
  Sparkles,
  Plus,
  Trash2,
  Pencil,
  X,
  Share2,
} from 'lucide-react';
import { MotionButton } from './MotionButton';
import { CoupleIllustration } from './CoupleIllustrations';
import {
  type CoupleSyncState,
  type PartnerMeta,
  type CoupleSyncResult,
  type CustomCoupleScenario,
  MAX_CUSTOM_SCENARIOS,
  buildDynamicScenarios,
  buildPartnerSosCards,
  getPartnerPrimaryTraitLabel,
} from '../data/mbtiData';

interface PremiumSuiteProps {
  state: CoupleSyncState;
  metaA: PartnerMeta;
  metaB: PartnerMeta;
  sync: CoupleSyncResult;
  customScenarios: CustomCoupleScenario[];
  storiesContent?: React.ReactNode;
  onSaveCustomScenario: (scenario: CustomCoupleScenario) => Promise<void> | void;
  onDeleteCustomScenario: (scenarioId: string) => Promise<void> | void;
  onOpenPixModal: () => void;
  onToast: (msg: string) => void;
}

type SuiteTab = 'simulador' | 'desescalada' | 'relatorio' | 'stories';

export const PremiumSuite: React.FC<PremiumSuiteProps> = ({
  state,
  metaA,
  metaB,
  sync,
  customScenarios,
  storiesContent,
  onSaveCustomScenario,
  onDeleteCustomScenario,
  onOpenPixModal,
  onToast,
}) => {
  const [activeTab, setActiveTab] = useState<SuiteTab>('simulador');

  // Simulator state
  const [scenarioAnswers, setScenarioAnswers] = useState<
    Record<string, { a: number | null; b: number | null }>
  >({});

  // Custom scenario creator state (Premium only, max 15)
  const [creatorOpen, setCreatorOpen] = useState(false);
  const [editingScenarioId, setEditingScenarioId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formContext, setFormContext] = useState('');
  const [formOptA1, setFormOptA1] = useState('');
  const [formOptA2, setFormOptA2] = useState('');
  const [formOptB1, setFormOptB1] = useState('');
  const [formOptB2, setFormOptB2] = useState('');
  const [formHumanNote, setFormHumanNote] = useState('');
  const [formBridge, setFormBridge] = useState('');

  // Thermometer state
  const [t1, setT1] = useState(5);
  const [t2, setT2] = useState(6);
  const [t3, setT3] = useState(6);
  const [t4, setT4] = useState(5);

  // Fight deconstructor state
  const [dbtTrigger, setDbtTrigger] = useState<'silencio' | 'tom' | 'rotina' | 'planos'>('silencio');
  const [dbtFatigue, setDbtFatigue] = useState<'baixo' | 'medio' | 'alto'>('medio');
  const [dbtThoughtA, setDbtThoughtA] = useState<'controle' | 'frieza' | 'sozinho'>('controle');
  const [dbtThoughtB, setDbtThoughtB] = useState<'abandono' | 'ataque' | 'culpa'>('abandono');

  // Low-energy batteries
  const [batA, setBatA] = useState(30);
  const [batB, setBatB] = useState(25);

  // 3-minute Safe Pause timer
  const [secondsLeft, setSecondsLeft] = useState(180);
  const [timerRunning, setTimerRunning] = useState(false);
  const [activeSosId, setActiveSosId] = useState('a1');

  // Respect contract checkboxes
  const [checkedClauses, setCheckedClauses] = useState<boolean[]>([true, true, true, true]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          onToast('3 minutos concluídos! Respire fundo antes de voltar.');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, onToast]);

  const rel = sync.relationship;

  const scenarios = useMemo(() => {
    const builtIn = buildDynamicScenarios(
      metaA,
      metaB,
      state.humanLensActive,
      state.relationshipType
    );
    const customMapped = customScenarios.map((cs, idx) => ({
      id: cs.id,
      title: `${builtIn.length + idx + 1}. ${cs.title}`,
      context: cs.context,
      optionsA: [cs.optionA1, cs.optionA2] as [string, string],
      optionsB: [cs.optionB1, cs.optionB2] as [string, string],
      humanNote: cs.humanNote,
      clinicalNote: `Situação personalizada (${rel.shortLabel} · ${metaA.mbti.code} × ${metaB.mbti.code})`,
      bridge: cs.bridge,
      isCustom: true,
    }));
    return [...builtIn, ...customMapped];
  }, [metaA, metaB, state.humanLensActive, state.relationshipType, rel.shortLabel, customScenarios]);

  const sosCards = useMemo(
    () => [
      ...buildPartnerSosCards('A', metaA, state.relationshipType),
      ...buildPartnerSosCards('B', metaB, state.relationshipType),
    ],
    [metaA, metaB, state.relationshipType]
  );

  const activeSosCard = sosCards.find((c) => c.id === activeSosId) || sosCards[0];

  const completedScenarios = scenarios.filter((sc) => {
    const ans = scenarioAnswers[String(sc.id)];
    return Boolean(ans && ans.a !== null && ans.b !== null);
  }).length;

  const customLimitReached = customScenarios.length >= MAX_CUSTOM_SCENARIOS;

  const resetCreatorForm = () => {
    setEditingScenarioId(null);
    setFormTitle('');
    setFormContext('');
    setFormOptA1('');
    setFormOptA2('');
    setFormOptB1('');
    setFormOptB2('');
    setFormHumanNote('');
    setFormBridge('');
  };

  const handleOpenCreator = () => {
    if (!state.premiumUnlocked) {
      onToast('Recurso Premium: desbloqueie para criar até 15 situações personalizadas!');
      onOpenPixModal();
      return;
    }
    if (creatorOpen && !editingScenarioId) {
      setCreatorOpen(false);
      return;
    }
    if (customLimitReached) {
      onToast(`Limite de ${MAX_CUSTOM_SCENARIOS} situações atingido. Exclua ou edite uma existente.`);
      return;
    }
    resetCreatorForm();
    setCreatorOpen(true);
  };

  const handleStartEditCustom = (cs: CustomCoupleScenario) => {
    if (!state.premiumUnlocked) {
      onOpenPixModal();
      return;
    }
    setEditingScenarioId(cs.id);
    setFormTitle(cs.title);
    setFormContext(cs.context);
    setFormOptA1(cs.optionA1);
    setFormOptA2(cs.optionA2);
    setFormOptB1(cs.optionB1);
    setFormOptB2(cs.optionB2);
    setFormHumanNote(cs.humanNote);
    setFormBridge(cs.bridge);
    setCreatorOpen(true);
  };

  const handleSubmitCreator = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!state.premiumUnlocked) {
      onOpenPixModal();
      return;
    }
    const title = formTitle.trim();
    const context = formContext.trim();
    const optionA1 = formOptA1.trim();
    const optionA2 = formOptA2.trim();
    const optionB1 = formOptB1.trim();
    const optionB2 = formOptB2.trim();

    if (!title || !context || !optionA1 || !optionA2 || !optionB1 || !optionB2) {
      onToast('Preencha título, contexto e as 2 reações de cada pessoa.');
      return;
    }

    const humanNote =
      formHumanNote.trim() ||
      `No vínculo ${rel.label}, entre ${metaA.config.name} (${metaA.mbti.code}) e ${metaB.config.name} (${metaB.mbti.code}), nomear a intenção antes de reagir evita ruídos e traz segurança psicológica.`;
    const bridge =
      formBridge.trim() ||
      `“Vamos respirar 1 minutinho e conversar com calma — ${rel.bridgeSignOff}”`;

    const scenarioId =
      editingScenarioId ||
      `sc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;

    await onSaveCustomScenario({
      id: scenarioId,
      title: title.slice(0, 90),
      context: context.slice(0, 240),
      optionA1: optionA1.slice(0, 180),
      optionA2: optionA2.slice(0, 180),
      optionB1: optionB1.slice(0, 180),
      optionB2: optionB2.slice(0, 180),
      humanNote: humanNote.slice(0, 360),
      bridge: bridge.slice(0, 240),
    });

    resetCreatorForm();
    setCreatorOpen(false);
  };

  const totalActiveCids = metaA.cids.length + metaB.cids.length;
  const hasSleepOrBurnout =
    metaA.domains.has('somatico') ||
    metaB.domains.has('somatico') ||
    metaA.domains.has('humor') ||
    metaB.domains.has('humor');
  const hasVinculoOrAns =
    metaA.domains.has('vinculo') ||
    metaB.domains.has('vinculo') ||
    metaA.domains.has('ansiedade') ||
    metaB.domains.has('ansiedade');
  const classesDiffer = metaA.config.socialClass !== metaB.config.socialClass;

  const thermometerAvg = Math.round(((t1 + t2 + t3 + t4) / 40) * 100);
  const thermometerStatus =
    thermometerAvg <= 40
      ? {
          label: 'Zona Verde · Clima Tranquilo',
          title: 'Bom momento para conversar e planejar',
          color: 'text-[var(--title-emerald)]',
          bar: 'bg-emerald-500',
          advice: `A energia de ${metaA.config.name} (${metaA.mbti.code} · ${metaA.cls.short}) e ${metaB.config.name} (${metaB.mbti.code} · ${metaB.cls.short}) está alinhada hoje. Ótimo dia para conversas sinceras e combinados práticos.`,
        }
      : thermometerAvg <= 70
      ? {
          label: 'Zona Amarela · Vá com Calma',
          title: 'Conversas curtas e sem pressa',
          color: 'text-[var(--title-gold)]',
          bar: 'bg-amber-500',
          advice: `Há cansaço acumulado hoje. Respeitem o ritmo de cada um (${metaA.isE ? `${metaA.config.name} fala rápido` : `${metaA.config.name} precisa de pausa`} / ${metaB.isE ? `${metaB.config.name} busca resposta logo` : `${metaB.config.name} precisa de silêncio`}).${
            totalActiveCids > 0
              ? ` Com ${totalActiveCids} CID(s) ativo(s), reduzam cobranças e confirmem afeto antes de pausar.`
              : ''
          }`,
        }
      : {
          label: 'Zona Vermelha · Modo Descanso',
          title: 'Deixem conversas difíceis para amanhã',
          color: 'text-[var(--title-rose)]',
          bar: 'bg-rose-500',
          advice: `Hoje as funções inferiores de ${metaA.mbti.code} e ${metaB.mbti.code} estão muito sensíveis.${
            hasSleepOrBurnout
              ? ' Protejam o sono e cancelem discussões após 21h.'
              : ''
          } Priorizem água, comida, descanso e um abraço sem cobranças.`,
        };

  // Fight deconstructor math (100% pure MBTI + Fatigue + Emotional Defense)
  const wFatigue = dbtFatigue === 'alto' ? 36 : dbtFatigue === 'medio' ? 22 : 12;
  const wRhythm =
    dbtTrigger === 'silencio' || dbtTrigger === 'tom'
      ? 28
      : dbtThoughtA === 'sozinho'
      ? 24
      : 16;
  const wMbti = metaA.isE !== metaB.isE || metaA.isT !== metaB.isT ? 28 : 18;
  const wDefense = Math.max(15, 100 - (wFatigue + wRhythm + wMbti));
  const totalW = wFatigue + wRhythm + wMbti + wDefense;
  const pF = Math.round((wFatigue / totalW) * 100);
  const pC = Math.round((wRhythm / totalW) * 100);
  const pM = Math.round((wMbti / totalW) * 100);
  const pD = 100 - (pF + pC + pM);

  const peacePhrase = `“Olhando com calma para o que aconteceu, vi que estávamos cansados e nossos modos automáticos falaram mais alto (${metaA.mbti.code} e ${metaB.mbti.code}). Quero te ouvir com respeito agora — ${rel.bridgeSignOff}”`;

  const contractClauses = [
    `Pausa com hora marcada (${rel.shortLabel} · ${metaA.mbti.code} × ${metaB.mbti.code}): qualquer um pode pedir 15 a 20 minutos para respirar, dizendo exatamente quando volta para conversar.${
      hasVinculoOrAns ? ` Sempre reforçando "${rel.bridgeSignOff}" antes da pausa.` : ''
    }`,
    rel.key === 'trabalho' || rel.key === 'lider_liderado'
      ? `Alinhar antes de cobrar: perguntar "Você precisa de espaço para organizar o plano agora ou quer destravar isso juntos em 10 minutos?"`
      : `Acolher antes de resolver: perguntar "Você quer ser ouvido primeiro agora ou quer pensar numa solução prática juntos?"`,
    classesDiffer
      ? `Alinhamento de realidade sem julgamento (${metaA.cls.short} × ${metaB.cls.short}): combinar expectativas de custo, tempo e planos com transparência, respeitando segurança e leveza.`
      : `Aviso de bateria baixa: quando o cansaço bater, avisar com 1 frase curta ou emoji para o silêncio não ser confundido com frieza ou indiferença.`,
    totalActiveCids > 0
      ? `Respeito às sensibilidades ativas (${[...metaA.cids, ...metaB.cids].slice(0, 4).map((c) => `${c.code} · ${c.popularName}`).join(', ')}): evitar conversas tensas no pico de exaustão e manter escuta sem julgamento.`
      : `Respeito mútuo (${metaA.config.name} & ${metaB.config.name}): adiar conversas tensas quando ambos estiverem exaustos e retomar com clareza.`,
  ];

  const activeContractText = (() => {
    const selected = contractClauses
      .filter((_, i) => checkedClauses[i])
      .map((c, idx) => `${idx + 1}. ${c}`);
    if (selected.length === 0) {
      return 'Marque pelo menos um combinado acima para montar o acordo da dupla.';
    }
    return `ACORDO DE SINCRONIA & RESPEITO — ${rel.label.toUpperCase()} (${metaA.config.name} ${metaA.mbti.code} + ${metaB.config.name} ${metaB.mbti.code}):\n\n${selected.join('\n\n')}`;
  })();

  const copyText = async (text: string, msg: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onToast(msg);
    } catch {
      onToast('Não foi possível copiar automaticamente.');
    }
  };

  const formattedTimer = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(
    secondsLeft % 60
  ).padStart(2, '0')}`;

  const batterySum = batA + batB;
  const batteryTitle =
    batterySum <= 70
      ? 'Modo Descanso Total (Os Dois Sem Bateria)'
      : Math.abs(batA - batB) >= 35
      ? `Apoio Gentil Hoje (${batA > batB ? metaA.config.name : metaB.config.name} com mais reserva)`
      : 'Ritmo Leve e Gostoso';

  const batteryDesc =
    batterySum <= 70
      ? `Hoje nem ${metaA.config.name} nem ${metaB.config.name} precisam tentar animar ou resolver a vida do outro. Cancelem cobranças e fiquem juntos em silêncio tranquilo.`
      : Math.abs(batA - batB) >= 35
      ? `${batA > batB ? metaA.config.name : metaB.config.name} segura as tarefas simples do dia enquanto ${batA > batB ? metaB.config.name : metaA.config.name} descansa sem culpa.`
      : 'Vocês têm energia para algo tranquilo juntos (uma volta curta, cozinhar algo fácil ou ver um filme leve), sem sobrecarregar o fim do dia.';

  // Entire "Guia completo p/ os dois" + grouped Premium resources are locked behind payment!
  const isSuiteLocked = !state.premiumUnlocked;

  return (
    <section id="premium" className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl premium-gold-icon flex items-center justify-center shrink-0">
            <Crown className="w-6 h-6" />
          </div>
          <div>
            <div className="mono-label text-[var(--title-gold)]">
              Guia Completo · {rel.label} · Simulador, Desescalada, Relatório &amp; Stories 9:16
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--ink)] tracking-tight mt-0.5">
              Guia completo da relação
            </h2>
          </div>
        </div>

        {/* Interactive Module Switcher */}
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl surface-soft">
          {(
            [
              {
                id: 'simulador',
                label: 'Simulador de Conflitos',
                badge: state.premiumUnlocked ? 'VIP' : 'PRO',
                icon: Flame,
              },
              {
                id: 'desescalada',
                label: 'Protocolo de Desescalada',
                badge: state.premiumUnlocked ? 'VIP' : 'PRO',
                icon: HeartHandshake,
              },
              {
                id: 'relatorio',
                label: `Relatório Completo (${rel.shortLabel})`,
                badge: state.premiumUnlocked ? 'VIP' : 'PRO',
                icon: BookOpen,
              },
              ...(storiesContent
                ? [
                    {
                      id: 'stories' as const,
                      label: 'Card Stories 9:16',
                      badge: state.premiumUnlocked ? 'VIP' : 'PRO',
                      icon: Share2,
                    },
                  ]
                : []),
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[38px] sm:min-h-[42px] px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-bold inline-flex items-center gap-1.5 sm:gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'tinder-gradient text-white shadow-sm'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono-tabular ${
                    isActive
                      ? 'bg-black/25 text-white'
                      : 'bg-amber-500/15 text-[var(--title-gold)]'
                  }`}
                >
                  {tab.badge}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* FULL PREMIUM GATE OVER ENTIRE "GUIA COMPLETO P/ OS DOIS" + GROUPED PREMIUM RESOURCES */}
      <div className="relative rounded-[24px] sm:rounded-[32px] overflow-hidden">
        <div
          className={`space-y-6 transition-all duration-300 ${
            isSuiteLocked
              ? 'blur-[9px] opacity-40 pointer-events-none select-none min-h-[500px] sm:min-h-[480px] max-h-[680px] overflow-hidden'
              : ''
          }`}
          aria-hidden={isSuiteLocked}
        >
          {/* TAB 1 (PREMIUM): SIMULADOR DE CONFLITOS */}
          {activeTab === 'simulador' && (
            <div className="space-y-6">
              {/* Daily Tension Thermometer */}
              <div className="bento-glass rounded-3xl p-6 sm:p-7 space-y-5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="mono-label">Recurso Premium · Checagem Antes de Conversas Sérias</div>
                    <h3 className="card-title-mono text-lg sm:text-xl text-[var(--title-coral)] mt-1">
                      Termômetro de Tensão de Hoje
                    </h3>
                  </div>
              <div className="hidden sm:block w-28 shrink-0">
                <CoupleIllustration scene="conflict" className="w-full h-16" />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-5">
              <div className="space-y-4 p-5 rounded-2xl surface-soft">
                {[
                  { label: 'Cansaço físico / pouco sono (nos dois)', val: t1, set: setT1 },
                  {
                    label: `Tensão de ${metaA.config.name} (${metaA.mbti.code} · ${getPartnerPrimaryTraitLabel(metaA, true)})`,
                    val: t2,
                    set: setT2,
                  },
                  {
                    label: `Tensão de ${metaB.config.name} (${metaB.mbti.code} · ${getPartnerPrimaryTraitLabel(metaB, true)})`,
                    val: t3,
                    set: setT3,
                  },
                  { label: 'Cabeça cheia / sobrecarga do dia', val: t4, set: setT4 },
                ].map((item) => (
                  <div key={item.label} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-[var(--ink-secondary)] truncate pr-2">{item.label}</span>
                      <span className="font-mono-tabular text-[var(--ink)] font-bold shrink-0">
                        {item.val}/10
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={10}
                      value={item.val}
                      onChange={(e) => item.set(Number(e.target.value))}
                      className="w-full"
                    />
                  </div>
                ))}
              </div>

              <div className="p-5 rounded-2xl surface-soft flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className={`text-xs font-bold ${thermometerStatus.color}`}>
                    {thermometerStatus.label}
                  </div>
                  <div className="text-4xl font-extrabold font-mono-tabular text-[var(--ink)]">
                    {thermometerAvg}%{' '}
                    <span className="text-sm font-sans font-normal text-[var(--ink-muted)]">
                      de desgaste hoje
                    </span>
                  </div>
                  <h4 className="text-lg font-bold text-[var(--ink)]">{thermometerStatus.title}</h4>
                  <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                    {thermometerStatus.advice}
                  </p>
                </div>
                <div className="w-full h-2.5 rounded-full bg-[var(--border-subtle)] overflow-hidden">
                  <div
                    className={`h-full ${thermometerStatus.bar} transition-all duration-300`}
                    style={{ width: `${thermometerAvg}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Everyday Scenarios Simulator (6 Built-in + up to 15 Premium Custom Situations) */}
          <div className="bento-glass rounded-3xl p-6 sm:p-7 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <div className="mono-label">
                  Simulador Prático · {scenarios.length} Situações ({customScenarios.length}/{MAX_CUSTOM_SCENARIOS} personalizadas)
                </div>
                <h3 className="card-title-mono text-lg sm:text-xl text-[var(--title-rose)] mt-1">
                  Tradução de Reações no Piloto Automático
                </h3>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-3.5">
                <div className="w-full sm:w-48 space-y-1.5">
                  <div className="flex justify-between text-xs font-mono-tabular text-[var(--ink-muted)]">
                    <span>Situações simuladas</span>
                    <span className="text-[var(--ink)] font-bold">
                      {completedScenarios}/{scenarios.length}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[var(--border-subtle)] overflow-hidden">
                    <div
                      className="h-full tinder-gradient transition-all duration-300"
                      style={{
                        width: `${scenarios.length > 0 ? Math.round((completedScenarios / scenarios.length) * 100) : 0}%`,
                      }}
                    />
                  </div>
                </div>

                <MotionButton
                  type="button"
                  onClick={handleOpenCreator}
                  className={`min-h-[42px] px-4 py-2 rounded-full text-xs font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                    state.premiumUnlocked
                      ? customLimitReached
                        ? 'surface-soft text-[var(--ink-muted)] border border-[var(--border-subtle)]'
                        : 'tinder-gradient text-white shadow-md shadow-[#2563EB]/20'
                      : 'surface-soft hover:bg-[var(--surface-hover)] text-[var(--ink)] border border-amber-500/35'
                  }`}
                >
                  {state.premiumUnlocked ? (
                    <>
                      <Plus className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {creatorOpen && !editingScenarioId
                          ? 'Fechar Formulário'
                          : customLimitReached
                          ? `Limite (${MAX_CUSTOM_SCENARIOS}/${MAX_CUSTOM_SCENARIOS})`
                          : `Criar Situação (${customScenarios.length}/${MAX_CUSTOM_SCENARIOS})`}
                      </span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5 text-[var(--title-gold)] shrink-0" />
                      <span>Criar Situação (até 15)</span>
                      <span className="px-1.5 py-0.5 rounded-md text-[10px] font-mono-tabular bg-amber-500/15 text-[var(--title-gold)]">
                        VIP
                      </span>
                    </>
                  )}
                </MotionButton>
              </div>
            </div>

            {/* Inline Custom Scenario Creator Form (Premium Only) */}
            {state.premiumUnlocked && creatorOpen && (
              <form
                onSubmit={handleSubmitCreator}
                className="p-5 rounded-2xl bg-[var(--surface)] border border-[var(--border-strong)] space-y-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg premium-gold-icon flex items-center justify-center shrink-0">
                      <Crown className="w-3.5 h-3.5" />
                    </span>
                    <div>
                      <h4 className="font-bold text-sm text-[var(--ink)]">
                        {editingScenarioId
                          ? 'Editar Situação Personalizada'
                          : `Nova Situação · ${rel.shortLabel} (${customScenarios.length}/${MAX_CUSTOM_SCENARIOS})`}
                      </h4>
                      <p className="text-xs text-[var(--ink-muted)]">
                        Crie cenas reais da rotina de vocês para simular reações e combinar frases-ponte.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      resetCreatorForm();
                      setCreatorOpen(false);
                    }}
                    aria-label="Cancelar criação de situação"
                    className="w-8 h-8 rounded-lg surface-soft hover:bg-[var(--surface-hover)] text-[var(--ink-muted)] flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
                      Título da situação *
                    </label>
                    <input
                      type="text"
                      maxLength={90}
                      required
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      placeholder="Ex: Demora na resposta quando sai com amigos"
                      className="w-full min-h-[42px] surface-soft focus:border-[var(--accent)] rounded-xl px-3.5 text-sm text-[var(--ink)] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
                      O que acontece nessa hora? *
                    </label>
                    <input
                      type="text"
                      maxLength={240}
                      required
                      value={formContext}
                      onChange={(e) => setFormContext(e.target.value)}
                      placeholder="Ex: Um dos dois fica sem olhar o celular por 3 horas..."
                      className="w-full min-h-[42px] surface-soft focus:border-[var(--accent)] rounded-xl px-3.5 text-sm text-[var(--ink)] outline-none"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div className="space-y-2 p-3.5 rounded-xl surface-soft">
                    <div
                      className="text-xs font-bold font-mono-tabular"
                      style={{ color: metaA.palette.primary }}
                    >
                      Reações de {metaA.config.name} ({metaA.mbti.code}) *
                    </div>
                    <input
                      type="text"
                      maxLength={180}
                      required
                      value={formOptA1}
                      onChange={(e) => setFormOptA1(e.target.value)}
                      placeholder={`Opção 1 de ${metaA.config.name}...`}
                      className="w-full min-h-[40px] bg-[var(--surface)] border border-[var(--border-subtle)] focus:border-[var(--accent)] rounded-xl px-3 text-xs sm:text-sm text-[var(--ink)] outline-none"
                    />
                    <input
                      type="text"
                      maxLength={180}
                      required
                      value={formOptA2}
                      onChange={(e) => setFormOptA2(e.target.value)}
                      placeholder={`Opção 2 de ${metaA.config.name}...`}
                      className="w-full min-h-[40px] bg-[var(--surface)] border border-[var(--border-subtle)] focus:border-[var(--accent)] rounded-xl px-3 text-xs sm:text-sm text-[var(--ink)] outline-none"
                    />
                  </div>

                  <div className="space-y-2 p-3.5 rounded-xl surface-soft">
                    <div
                      className="text-xs font-bold font-mono-tabular"
                      style={{ color: metaB.palette.primary }}
                    >
                      Reações de {metaB.config.name} ({metaB.mbti.code}) *
                    </div>
                    <input
                      type="text"
                      maxLength={180}
                      required
                      value={formOptB1}
                      onChange={(e) => setFormOptB1(e.target.value)}
                      placeholder={`Opção 1 de ${metaB.config.name}...`}
                      className="w-full min-h-[40px] bg-[var(--surface)] border border-[var(--border-subtle)] focus:border-[var(--accent)] rounded-xl px-3 text-xs sm:text-sm text-[var(--ink)] outline-none"
                    />
                    <input
                      type="text"
                      maxLength={180}
                      required
                      value={formOptB2}
                      onChange={(e) => setFormOptB2(e.target.value)}
                      placeholder={`Opção 2 de ${metaB.config.name}...`}
                      className="w-full min-h-[40px] bg-[var(--surface)] border border-[var(--border-subtle)] focus:border-[var(--accent)] rounded-xl px-3 text-xs sm:text-sm text-[var(--ink)] outline-none"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
                      Leitura da dinâmica (opcional)
                    </label>
                    <input
                      type="text"
                      maxLength={360}
                      value={formHumanNote}
                      onChange={(e) => setFormHumanNote(e.target.value)}
                      placeholder="Como interpretar esse momento sem brigar..."
                      className="w-full min-h-[42px] surface-soft focus:border-[var(--accent)] rounded-xl px-3.5 text-sm text-[var(--ink)] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
                      Frase que acalma (opcional)
                    </label>
                    <input
                      type="text"
                      maxLength={240}
                      value={formBridge}
                      onChange={(e) => setFormBridge(e.target.value)}
                      placeholder="Ex: “Cheguei bem, estou pensando em você!”"
                      className="w-full min-h-[42px] surface-soft focus:border-[var(--accent)] rounded-xl px-3.5 text-sm text-[var(--ink)] outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      resetCreatorForm();
                      setCreatorOpen(false);
                    }}
                    className="min-h-[40px] px-4 py-2 rounded-full surface-soft hover:bg-[var(--surface-hover)] text-xs font-bold text-[var(--ink-secondary)] cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <MotionButton
                    type="submit"
                    className="min-h-[40px] px-5 py-2 rounded-full tinder-gradient text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-md shadow-[#2563EB]/20 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{editingScenarioId ? 'Atualizar Situação' : 'Salvar Situação'}</span>
                  </MotionButton>
                </div>
              </form>
            )}

            <div className="grid lg:grid-cols-2 gap-5">
              {scenarios.map((sc) => {
                const scKey = String(sc.id);
                const ans = scenarioAnswers[scKey] || { a: null, b: null };
                const done = ans.a !== null && ans.b !== null;
                const rawCustom = sc.isCustom
                  ? customScenarios.find((c) => c.id === scKey)
                  : undefined;

                return (
                  <div
                    key={scKey}
                    className="p-5 rounded-2xl surface-soft space-y-4 flex flex-col justify-between"
                  >
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="min-w-0">
                          {sc.isCustom && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 mb-1.5 rounded-md bg-amber-500/15 text-[var(--title-gold)] text-[10px] font-mono-tabular font-bold">
                              <Crown className="w-3 h-3" />
                              PERSONALIZADA
                            </span>
                          )}
                          <h4 className="text-base font-bold text-[var(--ink)]">{sc.title}</h4>
                          <p className="text-xs sm:text-sm text-[var(--ink-secondary)] mt-0.5">
                            {sc.context}
                          </p>
                        </div>

                        {sc.isCustom && rawCustom && (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleStartEditCustom(rawCustom)}
                              aria-label="Editar situação personalizada"
                              title="Editar situação"
                              className="w-8 h-8 rounded-lg bg-[var(--surface)] border border-[var(--border-subtle)] hover:border-[var(--accent)] text-[var(--ink-muted)] hover:text-[var(--ink)] flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (editingScenarioId === rawCustom.id) {
                                  resetCreatorForm();
                                  setCreatorOpen(false);
                                }
                                onDeleteCustomScenario(rawCustom.id);
                              }}
                              aria-label="Excluir situação personalizada"
                              title="Excluir situação"
                              className="w-8 h-8 rounded-lg bg-[var(--surface)] border border-[var(--border-subtle)] hover:bg-rose-500/15 hover:text-[var(--title-rose)] text-[var(--ink-muted)] flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="grid sm:grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <div
                            className="text-xs font-bold font-mono-tabular"
                            style={{ color: metaA.palette.primary }}
                          >
                            {metaA.config.name} ({metaA.mbti.code})
                          </div>
                          {sc.optionsA.map((opt, idx) => (
                            <button
                              key={`${scKey}-a-${idx}`}
                              type="button"
                              onClick={() =>
                                setScenarioAnswers((prev) => ({
                                  ...prev,
                                  [scKey]: { a: idx, b: prev[scKey]?.b ?? null },
                                }))
                              }
                              className={`w-full text-left p-3 rounded-xl text-xs border transition-colors cursor-pointer ${
                                ans.a === idx
                                  ? 'tinder-gradient border-transparent text-white font-semibold'
                                  : 'bg-[var(--surface)] border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:border-[var(--accent)]'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>

                        <div className="space-y-2">
                          <div
                            className="text-xs font-bold font-mono-tabular"
                            style={{ color: metaB.palette.primary }}
                          >
                            {metaB.config.name} ({metaB.mbti.code})
                          </div>
                          {sc.optionsB.map((opt, idx) => (
                            <button
                              key={`${scKey}-b-${idx}`}
                              type="button"
                              onClick={() =>
                                setScenarioAnswers((prev) => ({
                                  ...prev,
                                  [scKey]: { a: prev[scKey]?.a ?? null, b: idx },
                                }))
                              }
                              className={`w-full text-left p-3 rounded-xl text-xs border transition-colors cursor-pointer ${
                                ans.b === idx
                                  ? 'tinder-gradient border-transparent text-white font-semibold'
                                  : 'bg-[var(--surface)] border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:border-[var(--accent)]'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {done && (
                      <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-2 text-sm">
                        <div className="text-xs font-bold text-[var(--title-emerald)]">
                          Leitura da Dinâmica ({metaA.mbti.code} × {metaB.mbti.code})
                        </div>
                        <p className="text-[var(--ink)] text-xs sm:text-sm leading-relaxed">
                          {sc.humanNote}
                        </p>
                        <div className="text-xs text-[var(--title-emerald)] pt-1">
                          <strong>Frase que acalma:</strong> {sc.bridge}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Fight Deconstructor (Raio-X da Briga) */}
          <div className="bento-glass rounded-3xl p-6 sm:p-7 space-y-5">
            <div>
              <div className="mono-label">Raio-X Sem Culpados</div>
              <h3 className="card-title-mono text-lg sm:text-xl text-[var(--title-gold)] mt-1">
                Entender um Atrito Recente
              </h3>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs text-[var(--ink-muted)] mb-1.5">
                  1. O que acendeu a tensão?
                </label>
                <select
                  value={dbtTrigger}
                  onChange={(e) => setDbtTrigger(e.target.value as typeof dbtTrigger)}
                  className="w-full min-h-[44px] surface-soft rounded-xl px-3.5 text-sm text-[var(--ink)] outline-none"
                >
                  <option value="silencio" className="bg-[var(--surface)] text-[var(--ink)]">
                    Demora para responder ou silêncio
                  </option>
                  <option value="tom" className="bg-[var(--surface)] text-[var(--ink)]">
                    Jeito direto demais ou fala muito rápida
                  </option>
                  <option value="rotina" className="bg-[var(--surface)] text-[var(--ink)]">
                    Cansaço acumulado na rotina da semana
                  </option>
                  <option value="planos" className="bg-[var(--surface)] text-[var(--ink)]">
                    Mudança de planos de última hora
                  </option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[var(--ink-muted)] mb-1.5">
                  2. Nível de cansaço no dia
                </label>
                <select
                  value={dbtFatigue}
                  onChange={(e) => setDbtFatigue(e.target.value as typeof dbtFatigue)}
                  className="w-full min-h-[44px] surface-soft rounded-xl px-3.5 text-sm text-[var(--ink)] outline-none"
                >
                  <option value="baixo" className="bg-[var(--surface)] text-[var(--ink)]">
                    Baixo (descansados)
                  </option>
                  <option value="medio" className="bg-[var(--surface)] text-[var(--ink)]">
                    Médio (dia corrido)
                  </option>
                  <option value="alto" className="bg-[var(--surface)] text-[var(--ink)]">
                    Alto (muito cansaço / pouco sono)
                  </option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[var(--ink-muted)] mb-1.5">
                  3. Pensamento de {metaA.config.name} ({metaA.mbti.code})
                </label>
                <select
                  value={dbtThoughtA}
                  onChange={(e) => setDbtThoughtA(e.target.value as typeof dbtThoughtA)}
                  className="w-full min-h-[44px] surface-soft rounded-xl px-3.5 text-sm text-[var(--ink)] outline-none"
                >
                  <option value="controle" className="bg-[var(--surface)] text-[var(--ink)]">
                    “Estão tentando me pressionar ou cobrar perfeição”
                  </option>
                  <option value="frieza" className="bg-[var(--surface)] text-[var(--ink)]">
                    “Esse silêncio parece distância”
                  </option>
                  <option value="sozinho" className="bg-[var(--surface)] text-[var(--ink)]">
                    “Estou tentando resolver tudo sozinho”
                  </option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[var(--ink-muted)] mb-1.5">
                  4. Pensamento de {metaB.config.name} ({metaB.mbti.code})
                </label>
                <select
                  value={dbtThoughtB}
                  onChange={(e) => setDbtThoughtB(e.target.value as typeof dbtThoughtB)}
                  className="w-full min-h-[44px] surface-soft rounded-xl px-3.5 text-sm text-[var(--ink)] outline-none"
                >
                  <option value="abandono" className="bg-[var(--surface)] text-[var(--ink)]">
                    “Vai cansar de mim e se afastar”
                  </option>
                  <option value="ataque" className="bg-[var(--surface)] text-[var(--ink)]">
                    “Esse tom direto significa raiva de mim”
                  </option>
                  <option value="culpa" className="bg-[var(--surface)] text-[var(--ink)]">
                    “Não estou conseguindo ser compreendido”
                  </option>
                </select>
              </div>
            </div>

            <div className="space-y-4 p-5 rounded-2xl surface-soft">
              <div className="w-full h-3.5 rounded-full overflow-hidden flex bg-[var(--border-subtle)]">
                <div style={{ width: `${pF}%` }} className="bg-sky-500" />
                <div style={{ width: `${pC}%` }} className="bg-emerald-500" />
                <div style={{ width: `${pM}%` }} className="bg-amber-500" />
                <div style={{ width: `${pD}%` }} className="bg-violet-500" />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="font-mono-tabular font-bold text-[var(--title-sky)]">{pF}%</span>
                  <div className="text-[var(--ink-muted)]">Cansaço do Dia</div>
                </div>
                <div>
                  <span className="font-mono-tabular font-bold text-[var(--title-emerald)]">
                    {pC}%
                  </span>
                  <div className="text-[var(--ink-muted)]">Ruído de Momento</div>
                </div>
                <div>
                  <span className="font-mono-tabular font-bold text-[var(--title-gold)]">{pM}%</span>
                  <div className="text-[var(--ink-muted)]">Ritmo MBTI</div>
                </div>
                <div>
                  <span className="font-mono-tabular font-bold text-[var(--title-violet)]">
                    {pD}%
                  </span>
                  <div className="text-[var(--ink-muted)]">Autoproteção</div>
                </div>
              </div>
              <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <p className="text-xs sm:text-sm text-[var(--ink)] italic">{peacePhrase}</p>
                <MotionButton
                  type="button"
                  onClick={() => copyText(peacePhrase, 'Mensagem de reconciliação copiada!')}
                  className="min-h-[38px] px-4 py-2 rounded-full tinder-gradient text-white font-bold text-xs inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copiar
                </MotionButton>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2 (FREE): PROTOCOLO DE DESESCALADA */}
      {activeTab === 'desescalada' && (
        <div className="space-y-6">
          {/* 3-Minute Safe Pause & SOS WhatsApp Cards */}
          <div className="bento-glass rounded-3xl p-6 sm:p-7 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="mono-label">Ferramenta Gratuita · Emergência Emocional</div>
                <h3 className="card-title-mono text-lg sm:text-xl text-[var(--title-emerald)] mt-1">
                  Pausa Segura de 3 Minutos + Cartões SOS
                </h3>
              </div>
              <div className="hidden lg:block w-24 shrink-0">
                <CoupleIllustration scene="pause" className="w-full h-14" />
              </div>

              {/* Live 3-Minute Countdown */}
              <div className="flex items-center gap-3 p-3 rounded-2xl surface-soft shrink-0">
                <div>
                  <div className="text-[10px] text-[var(--ink-muted)] font-mono-tabular">
                    RELÓGIO DE PAUSA
                  </div>
                  <div className="text-2xl font-extrabold font-mono-tabular text-[var(--title-emerald)]">
                    {formattedTimer}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <MotionButton
                    type="button"
                    onClick={() => setTimerRunning((v) => !v)}
                    className="min-h-[40px] px-3.5 py-2 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs inline-flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    {timerRunning ? (
                      <Pause className="w-3.5 h-3.5" />
                    ) : (
                      <Play className="w-3.5 h-3.5" />
                    )}
                    {timerRunning ? 'Pausar' : 'Iniciar'}
                  </MotionButton>
                  <button
                    type="button"
                    onClick={() => {
                      setTimerRunning(false);
                      setSecondsLeft(180);
                    }}
                    aria-label="Reiniciar cronômetro"
                    className="min-h-[40px] min-w-[40px] rounded-full bg-[var(--surface)] border border-[var(--border-subtle)] hover:bg-[var(--surface-hover)] text-[var(--ink)] flex items-center justify-center cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* 6 SOS Cards Grid */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {sosCards.map((card) => {
                const isSelected = card.id === activeSosCard?.id;
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => setActiveSosId(card.id)}
                    className={`text-left p-4 rounded-2xl border transition-colors cursor-pointer ${
                      isSelected
                        ? 'tinder-gradient border-transparent text-white shadow-md'
                        : 'surface-soft text-[var(--ink)] hover:border-[var(--accent)]'
                    }`}
                  >
                    <div
                      className={`text-xs font-mono-tabular font-bold ${
                        isSelected ? 'text-white/90' : ''
                      }`}
                      style={!isSelected ? { color: card.accentHex } : undefined}
                    >
                      {card.partnerName} · {card.mbtiCode}
                    </div>
                    <div className="text-sm font-bold mt-1">{card.humanTitle}</div>
                  </button>
                );
              })}
            </div>

            {activeSosCard && (
              <div className="p-5 rounded-2xl surface-soft space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
                  <div>
                    <div
                      className="text-xs font-mono-tabular font-bold"
                      style={{ color: activeSosCard.accentHex }}
                    >
                      Cartão Ativo · {activeSosCard.partnerName} ({activeSosCard.mbtiCode})
                    </div>
                    <h4 className="text-lg font-bold text-[var(--ink)] mt-0.5">
                      {activeSosCard.humanTitle}
                    </h4>
                  </div>
                  <MotionButton
                    type="button"
                    onClick={() =>
                      copyText(activeSosCard.whatsapp, 'Mensagem SOS copiada para o WhatsApp!')
                    }
                    className="min-h-[42px] px-4 py-2 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copiar Mensagem WhatsApp
                  </MotionButton>
                </div>

                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border-subtle)] space-y-1.5">
                    <div className="font-bold text-[var(--ink)] text-xs">
                      O que {activeSosCard.partnerName} faz (3 min):
                    </div>
                    <p className="text-[var(--ink-secondary)] text-xs sm:text-sm">
                      1. {activeSosCard.step1}
                    </p>
                    <p className="text-[var(--ink-secondary)] text-xs sm:text-sm">
                      2. {activeSosCard.step2}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border-subtle)] space-y-1.5">
                    <div className="font-bold text-[var(--title-emerald)] text-xs">
                      Como a outra pessoa ajuda agora:
                    </div>
                    <p className="text-[var(--ink-secondary)] text-xs sm:text-sm">
                      {activeSosCard.forOther}
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[var(--surface)] border border-[var(--border-subtle)] text-sm text-[var(--ink)] italic">
                  “{activeSosCard.whatsapp}”
                </div>
              </div>
            )}
          </div>

          {/* Low-Energy Double-Battery Guide */}
          <div className="bento-glass rounded-3xl p-6 sm:p-7 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="mono-label">Cuidado Sem Cobrança</div>
                <h3 className="card-title-mono text-lg sm:text-xl text-[var(--title-emerald)] mt-1">
                  Guia para Dias Sem Energia nos Dois
                </h3>
              </div>
              <div className="hidden sm:block w-28 shrink-0">
                <CoupleIllustration scene="low-energy" className="w-full h-16" />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl surface-soft space-y-2">
                <div className="flex justify-between text-xs sm:text-sm font-semibold">
                  <span style={{ color: metaA.palette.primary }}>
                    Bateria de {metaA.config.name} ({metaA.mbti.code})
                  </span>
                  <span className="font-mono-tabular text-[var(--ink)]">{batA}%</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={100}
                  step={5}
                  value={batA}
                  onChange={(e) => setBatA(Number(e.target.value))}
                  className="w-full"
                />
              </div>
              <div className="p-4 rounded-2xl surface-soft space-y-2">
                <div className="flex justify-between text-xs sm:text-sm font-semibold">
                  <span style={{ color: metaB.palette.primary }}>
                    Bateria de {metaB.config.name} ({metaB.mbti.code})
                  </span>
                  <span className="font-mono-tabular text-[var(--ink)]">{batB}%</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={100}
                  step={5}
                  value={batB}
                  onChange={(e) => setBatB(Number(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>

            <div className="p-5 rounded-2xl surface-soft space-y-1.5">
              <div className="text-xs font-mono-tabular text-[var(--ink-muted)]">
                Energia Média da Dupla ({rel.shortLabel}): {Math.round(batterySum / 2)}%
              </div>
              <h4 className="card-title-mono text-base text-[var(--title-gold)]">{batteryTitle}</h4>
              <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">{batteryDesc}</p>
            </div>

            <div className="grid md:grid-cols-3 gap-4 pt-2">
              {[
                {
                  title: 'Presença Sem Pressão',
                  colorVar: 'var(--title-emerald)',
                  desc: `Compartilhar tempo ou ritmo sem obrigação de render assunto profundo — recarrega ${metaA.mbti.code} e ${metaB.mbti.code} mantendo o vínculo saudável.`,
                },
                {
                  title: 'Rotina Leve & Baixa Demanda',
                  colorVar: 'var(--title-sky)',
                  desc: 'Reduzir decisões complexas no fim do dia, adiar conversas difíceis e preservar energia mental para interações de qualidade.',
                },
                {
                  title: 'Sinal de Pausa em 1 Emoji',
                  colorVar: 'var(--title-rose)',
                  desc: `Combinem um sinal rápido (ex: 🔋 ou ⏸️) que significa: "Minha bateria acabou agora, mas ${rel.bridgeSignOff} — retomamos com calma depois."`,
                },
              ].map((card) => (
                <div key={card.title} className="p-5 rounded-2xl surface-soft space-y-2">
                  <h4 className="card-title-mono text-sm sm:text-base" style={{ color: card.colorVar }}>
                    {card.title}
                  </h4>
                  <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">{card.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3 (PREMIUM): RELATÓRIO COMPLETO DA RELAÇÃO */}
      {activeTab === 'relatorio' && (
        <div className="space-y-6">
            {/* Partner Cognitive Cross-Matrix */}
            <div className="bento-glass rounded-3xl p-6 sm:p-7 space-y-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="mono-label">
                    Relatório Profundo · {rel.label} · {rel.literatureRefs.join(' · ')}
                  </div>
                  <h3 className="card-title-mono text-lg sm:text-xl text-[var(--title-rose)] mt-1">
                    Como {metaA.config.name} ({metaA.mbti.code}) e {metaB.config.name} ({metaB.mbti.code}) se conectam
                  </h3>
                </div>
                <div className="hidden sm:block w-28 shrink-0">
                  <CoupleIllustration scene="hug" className="w-full h-16" />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {[
                  { slot: 'A', role: rel.roleALabel, meta: metaA },
                  { slot: 'B', role: rel.roleBLabel, meta: metaB },
                ].map(({ slot, role, meta }) => (
                  <div key={slot} className="p-5 rounded-2xl surface-soft space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[var(--ink)] text-base">
                        {meta.config.name} ·{' '}
                        <span className="font-mono-tabular" style={{ color: meta.palette.primary }}>
                          {meta.mbti.code}
                        </span>
                      </span>
                      <span className="text-xs font-mono-tabular text-[var(--ink-muted)]">
                        {role} · {meta.mbti.stack}
                      </span>
                    </div>
                    <div className="text-xs font-mono-tabular text-[var(--title-gold)] font-semibold">
                      {meta.cls.short} · {meta.cids.length > 0 ? `${meta.cids.length} CID(s): ${meta.cids.map((c) => `${c.code} · ${c.popularName}`).join(', ')}` : 'Sem CID-11 informado'}
                    </div>
                    <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                      <strong className="text-[var(--ink)]">Assinatura Relacional:</strong>{' '}
                      {meta.mbti.style}
                    </p>
                    <p className="text-sm text-[var(--title-emerald)] leading-relaxed">
                      <strong>Antídoto sob tensão:</strong> {meta.mbti.need}
                    </p>
                  </div>
                ))}

                <div className="p-5 rounded-2xl surface-soft space-y-2.5">
                  <h4 className="card-title-mono text-sm sm:text-base text-[var(--title-violet)]">
                    Sinergia Cognitiva ({metaA.mbti.code} × {metaB.mbti.code})
                  </h4>
                  <ul className="space-y-2 text-sm text-[var(--ink-secondary)] leading-relaxed">
                    {sync.mbtiInsights.map((ins) => (
                      <li key={ins}>· {ins}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-5 rounded-2xl surface-soft space-y-3">
                  <h4 className="card-title-mono text-sm sm:text-base text-[var(--title-coral)]">
                    Zonas Sensíveis &amp; Pontes Práticas
                  </h4>
                  <div className="space-y-2.5">
                    {sync.collisions.map((col) => (
                      <div
                        key={col.badge}
                        className="p-3.5 rounded-xl bg-[var(--surface)] border border-[var(--border-subtle)] text-sm space-y-1"
                      >
                        <div className="text-xs font-bold text-[var(--title-rose)]">
                          {col.badge}
                        </div>
                        <p className="text-[var(--ink-secondary)] text-xs sm:text-sm leading-relaxed">
                          {col.text}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Contextual Map: Social Classes + Active CIDs */}
            <div className="bento-glass rounded-3xl p-6 sm:p-7 space-y-4">
              <div>
                <div className="mono-label">Leitura Contextual · Origem Social &amp; Saúde Emocional</div>
                <h3 className="card-title-mono text-lg sm:text-xl text-[var(--title-emerald)] mt-1">
                  Dicas Sob Medida: {sync.socialClassSummary} &amp; {totalActiveCids} CID(s)
                </h3>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                {sync.contextTips.map((tip) => (
                  <div key={tip.id} className="p-5 rounded-2xl surface-soft space-y-2">
                    <div className="text-[11px] font-mono-tabular font-bold text-[var(--title-rose)]">
                      {tip.badge}
                    </div>
                    <h4 className="font-bold text-sm sm:text-base text-[var(--ink)]">{tip.title}</h4>
                    <p className="text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed">
                      {tip.text}
                    </p>
                    <p className="text-xs sm:text-sm text-[var(--title-emerald)] leading-relaxed pt-2 border-t border-[var(--border-subtle)]">
                      <strong>Ação recomendada:</strong> {tip.actionTip}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 4 Pillars of Daily Connection */}
            <div className="bento-glass rounded-3xl p-6 sm:p-7 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="mono-label">
                    Guia Prático de Convivência · {rel.label} · {metaA.mbti.code} × {metaB.mbti.code}
                  </div>
                  <h3 className="card-title-mono text-lg sm:text-xl text-[var(--title-gold)] mt-1">
                    4 Pilares de Harmonia na Relação
                  </h3>
                </div>
                <div className="hidden sm:block w-28 shrink-0">
                  <CoupleIllustration scene="money" className="w-full h-16" />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {[
                  {
                    title: 'Tempo Juntos × Espaço Individual',
                    colorVar: 'var(--title-gold)',
                    friction: `A diferença entre a pilha ${metaA.mbti.stack} e ${metaB.mbti.stack} faz com que cada um recarregue a bateria social em velocidades diferentes.${
                      metaA.domains.has('neuro') || metaB.domains.has('neuro')
                        ? ' Com neurodivergência ativa, pausas sensoriais são essenciais.'
                        : ''
                    }`,
                    bridge:
                      'Combinem momentos de presença de qualidade e respeitem o espaço individual de recarga sem cobranças.',
                  },
                  {
                    title: `Decisões, Recursos & Contexto (${metaA.cls.short} × ${metaB.cls.short})`,
                    colorVar: 'var(--title-coral)',
                    friction: classesDiffer
                      ? `${metaA.config.name} (${metaA.cls.short}) e ${metaB.config.name} (${metaB.cls.short}) têm referências diferentes sobre recursos, segurança e rotina.`
                      : `No contexto de ${metaA.cls.short}, ${metaA.config.name} (${metaA.mbti.code}) e ${metaB.config.name} (${metaB.mbti.code}) priorizam ângulos complementares nas decisões.`,
                    bridge: classesDiffer
                      ? 'Definam combinados claros de responsabilidade e limites antes de assumir compromissos conjuntos.'
                      : 'Juntem a análise objetiva com o impacto humano antes de fechar decisões importantes.',
                  },
                  {
                    title: 'Linguagem de Reconhecimento & Validação',
                    colorVar: 'var(--title-rose)',
                    friction:
                      'Às vezes uma pessoa demonstra cuidado resolvendo problemas práticos enquanto a outra espera escuta, reconhecimento ou validação explícita.',
                    bridge:
                      'Traduzam o cuidado em voz alta: reconheçam tanto o gesto prático quanto a consideração falada.',
                  },
                  {
                    title: 'Conversas Difíceis & Proteção Emocional',
                    colorVar: 'var(--title-emerald)',
                    friction: `Fala direta (${metaA.isT || metaB.isT ? 'lógica objetiva' : 'urgência emocional'}) pode soar ríspida; silêncio reflexivo pode soar como indiferença.${
                      totalActiveCids > 0
                        ? ` Com ${totalActiveCids} CID(s) selecionado(s), o tom de voz importa ainda mais.`
                        : ''
                    }`,
                    bridge:
                      'Comecem toda conversa sensível com: "Quero resolver isso de forma justa e respeitosa com você."',
                  },
                ].map((z) => (
                  <div key={z.title} className="p-5 rounded-2xl surface-soft space-y-2.5">
                    <h4
                      className="card-title-mono text-sm sm:text-base"
                      style={{ color: z.colorVar }}
                    >
                      {z.title}
                    </h4>
                    <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                      {z.friction}
                    </p>
                    <p className="text-sm text-[var(--title-emerald)] leading-relaxed pt-2 border-t border-[var(--border-subtle)]">
                      <strong>Ponte prática:</strong> {z.bridge}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Respect Contract Builder & Simultaneous Phrase Decoder */}
            <div className="grid md:grid-cols-2 gap-5">
              <div className="bento-glass rounded-3xl p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="card-title-mono text-base sm:text-lg text-[var(--title-gold)]">
                      Acordo de Respeito &amp; Cuidado
                    </h3>
                    <p className="text-xs sm:text-sm text-[var(--ink-secondary)] mt-0.5">
                      Marque os combinados da dupla ({rel.shortLabel}) e copie para compartilhar.
                    </p>
                  </div>
                  <MotionButton
                    type="button"
                    onClick={() => copyText(activeContractText, 'Acordo da relação copiado!')}
                    className="min-h-[40px] px-3.5 py-2 rounded-full tinder-gradient text-white font-bold text-xs inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copiar
                  </MotionButton>
                </div>

                <div className="space-y-2.5">
                  {contractClauses.map((clause, i) => (
                    <label
                      key={clause}
                      className="flex items-start gap-3 p-3.5 rounded-xl surface-soft cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={checkedClauses[i]}
                        onChange={() =>
                          setCheckedClauses((prev) =>
                            prev.map((v, idx) => (idx === i ? !v : v))
                          )
                        }
                        className="mt-1 accent-[#2563EB]"
                      />
                      <span className="text-xs sm:text-sm text-[var(--ink)] leading-relaxed">
                        {clause}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="bento-glass rounded-3xl p-6 space-y-4">
                <div>
                  <h3 className="card-title-mono text-base sm:text-lg text-[var(--title-rose)]">
                    Tradutor Simultâneo de Frases
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--ink-secondary)] mt-0.5">
                    O que foi dito × O que o medo ouviu × O que realmente significa
                  </p>
                </div>

                <div className="space-y-3">
                  {[
                    {
                      said: '“Deixa quieto, eu resolvo sozinho.”',
                      heard: '“Você não precisa de mim.”',
                      truth: `“Estou sobrecarregado e no automático (${metaA.mbti.code}), mas queria sentir seu apoio sem pressão.”`,
                    },
                    {
                      said: '“Não sei o que dizer agora...” (silêncio)',
                      heard: '“Você está sendo frio comigo.”',
                      truth: `“Minha mente (${!metaA.isE ? metaA.mbti.code : metaB.mbti.code}) precisa de 15 minutos em silêncio para organizar o que sinto.”`,
                    },
                    {
                      said: '“Precisamos conversar sobre isso agora.”',
                      heard: '“Você quer brigar comigo.”',
                      truth:
                        '“Eu me importo tanto com a gente que fico ansioso quando sinto qualquer ruído entre nós.”',
                    },
                  ].map((row) => (
                    <div
                      key={row.said}
                      className="p-3.5 rounded-2xl surface-soft space-y-1.5 text-xs"
                    >
                      <div className="font-bold text-[var(--ink)]">{row.said}</div>
                      <div className="text-[var(--title-rose)] font-medium">
                        Medo ouviu: {row.heard}
                      </div>
                      <div className="text-[var(--title-emerald)] font-medium">
                        Significado real: {row.truth}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
      )}

      {/* TAB 4 (PREMIUM): CARD STORIES 9:16 */}
      {activeTab === 'stories' && storiesContent && (
        <div>{storiesContent}</div>
      )}
        </div>

        {/* UNIFIED PREMIUM BLUR OVERLAY FOR ENTIRE GUIA COMPLETO + GROUPED PREMIUM FEATURES */}
        {isSuiteLocked && (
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
                  Desbloqueie o Guia completo p/ os dois + Stories 9:16 por R$ 6,99 no Pix
                </h3>
                <p className="text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed">
                  Valor promocional (de <span className="line-through">R$ 14,90</span> por{' '}
                  <strong>R$ 6,99</strong>) enquanto o aplicativo ainda não está na fase final. Libera Simulador (até 15 situações), Desescalada SOS, Relatório Completo ({metaA.mbti.code} × {metaB.mbti.code}), Card Stories 9:16 e Teste Juntos Ao Vivo.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                <MotionButton
                  type="button"
                  onClick={onOpenPixModal}
                  className="w-full sm:w-auto min-h-[48px] px-6 sm:px-8 py-3 rounded-full tinder-gradient text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-xl shadow-[#2563EB]/25 cursor-pointer"
                >
                  <Lock className="w-4 h-4 shrink-0" />
                  <span>Desbloquear Tudo · R$ 6,99 (Promo)</span>
                </MotionButton>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 text-[11px] sm:text-xs text-[var(--ink-muted)]">
                <span className="inline-flex items-center gap-1">
                  <Check className="w-3.5 h-3.5 text-[var(--title-rose)]" />
                  Pagamento único
                </span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-[var(--title-gold)]" />
                  Promoção Fase Beta
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
