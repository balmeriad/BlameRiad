import { initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
  serverTimestamp,
  type Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { CREATOR_PROFILE, DEFAULT_SOCIAL_LINKS, type MilestoneStatus, type PromoInquiry } from './data/pressData';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'tourblame@gmail.com';
export const FIREBASE_AUTH_PROVIDERS_URL = `https://console.firebase.google.com/project/${firebaseConfig.projectId}/authentication/providers`;
export const FIREBASE_AUTH_USERS_URL = `https://console.firebase.google.com/project/${firebaseConfig.projectId}/authentication/users`;
export const DEFAULT_HERO_PORTRAIT_PATH =
  '/src/assets/images/riad_sameface_suit_studio_1795607015592.jpg';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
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

export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
    return false;
  }
}

export async function signInWithGoogle(): Promise<User> {
  const credential = await signInWithPopup(auth, googleProvider);
  return credential.user;
}

export async function signInWithEmailPassword(
  email: string,
  password: string
): Promise<User> {
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  return credential.user;
}

export async function registerAdminWithEmailPassword(
  email: string,
  password: string
): Promise<User> {
  const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
  if (!credential.user.emailVerified) {
    await sendEmailVerification(credential.user);
  }
  return credential.user;
}

export async function sendVerificationEmailToCurrentUser(): Promise<void> {
  if (!auth.currentUser) return;
  await sendEmailVerification(auth.currentUser);
}

export async function sendAdminPasswordReset(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function signOutAdmin(): Promise<void> {
  await signOut(auth);
}

export interface SiteConfigData {
  facebookHandle: string;
  facebookUrl: string;
  youtubeUrl: string;
  instagramUrl: string;
  tiktokUrl: string;
  officialShortUrl: string;
  contactWhatsApp: string;
  contactPhone: string;
  heroPortraitSrc: string;
  heroHeadline: string;
  heroSubtitle: string;
  facebookCount: number;
  youtubeCount: number;
  shortBiography: string;
}

export const DEFAULT_SITE_CONFIG: SiteConfigData = {
  facebookHandle: '@blameriad',
  facebookUrl: 'https://www.facebook.com/blameriad',
  youtubeUrl: DEFAULT_SOCIAL_LINKS.youtube,
  instagramUrl: DEFAULT_SOCIAL_LINKS.instagram,
  tiktokUrl: DEFAULT_SOCIAL_LINKS.tiktok,
  officialShortUrl: CREATOR_PROFILE.officialShortUrl,
  contactWhatsApp: CREATOR_PROFILE.contactWhatsApp,
  contactPhone: CREATOR_PROFILE.contactPhone,
  heroPortraitSrc: DEFAULT_HERO_PORTRAIT_PATH,
  heroHeadline: 'Blame Riad — Digital Creator & Vlogger',
  heroSubtitle:
    'Official brand collaboration hub and channel overview for Bangladeshi Digital Creator & Vlogger Blame Riad. Highlighting his primary Facebook Page, video vlogs on Facebook & YouTube, and direct promotional ad booking for brands.',
  facebookCount: 42850,
  youtubeCount: 18420,
  shortBiography: CREATOR_PROFILE.shortBiography,
};

export type InquiryStatus = 'new' | 'reviewed' | 'booked' | 'archived';

export interface PromoInquiryRecord extends PromoInquiry {
  status: InquiryStatus;
  source?: 'cloud' | 'local';
}

export type AdminRole = 'management' | 'moderator' | 'admin';
export type StaffAccessLevel = 'main_admin' | 'management' | 'moderator' | null;

export interface AdminUserRecord {
  uid: string;
  email: string;
  role: AdminRole;
  addedBy: string;
  createdAtLabel: string;
}

export type SupportMessageStatus = 'open' | 'replied' | 'resolved';
export type SupportMessageTopic =
  | 'Promo Ad Support'
  | 'Collab / Press'
  | 'General Question'
  | 'Live Chat Handoff'
  | 'Technical Help';
export type SupportMessageChannel = 'support_inbox' | 'ai_live_chat';

export interface SupportMessageRecord {
  id: string;
  visitorName: string;
  visitorContact: string;
  topic: SupportMessageTopic;
  message: string;
  channelSource: SupportMessageChannel;
  aiTranscript: string;
  status: SupportMessageStatus;
  adminReply: string;
  createdAt: string;
}

export function sanitizeId(raw: string, fallbackPrefix = 'id'): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
  return cleaned.length > 0 ? cleaned : `${fallbackPrefix}-${Date.now()}`;
}

export function clampString(val: string, maxLen: number, fallback = ''): string {
  const trimmed = (val ?? '').trim();
  if (!trimmed) return fallback;
  return trimmed.slice(0, maxLen);
}

export function sanitizeSiteConfigPayload(input: SiteConfigData) {
  return {
    facebookHandle: clampString(input.facebookHandle, 64, '@blameriad'),
    facebookUrl: (input.facebookUrl ?? '').trim().slice(0, 300),
    youtubeUrl: (input.youtubeUrl ?? '').trim().slice(0, 300),
    instagramUrl: (input.instagramUrl ?? '').trim().slice(0, 300),
    tiktokUrl: (input.tiktokUrl ?? '').trim().slice(0, 300),
    officialShortUrl: clampString(
      input.officialShortUrl,
      200,
      CREATOR_PROFILE.officialShortUrl
    ),
    contactWhatsApp: clampString(
      input.contactWhatsApp,
      40,
      CREATOR_PROFILE.contactWhatsApp
    ),
    contactPhone: clampString(input.contactPhone, 40, CREATOR_PROFILE.contactPhone),
    heroPortraitSrc: clampString(
      input.heroPortraitSrc,
      300,
      DEFAULT_HERO_PORTRAIT_PATH
    ),
    heroHeadline: clampString(
      input.heroHeadline,
      140,
      DEFAULT_SITE_CONFIG.heroHeadline
    ),
    heroSubtitle: clampString(
      input.heroSubtitle,
      500,
      DEFAULT_SITE_CONFIG.heroSubtitle
    ),
    facebookCount: Math.max(
      0,
      Math.min(1000000000, Math.round(Number(input.facebookCount) || 0))
    ),
    youtubeCount: Math.max(
      0,
      Math.min(1000000000, Math.round(Number(input.youtubeCount) || 0))
    ),
    shortBiography: clampString(
      input.shortBiography,
      1200,
      DEFAULT_SITE_CONFIG.shortBiography
    ),
    updatedAt: serverTimestamp(),
  };
}

export function formatFirestoreDate(val: unknown): string {
  if (!val) return new Date().toISOString().slice(0, 10);
  if (typeof val === 'string') return val.slice(0, 10);
  if (typeof val === 'object' && val !== null && 'toDate' in val) {
    try {
      return (val as Timestamp).toDate().toISOString().slice(0, 10);
    } catch {
      return new Date().toISOString().slice(0, 10);
    }
  }
  return new Date().toISOString().slice(0, 10);
}

export function isValidMilestoneStatus(val: unknown): val is MilestoneStatus {
  return val === 'planned' || val === 'in_progress' || val === 'completed';
}
