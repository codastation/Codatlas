import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Heart,
  Users,
  GitBranch,
  Smile,
  Briefcase,
  GraduationCap,
  Home,
  Compass,
  BrainCircuit,
  Check,
  Wand2,
  Search,
  Plus,
} from 'lucide-react';
import {
  type CoupleSyncState,
  type RelationshipTypeKey,
  type SocialClassKey,
  RELATIONSHIP_TYPES,
  MBTI_DB,
  GROUP_PALETTES,
  CLASS_LABELS,
  CID11_CHAPTER_06,
  MAX_CIDS_PER_PARTNER,
  getRelationshipProfile,
  getMbti,
} from '../data/mbtiData';
import { MotionButton } from './MotionButton';
import { MbtiCharacterArt } from './MbtiCharacterArt';

interface QuickStartWizardProps {
  isOpen: boolean;
  initialState: CoupleSyncState;
  onClose: () => void;
  onFinishAndViewResult: (next: {
    relationshipType: RelationshipTypeKey;
    nameA: string;
    mbtiA: string;
    socialClassA: SocialClassKey;
    cidsA: string[];
    nameB: string;
    mbtiB: string;
    socialClassB: SocialClassKey;
    cidsB: string[];
  }) => void;
  onFinishAndStartTest: (next: {
    relationshipType: RelationshipTypeKey;
    nameA: string;
    socialClassA: SocialClassKey;
    cidsA: string[];
    nameB: string;
    socialClassB: SocialClassKey;
    cidsB: string[];
  }) => void;
}

const STYLE_GROUPS = [
  {
    key: 'Diplomatas',
    friendlyTitle: 'Sensíveis e Empáticos',
    hint: 'Valorizam conexão, diálogo e sentimentos',
  },
  {
    key: 'Analistas',
    friendlyTitle: 'Analíticos e Estratégicos',
    hint: 'Gostam de lógica, ideias e entender o porquê',
  },
  {
    key: 'Sentinelas',
    friendlyTitle: 'Práticos e Organizados',
    hint: 'Valorizam rotina, confiança e combinados claros',
  },
  {
    key: 'Exploradores',
    friendlyTitle: 'Espontâneos e Criativos',
    hint: 'Curtem liberdade, ação e viver o momento',
  },
] as const;

const SOCIAL_CLASS_OPTIONS: SocialClassKey[] = [
  'baixa',
  'media_baixa',
  'media',
  'media_alta',
  'alta',
];

const POPULAR_CID_CODES = ['6B00', '6A05', '6A02', '6A70', '6D11.5', '6A60', '6B20', '6B40'];

const normalizeSearch = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

const getRelIcon = (key: RelationshipTypeKey) => {
  switch (key) {
    case 'casal':
      return Heart;
    case 'pais_filhos':
      return Users;
    case 'irmaos':
      return GitBranch;
    case 'amigos':
      return Smile;
    case 'trabalho':
      return Briefcase;
    case 'lider_liderado':
      return GraduationCap;
    case 'familia_extensa':
      return Home;
    case 'convivencia':
    default:
      return Compass;
  }
};

export const QuickStartWizard: React.FC<QuickStartWizardProps> = ({
  isOpen,
  initialState,
  onClose,
  onFinishAndViewResult,
  onFinishAndStartTest,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [relType, setRelType] = useState<RelationshipTypeKey>(initialState.relationshipType);
  const [nameA, setNameA] = useState(initialState.partnerA.name);
  const [nameB, setNameB] = useState(initialState.partnerB.name);
  const [mbtiA, setMbtiA] = useState(initialState.partnerA.mbti);
  const [mbtiB, setMbtiB] = useState(initialState.partnerB.mbti);
  const [socialClassA, setSocialClassA] = useState<SocialClassKey>(
    initialState.partnerA.socialClass
  );
  const [socialClassB, setSocialClassB] = useState<SocialClassKey>(
    initialState.partnerB.socialClass
  );
  const [cidsA, setCidsA] = useState<string[]>(
    (initialState.partnerA.cids || []).slice(0, MAX_CIDS_PER_PARTNER)
  );
  const [cidsB, setCidsB] = useState<string[]>(
    (initialState.partnerB.cids || []).slice(0, MAX_CIDS_PER_PARTNER)
  );

  const [editingSlot, setEditingSlot] = useState<'A' | 'B'>('A');
  const [selectedGroup, setSelectedGroup] = useState<string>(
    getMbti(initialState.partnerA.mbti).group
  );
  const [cidQuery, setCidQuery] = useState('');

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setRelType(initialState.relationshipType);
      setNameA(initialState.partnerA.name);
      setNameB(initialState.partnerB.name);
      setMbtiA(initialState.partnerA.mbti);
      setMbtiB(initialState.partnerB.mbti);
      setSocialClassA(initialState.partnerA.socialClass);
      setSocialClassB(initialState.partnerB.socialClass);
      setCidsA((initialState.partnerA.cids || []).slice(0, MAX_CIDS_PER_PARTNER));
      setCidsB((initialState.partnerB.cids || []).slice(0, MAX_CIDS_PER_PARTNER));
      setEditingSlot('A');
      setSelectedGroup(getMbti(initialState.partnerA.mbti).group);
      setCidQuery('');
    }
  }, [isOpen, initialState]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const activeRel = getRelationshipProfile(relType);
  const activeCode = editingSlot === 'A' ? mbtiA : mbtiB;
  const activeSocialClass = editingSlot === 'A' ? socialClassA : socialClassB;
  const activeCids = editingSlot === 'A' ? cidsA : cidsB;
  const infoA = getMbti(mbtiA);
  const infoB = getMbti(mbtiB);

  const groupTypes = MBTI_DB.filter((m) => m.group === selectedGroup);

  const cidMap = useMemo(() => {
    const map = new Map<string, (typeof CID11_CHAPTER_06)[number]>();
    for (const item of CID11_CHAPTER_06) {
      map.set(item.code, item);
    }
    return map;
  }, []);

  const popularCids = useMemo(
    () =>
      POPULAR_CID_CODES.map((code) => cidMap.get(code)).filter(
        (item): item is (typeof CID11_CHAPTER_06)[number] => Boolean(item)
      ),
    [cidMap]
  );

  const normalizedQuery = normalizeSearch(cidQuery);
  const filteredCids = useMemo(() => {
    if (!normalizedQuery) return [];
    return CID11_CHAPTER_06.filter(
      (cid) =>
        normalizeSearch(cid.code).includes(normalizedQuery) ||
        normalizeSearch(cid.popularName).includes(normalizedQuery) ||
        normalizeSearch(cid.name).includes(normalizedQuery) ||
        normalizeSearch(cid.group).includes(normalizedQuery)
    ).slice(0, 12);
  }, [normalizedQuery]);

  const handleSelectSlot = (slot: 'A' | 'B') => {
    setEditingSlot(slot);
    setSelectedGroup(getMbti(slot === 'A' ? mbtiA : mbtiB).group);
    setCidQuery('');
  };

  const handlePickMbti = (code: string) => {
    if (editingSlot === 'A') {
      setMbtiA(code);
    } else {
      setMbtiB(code);
    }
  };

  const handleSetSocialClass = (cls: SocialClassKey) => {
    if (editingSlot === 'A') {
      setSocialClassA(cls);
    } else {
      setSocialClassB(cls);
    }
  };

  const handleToggleCid = (code: string) => {
    const setter = editingSlot === 'A' ? setCidsA : setCidsB;
    setter((prev) => {
      if (prev.includes(code)) {
        return prev.filter((c) => c !== code);
      }
      if (prev.length >= MAX_CIDS_PER_PARTNER) {
        return prev;
      }
      return [...prev, code];
    });
  };

  const handleRemoveCid = (code: string) => {
    const setter = editingSlot === 'A' ? setCidsA : setCidsB;
    setter((prev) => prev.filter((c) => c !== code));
  };

  const handleClearActiveCids = () => {
    if (editingSlot === 'A') {
      setCidsA([]);
    } else {
      setCidsB([]);
    }
  };

  const cidLimitReached = activeCids.length >= MAX_CIDS_PER_PARTNER;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-2.5 sm:p-4 overflow-y-auto bg-black/50 dark:bg-black/75 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-start-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bento-glass-elevated rounded-[26px] sm:rounded-[32px] p-5 sm:p-7 my-auto max-h-[94dvh] overflow-y-auto space-y-5"
          >
            {/* Header & Progress */}
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent)]">
                  <Wand2 className="w-3.5 h-3.5" />
                  <span>Passo {step} de 4 · Começo rápido</span>
                </div>
                <h2
                  id="quick-start-title"
                  className="font-display text-xl sm:text-2xl font-extrabold text-[var(--ink)] tracking-tight leading-snug"
                >
                  {step === 1
                    ? 'Qual é a relação entre vocês dois?'
                    : step === 2
                      ? 'Como vocês se chamam?'
                      : step === 3
                        ? 'Qual estilo combina mais com cada um?'
                        : 'Contexto social e cuidados (CID-11)'}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar assistente rápido"
                className="min-h-[40px] min-w-[40px] rounded-full surface-soft hover:bg-[var(--surface-hover)] flex items-center justify-center text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 4-Step Visual Progress Bar */}
            <div className="grid grid-cols-4 gap-2">
              {[
                { num: 1 as const, label: 'Vínculo' },
                { num: 2 as const, label: 'Nomes' },
                { num: 3 as const, label: 'Jeito' },
                { num: 4 as const, label: 'Classe & CIDs' },
              ].map((s) => (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => setStep(s.num)}
                  className="text-left space-y-1.5 cursor-pointer group"
                >
                  <div
                    className={`h-2 rounded-full transition-all ${
                      step >= s.num ? 'tinder-gradient' : 'bg-[var(--border-strong)]'
                    }`}
                  />
                  <div
                    className={`text-[10.5px] sm:text-[11px] font-bold truncate ${
                      step === s.num ? 'text-[var(--ink)]' : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    {s.num}. {s.label}
                  </div>
                </button>
              ))}
            </div>

            {/* Step Body */}
            <AnimatePresence mode="wait" initial={false}>
              {step === 1 && (
                <motion.div
                  key="step-1"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-3"
                >
                  <p className="text-sm text-[var(--ink-secondary)]">
                    Toque no tipo de vínculo — todas as dicas e o resultado final se adaptam automaticamente.
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {RELATIONSHIP_TYPES.map((rel) => {
                      const Icon = getRelIcon(rel.key);
                      const selected = rel.key === relType;
                      return (
                        <button
                          key={rel.key}
                          type="button"
                          onClick={() => setRelType(rel.key)}
                          className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col gap-2.5 min-h-[86px] ${
                            selected
                              ? 'bg-[var(--accent)]/12 border-[var(--accent)] shadow-sm'
                              : 'surface-soft hover:bg-[var(--surface-hover)] border-[var(--border-subtle)]'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span
                              className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                                selected
                                  ? 'tinder-gradient text-white'
                                  : 'bg-[var(--surface)] text-[var(--accent)] border border-[var(--border-subtle)]'
                              }`}
                            >
                              <Icon className="w-4 h-4" />
                            </span>
                            {selected && <Check className="w-4 h-4 text-[var(--accent)]" />}
                          </div>
                          <div>
                            <div className="text-xs sm:text-sm font-bold text-[var(--ink)] leading-tight">
                              {rel.shortLabel}
                            </div>
                            <div className="text-[10.5px] text-[var(--ink-muted)] mt-0.5">
                              {rel.category}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step-2"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-4"
                >
                  <p className="text-sm text-[var(--ink-secondary)]">
                    Coloque só o primeiro nome ou apelido de cada pessoa no vínculo{' '}
                    <strong className="text-[var(--ink)]">{activeRel.shortLabel}</strong>.
                  </p>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl surface-soft space-y-2">
                      <label
                        htmlFor="wizard-name-a"
                        className="block text-xs font-bold text-[var(--accent)]"
                      >
                        {activeRel.roleALabel}
                      </label>
                      <input
                        id="wizard-name-a"
                        type="text"
                        maxLength={60}
                        value={nameA}
                        onChange={(e) => setNameA(e.target.value)}
                        placeholder="Ex: Ana"
                        autoFocus
                        className="w-full min-h-[48px] bg-[var(--surface)] border border-[var(--border-strong)] focus:border-[var(--accent)] rounded-xl px-4 py-2 text-base font-bold text-[var(--ink)] outline-none"
                      />
                    </div>
                    <div className="p-4 rounded-2xl surface-soft space-y-2">
                      <label
                        htmlFor="wizard-name-b"
                        className="block text-xs font-bold text-[var(--title-coral)]"
                      >
                        {activeRel.roleBLabel}
                      </label>
                      <input
                        id="wizard-name-b"
                        type="text"
                        maxLength={60}
                        value={nameB}
                        onChange={(e) => setNameB(e.target.value)}
                        placeholder="Ex: Lucas"
                        className="w-full min-h-[48px] bg-[var(--surface)] border border-[var(--border-strong)] focus:border-[var(--accent)] rounded-xl px-4 py-2 text-base font-bold text-[var(--ink)] outline-none"
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step-3"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-4"
                >
                  {/* Person A / B Switcher */}
                  <div className="grid grid-cols-2 gap-2.5">
                    {[
                      { slot: 'A' as const, name: nameA.trim() || activeRel.roleALabel, info: infoA },
                      { slot: 'B' as const, name: nameB.trim() || activeRel.roleBLabel, info: infoB },
                    ].map(({ slot, name, info }) => {
                      const isCurrent = editingSlot === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => handleSelectSlot(slot)}
                          className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                            isCurrent
                              ? 'bg-[var(--accent)]/12 border-[var(--accent)] shadow-sm'
                              : 'surface-soft border-[var(--border-subtle)] hover:bg-[var(--surface-hover)]'
                          }`}
                        >
                          <MbtiCharacterArt code={info.code} size="sm" className="!w-11 !h-11" />
                          <div className="min-w-0">
                            <div className="text-[11px] font-bold text-[var(--ink-muted)] truncate">
                              {name}
                            </div>
                            <div className="text-xs sm:text-sm font-extrabold text-[var(--ink)] truncate">
                              {info.name.split('/')[0].trim()}
                            </div>
                            <div className="text-[10.5px] font-mono-tabular font-bold text-[var(--accent)]">
                              {info.code}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Friendly 4-Group Selector */}
                  <div className="grid grid-cols-2 gap-2">
                    {STYLE_GROUPS.map((g) => {
                      const active = selectedGroup === g.key;
                      return (
                        <button
                          key={g.key}
                          type="button"
                          onClick={() => setSelectedGroup(g.key)}
                          className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-[var(--surface)] border-[var(--accent)] text-[var(--ink)]'
                              : 'surface-soft border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)]'
                          }`}
                        >
                          <div className="text-xs font-bold text-[var(--ink)]">
                            {g.friendlyTitle}
                          </div>
                          <div className="text-[10.5px] text-[var(--ink-muted)] leading-snug">
                            {g.hint}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* 4 Profiles Inside Selected Group */}
                  <div className="grid grid-cols-2 gap-2">
                    {groupTypes.map((item) => {
                      const selected = item.code === activeCode;
                      const p = GROUP_PALETTES[item.group];
                      return (
                        <button
                          key={item.code}
                          type="button"
                          onClick={() => handlePickMbti(item.code)}
                          className={`p-3 rounded-xl border text-left transition-all cursor-pointer space-y-1 ${
                            selected
                              ? 'bg-[var(--accent)]/12 border-[var(--accent)]'
                              : 'surface-soft border-[var(--border-subtle)] hover:bg-[var(--surface-hover)]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-bold text-[var(--ink)] truncate">
                              {item.name.split('/')[0].trim()}
                            </span>
                            <span
                              className="text-[10.5px] font-mono-tabular font-extrabold shrink-0"
                              style={{ color: p.primary }}
                            >
                              {item.code}
                            </span>
                          </div>
                          <p className="text-[11px] text-[var(--ink-muted)] line-clamp-2 leading-snug">
                            {item.style}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  {/* Friendly Escape Hatch: Don't know MBTI? Take the test! */}
                  <button
                    type="button"
                    onClick={() =>
                      onFinishAndStartTest({
                        relationshipType: relType,
                        nameA: nameA.trim() || 'Pessoa A',
                        socialClassA,
                        cidsA,
                        nameB: nameB.trim() || 'Pessoa B',
                        socialClassB,
                        cidsB,
                      })
                    }
                    className="w-full p-3 rounded-2xl bg-sky-500/10 hover:bg-sky-500/15 border border-sky-500/30 text-xs sm:text-sm font-bold text-sky-700 dark:text-sky-300 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <BrainCircuit className="w-4 h-4 shrink-0" />
                    <span>Não sabe o estilo de algum dos dois? Fazer o teste grátis agora</span>
                  </button>
                </motion.div>
              )}

              {step === 4 && (
                <motion.div
                  key="step-4"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-4"
                >
                  <p className="text-xs sm:text-sm text-[var(--ink-secondary)]">
                    Defina a <strong className="text-[var(--ink)]">classe social</strong> e adicione até{' '}
                    <strong className="text-[var(--ink)]">{MAX_CIDS_PER_PARTNER} CIDs-11</strong> por pessoa (opcional, mas deixa o resultado muito mais fiel).
                  </p>

                  {/* Person A / B Switcher */}
                  <div className="grid grid-cols-2 gap-2.5">
                    {[
                      {
                        slot: 'A' as const,
                        name: nameA.trim() || activeRel.roleALabel,
                        cls: CLASS_LABELS[socialClassA].short,
                        count: cidsA.length,
                      },
                      {
                        slot: 'B' as const,
                        name: nameB.trim() || activeRel.roleBLabel,
                        cls: CLASS_LABELS[socialClassB].short,
                        count: cidsB.length,
                      },
                    ].map(({ slot, name, cls, count }) => {
                      const isCurrent = editingSlot === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => handleSelectSlot(slot)}
                          className={`p-3 rounded-2xl border text-left transition-all cursor-pointer space-y-1 ${
                            isCurrent
                              ? 'bg-[var(--accent)]/12 border-[var(--accent)] shadow-sm'
                              : 'surface-soft border-[var(--border-subtle)] hover:bg-[var(--surface-hover)]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs sm:text-sm font-extrabold text-[var(--ink)] truncate">
                              {name}
                            </span>
                            <span className="text-[11px] font-mono-tabular font-bold text-[var(--accent)] shrink-0">
                              {count}/{MAX_CIDS_PER_PARTNER} CIDs
                            </span>
                          </div>
                          <div className="text-[11px] text-[var(--ink-muted)] truncate">
                            {cls}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Social Class Picker for Active Person */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[var(--ink)]">
                        Classe social de {editingSlot === 'A' ? nameA.trim() || activeRel.roleALabel : nameB.trim() || activeRel.roleBLabel}
                      </span>
                      <span className="text-[11px] text-[var(--ink-muted)]">
                        {CLASS_LABELS[activeSocialClass].short}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                      {SOCIAL_CLASS_OPTIONS.map((clsKey) => {
                        const info = CLASS_LABELS[clsKey];
                        const selected = activeSocialClass === clsKey;
                        return (
                          <button
                            key={clsKey}
                            type="button"
                            onClick={() => handleSetSocialClass(clsKey)}
                            className={`min-h-[40px] px-2.5 py-2 rounded-xl border text-center text-[11px] font-bold transition-all cursor-pointer ${
                              selected
                                ? 'tinder-gradient text-white border-transparent shadow-sm'
                                : 'surface-soft border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink)] hover:bg-[var(--surface-hover)]'
                            }`}
                          >
                            {info.short}
                          </button>
                        );
                      })}
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)] px-1">
                      {CLASS_LABELS[activeSocialClass].full}
                    </div>
                  </div>

                  {/* Multi CID-11 Picker (Supports up to 8 CIDs per person, easily 5+) */}
                  <div className="space-y-2.5 pt-2 border-t border-[var(--border-subtle)]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[var(--ink)]">
                        Cuidados emocionais / CID-11 (adicione quantos precisar)
                      </span>
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs font-mono-tabular font-bold ${
                            cidLimitReached ? 'text-[var(--title-coral)]' : 'text-[var(--accent)]'
                          }`}
                        >
                          {activeCids.length}/{MAX_CIDS_PER_PARTNER}
                        </span>
                        {activeCids.length > 0 && (
                          <button
                            type="button"
                            onClick={handleClearActiveCids}
                            className="text-[11px] font-semibold text-[var(--title-rose)] hover:underline cursor-pointer"
                          >
                            Limpar
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Search CID-11 Input */}
                    <div className="relative">
                      <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        disabled={cidLimitReached}
                        value={cidQuery}
                        onChange={(e) => setCidQuery(e.target.value)}
                        placeholder={
                          cidLimitReached
                            ? `Limite de ${MAX_CIDS_PER_PARTNER} CIDs atingido`
                            : 'Buscar por nome ou código (ex: TDAH, Ansiedade, Autismo, Borderline, 6B00...)'
                        }
                        className="w-full min-h-[44px] bg-[var(--surface)] border border-[var(--border-strong)] focus:border-[var(--accent)] rounded-xl pl-10 pr-9 py-2 text-xs sm:text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] outline-none disabled:opacity-55"
                      />
                      {cidQuery && (
                        <button
                          type="button"
                          onClick={() => setCidQuery('')}
                          aria-label="Limpar busca"
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg hover:bg-[var(--surface-hover)] flex items-center justify-center text-[var(--ink-muted)] cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Search Results List */}
                    {normalizedQuery && (
                      <div className="max-h-44 overflow-y-auto custom-scroll rounded-xl surface-soft border border-[var(--border-subtle)] p-1.5 space-y-1">
                        {filteredCids.length > 0 ? (
                          filteredCids.map((cid) => {
                            const selected = activeCids.includes(cid.code);
                            const disabled = !selected && cidLimitReached;
                            return (
                              <button
                                key={cid.code}
                                type="button"
                                disabled={disabled}
                                onClick={() => {
                                  handleToggleCid(cid.code);
                                  if (!selected) setCidQuery('');
                                }}
                                className={`w-full text-left px-3 py-2 rounded-lg text-xs flex items-center justify-between gap-2 transition-colors ${
                                  selected
                                    ? 'bg-[var(--accent)]/12 text-[var(--ink)] font-semibold cursor-pointer'
                                    : disabled
                                      ? 'opacity-45 cursor-not-allowed text-[var(--ink-muted)]'
                                      : 'hover:bg-[var(--surface-hover)] text-[var(--ink-secondary)] cursor-pointer'
                                }`}
                              >
                                <div className="min-w-0">
                                  <div className="font-bold text-[var(--ink)] truncate">
                                    <span className="font-mono-tabular text-[var(--accent)] mr-1.5">
                                      {cid.code}
                                    </span>
                                    {cid.popularName}
                                  </div>
                                  <div className="text-[11px] text-[var(--ink-muted)] truncate">
                                    {cid.name}
                                  </div>
                                </div>
                                {selected ? (
                                  <Check className="w-4 h-4 text-[var(--accent)] shrink-0" />
                                ) : (
                                  <Plus className="w-4 h-4 text-[var(--ink-muted)] shrink-0" />
                                )}
                              </button>
                            );
                          })
                        ) : (
                          <div className="text-xs text-[var(--ink-muted)] text-center py-3">
                            Nenhum CID-11 encontrado para &ldquo;{cidQuery}&rdquo;.
                          </div>
                        )}
                      </div>
                    )}

                    {/* Popular Quick-Tap CID Buttons */}
                    {!normalizedQuery && (
                      <div className="space-y-1.5">
                        <div className="text-[11px] font-medium text-[var(--ink-muted)]">
                          Mais buscados (toque para adicionar ou remover):
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {popularCids.map((cid) => {
                            const selected = activeCids.includes(cid.code);
                            const disabled = !selected && cidLimitReached;
                            return (
                              <button
                                key={cid.code}
                                type="button"
                                disabled={disabled}
                                onClick={() => handleToggleCid(cid.code)}
                                className={`min-h-[34px] px-3 py-1 rounded-xl border text-[11.5px] font-semibold inline-flex items-center gap-1.5 transition-all ${
                                  selected
                                    ? 'bg-[var(--accent)]/14 border-[var(--accent)] text-[var(--ink)] cursor-pointer'
                                    : disabled
                                      ? 'opacity-45 cursor-not-allowed surface-soft border-[var(--border-subtle)] text-[var(--ink-muted)]'
                                      : 'surface-soft border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink)] hover:bg-[var(--surface-hover)] cursor-pointer'
                                }`}
                              >
                                {selected ? (
                                  <Check className="w-3 h-3 text-[var(--accent)] shrink-0" />
                                ) : (
                                  <Plus className="w-3 h-3 text-[var(--ink-muted)] shrink-0" />
                                )}
                                <span>{cid.popularName}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Selected CIDs List for Active Person */}
                    {activeCids.length > 0 && (
                      <div className="space-y-1.5 pt-1">
                        <div className="text-[11px] font-semibold text-[var(--ink-secondary)]">
                          Selecionados ({activeCids.length}/{MAX_CIDS_PER_PARTNER}):
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {activeCids.map((code) => {
                            const info = cidMap.get(code);
                            return (
                              <span
                                key={code}
                                className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-xl bg-[var(--surface)] border border-[var(--border-strong)] text-[11.5px] font-semibold text-[var(--ink)]"
                              >
                                <span className="font-mono-tabular text-[var(--accent)] font-bold">
                                  {code}
                                </span>
                                <span className="max-w-[140px] truncate">
                                  {info?.popularName || code}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveCid(code)}
                                  aria-label={`Remover ${code}`}
                                  className="w-5 h-5 rounded-md hover:bg-rose-500/15 hover:text-rose-500 flex items-center justify-center cursor-pointer"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Footer Controls */}
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => {
                  if (step === 1) {
                    onClose();
                  } else {
                    setStep((s) => (s === 4 ? 3 : s === 3 ? 2 : 1));
                  }
                }}
                className="min-h-[42px] px-4 py-2 rounded-full surface-soft hover:bg-[var(--surface-hover)] text-xs sm:text-sm font-bold text-[var(--ink)] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>{step === 1 ? 'Cancelar' : 'Voltar'}</span>
              </button>

              {step < 4 ? (
                <MotionButton
                  type="button"
                  onClick={() => setStep((s) => (s === 1 ? 2 : s === 2 ? 3 : 4))}
                  className="min-h-[42px] px-5 py-2 rounded-full tinder-gradient text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 shadow-md shadow-[#2563EB]/25 cursor-pointer"
                >
                  <span>Continuar</span>
                  <ChevronRight className="w-4 h-4" />
                </MotionButton>
              ) : (
                <MotionButton
                  type="button"
                  onClick={() =>
                    onFinishAndViewResult({
                      relationshipType: relType,
                      nameA: nameA.trim() || 'Pessoa A',
                      mbtiA,
                      socialClassA,
                      cidsA,
                      nameB: nameB.trim() || 'Pessoa B',
                      mbtiB,
                      socialClassB,
                      cidsB,
                    })
                  }
                  className="min-h-[44px] px-5 sm:px-6 py-2.5 rounded-full tinder-gradient text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-lg shadow-[#2563EB]/25 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Ver resultado agora</span>
                </MotionButton>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
