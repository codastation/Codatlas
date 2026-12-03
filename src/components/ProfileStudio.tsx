import React, { useState, useRef, useEffect } from 'react';
import {
  Save,
  RefreshCw,
  Search,
  ChevronDown,
  RotateCcw,
  Clock,
  CloudCheck,
  Check,
  Heart,
  Users,
  X,
  Compass,
  Briefcase,
  GraduationCap,
  Home,
  Smile,
  BookOpen,
  UserRound,
  GitBranch,
  Scale,
} from 'lucide-react';
import { MotionButton } from './MotionButton';
import { MbtiCharacterArt } from './MbtiCharacterArt';
import { CoupleIllustration } from './CoupleIllustrations';
import {
  type CoupleSyncState,
  type PartnerConfig,
  type SocialClassKey,
  type RelationshipTypeKey,
  MBTI_DB,
  CLASS_LABELS,
  CID11_CHAPTER_06,
  GROUP_PALETTES,
  MAX_CIDS_PER_PARTNER,
  RELATIONSHIP_TYPES,
  getRelationshipProfile,
  getPartnerMeta,
} from '../data/mbtiData';

interface ProfileStudioProps {
  draftState: CoupleSyncState;
  onChangeDraft: (updater: (prev: CoupleSyncState) => CoupleSyncState) => void;
  onSaveAndRefresh: () => void;
  onResetDefaults: () => void;
  onOpenMbtiTest?: () => void;
  isSaving: boolean;
  hasUnsavedChanges: boolean;
  isCloudSignedIn: boolean;
  lastSyncLabel: string;
}

const SOCIAL_CLASS_OPTIONS: SocialClassKey[] = [
  'baixa',
  'media_baixa',
  'media',
  'media_alta',
  'alta',
];

const normalizeSearchText = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

export const ProfileStudio: React.FC<ProfileStudioProps> = ({
  draftState,
  onChangeDraft,
  onSaveAndRefresh,
  onResetDefaults,
  onOpenMbtiTest,
  isSaving,
  hasUnsavedChanges,
  isCloudSignedIn,
  lastSyncLabel,
}) => {
  const [openMenu, setOpenMenu] = useState<'mbtiA' | 'mbtiB' | 'cidA' | 'cidB' | null>(null);
  const [mbtiSearchA, setMbtiSearchA] = useState('');
  const [mbtiSearchB, setMbtiSearchB] = useState('');
  const [cidSearchA, setCidSearchA] = useState('');
  const [cidSearchB, setCidSearchB] = useState('');
  const [cidHighlightIdx, setCidHighlightIdx] = useState<number>(0);
  const [showLiteratureDetails, setShowLiteratureDetails] = useState(false);
  const [showAdvancedPartner, setShowAdvancedPartner] = useState<{ A: boolean; B: boolean }>({
    A: false,
    B: false,
  });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const metaA = getPartnerMeta(draftState.partnerA);
  const metaB = getPartnerMeta(draftState.partnerB);
  const activeRel = getRelationshipProfile(draftState.relationshipType);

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

  const updatePartner = (
    key: 'partnerA' | 'partnerB',
    updater: (prev: PartnerConfig) => PartnerConfig
  ) => {
    onChangeDraft((prev) => ({
      ...prev,
      [key]: updater(prev[key]),
    }));
  };

  const renderPartnerCard = (
    slot: 'A' | 'B',
    key: 'partnerA' | 'partnerB',
    meta: ReturnType<typeof getPartnerMeta>,
    mbtiSearch: string,
    setMbtiSearch: (v: string) => void,
    cidSearch: string,
    setCidSearch: (v: string) => void
  ) => {
    const mbtiMenuId = slot === 'A' ? 'mbtiA' : 'mbtiB';
    const cidMenuId = slot === 'A' ? 'cidA' : 'cidB';
    const titleColorVar = slot === 'A' ? 'var(--title-rose)' : 'var(--title-coral)';
    const selectedCidCodes = (meta.config.cids || []).slice(0, MAX_CIDS_PER_PARTNER);
    const selectedCidsSet = new Set(selectedCidCodes);
    const cidLimitReached = selectedCidCodes.length >= MAX_CIDS_PER_PARTNER;

    const filteredMbti = MBTI_DB.filter((m) => {
      const q = mbtiSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        m.code.toLowerCase().includes(q) ||
        m.name.toLowerCase().includes(q) ||
        m.group.toLowerCase().includes(q) ||
        m.stack.toLowerCase().includes(q)
      );
    });

    const normalizedCidQuery = normalizeSearchText(cidSearch);
    const filteredCids = CID11_CHAPTER_06.filter((cid) => {
      if (!normalizedCidQuery) return true;
      return (
        normalizeSearchText(cid.code).includes(normalizedCidQuery) ||
        normalizeSearchText(cid.popularName).includes(normalizedCidQuery) ||
        normalizeSearchText(cid.name).includes(normalizedCidQuery) ||
        normalizeSearchText(cid.group).includes(normalizedCidQuery) ||
        normalizeSearchText(cid.human).includes(normalizedCidQuery) ||
        normalizeSearchText(cid.impact).includes(normalizedCidQuery)
      );
    });
    const selectableFilteredCids = filteredCids.filter((c) => !selectedCidsSet.has(c.code));

    const handleSelectCid = (code: string) => {
      if (cidLimitReached || selectedCidsSet.has(code)) return;
      const willReachLimit = selectedCidCodes.length + 1 >= MAX_CIDS_PER_PARTNER;
      updatePartner(key, (prev) => {
        const current = Array.isArray(prev.cids) ? prev.cids : [];
        if (current.includes(code) || current.length >= MAX_CIDS_PER_PARTNER) {
          return prev;
        }
        return {
          ...prev,
          cids: [...current, code],
        };
      });
      setCidSearch('');
      setCidHighlightIdx(0);
      if (willReachLimit) {
        setOpenMenu(null);
      }
    };

    return (
      <div
        className="bento-glass rounded-[28px] p-5 sm:p-6 space-y-4 relative transition-colors"
        style={{
          backgroundImage: `radial-gradient(circle at top right, ${meta.palette.primary}16, transparent 62%)`,
        }}
      >
        {/* Monospace Colored Card Title + Low-Poly Isometric Character Avatar */}
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2">
              {activeRel.key === 'casal' ? (
                <Heart
                  className="w-4 h-4 shrink-0"
                  style={{ color: titleColorVar, fill: titleColorVar }}
                />
              ) : (
                <UserRound
                  className="w-4 h-4 shrink-0"
                  style={{ color: titleColorVar }}
                />
              )}
              <h3
                className="card-title-mono text-sm sm:text-base truncate"
                style={{ color: titleColorVar }}
              >
                {slot === 'A' ? activeRel.roleALabel : activeRel.roleBLabel}
              </h3>
            </div>
            <div className="text-xs text-[var(--ink-muted)] truncate">
              {meta.mbti.name.split('/')[0].trim()} · {meta.mbti.group}
            </div>
          </div>

          <MbtiCharacterArt code={meta.mbti.code} size="sm" />
        </div>

        {/* Name Input */}
        <div>
          <label
            htmlFor={`name-${slot}`}
            className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5"
          >
            Primeiro nome ou apelido
          </label>
          <input
            id={`name-${slot}`}
            type="text"
            maxLength={60}
            value={meta.config.name}
            onChange={(e) =>
              updatePartner(key, (prev) => ({ ...prev, name: e.target.value }))
            }
            placeholder={slot === 'A' ? 'Lucas' : 'Marina'}
            className="w-full min-h-[46px] surface-soft focus:border-[var(--accent)] rounded-2xl px-4 py-2 text-lg sm:text-xl font-bold text-[var(--ink)] placeholder:text-[var(--ink-muted)] outline-none transition-colors"
          />
        </div>

        {/* Searchable 16-MBTI Picker */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label className="block text-xs font-medium text-[var(--ink-muted)]">
              Jeito de pensar e agir
            </label>
            {onOpenMbtiTest && (
              <button
                type="button"
                onClick={onOpenMbtiTest}
                className="text-[11px] font-bold text-[var(--accent)] hover:underline cursor-pointer"
              >
                Não sabe? Fazer teste grátis
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === mbtiMenuId ? null : mbtiMenuId)}
            className="w-full min-h-[48px] flex items-center justify-between gap-2.5 surface-soft hover:bg-[var(--surface-hover)] rounded-2xl px-3.5 py-2.5 text-sm sm:text-base text-[var(--ink)] transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <span className="px-2.5 py-1 rounded-lg tinder-gradient text-white font-mono-tabular font-extrabold text-xs uppercase tracking-wide shrink-0 shadow-sm">
                {meta.mbti.code}
              </span>
              <span className="font-semibold text-[var(--ink)] truncate">
                {meta.mbti.name.split('/')[0].trim()}
              </span>
            </span>
            <ChevronDown
              className={`w-4 h-4 text-[var(--ink-muted)] shrink-0 transition-transform ${
                openMenu === mbtiMenuId ? 'rotate-180' : ''
              }`}
            />
          </button>

          {openMenu === mbtiMenuId && (
            <div className="surface-soft rounded-2xl p-3 space-y-2 shadow-inner">
              <div className="relative">
                <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={mbtiSearch}
                  onChange={(e) => setMbtiSearch(e.target.value)}
                  placeholder="Buscar ENTP, INFJ, Diplomatas..."
                  autoFocus
                  className="w-full min-h-[42px] bg-[var(--surface)] border border-[var(--border-subtle)] rounded-xl pl-9 pr-3 py-2 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div className="max-h-56 overflow-y-auto custom-scroll space-y-1 pr-1">
                {filteredMbti.map((item) => {
                  const p = GROUP_PALETTES[item.group];
                  const selected = item.code === meta.mbti.code;
                  return (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => {
                        updatePartner(key, (prev) => ({ ...prev, mbti: item.code }));
                        setOpenMenu(null);
                        setMbtiSearch('');
                      }}
                      className={`w-full text-left px-3 py-2.5 rounded-xl text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[var(--accent)]/12 text-[var(--ink)] font-semibold'
                          : 'hover:bg-[var(--surface-hover)] text-[var(--ink-secondary)]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className="font-mono-tabular font-bold"
                            style={{ color: p.primary }}
                          >
                            {item.code}
                          </span>
                          <span className="font-medium text-[var(--ink)] truncate">{item.name}</span>
                        </div>
                        <div className="text-xs text-[var(--ink-muted)]">
                          {item.group} · {item.stack}
                        </div>
                      </div>
                      {selected && <Check className="w-4 h-4 text-[var(--accent)] shrink-0" />}
                    </button>
                  );
                })}
                {filteredMbti.length === 0 && (
                  <div className="text-xs text-[var(--ink-muted)] py-3 text-center">
                    Nenhum tipo encontrado.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Progressive Disclosure Toggle for Optional Advanced Context (Social Class + CID-11) */}
        <div className="pt-1 border-t border-[var(--border-subtle)] space-y-3">
          <button
            type="button"
            onClick={() =>
              setShowAdvancedPartner((prev) => ({ ...prev, [slot]: !prev[slot] }))
            }
            aria-expanded={showAdvancedPartner[slot]}
            className="w-full min-h-[40px] px-3 py-2 rounded-xl surface-soft hover:bg-[var(--surface-hover)] flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
          >
            <div className="min-w-0">
              <div className="text-xs font-bold text-[var(--ink)]">
                Cuidados emocionais e rotina (opcional)
              </div>
              <div className="text-[11px] text-[var(--ink-muted)] truncate">
                {meta.cls.short}
                {selectedCidCodes.length > 0
                  ? ` · ${selectedCidCodes.length} cuidado(s) marcado(s)`
                  : ' · Toque para personalizar detalhes científicos'}
              </div>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-[var(--ink-muted)] shrink-0 transition-transform ${
                showAdvancedPartner[slot] ? 'rotate-180' : ''
              }`}
            />
          </button>

          {showAdvancedPartner[slot] && (
            <div className="space-y-4">
              <div className="px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border-subtle)] text-[11px] font-mono-tabular text-[var(--ink-muted)]">
                Detalhes MBTI: {meta.mbti.code} · Pilha cognitiva {meta.mbti.stack}
              </div>

              {/* Social Class Dropdown Menu */}
              <div className="space-y-1.5">
                <label
                  htmlFor={`social-class-${slot}`}
                  className="block text-xs font-medium text-[var(--ink-muted)]"
                >
                  Realidade financeira e rotina de origem
                </label>
          <div className="relative">
            <select
              id={`social-class-${slot}`}
              value={meta.config.socialClass}
              onChange={(e) => {
                const nextClass = e.target.value as SocialClassKey;
                updatePartner(key, (prev) => ({
                  ...prev,
                  socialClass: nextClass,
                }));
              }}
              className="w-full min-h-[46px] appearance-none surface-soft hover:bg-[var(--surface-hover)] focus:border-[var(--accent)] rounded-2xl pl-3.5 pr-9 py-2.5 text-xs sm:text-sm font-semibold text-[var(--ink)] outline-none transition-colors cursor-pointer"
            >
              {SOCIAL_CLASS_OPTIONS.map((clsKey) => {
                const clsInfo = CLASS_LABELS[clsKey];
                return (
                  <option
                    key={clsKey}
                    value={clsKey}
                    className="bg-[var(--surface)] text-[var(--ink)]"
                  >
                    {clsInfo.short} — {clsInfo.full}
                  </option>
                );
              })}
            </select>
            <ChevronDown className="w-4 h-4 text-[var(--ink-muted)] pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
          </div>
          <div className="px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border-subtle)] text-xs text-[var(--ink-secondary)] leading-relaxed">
            <span className="font-semibold text-[var(--ink)]">{meta.cls.short}:</span>{' '}
            {meta.cls.moneyLens}
          </div>
        </div>

        {/* Multi CID-11 Autocomplete Search & Selection Field (Up to 8 CIDs) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={`cid11-search-${slot}`}
              className="block text-xs font-medium text-[var(--ink-muted)]"
            >
              Cuidados emocionais e neurodivergências (CID-11)
            </label>
            <div className="flex items-center gap-2">
              <span
                className={`text-[11px] font-mono-tabular font-bold ${
                  cidLimitReached ? 'text-[var(--title-coral)]' : 'text-[var(--ink-muted)]'
                }`}
              >
                {selectedCidCodes.length}/{MAX_CIDS_PER_PARTNER}
              </span>
              {selectedCidCodes.length >= 2 && (
                <button
                  type="button"
                  onClick={() =>
                    updatePartner(key, (prev) => ({ ...prev, cids: [] }))
                  }
                  className="text-[11px] font-semibold text-[var(--title-rose)] hover:underline cursor-pointer"
                >
                  Limpar
                </button>
              )}
            </div>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-[var(--ink-muted)] pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id={`cid11-search-${slot}`}
              type="text"
              role="combobox"
              aria-expanded={openMenu === cidMenuId}
              aria-controls={`cid11-listbox-${slot}`}
              aria-autocomplete="list"
              disabled={cidLimitReached}
              value={cidSearch}
              onFocus={() => {
                if (!cidLimitReached) {
                  setOpenMenu(cidMenuId);
                  setCidHighlightIdx(0);
                }
              }}
              onChange={(e) => {
                setCidSearch(e.target.value);
                setCidHighlightIdx(0);
                if (openMenu !== cidMenuId && !cidLimitReached) {
                  setOpenMenu(cidMenuId);
                }
              }}
              onKeyDown={(e) => {
                if (cidLimitReached) return;
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  if (openMenu !== cidMenuId) {
                    setOpenMenu(cidMenuId);
                    setCidHighlightIdx(0);
                  } else if (selectableFilteredCids.length > 0) {
                    setCidHighlightIdx((idx) => (idx + 1) % selectableFilteredCids.length);
                  }
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  if (selectableFilteredCids.length > 0) {
                    setCidHighlightIdx(
                      (idx) =>
                        (idx - 1 + selectableFilteredCids.length) %
                        selectableFilteredCids.length
                    );
                  }
                } else if (e.key === 'Enter' && openMenu === cidMenuId) {
                  const target =
                    selectableFilteredCids[cidHighlightIdx] || selectableFilteredCids[0];
                  if (target) {
                    e.preventDefault();
                    handleSelectCid(target.code);
                  }
                } else if (e.key === 'Escape') {
                  setOpenMenu(null);
                }
              }}
              placeholder={
                cidLimitReached
                  ? `Limite de ${MAX_CIDS_PER_PARTNER} CIDs atingido`
                  : `Buscar CID-11 ou nome popular (ex: Borderline, TDAH, Autismo, 6B00, 6D10...)`
              }
              className="w-full min-h-[46px] surface-soft hover:bg-[var(--surface-hover)] focus:border-[var(--accent)] rounded-2xl pl-10 pr-16 py-2.5 text-xs sm:text-sm font-medium text-[var(--ink)] placeholder:text-[var(--ink-muted)] outline-none transition-colors disabled:opacity-55 disabled:cursor-not-allowed"
            />
            <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
              {cidSearch && !cidLimitReached && (
                <button
                  type="button"
                  onClick={() => {
                    setCidSearch('');
                    setCidHighlightIdx(0);
                  }}
                  aria-label="Limpar busca de CID"
                  className="w-7 h-7 rounded-lg hover:bg-[var(--surface-hover)] text-[var(--ink-muted)] hover:text-[var(--ink)] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                disabled={cidLimitReached}
                onClick={() => {
                  if (cidLimitReached) return;
                  setCidHighlightIdx(0);
                  setOpenMenu(openMenu === cidMenuId ? null : cidMenuId);
                }}
                aria-label={
                  openMenu === cidMenuId ? 'Fechar lista de CIDs' : 'Abrir lista de CIDs'
                }
                className="w-7 h-7 rounded-lg hover:bg-[var(--surface-hover)] text-[var(--ink-muted)] hover:text-[var(--ink)] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${
                    openMenu === cidMenuId ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>
          </div>

          {openMenu === cidMenuId && !cidLimitReached && (
            <div
              id={`cid11-listbox-${slot}`}
              role="listbox"
              className="surface-soft rounded-2xl p-2.5 space-y-2 shadow-inner border border-[var(--border-subtle)]"
            >
              <div className="flex items-center justify-between px-1.5 text-[11px] font-mono-tabular text-[var(--ink-muted)]">
                <span>
                  {normalizedCidQuery
                    ? `${filteredCids.length} de ${CID11_CHAPTER_06.length} condições`
                    : `${CID11_CHAPTER_06.length} condições disponíveis (Cap. 06)`}
                </span>
                <span>Enter ou clique para adicionar</span>
              </div>

              <div className="max-h-60 overflow-y-auto custom-scroll space-y-1 pr-1">
                {filteredCids.map((cid) => {
                  const alreadyAdded = selectedCidsSet.has(cid.code);
                  const selectableIdx = alreadyAdded
                    ? -1
                    : selectableFilteredCids.findIndex((c) => c.code === cid.code);
                  const isHighlighted =
                    !alreadyAdded && selectableIdx === cidHighlightIdx;

                  return (
                    <button
                      key={cid.code}
                      type="button"
                      role="option"
                      aria-selected={alreadyAdded}
                      disabled={alreadyAdded}
                      onMouseEnter={() => {
                        if (!alreadyAdded && selectableIdx >= 0) {
                          setCidHighlightIdx(selectableIdx);
                        }
                      }}
                      onClick={() => handleSelectCid(cid.code)}
                      className={`w-full text-left px-3 py-2.5 rounded-xl text-xs sm:text-sm flex items-start justify-between gap-2.5 transition-colors ${
                        alreadyAdded
                          ? 'opacity-60 bg-[var(--surface)] text-[var(--ink-muted)] cursor-default'
                          : isHighlighted
                            ? 'bg-[var(--accent)]/12 text-[var(--ink)] cursor-pointer'
                            : 'hover:bg-[var(--surface-hover)] text-[var(--ink-secondary)] cursor-pointer'
                      }`}
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className="px-2 py-0.5 rounded-md bg-[var(--surface)] border border-[var(--border-subtle)] font-mono-tabular font-bold text-[11px]"
                            style={{ color: titleColorVar }}
                          >
                            {cid.code} · {cid.popularName}
                          </span>
                          <span className="text-[10px] font-mono-tabular px-1.5 py-0.5 rounded-md bg-[var(--surface)] text-[var(--ink-muted)]">
                            {cid.group}
                          </span>
                        </div>
                        <div className="text-xs font-semibold text-[var(--ink)]">
                          {cid.name}
                        </div>
                        <div className="text-xs text-[var(--ink-muted)] line-clamp-1">
                          {cid.human}
                        </div>
                      </div>
                      {alreadyAdded && (
                        <Check className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                      )}
                    </button>
                  );
                })}
                {filteredCids.length === 0 && (
                  <div className="text-xs text-[var(--ink-muted)] py-4 text-center">
                    Nenhuma condição CID-11 (Cap. 06) encontrada para &ldquo;{cidSearch}&rdquo;.
                  </div>
                )}
              </div>
            </div>
          )}

          {meta.cids.length > 0 && (
            <div className="space-y-2 max-h-64 overflow-y-auto custom-scroll pr-1">
              {meta.cids.map((cid) => (
                <div
                  key={cid.code}
                  className="p-3 rounded-xl bg-[var(--surface)] border border-[var(--border-subtle)] text-xs flex items-start justify-between gap-2.5"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="font-mono-tabular font-bold" style={{ color: titleColorVar }}>
                      {cid.code} · {cid.popularName}
                    </div>
                    <div className="text-[11px] font-semibold text-[var(--ink)]">
                      {cid.name} — <span className="font-normal text-[var(--ink-muted)]">{cid.human}</span>
                    </div>
                    <p className="text-[var(--ink-secondary)] leading-relaxed">
                      {cid.impact}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updatePartner(key, (prev) => ({
                        ...prev,
                        cids: (prev.cids || []).filter((c) => c !== cid.code),
                      }))
                    }
                    aria-label={`Remover ${cid.code}`}
                    title={`Remover ${cid.code}`}
                    className="min-w-[28px] min-h-[28px] rounded-lg surface-soft hover:bg-rose-500/15 hover:text-[var(--title-rose)] text-[var(--ink-muted)] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
            </div>
          )}
        </div>

        {/* Pure MBTI Relational Style & Need Summary */}
        <div className="p-3.5 rounded-2xl surface-soft space-y-1.5 text-xs sm:text-sm">
          <p className="text-[var(--ink-secondary)] leading-relaxed">
            <strong className="text-[var(--ink)]">Estilo relacional:</strong> {meta.mbti.style}
          </p>
          <p className="text-[var(--title-emerald)] leading-relaxed">
            <strong>O que mais acolhe:</strong> {meta.mbti.need}
          </p>
        </div>
      </div>
    );
  };

  return (
    <section ref={containerRef} id="seletores" className="space-y-5">
      {/* Section Header with Icon BEFORE Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl tinder-gradient text-white shadow-md shadow-[#2563EB]/20 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[var(--ink)] tracking-tight">
              Editar perfis e detalhes da relação
            </h2>
            <p className="text-xs sm:text-sm text-[var(--ink-secondary)]">
              Ajuste quando quiser o vínculo, os nomes e o jeito de cada pessoa — depois toque em Salvar e ver resultado
            </p>
          </div>
        </div>
        <div className="hidden sm:block w-44 shrink-0">
          <CoupleIllustration scene="profiles" className="w-full h-16" />
        </div>
      </div>

      {/* MANDATORY HIGHLIGHTED SAVE ACTION BAR */}
      <div className="bento-glass rounded-[24px] p-4 sm:px-5 sm:py-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-[var(--ink-secondary)]">
          <div className="flex items-center gap-1.5 text-[var(--ink)] font-semibold">
            <Clock className="w-4 h-4 text-[var(--accent)]" />
            <span className="font-mono-tabular">
              {lastSyncLabel
                ? `Última atualização: ${lastSyncLabel}`
                : 'Pronto para calcular'}
            </span>
          </div>
          {isCloudSignedIn && (
            <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
              <CloudCheck className="w-4 h-4" />
              <span>Nuvem conectada</span>
            </div>
          )}
          {hasUnsavedChanges && (
            <span className="text-[var(--title-gold)] font-semibold">
              Alterações prontas para salvar
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <MotionButton
            type="button"
            onClick={onResetDefaults}
            aria-label="Restaurar exemplo inicial"
            title="Restaurar exemplo inicial"
            className="min-h-[44px] min-w-[44px] px-3 py-2 rounded-full text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink)] bg-[var(--surface-soft)] hover:bg-[var(--surface-hover)] border border-[var(--border-subtle)] inline-flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </MotionButton>

          <MotionButton
            type="button"
            onClick={onSaveAndRefresh}
            disabled={isSaving}
            className="flex-1 sm:flex-none min-h-[46px] px-6 py-2.5 rounded-full text-sm font-bold text-white tinder-gradient transition-all inline-flex items-center justify-center gap-2 shadow-lg shadow-[#2563EB]/25 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            {isSaving ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>Salvar e ver resultado</span>
          </MotionButton>
        </div>
      </div>

      {/* RELATIONSHIP TYPE SELECTOR (FRIENDLY BY DEFAULT + EXPANDABLE SCIENTIFIC WEIGHTS) */}
      <div className="bento-glass rounded-[28px] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-[var(--accent)] shrink-0" />
              <h3 className="card-title-mono text-sm sm:text-base text-[var(--accent)]">
                Qual é a relação entre vocês dois?
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-[var(--ink-secondary)]">
              Escolha o vínculo abaixo — o site adapta automaticamente o resultado, os gráficos e as dicas.
            </p>
          </div>
          <div className="text-[11px] font-semibold text-[var(--ink-muted)] shrink-0">
            {activeRel.symmetryLabel}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
          {RELATIONSHIP_TYPES.map((rel) => {
            const Icon = getRelIcon(rel.key);
            const selected = rel.key === activeRel.key;
            return (
              <button
                key={rel.key}
                type="button"
                onClick={() =>
                  onChangeDraft((prev) => ({
                    ...prev,
                    relationshipType: rel.key,
                  }))
                }
                aria-pressed={selected}
                className={`text-left p-3 sm:p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 min-h-[68px] ${
                  selected
                    ? 'bg-[var(--accent)]/12 border-[var(--accent)] shadow-sm'
                    : 'surface-soft hover:bg-[var(--surface-hover)] border-[var(--border-subtle)]'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    selected
                      ? 'tinder-gradient text-white shadow-sm'
                      : 'bg-[var(--surface)] text-[var(--accent)] border border-[var(--border-subtle)]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-bold text-[var(--ink)] truncate">
                    {rel.shortLabel}
                  </div>
                  <div className="text-[10.5px] font-medium text-[var(--ink-muted)] truncate">
                    {rel.category}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Clean Summary + Expandable Scientific Literature & Weights */}
        <div className="p-3.5 sm:p-4 rounded-2xl surface-soft border border-[var(--border-subtle)] space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--ink)]">
              <BookOpen className="w-3.5 h-3.5 text-[var(--title-coral)] shrink-0" />
              <span>{activeRel.label}</span>
            </div>
            <button
              type="button"
              onClick={() => setShowLiteratureDetails((v) => !v)}
              aria-expanded={showLiteratureDetails}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--accent)] hover:underline cursor-pointer"
            >
              <Scale className="w-3.5 h-3.5 shrink-0" />
              <span>
                {showLiteratureDetails
                  ? 'Ocultar pesos e referências'
                  : 'Ver pesos e base científica'}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  showLiteratureDetails ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>

          <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
            {activeRel.literatureSummary}
          </p>

          {showLiteratureDetails && (
            <div className="space-y-2.5 pt-2 border-t border-[var(--border-subtle)]">
              <div className="text-[11px] font-mono-tabular font-bold text-[var(--accent)]">
                {activeRel.structuralWeightLabel}
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                {[
                  { k: 'T/F', v: activeRel.weights.tf },
                  { k: 'J/P', v: activeRel.weights.jp },
                  { k: 'N/S', v: activeRel.weights.ns },
                  { k: 'E/I', v: activeRel.weights.ei },
                  { k: 'CID-11', v: activeRel.weights.cidLoad },
                  { k: 'Classe', v: activeRel.weights.socialClass },
                ].map((item) => (
                  <div
                    key={item.k}
                    className="px-2 py-1.5 rounded-xl bg-[var(--surface)] border border-[var(--border-subtle)] text-center"
                  >
                    <div className="text-[10px] font-mono-tabular text-[var(--ink-muted)]">{item.k}</div>
                    <div
                      className={`text-xs font-mono-tabular font-extrabold ${
                        item.v >= 1.25
                          ? 'text-[var(--accent)]'
                          : item.v <= 0.8
                          ? 'text-[var(--ink-muted)]'
                          : 'text-[var(--ink)]'
                      }`}
                    >
                      {item.v.toFixed(2)}×
                    </div>
                  </div>
                ))}
              </div>

              <div className="text-[11px] text-[var(--ink-muted)] leading-snug">
                <strong className="text-[var(--ink-secondary)]">Referências:</strong>{' '}
                {activeRel.literatureRefs.join(' · ')}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Responsive Person A & Person B Cards (Single col on mobile & portrait tablet, side-by-side on lg+) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
        {renderPartnerCard('A', 'partnerA', metaA, mbtiSearchA, setMbtiSearchA, cidSearchA, setCidSearchA)}
        {renderPartnerCard('B', 'partnerB', metaB, mbtiSearchB, setMbtiSearchB, cidSearchB, setCidSearchB)}
      </div>

      {/* Relationship Notes Bar (Always Accessible & Clean) */}
      <div className="bento-glass rounded-[24px] p-4 sm:p-5 flex flex-col md:flex-row items-stretch md:items-end justify-between gap-4">
        <div className="flex-1">
          <label htmlFor="couple-notes" className="block mono-label mb-1.5">
            Notas &amp; Contexto da Relação ({activeRel.shortLabel} · salvo junto com a sincronia)
          </label>
          <input
            id="couple-notes"
            type="text"
            maxLength={1000}
            value={draftState.notes}
            onChange={(e) =>
              onChangeDraft((prev) => ({ ...prev, notes: e.target.value }))
            }
            placeholder={activeRel.defaultNotesPlaceholder}
            className="w-full min-h-[46px] surface-soft focus:border-[var(--accent)] rounded-xl px-4 py-2.5 text-sm sm:text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)] outline-none"
          />
        </div>
      </div>
    </section>
  );
};
