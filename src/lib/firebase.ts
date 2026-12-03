import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  updateDoc,
  addDoc,
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  deleteDoc,
  serverTimestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  type CoupleSyncState,
  type SocialClassKey,
  type CustomCoupleScenario,
  type RelationshipTypeKey,
  MAX_CUSTOM_SCENARIOS,
  MBTI_DB,
  sanitizeRelationshipType,
} from '../data/mbtiData';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

const VALID_MBTI_SET = new Set(MBTI_DB.map((m) => m.code));
const VALID_CLASS_SET = new Set<SocialClassKey>([
  'baixa',
  'media_baixa',
  'media',
  'media_alta',
  'alta',
]);

function sanitizeName(val: string, fallback: string): string {
  const trimmed = (val || '').trim().slice(0, 60);
  return trimmed.length >= 1 ? trimmed : fallback;
}

function sanitizeMbti(code: string, fallback: string): string {
  return VALID_MBTI_SET.has(code) ? code : fallback;
}

function sanitizeSocialClass(cls: string): SocialClassKey {
  return VALID_CLASS_SET.has(cls as SocialClassKey) ? (cls as SocialClassKey) : 'media';
}

function sanitizeCids(cids: string[]): string[] {
  return Array.from(
    new Set(
      (Array.isArray(cids) ? cids : []).filter(
        (c) => typeof c === 'string' && c.length >= 2 && c.length <= 12
      )
    )
  ).slice(0, 8);
}

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export function subscribeToAuth(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

export async function loadCloudCoupleProfile(userId: string): Promise<CoupleSyncState | null> {
  const path = `users/${userId}/profiles/current`;
  try {
    const snap = await getDoc(doc(db, 'users', userId, 'profiles', 'current'));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      relationshipType: sanitizeRelationshipType(data.relationshipType),
      partnerA: {
        name: sanitizeName(data.nameA, 'Lucas'),
        mbti: sanitizeMbti(data.mbtiA, 'ENTP'),
        socialClass: sanitizeSocialClass(data.socialClassA),
        cids: sanitizeCids(data.cidsA),
      },
      partnerB: {
        name: sanitizeName(data.nameB, 'Marina'),
        mbti: sanitizeMbti(data.mbtiB, 'INTP'),
        socialClass: sanitizeSocialClass(data.socialClassB),
        cids: sanitizeCids(data.cidsB),
      },
      notes: typeof data.notes === 'string' ? data.notes.slice(0, 1000) : '',
      humanLensActive: typeof data.humanLensActive === 'boolean' ? data.humanLensActive : true,
      premiumUnlocked: Boolean(data.premiumUnlocked),
      lastSyncLabel: typeof data.lastSyncLabel === 'string' ? data.lastSyncLabel.slice(0, 32) : '',
      lastSyncIso: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveCloudCoupleProfile(
  userId: string,
  state: CoupleSyncState
): Promise<void> {
  const path = `users/${userId}/profiles/current`;
  const ref = doc(db, 'users', userId, 'profiles', 'current');
  const commonFields = {
    relationshipType: sanitizeRelationshipType(state.relationshipType),
    nameA: sanitizeName(state.partnerA.name, 'Pessoa A'),
    nameB: sanitizeName(state.partnerB.name, 'Pessoa B'),
    mbtiA: sanitizeMbti(state.partnerA.mbti, 'ENTP'),
    mbtiB: sanitizeMbti(state.partnerB.mbti, 'INTP'),
    socialClassA: sanitizeSocialClass(state.partnerA.socialClass),
    socialClassB: sanitizeSocialClass(state.partnerB.socialClass),
    cidsA: sanitizeCids(state.partnerA.cids),
    cidsB: sanitizeCids(state.partnerB.cids),
    notes: (state.notes || '').slice(0, 1000),
    humanLensActive: Boolean(state.humanLensActive),
    lastSyncLabel: (state.lastSyncLabel || '').slice(0, 32),
    updatedAt: serverTimestamp(),
  };

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, commonFields);
    } else {
      await setDoc(ref, {
        ownerId: userId,
        ...commonFields,
        premiumUnlocked: Boolean(state.premiumUnlocked),
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function unlockCloudPremium(userId: string, state: CoupleSyncState): Promise<void> {
  const path = `users/${userId}/profiles/current`;
  const ref = doc(db, 'users', userId, 'profiles', 'current');
  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        premiumUnlocked: true,
        updatedAt: serverTimestamp(),
      });
    } else {
      await saveCloudCoupleProfile(userId, { ...state, premiumUnlocked: true });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function lockCloudPremium(userId: string): Promise<void> {
  const path = `users/${userId}/profiles/current`;
  const ref = doc(db, 'users', userId, 'profiles', 'current');
  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        premiumUnlocked: false,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export interface SyncSnapshotItem {
  id: string;
  relationshipType?: RelationshipTypeKey;
  nameA: string;
  nameB: string;
  mbtiA: string;
  mbtiB: string;
  syncScore: number;
  archetype: string;
}

export async function addCloudSnapshot(
  userId: string,
  state: CoupleSyncState,
  syncScore: number,
  archetype: string
): Promise<void> {
  const path = `users/${userId}/snapshots`;
  try {
    await addDoc(collection(db, 'users', userId, 'snapshots'), {
      ownerId: userId,
      relationshipType: sanitizeRelationshipType(state.relationshipType),
      nameA: sanitizeName(state.partnerA.name, 'Pessoa A'),
      nameB: sanitizeName(state.partnerB.name, 'Pessoa B'),
      mbtiA: sanitizeMbti(state.partnerA.mbti, 'ENTP'),
      mbtiB: sanitizeMbti(state.partnerB.mbti, 'INTP'),
      syncScore: Math.max(0, Math.min(100, Math.round(syncScore))),
      archetype: (archetype || 'Sincronia').slice(0, 100),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listCloudSnapshots(userId: string): Promise<SyncSnapshotItem[]> {
  const path = `users/${userId}/snapshots`;
  try {
    const q = query(
      collection(db, 'users', userId, 'snapshots'),
      where('ownerId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(6)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        relationshipType: sanitizeRelationshipType(data.relationshipType),
        nameA: String(data.nameA || ''),
        nameB: String(data.nameB || ''),
        mbtiA: String(data.mbtiA || ''),
        mbtiB: String(data.mbtiB || ''),
        syncScore: Number(data.syncScore || 0),
        archetype: String(data.archetype || ''),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

function sanitizeScenarioId(id: string): string {
  const cleaned = (id || '').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64);
  return cleaned.length >= 1 ? cleaned : `sc_${Date.now()}`;
}

function sanitizeScenarioText(val: string, fallback: string, maxLen: number): string {
  const trimmed = (val || '').trim().slice(0, maxLen);
  return trimmed.length >= 1 ? trimmed : fallback.slice(0, maxLen);
}

export async function listCloudCustomScenarios(
  userId: string
): Promise<CustomCoupleScenario[]> {
  const path = `users/${userId}/customScenarios`;
  try {
    const q = query(
      collection(db, 'users', userId, 'customScenarios'),
      where('ownerId', '==', userId),
      orderBy('createdAt', 'asc'),
      limit(MAX_CUSTOM_SCENARIOS)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title || '').slice(0, 90),
        context: String(data.context || '').slice(0, 240),
        optionA1: String(data.optionA1 || '').slice(0, 180),
        optionA2: String(data.optionA2 || '').slice(0, 180),
        optionB1: String(data.optionB1 || '').slice(0, 180),
        optionB2: String(data.optionB2 || '').slice(0, 180),
        humanNote: String(data.humanNote || '').slice(0, 360),
        bridge: String(data.bridge || '').slice(0, 240),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveCloudCustomScenario(
  userId: string,
  scenario: CustomCoupleScenario
): Promise<void> {
  const safeId = sanitizeScenarioId(scenario.id);
  const path = `users/${userId}/customScenarios/${safeId}`;
  const ref = doc(db, 'users', userId, 'customScenarios', safeId);
  const fields = {
    title: sanitizeScenarioText(scenario.title, 'Situação personalizada', 90),
    context: sanitizeScenarioText(scenario.context, 'Momento do dia a dia do casal.', 240),
    optionA1: sanitizeScenarioText(scenario.optionA1, 'Reage tentando conversar logo', 180),
    optionA2: sanitizeScenarioText(scenario.optionA2, 'Prefere se recolher em silêncio', 180),
    optionB1: sanitizeScenarioText(scenario.optionB1, 'Pede espaço para respirar', 180),
    optionB2: sanitizeScenarioText(scenario.optionB2, 'Fica preocupado e busca confirmação', 180),
    humanNote: sanitizeScenarioText(
      scenario.humanNote,
      'Pausar com carinho evita interpretar cansaço como falta de amor.',
      360
    ),
    bridge: sanitizeScenarioText(
      scenario.bridge,
      '“Eu te amo e quero te ouvir com calma — vamos respirar juntos agora?”',
      240
    ),
    updatedAt: serverTimestamp(),
  };

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, fields);
    } else {
      await setDoc(ref, {
        ownerId: userId,
        ...fields,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCloudCustomScenario(
  userId: string,
  scenarioId: string
): Promise<void> {
  const safeId = sanitizeScenarioId(scenarioId);
  const path = `users/${userId}/customScenarios/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'customScenarios', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

