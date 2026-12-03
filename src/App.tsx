import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  LogIn,
  Share2,
  Download,
  History,
  Sparkles,
  BrainCircuit,
  Users,
  Crown,
  Moon,
  Sun,
  UserCheck,
  HeartHandshake,
  Compass,
  Wand2,
  ArrowRight,
} from 'lucide-react';
import { type User } from 'firebase/auth';
import {
  type CoupleSyncState,
  type SocialClassKey,
  type CustomCoupleScenario,
  DEFAULT_COUPLE_STATE,
  MAX_CIDS_PER_PARTNER,
  MAX_CUSTOM_SCENARIOS,
  CLASS_LABELS,
  getPartnerMeta,
  computeCoupleSync,
  sanitizeRelationshipType,
  getRelationshipProfile,
} from './data/mbtiData';
import {
  subscribeToAuth,
  signInWithGoogle,
  signOutUser,
  loadCloudCoupleProfile,
  saveCloudCoupleProfile,
  unlockCloudPremium,
  addCloudSnapshot,
  listCloudSnapshots,
  listCloudCustomScenarios,
  saveCloudCustomScenario,
  deleteCloudCustomScenario,
  type SyncSnapshotItem,
} from './lib/firebase';
import { downloadStoryPng, type StoryResolution } from './lib/storyCanvas';
import { ProfileStudio } from './components/ProfileStudio';
import { CoupleCharts } from './components/CoupleCharts';
import { StoriesCardPreview, StoriesCardModal } from './components/StoriesCardModal';
import { GeminiLabPanel } from './components/GeminiLabPanel';
import { PremiumSuite } from './components/PremiumSuite';
import { PixModal } from './components/PixModal';
import { MbtiTestSection } from './components/MbtiTestSection';
import { CoupleCidMbtiSession } from './components/CoupleCidMbtiSession';
import { CoupleIllustration } from './components/CoupleIllustrations';
import { HorizontalDragRail } from './components/HorizontalDragRail';
import { AuthModal } from './components/AuthModal';
import { TermsPageModal } from './components/TermsPageModal';
import { GuidedTourModal } from './components/GuidedTourModal';
import { QuickStartWizard } from './components/QuickStartWizard';
import { MotionButton } from './components/MotionButton';
import { BrandEmblemSvg, BRAND_FULL_WATERMARK, BRAND_HANDLE } from './components/BrandLogo';

const STORAGE_KEY = 'laboratorio_sincronia_v4';
const LEGACY_STORAGE_KEY = 'laboratorio_sincronia_v3';
const VIP_RECEIPT_KEY = 'laboratorio_vip_receipt_v2';
const CUSTOM_SCENARIOS_KEY = 'laboratorio_custom_scenarios_v1';
const THEME_KEY = 'laboratorio_theme_mode';
const TOUR_LAST_SEEN_DATE_KEY = 'coda_human_atlas_tour_last_seen_date_v1';

type NavSectionId = 'inicio' | 'resultado' | 'testes';
type ResultSubTab = 'mapa' | 'guia' | 'ia';
type TestsSubTab = 'mbti' | 'sessao';

interface SectionSlideMeta {
  id: NavSectionId;
  label: string;
  shortLabel: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}

const SECTION_SLIDES: SectionSlideMeta[] = [
  {
    id: 'inicio',
    label: 'Início · Vínculo & Perfis',
    shortLabel: 'Início',
    subtitle: 'Escolha o tipo de relação, os nomes e o jeito de cada pessoa',
    icon: Users,
  },
  {
    id: 'resultado',
    label: 'Resultado · Mapa, Guia e IA',
    shortLabel: 'Resultado',
    subtitle: 'Nota de sintonia, gráficos, guia prático, card Stories 9:16 e leitura com IA',
    icon: Compass,
  },
  {
    id: 'testes',
    label: 'Testes & Jogos',
    shortLabel: 'Testes & Jogos',
    subtitle: 'Descubra o jeito de pensar ou jogue as 20 situações em segredo',
    icon: BrainCircuit,
  },
];

function formatTimeHHMM(date: Date): string {
  return date.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function sanitizeLocalSocialClass(val: unknown): SocialClassKey {
  return typeof val === 'string' && val in CLASS_LABELS ? (val as SocialClassKey) : 'media';
}

function loadFromLocalStorage(): CoupleSyncState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return DEFAULT_COUPLE_STATE;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.partnerA && parsed.partnerB) {
      return {
        ...DEFAULT_COUPLE_STATE,
        ...parsed,
        relationshipType: sanitizeRelationshipType(parsed.relationshipType),
        premiumUnlocked: true,
        partnerA: {
          ...DEFAULT_COUPLE_STATE.partnerA,
          ...parsed.partnerA,
          socialClass: sanitizeLocalSocialClass(parsed.partnerA.socialClass),
          cids: Array.isArray(parsed.partnerA.cids)
            ? parsed.partnerA.cids.slice(0, MAX_CIDS_PER_PARTNER)
            : [],
        },
        partnerB: {
          ...DEFAULT_COUPLE_STATE.partnerB,
          ...parsed.partnerB,
          socialClass: sanitizeLocalSocialClass(parsed.partnerB.socialClass),
          cids: Array.isArray(parsed.partnerB.cids)
            ? parsed.partnerB.cids.slice(0, MAX_CIDS_PER_PARTNER)
            : [],
        },
      };
    }
  } catch {
    // Fallback cleanly to defaults
  }
  return DEFAULT_COUPLE_STATE;
}

function loadInitialNightMode(): boolean {
  try {
    return localStorage.getItem(THEME_KEY) === 'dark';
  } catch {
    return false; // Default: Warm Tinder Light Mode
  }
}

function getTodayLocalDateKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function shouldShowDailyTourToday(): boolean {
  try {
    return localStorage.getItem(TOUR_LAST_SEEN_DATE_KEY) !== getTodayLocalDateKey();
  } catch {
    return true;
  }
}

function markDailyTourSeenToday(): void {
  try {
    localStorage.setItem(TOUR_LAST_SEEN_DATE_KEY, getTodayLocalDateKey());
  } catch {
    // ignore storage errors
  }
}

function loadCustomScenariosFromLocalStorage(): CustomCoupleScenario[] {
  try {
    const raw = localStorage.getItem(CUSTOM_SCENARIOS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is CustomCoupleScenario =>
          Boolean(
            item &&
              typeof item.id === 'string' &&
              typeof item.title === 'string' &&
              typeof item.context === 'string' &&
              typeof item.optionA1 === 'string' &&
              typeof item.optionA2 === 'string' &&
              typeof item.optionB1 === 'string' &&
              typeof item.optionB2 === 'string'
          )
      )
      .slice(0, MAX_CUSTOM_SCENARIOS);
  } catch {
    return [];
  }
}

function detectInitialRoute(): {
  nav: NavSectionId;
  testsTab: TestsSubTab;
} {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('dinamica')) {
      return { nav: 'testes', testsTab: 'sessao' };
    }
    if (params.get('sala') || params.get('room')) {
      return { nav: 'testes', testsTab: 'mbti' };
    }
  } catch {
    // ignore
  }
  return { nav: 'inicio', testsTab: 'mbti' };
}

export default function App() {
  const initialRoute = useMemo(() => detectInitialRoute(), []);
  const [darkMode, setDarkMode] = useState<boolean>(() => loadInitialNightMode());
  const [savedState, setSavedState] = useState<CoupleSyncState>(() => loadFromLocalStorage());
  const [draftState, setDraftState] = useState<CoupleSyncState>(() => loadFromLocalStorage());
  const [isSaving, setIsSaving] = useState(false);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [snapshots, setSnapshots] = useState<SyncSnapshotItem[]>([]);
  const [customScenarios, setCustomScenarios] = useState<CustomCoupleScenario[]>(() =>
    loadCustomScenariosFromLocalStorage()
  );

  const [activeNav, setActiveNav] = useState<NavSectionId>(initialRoute.nav);
  const [resultTab, setResultTab] = useState<ResultSubTab>('mapa');
  const [testsTab, setTestsTab] = useState<TestsSubTab>(initialRoute.testsTab);
  const [slideDirection, setSlideDirection] = useState<number>(1);
  const headerRef = useRef<HTMLElement | null>(null);
  const [headerHeight, setHeaderHeight] = useState<number>(142);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [storiesModalOpen, setStoriesModalOpen] = useState(false);
  const [pixModalOpen, setPixModalOpen] = useState(false);
  const [pixTermsAccepted, setPixTermsAccepted] = useState(false);
  const [termsPageOpen, setTermsPageOpen] = useState(false);
  const [quickStartOpen, setQuickStartOpen] = useState(false);
  const [tourModalOpen, setTourModalOpen] = useState<boolean>(() => shouldShowDailyTourToday());
  const [tourIsDailyAutoOpen, setTourIsDailyAutoOpen] = useState<boolean>(tourModalOpen);
  const [tourFocusSection, setTourFocusSection] = useState<NavSectionId | null>(null);
  const [forceTogetherNonce, setForceTogetherNonce] = useState(0);

  const [storyBackdrop, setStoryBackdrop] = useState<string | null>(null);
  const [quickResolution, setQuickResolution] = useState<StoryResolution>('4K');
  const [quickDownloading, setQuickDownloading] = useState(false);

  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const handleCloseTour = useCallback(() => {
    markDailyTourSeenToday();
    setTourModalOpen(false);
    setTourIsDailyAutoOpen(false);
    setTourFocusSection(null);
  }, []);

  const handleOpenTourManually = useCallback(() => {
    setTourIsDailyAutoOpen(false);
    setTourModalOpen(true);
  }, []);

  // Re-check when returning to an already-open tab on a new calendar day
  useEffect(() => {
    const checkNewDayTour = () => {
      if (document.visibilityState !== 'visible') return;
      if (
        authModalOpen ||
        storiesModalOpen ||
        pixModalOpen ||
        termsPageOpen ||
        tourModalOpen ||
        quickStartOpen
      ) {
        return;
      }
      if (shouldShowDailyTourToday()) {
        setTourIsDailyAutoOpen(true);
        setTourModalOpen(true);
      }
    };
    document.addEventListener('visibilitychange', checkNewDayTour);
    window.addEventListener('focus', checkNewDayTour);
    return () => {
      document.removeEventListener('visibilitychange', checkNewDayTour);
      window.removeEventListener('focus', checkNewDayTour);
    };
  }, [authModalOpen, storiesModalOpen, pixModalOpen, termsPageOpen, tourModalOpen, quickStartOpen]);

  // Sync html.dark class and theme-color meta tag
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem(THEME_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', darkMode ? '#0B101B' : '#F5F7FB');
    }
  }, [darkMode]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 3200);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  // Subscribe to Firebase Auth & hydrate cloud profile when signed in
  useEffect(() => {
    const unsub = subscribeToAuth(async (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (currentUser && currentUser.emailVerified) {
        try {
          const [cloudProfile, cloudSnaps, cloudCustomScenarios] = await Promise.all([
            loadCloudCoupleProfile(currentUser.uid),
            listCloudSnapshots(currentUser.uid),
            listCloudCustomScenarios(currentUser.uid),
          ]);
          if (cloudProfile) {
            const effectiveProfile: CoupleSyncState = {
              ...cloudProfile,
              premiumUnlocked: true,
            };
            setSavedState(effectiveProfile);
            setDraftState(effectiveProfile);
            try {
              localStorage.setItem(STORAGE_KEY, JSON.stringify(effectiveProfile));
            } catch {
              // ignore storage quota errors
            }
          }
          if (cloudCustomScenarios.length > 0) {
            const bounded = cloudCustomScenarios.slice(0, MAX_CUSTOM_SCENARIOS);
            setCustomScenarios(bounded);
            try {
              localStorage.setItem(CUSTOM_SCENARIOS_KEY, JSON.stringify(bounded));
            } catch {
              // ignore storage quota errors
            }
          }
          setSnapshots(cloudSnaps);
        } catch (err) {
          console.error('Cloud sync load error:', err);
        }
      } else {
        setSnapshots([]);
      }
    });
    return unsub;
  }, []);

  const metaA = useMemo(() => getPartnerMeta(savedState.partnerA), [savedState.partnerA]);
  const metaB = useMemo(() => getPartnerMeta(savedState.partnerB), [savedState.partnerB]);
  const syncResult = useMemo(
    () =>
      computeCoupleSync(
        metaA,
        metaB,
        savedState.notes,
        sanitizeRelationshipType(savedState.relationshipType)
      ),
    [metaA, metaB, savedState.notes, savedState.relationshipType]
  );

  const glowMetaA = useMemo(() => getPartnerMeta(draftState.partnerA), [draftState.partnerA]);
  const glowMetaB = useMemo(() => getPartnerMeta(draftState.partnerB), [draftState.partnerB]);

  const hasUnsavedChanges = useMemo(() => {
    return (
      JSON.stringify({
        relationshipType: draftState.relationshipType,
        partnerA: draftState.partnerA,
        partnerB: draftState.partnerB,
        notes: draftState.notes,
      }) !==
      JSON.stringify({
        relationshipType: savedState.relationshipType,
        partnerA: savedState.partnerA,
        partnerB: savedState.partnerB,
        notes: savedState.notes,
      })
    );
  }, [draftState, savedState]);

  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const updateHeight = () => {
      setHeaderHeight(Math.ceil(el.getBoundingClientRect().height));
    };
    updateHeight();
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(updateHeight);
      observer.observe(el);
      return () => observer.disconnect();
    }
    window.addEventListener('resize', updateHeight);
    return () => window.removeEventListener('resize', updateHeight);
  }, []);

  const goToSection = useCallback(
    (targetId: NavSectionId) => {
      const currIdx = SECTION_SLIDES.findIndex((s) => s.id === activeNav);
      const nextIdx = SECTION_SLIDES.findIndex((s) => s.id === targetId);
      setSlideDirection(nextIdx >= currIdx ? 1 : -1);
      setActiveNav(targetId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activeNav]
  );

  const persistState = useCallback(
    async (nextState: CoupleSyncState, toastText: string) => {
      setIsSaving(true);
      setSavedState(nextState);
      setDraftState(nextState);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
      } catch {
        // ignore iframe restrictions
      }

      if (user && user.emailVerified) {
        try {
          const nextMetaA = getPartnerMeta(nextState.partnerA);
          const nextMetaB = getPartnerMeta(nextState.partnerB);
          const nextSync = computeCoupleSync(
            nextMetaA,
            nextMetaB,
            nextState.notes,
            sanitizeRelationshipType(nextState.relationshipType)
          );
          await saveCloudCoupleProfile(user.uid, nextState);
          await addCloudSnapshot(user.uid, nextState, nextSync.score, nextSync.archetype);
          const updatedSnaps = await listCloudSnapshots(user.uid);
          setSnapshots(updatedSnaps);
        } catch (err) {
          console.error('Firestore save error:', err);
        }
      }

      setIsSaving(false);
      showToast(toastText);
    },
    [user, showToast]
  );

  const handleSaveAndRefresh = async (goToResultAfter = false) => {
    const now = new Date();
    const hhmm = formatTimeHHMM(now);
    const safeRel = sanitizeRelationshipType(draftState.relationshipType);
    const relProfile = getRelationshipProfile(safeRel);
    const nextState: CoupleSyncState = {
      ...draftState,
      relationshipType: safeRel,
      partnerA: {
        ...draftState.partnerA,
        name: draftState.partnerA.name.trim() || 'Pessoa A',
        socialClass: sanitizeLocalSocialClass(draftState.partnerA.socialClass),
        cids: Array.isArray(draftState.partnerA.cids)
          ? Array.from(new Set(draftState.partnerA.cids)).slice(0, MAX_CIDS_PER_PARTNER)
          : [],
      },
      partnerB: {
        ...draftState.partnerB,
        name: draftState.partnerB.name.trim() || 'Pessoa B',
        socialClass: sanitizeLocalSocialClass(draftState.partnerB.socialClass),
        cids: Array.isArray(draftState.partnerB.cids)
          ? Array.from(new Set(draftState.partnerB.cids)).slice(0, MAX_CIDS_PER_PARTNER)
          : [],
      },
      lastSyncLabel: hhmm,
      lastSyncIso: now.toISOString(),
    };
    await persistState(
      nextState,
      `Resultado (${relProfile.shortLabel}) atualizado com sucesso!`
    );
    if (goToResultAfter) {
      setResultTab('mapa');
      goToSection('resultado');
    }
  };

  const handleQuickStartFinish = async (data: {
    relationshipType: CoupleSyncState['relationshipType'];
    nameA: string;
    mbtiA: string;
    socialClassA: SocialClassKey;
    cidsA: string[];
    nameB: string;
    mbtiB: string;
    socialClassB: SocialClassKey;
    cidsB: string[];
  }) => {
    const now = new Date();
    const hhmm = formatTimeHHMM(now);
    const safeRel = sanitizeRelationshipType(data.relationshipType);
    const relProfile = getRelationshipProfile(safeRel);
    const nextState: CoupleSyncState = {
      ...draftState,
      relationshipType: safeRel,
      partnerA: {
        ...draftState.partnerA,
        name: data.nameA,
        mbti: data.mbtiA,
        socialClass: sanitizeLocalSocialClass(data.socialClassA),
        cids: Array.from(new Set(data.cidsA)).slice(0, MAX_CIDS_PER_PARTNER),
      },
      partnerB: {
        ...draftState.partnerB,
        name: data.nameB,
        mbti: data.mbtiB,
        socialClass: sanitizeLocalSocialClass(data.socialClassB),
        cids: Array.from(new Set(data.cidsB)).slice(0, MAX_CIDS_PER_PARTNER),
      },
      lastSyncLabel: hhmm,
      lastSyncIso: now.toISOString(),
    };
    setQuickStartOpen(false);
    await persistState(
      nextState,
      `Tudo pronto! Veja a sintonia de ${data.nameA} & ${data.nameB} (${relProfile.shortLabel}).`
    );
    setResultTab('mapa');
    goToSection('resultado');
  };

  const handleQuickStartGoToTest = async (data: {
    relationshipType: CoupleSyncState['relationshipType'];
    nameA: string;
    socialClassA: SocialClassKey;
    cidsA: string[];
    nameB: string;
    socialClassB: SocialClassKey;
    cidsB: string[];
  }) => {
    const safeRel = sanitizeRelationshipType(data.relationshipType);
    setDraftState((prev) => ({
      ...prev,
      relationshipType: safeRel,
      partnerA: {
        ...prev.partnerA,
        name: data.nameA,
        socialClass: sanitizeLocalSocialClass(data.socialClassA),
        cids: Array.from(new Set(data.cidsA)).slice(0, MAX_CIDS_PER_PARTNER),
      },
      partnerB: {
        ...prev.partnerB,
        name: data.nameB,
        socialClass: sanitizeLocalSocialClass(data.socialClassB),
        cids: Array.from(new Set(data.cidsB)).slice(0, MAX_CIDS_PER_PARTNER),
      },
    }));
    setQuickStartOpen(false);
    setTestsTab('mbti');
    goToSection('testes');
    showToast('Nomes, vínculo, classe e CIDs salvos! Responda o teste para descobrir o estilo.');
  };

  const handleApplyMbtiFromTest = async (slot: 'A' | 'B', mbtiCode: string) => {
    const now = new Date();
    const hhmm = formatTimeHHMM(now);
    const partnerKey = slot === 'A' ? 'partnerA' : 'partnerB';
    const nextState: CoupleSyncState = {
      ...draftState,
      [partnerKey]: {
        ...draftState[partnerKey],
        mbti: mbtiCode,
      },
      lastSyncLabel: hhmm,
      lastSyncIso: now.toISOString(),
    };
    const partnerName = nextState[partnerKey].name || `Pessoa ${slot}`;
    await persistState(
      nextState,
      `Estilo ${mbtiCode} salvo em ${partnerName} e resultado recalculado!`
    );
    setResultTab('mapa');
    goToSection('resultado');
  };

  const handleApplyCoupleFromLiveTest = async (data: {
    nameA: string;
    mbtiA: string;
    nameB: string;
    mbtiB: string;
  }) => {
    const now = new Date();
    const hhmm = formatTimeHHMM(now);
    const nextState: CoupleSyncState = {
      ...draftState,
      partnerA: {
        ...draftState.partnerA,
        name: data.nameA.trim() || 'Pessoa A',
        mbti: data.mbtiA,
        socialClass: sanitizeLocalSocialClass(draftState.partnerA.socialClass),
        cids: Array.isArray(draftState.partnerA.cids)
          ? draftState.partnerA.cids.slice(0, MAX_CIDS_PER_PARTNER)
          : [],
      },
      partnerB: {
        ...draftState.partnerB,
        name: data.nameB.trim() || 'Pessoa B',
        mbti: data.mbtiB,
        socialClass: sanitizeLocalSocialClass(draftState.partnerB.socialClass),
        cids: Array.isArray(draftState.partnerB.cids)
          ? draftState.partnerB.cids.slice(0, MAX_CIDS_PER_PARTNER)
          : [],
      },
      lastSyncLabel: hhmm,
      lastSyncIso: now.toISOString(),
    };
    await persistState(
      nextState,
      `Resultado de ${data.nameA} (${data.mbtiA}) & ${data.nameB} (${data.mbtiB}) pronto!`
    );
    setResultTab('mapa');
    goToSection('resultado');
  };

  const handleResetDefaults = () => {
    const now = new Date();
    const resetState: CoupleSyncState = {
      ...DEFAULT_COUPLE_STATE,
      premiumUnlocked: savedState.premiumUnlocked,
      lastSyncLabel: formatTimeHHMM(now),
      lastSyncIso: now.toISOString(),
    };
    setDraftState(resetState);
    setSavedState(resetState);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(resetState));
    } catch {
      // ignore
    }
    showToast('Exemplo inicial restaurado e atualizado.');
  };

  const openPixModalFresh = useCallback(() => {
    setPixTermsAccepted(false);
    setPixModalOpen(true);
  }, []);

  const handleUnlockPremium = async () => {
    const updated: CoupleSyncState = { ...savedState, premiumUnlocked: true };
    setSavedState(updated);
    setDraftState((prev) => ({ ...prev, premiumUnlocked: true }));
    try {
      localStorage.setItem(VIP_RECEIPT_KEY, '1');
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
    if (user && user.emailVerified) {
      try {
        await unlockCloudPremium(user.uid, updated);
      } catch (err) {
        console.error('Cloud unlock error:', err);
      }
    }
    showToast('Área Premium desbloqueada: Guia Completo, Stories 9:16 e Teste Juntos Ao Vivo!');
  };

  const handleSignInGoogle = async () => {
    try {
      const signedIn = await signInWithGoogle();
      showToast(`Conectado como ${signedIn.displayName || 'sua conta Google'}!`);
    } catch {
      showToast('Login cancelado ou bloqueado pelo navegador.');
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    showToast('Sessão encerrada. Seus dados continuam salvos neste aparelho.');
  };

  const handleQuickDownload = async () => {
    if (!savedState.premiumUnlocked) {
      openPixModalFresh();
      return;
    }
    try {
      setQuickDownloading(true);
      await downloadStoryPng({
        metaA,
        metaB,
        sync: syncResult,
        resolution: quickResolution,
        backdropImageUrl: storyBackdrop,
      });
      showToast(`Imagem para Stories (${quickResolution}) baixada!`);
    } catch {
      showToast('Não foi possível gerar o PNG agora.');
    } finally {
      setQuickDownloading(false);
    }
  };

  const handleSaveCustomScenario = useCallback(
    async (scenario: CustomCoupleScenario) => {
      if (!savedState.premiumUnlocked) {
        openPixModalFresh();
        return;
      }
      const isEditing = customScenarios.some((s) => s.id === scenario.id);
      if (!isEditing && customScenarios.length >= MAX_CUSTOM_SCENARIOS) {
        showToast(`Limite máximo de ${MAX_CUSTOM_SCENARIOS} situações personalizadas atingido.`);
        return;
      }
      const nextList = isEditing
        ? customScenarios.map((s) => (s.id === scenario.id ? scenario : s))
        : [...customScenarios, scenario];
      setCustomScenarios(nextList);
      try {
        localStorage.setItem(CUSTOM_SCENARIOS_KEY, JSON.stringify(nextList));
      } catch {
        // ignore storage restrictions
      }
      if (user && user.emailVerified) {
        try {
          await saveCloudCustomScenario(user.uid, scenario);
        } catch (err) {
          console.error('Cloud custom scenario save error:', err);
        }
      }
      showToast(
        isEditing
          ? 'Situação personalizada atualizada!'
          : `Situação criada (${nextList.length}/${MAX_CUSTOM_SCENARIOS})!`
      );
    },
    [savedState.premiumUnlocked, customScenarios, user, showToast, openPixModalFresh]
  );

  const handleDeleteCustomScenario = useCallback(
    async (scenarioId: string) => {
      const nextList = customScenarios.filter((s) => s.id !== scenarioId);
      setCustomScenarios(nextList);
      try {
        localStorage.setItem(CUSTOM_SCENARIOS_KEY, JSON.stringify(nextList));
      } catch {
        // ignore storage restrictions
      }
      if (user && user.emailVerified) {
        try {
          await deleteCloudCustomScenario(user.uid, scenarioId);
        } catch (err) {
          console.error('Cloud custom scenario delete error:', err);
        }
      }
      showToast('Situação personalizada removida.');
    },
    [customScenarios, user, showToast]
  );

  const handleOpenTermsFromPix = () => {
    setPixModalOpen(false);
    setTermsPageOpen(true);
  };

  const handleReturnFromTermsToPix = () => {
    setTermsPageOpen(false);
    setPixModalOpen(true);
  };

  const handleAcceptTermsAndReturnToPix = () => {
    setPixTermsAccepted(true);
    setTermsPageOpen(false);
    setPixModalOpen(true);
  };

  // Inline "Compartilhar seus resultados" block (grouped inside Section 3 "Área Premium")
  const renderInlineStoriesSection = () => {
    return (
      <section
        id="stories"
        className="bento-glass rounded-[24px] sm:rounded-[32px] p-4 sm:p-8 space-y-5 sm:space-y-6 relative overflow-hidden"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl premium-rose-gold-icon flex items-center justify-center shrink-0">
              <Crown className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <span className="mono-label text-[var(--title-gold)]">
                Recurso Premium · Formato Vertical 9:16 (7 Tags)
              </span>
              <h2 className="font-display text-xl sm:text-3xl font-extrabold text-[var(--ink)] tracking-tight">
                Compartilhar seus resultados
              </h2>
            </div>
          </div>

          <MotionButton
            type="button"
            onClick={() => setStoriesModalOpen(true)}
            className="min-h-[44px] px-4 sm:px-5 py-2.5 rounded-full surface-soft hover:bg-[var(--surface-hover)] text-xs sm:text-sm font-bold text-[var(--ink)] inline-flex items-center gap-2 cursor-pointer self-start sm:self-auto"
          >
            <Share2 className="w-4 h-4 text-[var(--accent)]" />
            <span>Abrir Estúdio 9:16 em Tela Cheia</span>
          </MotionButton>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-7 items-center">
          <div className="lg:col-span-6 space-y-4 sm:space-y-5">
            <CoupleIllustration scene="stories" className="w-full h-20" />

            <p className="text-sm sm:text-[15px] text-[var(--ink-secondary)] leading-relaxed">
              Card 9:16 com os primeiros nomes de{' '}
              <strong className="text-[var(--ink)]">{metaA.config.name}</strong> &amp;{' '}
              <strong className="text-[var(--ink)]">{metaB.config.name}</strong> no vínculo{' '}
              <strong className="text-[var(--ink)]">{syncResult.relationship.label}</strong>, arquétipo{' '}
              <strong className="text-[var(--ink)]">{syncResult.archetype}</strong>, porcentagem de
              sincronia, mini gráfico Radar SVG, 7 tags rápidas e marca d&apos;água{' '}
              <span className="font-mono-tabular">{BRAND_FULL_WATERMARK}</span>.
            </p>

            <div className="inline-flex items-center gap-1 p-1 rounded-full surface-soft">
              {(['1K', '2K', '4K'] as const).map((res) => (
                <button
                  key={res}
                  type="button"
                  onClick={() => setQuickResolution(res)}
                  className={`min-h-[38px] px-4 py-1.5 rounded-full text-xs font-mono-tabular font-bold transition-colors cursor-pointer ${
                    quickResolution === res
                      ? 'tinder-gradient text-white shadow-sm'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                  }`}
                >
                  {res}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <MotionButton
                type="button"
                onClick={handleQuickDownload}
                disabled={quickDownloading}
                className="w-full sm:w-auto min-h-[48px] px-5 sm:px-6 py-3 rounded-full tinder-gradient text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-[#2563EB]/25 cursor-pointer disabled:opacity-60"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>
                  {quickDownloading
                    ? 'Gerando PNG...'
                    : `Baixar Imagem para Stories (PNG ${quickResolution})`}
                </span>
              </MotionButton>
            </div>
          </div>

          <div className="lg:col-span-6">
            <StoriesCardPreview
              metaA={metaA}
              metaB={metaB}
              sync={syncResult}
              backdropImageUrl={storyBackdrop}
            />
          </div>
        </div>
      </section>
    );
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] relative overflow-x-clip">
      {/* FIXED TOP HEADER, TITLE & NAV — Always stays pinned on top overlapping content on all devices and zoom levels */}
      <header
        ref={headerRef}
        className="fixed top-0 left-0 right-0 z-40 w-full border-b border-[var(--border-subtle)] bg-[var(--surface-elevated)] backdrop-blur-xl shadow-sm"
      >
        {/* Top Brand + Theme + Auth Row */}
        <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 py-2 sm:py-2.5 flex items-center justify-between gap-2 sm:gap-3">
          <a
            href="#inicio"
            onClick={(e) => {
              e.preventDefault();
              goToSection('inicio');
            }}
            className="group inline-flex items-center gap-2.5 sm:gap-3.5 min-w-0 flex-1"
            aria-label="Coda Human Atlas — Voltar ao início"
          >
            <span className="w-11 h-11 sm:w-12 sm:h-12 rounded-[14px] sm:rounded-[16px] atlas-crest-shell flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-[1.04]">
              <BrandEmblemSvg
                idPrefix="header-atlas"
                className="w-10 h-10 sm:w-11 sm:h-11"
              />
            </span>
            <div className="min-w-0">
              <span className="font-display text-[16px] sm:text-[22px] lg:text-[28px] font-extrabold tracking-[-0.03em] bg-gradient-to-r from-[#1D4ED8] via-[#4F46E5] to-[#0D9488] dark:from-[#60A5FA] dark:via-[#818CF8] dark:to-[#2DD4BF] bg-clip-text text-transparent block truncate leading-tight">
                Coda Human Atlas
              </span>
              <span className="text-[9.5px] sm:text-[10.5px] font-mono-tabular tracking-[0.04em] text-[var(--ink-muted)] block truncate mt-0.5">
                Mapa de Relações · {syncResult.relationship.shortLabel} · {BRAND_HANDLE}
              </span>
            </div>
          </a>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <MotionButton
              type="button"
              onClick={handleOpenTourManually}
              aria-label="Abrir guia visual rápido"
              title="Como usar o site"
              className="min-h-[36px] min-w-[36px] sm:min-h-[38px] sm:px-3.5 rounded-full surface-soft hover:bg-[var(--surface-hover)] text-xs font-bold text-[var(--ink)] flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <Compass className="w-4 h-4 text-[var(--title-rose)] shrink-0" />
              <span className="hidden md:inline">Como usar</span>
            </MotionButton>

            <MotionButton
              type="button"
              onClick={() => setDarkMode((v) => !v)}
              aria-label={darkMode ? 'Ativar Modo Claro' : 'Ativar Modo Noturno'}
              title={darkMode ? 'Ativar Modo Claro' : 'Ativar Modo Noturno'}
              className="min-h-[36px] min-w-[36px] sm:min-h-[38px] sm:px-3.5 rounded-full surface-soft hover:bg-[var(--surface-hover)] text-xs font-bold text-[var(--ink)] flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              {darkMode ? (
                <Sun className="w-4 h-4 text-amber-400 shrink-0" />
              ) : (
                <Moon className="w-4 h-4 text-[#2563EB] shrink-0" />
              )}
              <span className="hidden md:inline">
                {darkMode ? 'Modo Claro' : 'Modo Noturno'}
              </span>
            </MotionButton>

            <MotionButton
              type="button"
              onClick={() => setAuthModalOpen(true)}
              disabled={!authReady}
              className="min-h-[36px] sm:min-h-[38px] px-3 sm:px-4 py-1.5 rounded-full tinder-gradient text-xs font-bold text-white inline-flex items-center gap-1.5 shadow-sm whitespace-nowrap shrink-0 cursor-pointer"
            >
              {user ? (
                <>
                  <UserCheck className="w-3.5 h-3.5 shrink-0" />
                  <span className="max-w-[78px] sm:max-w-[90px] truncate">
                    {user.displayName?.split(' ')[0] || 'Minha Conta'}
                  </span>
                </>
              ) : (
                <>
                  <LogIn className="w-3.5 h-3.5 shrink-0" />
                  <span>Entrar</span>
                </>
              )}
            </MotionButton>
          </div>
        </div>

        {/* Simplified 3-Destination Navigation Bar */}
        <nav
          aria-label="Menu principal"
          className="border-t border-[var(--border-subtle)] w-full"
        >
          <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 py-1.5 sm:py-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              {SECTION_SLIDES.map((s) => {
                const Icon = s.icon;
                const isActive = activeNav === s.id;
                const isTourHighlighted = tourModalOpen && tourFocusSection === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    data-tour-nav={s.id}
                    onClick={() => goToSection(s.id)}
                    className={`min-h-[36px] sm:min-h-[38px] px-3.5 sm:px-4 py-1.5 rounded-full text-xs sm:text-[13px] font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                      isTourHighlighted
                        ? 'tinder-gradient text-white ring-4 ring-[#2563EB]/35 dark:ring-[#38BDF8]/40 shadow-md scale-[1.03] relative z-10'
                        : isActive
                          ? 'tinder-gradient text-white shadow-sm'
                          : 'surface-soft text-[var(--ink-secondary)] hover:text-[var(--ink)] hover:bg-[var(--surface-hover)]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                    <span>{s.shortLabel}</span>
                    {s.id === 'resultado' && (
                      <span
                        className={`text-[10.5px] font-mono-tabular font-extrabold ${
                          isActive || isTourHighlighted ? 'text-white/90' : 'text-[var(--accent)]'
                        }`}
                      >
                        {syncResult.score}%
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <MotionButton
              type="button"
              onClick={() => {
                setTestsTab('mbti');
                setForceTogetherNonce((n) => n + 1);
                goToSection('testes');
              }}
              className="min-h-[34px] sm:min-h-[38px] px-3 sm:px-4 py-1.5 rounded-full surface-soft hover:bg-[var(--surface-hover)] border border-[var(--border-strong)] text-[var(--ink)] text-[11.5px] sm:text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BrainCircuit className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
              <span>Fazer Teste Juntos</span>
            </MotionButton>
          </div>
        </nav>
      </header>

      {/* Dynamic spacer matching fixed header height */}
      <div aria-hidden="true" style={{ height: headerHeight }} />

      {/* FULL-WIDTH STUDIO SHELL (NO SIDEBARS) */}
      <div
        className="w-full transition-all duration-700"
        style={{
          backgroundImage: darkMode
            ? `
              radial-gradient(circle at top right, rgba(56, 189, 248, 0.1) 0%, transparent 42%),
              radial-gradient(circle at 12% 18%, ${glowMetaA.palette.glowRgba} 0%, transparent 38%),
              radial-gradient(circle at 86% 68%, ${glowMetaB.palette.glowRgba} 0%, transparent 42%)
            `
            : `
              radial-gradient(circle at top right, rgba(37, 99, 235, 0.08) 0%, transparent 45%),
              radial-gradient(circle at 10% 22%, rgba(13, 148, 136, 0.07) 0%, transparent 42%),
              radial-gradient(circle at 85% 75%, ${glowMetaB.palette.primary}12 0%, transparent 45%)
            `,
        }}
      >
        <main className="relative max-w-6xl mx-auto min-w-0 px-3 sm:px-6 lg:px-8 pt-4 pb-12 sm:py-6 lg:py-8 space-y-6 sm:space-y-8">
          {/* SECTION DECK CONTENT */}
          <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeNav}
                initial={{ opacity: 0, x: slideDirection * 36 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: slideDirection * -36 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-8"
              >
                {activeNav === 'inicio' && (
                  <>
                    {/* Friendly 3-Step Quick Start Banner for Everyday Users */}
                    <section className="bento-glass rounded-[28px] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border border-[var(--border-strong)]">
                      <div className="space-y-2 max-w-2xl">
                        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent)]">
                          <Wand2 className="w-3.5 h-3.5" />
                          <span>Primeira vez aqui? Comece do jeito mais fácil</span>
                        </div>
                        <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[var(--ink)] tracking-tight leading-snug">
                          Descubra como vocês dois funcionam juntos em 4 passos rápidos
                        </h1>
                        <p className="text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed">
                          Escolha o tipo de relação, informe os dois nomes, o jeito de cada pessoa, a classe social e até 8 CIDs-11 — ou faça o teste grátis se ainda não souber.
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        <MotionButton
                          type="button"
                          onClick={() => setQuickStartOpen(true)}
                          className="min-h-[46px] px-5 py-2.5 rounded-full tinder-gradient text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-lg shadow-[#2563EB]/25 cursor-pointer"
                        >
                          <Wand2 className="w-4 h-4 shrink-0" />
                          <span>Começar em 4 passos rápidos</span>
                        </MotionButton>

                        <button
                          type="button"
                          onClick={() => {
                            setResultTab('mapa');
                            goToSection('resultado');
                          }}
                          className="min-h-[46px] px-4 py-2.5 rounded-full surface-soft hover:bg-[var(--surface-hover)] border border-[var(--border-subtle)] text-xs sm:text-sm font-bold text-[var(--ink)] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <span>Ver resultado ({syncResult.score}%)</span>
                          <ArrowRight className="w-4 h-4 text-[var(--accent)]" />
                        </button>
                      </div>
                    </section>

                    <ProfileStudio
                      draftState={draftState}
                      onChangeDraft={setDraftState}
                      onSaveAndRefresh={() => handleSaveAndRefresh(true)}
                      onResetDefaults={handleResetDefaults}
                      onOpenMbtiTest={() => {
                        setTestsTab('mbti');
                        goToSection('testes');
                      }}
                      isSaving={isSaving}
                      hasUnsavedChanges={hasUnsavedChanges}
                      isCloudSignedIn={Boolean(user && user.emailVerified)}
                      lastSyncLabel={savedState.lastSyncLabel}
                    />

                    {user && snapshots.length > 0 && (
                      <section className="bento-glass rounded-[32px] p-6 space-y-4">
                        <div className="flex items-center gap-2.5">
                          <History className="w-4 h-4 text-[var(--title-rose)]" />
                          <h3 className="card-title-mono text-base text-[var(--title-rose)]">
                            Histórico salvo na sua conta
                          </h3>
                        </div>
                        <HorizontalDragRail
                          ariaLabel="Histórico salvo na sua conta"
                          hintText="Deslize para rever análises salvas na sua conta"
                        >
                          {snapshots.map((snap) => {
                            const snapRel = getRelationshipProfile(snap.relationshipType);
                            return (
                              <button
                                key={snap.id}
                                type="button"
                                onClick={() => {
                                  setDraftState((prev) => ({
                                    ...prev,
                                    relationshipType: snapRel.key,
                                    partnerA: { ...prev.partnerA, name: snap.nameA, mbti: snap.mbtiA },
                                    partnerB: { ...prev.partnerB, name: snap.nameB, mbti: snap.mbtiB },
                                  }));
                                  showToast(
                                    `Combinação (${snapRel.shortLabel}) carregada. Toque em Salvar e ver resultado.`
                                  );
                                }}
                                className="w-[248px] shrink-0 text-left p-4 rounded-2xl surface-soft hover:bg-[var(--surface-hover)] transition-colors cursor-pointer space-y-1"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-mono-tabular text-[var(--ink)] font-bold">
                                    {snap.mbtiA} × {snap.mbtiB}
                                  </span>
                                  <span className="text-xs font-mono-tabular text-[var(--title-rose)] font-bold">
                                    {snap.syncScore}%
                                  </span>
                                </div>
                                <div className="text-sm font-bold text-[var(--ink)] truncate">
                                  {snap.archetype}
                                </div>
                                <div className="text-xs text-[var(--ink-muted)] truncate">
                                  {snap.nameA} × {snap.nameB} · {snapRel.shortLabel}
                                </div>
                              </button>
                            );
                          })}
                        </HorizontalDragRail>
                      </section>
                    )}
                  </>
                )}

                {activeNav === 'resultado' && (
                  <div className="space-y-6">
                    {/* Unified Result Sub-Navigation */}
                    <div className="bento-glass rounded-[22px] p-2 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Abas do resultado">
                        {[
                          { id: 'mapa' as const, label: 'Mapa & Nota', icon: Compass },
                          { id: 'guia' as const, label: 'Guia Prático & Stories', icon: Crown },
                          { id: 'ia' as const, label: 'Leitura com IA', icon: Sparkles },
                        ].map((tab) => {
                          const TabIcon = tab.icon;
                          const active = resultTab === tab.id;
                          return (
                            <button
                              key={tab.id}
                              type="button"
                              role="tab"
                              aria-selected={active}
                              onClick={() => setResultTab(tab.id)}
                              className={`min-h-[40px] px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all cursor-pointer ${
                                active
                                  ? 'tinder-gradient text-white shadow-sm'
                                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink)] hover:bg-[var(--surface-hover)]'
                              }`}
                            >
                              <TabIcon className="w-4 h-4 shrink-0" />
                              <span>{tab.label}</span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="px-3 text-xs font-semibold text-[var(--ink-muted)] hidden md:block">
                        {metaA.config.name} × {metaB.config.name} · {syncResult.relationship.shortLabel}
                      </div>
                    </div>

                    {resultTab === 'mapa' && (
                      <CoupleCharts
                        metaA={metaA}
                        metaB={metaB}
                        sync={syncResult}
                        onOpenStoriesModal={() => setStoriesModalOpen(true)}
                      />
                    )}

                    {resultTab === 'guia' && (
                      <PremiumSuite
                        state={savedState}
                        metaA={metaA}
                        metaB={metaB}
                        sync={syncResult}
                        customScenarios={customScenarios}
                        storiesContent={renderInlineStoriesSection()}
                        onSaveCustomScenario={handleSaveCustomScenario}
                        onDeleteCustomScenario={handleDeleteCustomScenario}
                        onOpenPixModal={openPixModalFresh}
                        onToast={showToast}
                      />
                    )}

                    {resultTab === 'ia' && (
                      <GeminiLabPanel
                        state={savedState}
                        metaA={metaA}
                        metaB={metaB}
                        sync={syncResult}
                        onApplyPhotoToStories={(dataUrl) => {
                          setStoryBackdrop(dataUrl);
                          setStoriesModalOpen(true);
                          showToast('Foto aplicada ao Card 9:16!');
                        }}
                        onToast={showToast}
                      />
                    )}
                  </div>
                )}

                {activeNav === 'testes' && (
                  <div className="space-y-6">
                    {/* Unified Tests & Games Sub-Navigation */}
                    <div className="bento-glass rounded-[22px] p-2 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Abas de testes e jogos">
                        {[
                          { id: 'mbti' as const, label: 'Descobrir Jeito de Pensar', icon: BrainCircuit },
                          { id: 'sessao' as const, label: 'Jogo das 20 Situações (A & B)', icon: HeartHandshake },
                        ].map((tab) => {
                          const TabIcon = tab.icon;
                          const active = testsTab === tab.id;
                          return (
                            <button
                              key={tab.id}
                              type="button"
                              role="tab"
                              aria-selected={active}
                              onClick={() => setTestsTab(tab.id)}
                              className={`min-h-[40px] px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all cursor-pointer ${
                                active
                                  ? 'tinder-gradient text-white shadow-sm'
                                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink)] hover:bg-[var(--surface-hover)]'
                              }`}
                            >
                              <TabIcon className="w-4 h-4 shrink-0" />
                              <span>{tab.label}</span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="px-3 text-xs font-semibold text-[var(--ink-muted)] hidden md:block">
                        Individual grátis ou juntos no celular
                      </div>
                    </div>

                    {testsTab === 'mbti' && (
                      <MbtiTestSection
                        partnerAName={draftState.partnerA.name}
                        partnerBName={draftState.partnerB.name}
                        premiumUnlocked={savedState.premiumUnlocked}
                        forceTogetherNonce={forceTogetherNonce}
                        onOpenPixModal={openPixModalFresh}
                        onApplyMbtiToPartner={handleApplyMbtiFromTest}
                        onApplyCoupleFromLiveTest={handleApplyCoupleFromLiveTest}
                        onToast={showToast}
                      />
                    )}

                    {testsTab === 'sessao' && (
                      <CoupleCidMbtiSession
                        metaA={glowMetaA}
                        metaB={glowMetaB}
                        onToast={showToast}
                      />
                    )}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

          {/* Standard Website Footer (Cleanly adapted for Mobile & Desktop) */}
          <footer className="pt-8 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-[var(--ink-muted)]">
            <span className="inline-flex items-center gap-2 font-medium">
              <span className="w-6 h-6 rounded-lg atlas-crest-shell inline-flex items-center justify-center shrink-0">
                <BrandEmblemSvg idPrefix="footer-atlas" className="w-4 h-4" />
              </span>
              {BRAND_FULL_WATERMARK}
            </span>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={handleOpenTourManually}
                className="text-xs sm:text-sm font-semibold text-[var(--ink-secondary)] hover:text-[var(--title-rose)] transition-colors cursor-pointer"
              >
                Tour guiado
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setStoriesModalOpen(true)}
                className="text-xs sm:text-sm font-semibold text-[var(--ink-secondary)] hover:text-[var(--title-rose)] transition-colors cursor-pointer"
              >
                Compartilhar seus resultados (9:16)
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setTermsPageOpen(true)}
                className="text-xs sm:text-sm font-semibold text-[var(--ink-secondary)] hover:text-[var(--title-rose)] underline underline-offset-4 transition-colors cursor-pointer"
              >
                Termos de Uso &amp; Avisos
              </button>
            </div>
          </footer>
        </main>
      </div>

      {/* CENTERED BLURRED AUTH MODAL */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        user={user}
        authReady={authReady}
        onSignInGoogle={handleSignInGoogle}
        onSignOut={handleSignOut}
        onContinueLocal={() =>
          showToast('Modo local ativo! Suas alterações ficam salvas neste aparelho.')
        }
      />

      {/* STORIES MODAL ("Compartilhar seus resultados") */}
      <StoriesCardModal
        isOpen={storiesModalOpen}
        onClose={() => setStoriesModalOpen(false)}
        metaA={metaA}
        metaB={metaB}
        sync={syncResult}
        premiumUnlocked={savedState.premiumUnlocked}
        onOpenPixModal={openPixModalFresh}
        backdropImageUrl={storyBackdrop}
        onBackdropChange={setStoryBackdrop}
        onToast={showToast}
      />

      {/* PIX MODAL (WITH MANDATORY TERMS CHECKBOX GATE & USER PIX KEY) */}
      <PixModal
        isOpen={pixModalOpen}
        onClose={() => setPixModalOpen(false)}
        coupleLabel={`${metaA.config.name} (${metaA.mbti.code}) + ${metaB.config.name} (${metaB.mbti.code})`}
        initialAcceptedTerms={pixTermsAccepted}
        onUnlockSuccess={handleUnlockPremium}
        onOpenTerms={handleOpenTermsFromPix}
        onToast={showToast}
      />

      {/* HIDDEN TERMS & DISCLAIMERS PAGE (NOT IN MENU) */}
      <TermsPageModal
        isOpen={termsPageOpen}
        onClose={() => setTermsPageOpen(false)}
        onReturnToPix={handleReturnFromTermsToPix}
        onAcceptAndReturnToPix={handleAcceptTermsAndReturnToPix}
      />

      {/* 3-STEP QUICK START GUIDED WIZARD */}
      <QuickStartWizard
        isOpen={quickStartOpen}
        initialState={draftState}
        onClose={() => setQuickStartOpen(false)}
        onFinishAndViewResult={handleQuickStartFinish}
        onFinishAndStartTest={handleQuickStartGoToTest}
      />

      {/* OPTIONAL DAILY VISUAL SPOTLIGHT GUIDED TOUR */}
      <GuidedTourModal
        isOpen={tourModalOpen}
        onClose={handleCloseTour}
        activeSection={activeNav}
        onNavigateSection={goToSection}
        onHighlightSectionChange={setTourFocusSection}
        isDailyAutoOpen={tourIsDailyAutoOpen}
      />

      {/* ANIMATED TOAST FEEDBACK */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            role="status"
            aria-live="polite"
            className="fixed bottom-6 right-4 sm:right-6 z-50 max-w-sm px-4 py-3 rounded-2xl bento-glass-elevated text-[var(--ink)] text-sm font-semibold flex items-center gap-2.5"
          >
            <CheckCircle2 className="w-4 h-4 text-[var(--accent)] shrink-0" />
            <span>{toastMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
