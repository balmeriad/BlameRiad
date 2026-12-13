import { useState, useEffect, useRef, useCallback } from 'react';
import {
  MotionConfig,
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useReducedMotion,
} from 'motion/react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  CheckCircle2,
  Play,
  Pause,
  Megaphone,
  Link2,
  Check,
  Facebook,
  Youtube,
  Instagram,
  MessageCircle,
  Globe,
  BadgeCheck,
  Maximize2,
  Shield,
  Send,
} from 'lucide-react';
import {
  CREATOR_PROFILE,
  DEFAULT_OUTREACH_LOG,
  type ExtraSocialAccount,
  type MilestoneStatus,
  type OutreachLogEntry,
  type PromoInquiry,
} from './data/pressData';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  clampString,
  db,
  DEFAULT_SITE_CONFIG,
  formatFirestoreDate,
  handleFirestoreError,
  isValidMilestoneStatus,
  OperationType,
  registerAdminWithEmailPassword,
  sanitizeId,
  sanitizeSiteConfigPayload,
  sendAdminPasswordReset,
  sendVerificationEmailToCurrentUser,
  signInWithEmailPassword,
  signInWithGoogle,
  signOutAdmin,
  testConnection,
  type AdminRole,
  type AdminUserRecord,
  type InquiryStatus,
  type PromoInquiryRecord,
  type SiteConfigData,
  type StaffAccessLevel,
  type SupportMessageChannel,
  type SupportMessageRecord,
  type SupportMessageStatus,
  type SupportMessageTopic,
} from './firebase';
import { ResilientImage } from './components/ResilientImage';
import { LightboxModal, type ExtendedPressAsset } from './components/LightboxModal';
import { SocialDashboard } from './components/SocialDashboard';
import { SocialInsights } from './components/SocialInsights';
import { BrandBookingSection } from './components/BrandBookingSection';
import { MediaStrategySection } from './components/MediaStrategySection';
import { PitchStudioSection } from './components/PitchStudioSection';
import { AnimatedHeroBackdrop, HERO_REEL_SCENES } from './components/AnimatedHeroBackdrop';
import { AmbientPageCanvas } from './components/AmbientPageCanvas';
import { CosmicCursorBurst } from './components/CosmicCursorBurst';
import { KineticMarquee } from './components/KineticMarquee';
import { MagneticWrap } from './components/MagneticButton';
import { TiltCard3D } from './components/TiltCard3D';
import { AboutBlameSection } from './components/AboutBlameSection';
import { PictureAlbumSection } from './components/PictureAlbumSection';
import { AdminPanel } from './components/AdminPanel';
import { OnlineMelaPanel } from './components/onlinemela/OnlineMelaPanel';
import { SupportWidget } from './components/SupportWidget';

function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return 'https://is.gd/blameriad';
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

export default function App() {
  const [activeAsset, setActiveAsset] = useState<ExtendedPressAsset | null>(null);
  const [copiedCaptionId, setCopiedCaptionId] = useState<string | null>(null);
  const [copiedShortLink, setCopiedShortLink] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  // Admin panel navigation synced with #admin / #onlinemela URL hashes
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.location.hash === '#admin';
  });
  const [isOnlineMelaOpen, setIsOnlineMelaOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.location.hash === '#onlinemela';
  });

  // Firebase Auth state
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [staffRole, setStaffRole] = useState<StaffAccessLevel>(null);
  const [isLoadingData, setIsLoadingData] = useState(false);

  const isAdmin = staffRole !== null;
  const canManageSite = staffRole === 'main_admin' || staffRole === 'management';

  // Cloud-synced site configuration & collections
  const [siteConfig, setSiteConfig] = useState<SiteConfigData>(DEFAULT_SITE_CONFIG);
  const [extraChannels, setExtraChannels] = useState<ExtraSocialAccount[]>([]);
  const [actionStatuses, setActionStatuses] = useState<Record<string, MilestoneStatus>>({});
  const [outreachLog, setOutreachLog] = useState<OutreachLogEntry[]>(DEFAULT_OUTREACH_LOG);
  const [cloudOutreachIds, setCloudOutreachIds] = useState<string[]>([]);

  // Admin-only collections + visitor's own session-submitted inquiry receipts
  const [adminInquiries, setAdminInquiries] = useState<PromoInquiryRecord[]>([]);
  const [sessionInquiries, setSessionInquiries] = useState<PromoInquiry[]>([]);
  const [supportMessages, setSupportMessages] = useState<SupportMessageRecord[]>([]);
  const [adminRoster, setAdminRoster] = useState<AdminUserRecord[]>([]);

  const [liveChannelCounts, setLiveChannelCounts] = useState<{
    facebook: number;
    youtube: number;
  }>({
    facebook: DEFAULT_SITE_CONFIG.facebookCount,
    youtube: DEFAULT_SITE_CONFIG.youtubeCount,
  });

  // Background animated video reel playback state
  const [isMotionPlaying, setIsMotionPlaying] = useState(true);
  const [reelIndex, setReelIndex] = useState(0);

  if (fatalError) {
    throw fatalError;
  }

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3400);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    if (!isMotionPlaying) return;
    const interval = setInterval(() => {
      setReelIndex((prev) => (prev + 1) % HERO_REEL_SCENES.length);
    }, 5200);
    return () => clearInterval(interval);
  }, [isMotionPlaying]);

  // Listen to browser hash changes for #admin and #onlinemela navigation
  useEffect(() => {
    const onHashChange = () => {
      setIsAdminOpen(window.location.hash === '#admin');
      setIsOnlineMelaOpen(window.location.hash === '#onlinemela');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const openAdminPanel = useCallback(() => {
    setIsOnlineMelaOpen(false);
    setIsAdminOpen(true);
    if (typeof window !== 'undefined' && window.location.hash !== '#admin') {
      window.history.replaceState(null, '', '#admin');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const closeAdminPanel = useCallback(() => {
    setIsAdminOpen(false);
    if (typeof window !== 'undefined' && window.location.hash === '#admin') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }, []);

  const openOnlineMelaPanel = useCallback(() => {
    setIsAdminOpen(false);
    setIsOnlineMelaOpen(true);
    if (typeof window !== 'undefined' && window.location.hash !== '#onlinemela') {
      window.history.replaceState(null, '', '#onlinemela');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const closeOnlineMelaPanel = useCallback(() => {
    setIsOnlineMelaOpen(false);
    if (typeof window !== 'undefined' && window.location.hash === '#onlinemela') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }, []);

  // Load publicly readable website config & collections once
  const loadPublicData = useCallback(async () => {
    try {
      const [configSnap, extraSnap, milestoneSnap, outreachSnap] = await Promise.all([
        getDoc(doc(db, 'siteConfig', 'main')),
        getDocs(query(collection(db, 'extraChannels'), orderBy('createdAt', 'desc'), limit(50))),
        getDocs(query(collection(db, 'strategyMilestones'), limit(50))),
        getDocs(query(collection(db, 'outreachLogs'), orderBy('createdAt', 'desc'), limit(50))),
      ]);

      if (configSnap.exists()) {
        const data = configSnap.data() as Partial<SiteConfigData>;
        setSiteConfig({
          facebookHandle: data.facebookHandle || DEFAULT_SITE_CONFIG.facebookHandle,
          facebookUrl: data.facebookUrl ?? DEFAULT_SITE_CONFIG.facebookUrl,
          youtubeUrl: data.youtubeUrl ?? DEFAULT_SITE_CONFIG.youtubeUrl,
          instagramUrl: data.instagramUrl ?? DEFAULT_SITE_CONFIG.instagramUrl,
          tiktokUrl: data.tiktokUrl ?? DEFAULT_SITE_CONFIG.tiktokUrl,
          officialShortUrl: data.officialShortUrl || DEFAULT_SITE_CONFIG.officialShortUrl,
          contactWhatsApp: data.contactWhatsApp || DEFAULT_SITE_CONFIG.contactWhatsApp,
          contactPhone: data.contactPhone || DEFAULT_SITE_CONFIG.contactPhone,
          heroPortraitSrc: data.heroPortraitSrc || DEFAULT_SITE_CONFIG.heroPortraitSrc,
          heroHeadline: data.heroHeadline || DEFAULT_SITE_CONFIG.heroHeadline,
          heroSubtitle: data.heroSubtitle || DEFAULT_SITE_CONFIG.heroSubtitle,
          facebookCount:
            typeof data.facebookCount === 'number'
              ? data.facebookCount
              : DEFAULT_SITE_CONFIG.facebookCount,
          youtubeCount:
            typeof data.youtubeCount === 'number'
              ? data.youtubeCount
              : DEFAULT_SITE_CONFIG.youtubeCount,
          shortBiography: data.shortBiography || DEFAULT_SITE_CONFIG.shortBiography,
        });
      }

      const loadedExtras: ExtraSocialAccount[] = extraSnap.docs.map((d) => {
        const raw = d.data();
        return {
          id: d.id,
          platform: String(raw.platform || 'Social'),
          handle: String(raw.handle || '@blameriad'),
          url: String(raw.url || 'https://is.gd/blameriad'),
        };
      });
      setExtraChannels(loadedExtras);

      const statusMap: Record<string, MilestoneStatus> = {};
      for (const d of milestoneSnap.docs) {
        const raw = d.data();
        const actionId = String(raw.actionId || d.id);
        if (isValidMilestoneStatus(raw.status)) {
          statusMap[actionId] = raw.status;
        }
      }
      setActionStatuses(statusMap);

      if (!outreachSnap.empty) {
        const cloudLogs: OutreachLogEntry[] = outreachSnap.docs.map((d) => {
          const raw = d.data();
          return {
            id: d.id,
            outlet: String(raw.outlet || ''),
            section: String(raw.section || ''),
            angle: String(raw.angle || ''),
            date: String(raw.date || ''),
            status: isValidMilestoneStatus(raw.status) ? raw.status : 'planned',
          };
        });
        setCloudOutreachIds(cloudLogs.map((l) => l.id));
        setOutreachLog(cloudLogs);
      } else {
        setCloudOutreachIds([]);
        setOutreachLog(DEFAULT_OUTREACH_LOG);
      }
    } catch (error) {
      console.error('Public Firestore read fallback active:', error);
    }
  }, []);

  // Load admin-only protected collections (PII inquiries, support inbox, and Main Admin roster)
  const loadAdminData = useCallback(async () => {
    setIsLoadingData(true);
    const isCurrentMainAdmin = Boolean(
      auth.currentUser?.emailVerified &&
        auth.currentUser?.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()
    );
    try {
      const [inqSnap, supportSnap, adminSnap] = await Promise.all([
        getDocs(query(collection(db, 'promoInquiries'), orderBy('createdAt', 'desc'), limit(50))),
        getDocs(query(collection(db, 'supportMessages'), orderBy('createdAt', 'desc'), limit(50))),
        isCurrentMainAdmin
          ? getDocs(query(collection(db, 'admins'), orderBy('createdAt', 'desc'), limit(50)))
          : Promise.resolve(null),
      ]);

      const loadedInquiries: PromoInquiryRecord[] = inqSnap.docs.map((d) => {
        const raw = d.data();
        const rawStatus = raw.status;
        const status: InquiryStatus =
          rawStatus === 'reviewed' || rawStatus === 'booked' || rawStatus === 'archived'
            ? rawStatus
            : 'new';
        const rawPlatform = raw.platform;
        const platform: PromoInquiry['platform'] =
          rawPlatform === 'Facebook Page' || rawPlatform === 'YouTube Channel'
            ? rawPlatform
            : 'Facebook & YouTube';
        return {
          id: d.id,
          brandName: String(raw.brandName || ''),
          contactInfo: String(raw.contactInfo || ''),
          packageId: String(raw.packageId || 'fb-promo-reel'),
          platform,
          budgetRange: String(raw.budgetRange || ''),
          brief: String(raw.brief || ''),
          status,
          createdAt: formatFirestoreDate(raw.createdAt),
          source: 'cloud',
        };
      });
      setAdminInquiries(loadedInquiries);

      const loadedSupport: SupportMessageRecord[] = supportSnap.docs.map((d) => {
        const raw = d.data();
        const rawStatus = raw.status;
        const status: SupportMessageStatus =
          rawStatus === 'replied' || rawStatus === 'resolved' ? rawStatus : 'open';
        const rawTopic = raw.topic;
        const topic: SupportMessageTopic =
          rawTopic === 'Promo Ad Support' ||
          rawTopic === 'Collab / Press' ||
          rawTopic === 'Live Chat Handoff' ||
          rawTopic === 'Technical Help'
            ? rawTopic
            : 'General Question';
        const channelSource: SupportMessageChannel =
          raw.channelSource === 'ai_live_chat' ? 'ai_live_chat' : 'support_inbox';
        return {
          id: d.id,
          visitorName: String(raw.visitorName || ''),
          visitorContact: String(raw.visitorContact || ''),
          topic,
          message: String(raw.message || ''),
          channelSource,
          aiTranscript: String(raw.aiTranscript || ''),
          status,
          adminReply: String(raw.adminReply || ''),
          createdAt: formatFirestoreDate(raw.createdAt),
        };
      });
      setSupportMessages(loadedSupport);

      if (adminSnap) {
        const loadedAdmins: AdminUserRecord[] = adminSnap.docs.map((d) => {
          const raw = d.data();
          const rawRole = raw.role;
          const role: AdminRole =
            rawRole === 'moderator'
              ? 'moderator'
              : rawRole === 'admin'
                ? 'admin'
                : 'management';
          return {
            uid: d.id,
            email: String(raw.email || ''),
            role,
            addedBy: String(raw.addedBy || ''),
            createdAtLabel: formatFirestoreDate(raw.createdAt),
          };
        });
        setAdminRoster(loadedAdmins);
      } else {
        setAdminRoster([]);
      }
    } catch (error) {
      try {
        handleFirestoreError(
          error,
          OperationType.LIST,
          'promoInquiries / supportMessages / admins'
        );
      } catch (wrapped) {
        setFatalError(wrapped as Error);
      }
    } finally {
      setIsLoadingData(false);
    }
  }, []);

  // Startup health check + real-time public Firestore sync
  useEffect(() => {
    void testConnection();

    const unsubConfig = onSnapshot(
      doc(db, 'siteConfig', 'main'),
      (configSnap) => {
        if (!configSnap.exists()) return;
        const data = configSnap.data() as Partial<SiteConfigData>;
        setSiteConfig({
          facebookHandle: data.facebookHandle || DEFAULT_SITE_CONFIG.facebookHandle,
          facebookUrl: data.facebookUrl ?? DEFAULT_SITE_CONFIG.facebookUrl,
          youtubeUrl: data.youtubeUrl ?? DEFAULT_SITE_CONFIG.youtubeUrl,
          instagramUrl: data.instagramUrl ?? DEFAULT_SITE_CONFIG.instagramUrl,
          tiktokUrl: data.tiktokUrl ?? DEFAULT_SITE_CONFIG.tiktokUrl,
          officialShortUrl: data.officialShortUrl || DEFAULT_SITE_CONFIG.officialShortUrl,
          contactWhatsApp: data.contactWhatsApp || DEFAULT_SITE_CONFIG.contactWhatsApp,
          contactPhone: data.contactPhone || DEFAULT_SITE_CONFIG.contactPhone,
          heroPortraitSrc: data.heroPortraitSrc || DEFAULT_SITE_CONFIG.heroPortraitSrc,
          heroHeadline: data.heroHeadline || DEFAULT_SITE_CONFIG.heroHeadline,
          heroSubtitle: data.heroSubtitle || DEFAULT_SITE_CONFIG.heroSubtitle,
          facebookCount:
            typeof data.facebookCount === 'number'
              ? data.facebookCount
              : DEFAULT_SITE_CONFIG.facebookCount,
          youtubeCount:
            typeof data.youtubeCount === 'number'
              ? data.youtubeCount
              : DEFAULT_SITE_CONFIG.youtubeCount,
          shortBiography: data.shortBiography || DEFAULT_SITE_CONFIG.shortBiography,
        });
      },
      (error) => {
        console.error('Public Firestore siteConfig fallback active:', error);
      }
    );

    const unsubExtras = onSnapshot(
      query(collection(db, 'extraChannels'), orderBy('createdAt', 'desc'), limit(50)),
      (extraSnap) => {
        const loadedExtras: ExtraSocialAccount[] = extraSnap.docs.map((d) => {
          const raw = d.data();
          return {
            id: d.id,
            platform: String(raw.platform || 'Social'),
            handle: String(raw.handle || '@blameriad'),
            url: String(raw.url || 'https://is.gd/blameriad'),
          };
        });
        setExtraChannels(loadedExtras);
      },
      (error) => {
        console.error('Public Firestore extraChannels fallback active:', error);
      }
    );

    const unsubMilestones = onSnapshot(
      query(collection(db, 'strategyMilestones'), limit(50)),
      (milestoneSnap) => {
        const statusMap: Record<string, MilestoneStatus> = {};
        for (const d of milestoneSnap.docs) {
          const raw = d.data();
          const actionId = String(raw.actionId || d.id);
          if (isValidMilestoneStatus(raw.status)) {
            statusMap[actionId] = raw.status;
          }
        }
        setActionStatuses(statusMap);
      },
      (error) => {
        console.error('Public Firestore milestones fallback active:', error);
      }
    );

    const unsubOutreach = onSnapshot(
      query(collection(db, 'outreachLogs'), orderBy('createdAt', 'desc'), limit(50)),
      (outreachSnap) => {
        if (!outreachSnap.empty) {
          const cloudLogs: OutreachLogEntry[] = outreachSnap.docs.map((d) => {
            const raw = d.data();
            return {
              id: d.id,
              outlet: String(raw.outlet || ''),
              section: String(raw.section || ''),
              angle: String(raw.angle || ''),
              date: String(raw.date || ''),
              status: isValidMilestoneStatus(raw.status) ? raw.status : 'planned',
            };
          });
          setCloudOutreachIds(cloudLogs.map((l) => l.id));
          setOutreachLog(cloudLogs);
        } else {
          setCloudOutreachIds([]);
          setOutreachLog(DEFAULT_OUTREACH_LOG);
        }
      },
      (error) => {
        console.error('Public Firestore outreach fallback active:', error);
      }
    );

    return () => {
      unsubConfig();
      unsubExtras();
      unsubMilestones();
      unsubOutreach();
    };
  }, []);

  const evaluateAdminStatus = useCallback(async (firebaseUser: User | null) => {
    if (!firebaseUser) {
      setStaffRole(null);
      setAdminInquiries([]);
      setSupportMessages([]);
      setAdminRoster([]);
      setAuthReady(true);
      return false;
    }

    try {
      let resolvedRole: StaffAccessLevel = null;
      if (
        firebaseUser.emailVerified &&
        firebaseUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()
      ) {
        resolvedRole = 'main_admin';
      } else if (firebaseUser.emailVerified) {
        const adminDoc = await getDoc(doc(db, 'admins', firebaseUser.uid));
        if (adminDoc.exists()) {
          const rawRole = adminDoc.data()?.role;
          if (rawRole === 'moderator') {
            resolvedRole = 'moderator';
          } else if (rawRole === 'management' || rawRole === 'admin') {
            resolvedRole = 'management';
          }
        }
      }
      setStaffRole(resolvedRole);
      setAuthReady(true);
      return resolvedRole !== null;
    } catch (error) {
      console.error('Admin verification check error:', error);
      setStaffRole(null);
      setAuthReady(true);
      return false;
    }
  }, []);

  // Firebase Auth listener & admin privilege verification
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      await evaluateAdminStatus(firebaseUser);
    });
    return () => unsubscribe();
  }, [evaluateAdminStatus]);

  // Real-time admin-only Firestore listeners once verified
  useEffect(() => {
    if (!authReady || !isAdmin) return;

    const isCurrentMainAdmin = Boolean(
      auth.currentUser?.emailVerified &&
        auth.currentUser?.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()
    );

    const handleSnapError = (path: string) => (error: unknown) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        setFatalError(wrapped as Error);
      }
    };

    const unsubInquiries = onSnapshot(
      query(collection(db, 'promoInquiries'), orderBy('createdAt', 'desc'), limit(50)),
      (inqSnap) => {
        const loadedInquiries: PromoInquiryRecord[] = inqSnap.docs.map((d) => {
          const raw = d.data();
          const rawStatus = raw.status;
          const status: InquiryStatus =
            rawStatus === 'reviewed' || rawStatus === 'booked' || rawStatus === 'archived'
              ? rawStatus
              : 'new';
          const rawPlatform = raw.platform;
          const platform: PromoInquiry['platform'] =
            rawPlatform === 'Facebook Page' || rawPlatform === 'YouTube Channel'
              ? rawPlatform
              : 'Facebook & YouTube';
          return {
            id: d.id,
            brandName: String(raw.brandName || ''),
            contactInfo: String(raw.contactInfo || ''),
            packageId: String(raw.packageId || 'fb-promo-reel'),
            platform,
            budgetRange: String(raw.budgetRange || ''),
            brief: String(raw.brief || ''),
            status,
            createdAt: formatFirestoreDate(raw.createdAt),
            source: 'cloud',
          };
        });
        setAdminInquiries(loadedInquiries);
      },
      handleSnapError('promoInquiries')
    );

    const unsubSupport = onSnapshot(
      query(collection(db, 'supportMessages'), orderBy('createdAt', 'desc'), limit(50)),
      (supportSnap) => {
        const loadedSupport: SupportMessageRecord[] = supportSnap.docs.map((d) => {
          const raw = d.data();
          const rawStatus = raw.status;
          const status: SupportMessageStatus =
            rawStatus === 'replied' || rawStatus === 'resolved' ? rawStatus : 'open';
          const rawTopic = raw.topic;
          const topic: SupportMessageTopic =
            rawTopic === 'Promo Ad Support' ||
            rawTopic === 'Collab / Press' ||
            rawTopic === 'Live Chat Handoff' ||
            rawTopic === 'Technical Help'
              ? rawTopic
              : 'General Question';
          const channelSource: SupportMessageChannel =
            raw.channelSource === 'ai_live_chat' ? 'ai_live_chat' : 'support_inbox';
          return {
            id: d.id,
            visitorName: String(raw.visitorName || ''),
            visitorContact: String(raw.visitorContact || ''),
            topic,
            message: String(raw.message || ''),
            channelSource,
            aiTranscript: String(raw.aiTranscript || ''),
            status,
            adminReply: String(raw.adminReply || ''),
            createdAt: formatFirestoreDate(raw.createdAt),
          };
        });
        setSupportMessages(loadedSupport);
      },
      handleSnapError('supportMessages')
    );

    let unsubAdmins: (() => void) | null = null;
    if (isCurrentMainAdmin) {
      unsubAdmins = onSnapshot(
        query(collection(db, 'admins'), orderBy('createdAt', 'desc'), limit(50)),
        (adminSnap) => {
          const loadedAdmins: AdminUserRecord[] = adminSnap.docs.map((d) => {
            const raw = d.data();
            const rawRole = raw.role;
            const role: AdminRole =
              rawRole === 'moderator'
                ? 'moderator'
                : rawRole === 'admin'
                  ? 'admin'
                  : 'management';
            return {
              uid: d.id,
              email: String(raw.email || ''),
              role,
              addedBy: String(raw.addedBy || ''),
              createdAtLabel: formatFirestoreDate(raw.createdAt),
            };
          });
          setAdminRoster(loadedAdmins);
        },
        handleSnapError('admins')
      );
    } else {
      setAdminRoster([]);
    }

    return () => {
      unsubInquiries();
      unsubSupport();
      unsubAdmins?.();
    };
  }, [authReady, isAdmin]);

  // Auth Handlers
  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
      showToast('Signed in with Google');
    } catch (error) {
      console.error('Google Sign-In error:', error);
      showToast('Google Sign-In popup was cancelled or blocked');
    }
  };

  const handleSignInEmailPassword = async (email: string, password: string) => {
    const signedInUser = await signInWithEmailPassword(email, password);
    setUser(signedInUser);
    await evaluateAdminStatus(signedInUser);
    showToast(`Signed in as ${signedInUser.email || email}`);
  };

  const handleRegisterEmailPassword = async (email: string, password: string) => {
    const createdUser = await registerAdminWithEmailPassword(email, password);
    setUser(createdUser);
    await evaluateAdminStatus(createdUser);
    showToast('Account created — check inbox to verify email');
  };

  const handleSendPasswordReset = async (email: string) => {
    await sendAdminPasswordReset(email);
    showToast(`Password setup/reset email sent to ${email}`);
  };

  const handleResendVerification = async () => {
    try {
      await sendVerificationEmailToCurrentUser();
      showToast(`Verification email sent to ${auth.currentUser?.email || 'your email'}`);
    } catch (error) {
      console.error('Verification email error:', error);
      showToast('Please wait a moment before requesting another verification email');
    }
  };

  const handleRefreshAuthUser = async () => {
    if (!auth.currentUser) return;
    await auth.currentUser.reload();
    await auth.currentUser.getIdToken(true);
    const reloadedUser = auth.currentUser;
    setUser(reloadedUser);
    const verified = await evaluateAdminStatus(reloadedUser);
    if (verified) {
      showToast('Email verified — Admin Panel unlocked');
    } else {
      showToast('Email still pending verification — check your inbox link');
    }
  };

  const handleSignOut = async () => {
    await signOutAdmin();
    showToast('Signed out from Admin Panel');
  };

  // Admin & Public Mutations
  const handleRefreshAll = async () => {
    setIsLoadingData(true);
    try {
      await loadPublicData();
      if (isAdmin) {
        await loadAdminData();
      }
      showToast('Synced latest site data from Firestore');
    } finally {
      setIsLoadingData(false);
    }
  };

  const handleSaveSiteConfig = async (next: SiteConfigData) => {
    if (!canManageSite) return;
    const sanitized = sanitizeSiteConfigPayload(next);
    const localUpdated: SiteConfigData = {
      facebookHandle: sanitized.facebookHandle,
      facebookUrl: sanitized.facebookUrl,
      youtubeUrl: sanitized.youtubeUrl,
      instagramUrl: sanitized.instagramUrl,
      tiktokUrl: sanitized.tiktokUrl,
      officialShortUrl: sanitized.officialShortUrl,
      contactWhatsApp: sanitized.contactWhatsApp,
      contactPhone: sanitized.contactPhone,
      heroPortraitSrc: sanitized.heroPortraitSrc,
      heroHeadline: sanitized.heroHeadline,
      heroSubtitle: sanitized.heroSubtitle,
      facebookCount: sanitized.facebookCount,
      youtubeCount: sanitized.youtubeCount,
      shortBiography: sanitized.shortBiography,
    };

    try {
      await setDoc(doc(db, 'siteConfig', 'main'), sanitized);
      setSiteConfig(localUpdated);
      showToast('Website configuration synced to cloud');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.WRITE, 'siteConfig/main');
      } catch (wrapped) {
        setFatalError(wrapped as Error);
      }
    }
  };

  const handleAddExtraChannel = async (platform: string, handle: string, url: string) => {
    if (!canManageSite) return;
    const id = sanitizeId(`ch-${Date.now()}`, 'ch');
    const cleanPlatform = clampString(platform, 60, 'Social');
    const cleanHandle = clampString(handle, 80, '@blameriad');
    const cleanUrl = clampString(normalizeUrl(url), 300, 'https://is.gd/blameriad');

    try {
      await setDoc(doc(db, 'extraChannels', id), {
        platform: cleanPlatform,
        handle: cleanHandle,
        url: cleanUrl,
        createdAt: serverTimestamp(),
      });
      setExtraChannels((prev) => [
        { id, platform: cleanPlatform, handle: cleanHandle, url: cleanUrl },
        ...prev,
      ]);
      showToast(`Added ${cleanPlatform} channel`);
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.CREATE, `extraChannels/${id}`);
      } catch (wrapped) {
        setFatalError(wrapped as Error);
      }
    }
  };

  const handleDeleteExtraChannel = async (id: string) => {
    if (!canManageSite) return;
    try {
      await deleteDoc(doc(db, 'extraChannels', id));
      setExtraChannels((prev) => prev.filter((item) => item.id !== id));
      showToast('Removed custom channel');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, `extraChannels/${id}`);
      } catch (wrapped) {
        setFatalError(wrapped as Error);
      }
    }
  };

  const handleSubmitPromoInquiry = async (
    inquiry: Omit<PromoInquiry, 'id' | 'createdAt'>
  ) => {
    const id = sanitizeId(
      `promo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      'promo'
    );
    const createdDate = new Date().toISOString().slice(0, 10);
    const cleanPackageId = sanitizeId(inquiry.packageId, 'pkg');
    const cleanBrand = clampString(inquiry.brandName, 120, 'Brand Inquiry');
    const cleanContact = clampString(inquiry.contactInfo, 160, 'Contact Provided');
    const cleanBudget = clampString(inquiry.budgetRange, 120, 'Standard');
    const cleanBrief = clampString(inquiry.brief, 2000, 'Campaign collaboration request');

    const localReceipt: PromoInquiry = {
      id,
      brandName: cleanBrand,
      contactInfo: cleanContact,
      packageId: cleanPackageId,
      platform: inquiry.platform,
      budgetRange: cleanBudget,
      brief: cleanBrief,
      createdAt: createdDate,
    };

    try {
      await setDoc(doc(db, 'promoInquiries', id), {
        brandName: cleanBrand,
        contactInfo: cleanContact,
        packageId: cleanPackageId,
        platform: inquiry.platform,
        budgetRange: cleanBudget,
        brief: cleanBrief,
        status: 'new',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSessionInquiries((prev) => [localReceipt, ...prev]);
      if (isAdmin) {
        setAdminInquiries((prev) => [
          { ...localReceipt, status: 'new', source: 'cloud' },
          ...prev,
        ]);
      }
      showToast(`Promotional ad brief sent for ${cleanBrand}`);
    } catch (error) {
      showToast('Failed to submit inquiry. Please try again or message via WhatsApp.');
      throw error instanceof Error
        ? error
        : new Error('Unable to submit promotional inquiry right now.');
    }
  };

  const handleDeleteSessionInquiry = (id: string) => {
    setSessionInquiries((prev) => prev.filter((item) => item.id !== id));
    showToast('Cleared inquiry receipt from view');
  };

  const handleUpdateInquiryStatus = async (id: string, status: InquiryStatus) => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'promoInquiries', id), {
        status,
        updatedAt: serverTimestamp(),
      });
      setAdminInquiries((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status } : item))
      );
      showToast(`Inquiry marked as ${status}`);
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, `promoInquiries/${id}`);
      } catch (wrapped) {
        setFatalError(wrapped as Error);
      }
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    if (!canManageSite) return;
    try {
      await deleteDoc(doc(db, 'promoInquiries', id));
      setAdminInquiries((prev) => prev.filter((item) => item.id !== id));
      showToast('Deleted promotional inquiry');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, `promoInquiries/${id}`);
      } catch (wrapped) {
        setFatalError(wrapped as Error);
      }
    }
  };

  const handleSubmitSupportMessage = async (payload: {
    visitorName: string;
    visitorContact: string;
    topic: SupportMessageTopic;
    message: string;
    channelSource: SupportMessageChannel;
    aiTranscript: string;
  }) => {
    const id = sanitizeId(
      `sup-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      'sup'
    );
    const cleanName = clampString(payload.visitorName, 100, 'Visitor');
    const cleanContact = clampString(payload.visitorContact, 160, 'Provided in chat');
    const cleanMessage = clampString(payload.message, 2000, 'Support inquiry');
    const cleanTranscript = (payload.aiTranscript ?? '').trim().slice(0, 4000);
    const createdDate = new Date().toISOString().slice(0, 10);

    try {
      await setDoc(doc(db, 'supportMessages', id), {
        visitorName: cleanName,
        visitorContact: cleanContact,
        topic: payload.topic,
        message: cleanMessage,
        channelSource: payload.channelSource,
        aiTranscript: cleanTranscript,
        status: 'open',
        adminReply: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      if (isAdmin) {
        setSupportMessages((prev) => [
          {
            id,
            visitorName: cleanName,
            visitorContact: cleanContact,
            topic: payload.topic,
            message: cleanMessage,
            channelSource: payload.channelSource,
            aiTranscript: cleanTranscript,
            status: 'open',
            adminReply: '',
            createdAt: createdDate,
          },
          ...prev,
        ]);
      }

      showToast('Support message sent to Admin Inbox');
    } catch (error) {
      showToast('Failed to send message to Support Inbox. Please try again.');
      throw error instanceof Error
        ? error
        : new Error('Unable to send support message right now.');
    }
  };

  const handleUpdateSupportMessage = async (
    id: string,
    status: SupportMessageStatus,
    adminReply: string
  ) => {
    if (!isAdmin) return;
    const cleanReply = (adminReply ?? '').trim().slice(0, 2000);
    try {
      await updateDoc(doc(db, 'supportMessages', id), {
        status,
        adminReply: cleanReply,
        updatedAt: serverTimestamp(),
      });
      setSupportMessages((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, status, adminReply: cleanReply } : item
        )
      );
      showToast(`Support ticket marked as ${status}`);
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, `supportMessages/${id}`);
      } catch (wrapped) {
        setFatalError(wrapped as Error);
      }
    }
  };

  const handleDeleteSupportMessage = async (id: string) => {
    if (!canManageSite) return;
    try {
      await deleteDoc(doc(db, 'supportMessages', id));
      setSupportMessages((prev) => prev.filter((item) => item.id !== id));
      showToast('Deleted support message');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, `supportMessages/${id}`);
      } catch (wrapped) {
        setFatalError(wrapped as Error);
      }
    }
  };

  const handleUpdateMilestoneStatus = async (
    actionId: string,
    status: MilestoneStatus
  ) => {
    if (!isAdmin) return;
    const safeId = sanitizeId(actionId, 'action');
    try {
      await setDoc(doc(db, 'strategyMilestones', safeId), {
        actionId: safeId,
        status,
        updatedAt: serverTimestamp(),
      });
      setActionStatuses((prev) => ({ ...prev, [safeId]: status }));
      showToast('Strategy milestone status updated');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.WRITE, `strategyMilestones/${safeId}`);
      } catch (wrapped) {
        setFatalError(wrapped as Error);
      }
    }
  };

  const handleAddOutreachEntry = async (entry: Omit<OutreachLogEntry, 'id'>) => {
    if (!isAdmin) return;
    const id = sanitizeId(`outreach-${Date.now()}`, 'outreach');
    const cleanEntry: OutreachLogEntry = {
      id,
      outlet: clampString(entry.outlet, 140, 'Media Partner'),
      section: clampString(entry.section, 120, 'Digital Desk'),
      angle: clampString(entry.angle, 260, 'Creator Partnership'),
      date: clampString(entry.date, 32, new Date().toISOString().slice(0, 10)),
      status: entry.status,
    };

    try {
      await setDoc(doc(db, 'outreachLogs', id), {
        outlet: cleanEntry.outlet,
        section: cleanEntry.section,
        angle: cleanEntry.angle,
        date: cleanEntry.date,
        status: cleanEntry.status,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setCloudOutreachIds((prev) => [...prev, id]);
      setOutreachLog((prev) => [cleanEntry, ...prev]);
      showToast(`Added outreach entry for ${cleanEntry.outlet}`);
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.CREATE, `outreachLogs/${id}`);
      } catch (wrapped) {
        setFatalError(wrapped as Error);
      }
    }
  };

  const handleUpdateOutreachStatus = async (id: string, status: MilestoneStatus) => {
    if (!isAdmin) return;
    const existingEntry = outreachLog.find((item) => item.id === id);
    if (!existingEntry) return;

    try {
      if (cloudOutreachIds.includes(id)) {
        await updateDoc(doc(db, 'outreachLogs', id), {
          status,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(doc(db, 'outreachLogs', id), {
          outlet: clampString(existingEntry.outlet, 140, 'Media Partner'),
          section: clampString(existingEntry.section, 120, 'Digital Desk'),
          angle: clampString(existingEntry.angle, 260, 'Creator Partnership'),
          date: clampString(existingEntry.date, 32, '2026-12-20'),
          status,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setCloudOutreachIds((prev) => [...prev, id]);
      }

      setOutreachLog((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status } : item))
      );
      showToast('Outreach status updated');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, `outreachLogs/${id}`);
      } catch (wrapped) {
        setFatalError(wrapped as Error);
      }
    }
  };

  const handleDeleteOutreachEntry = async (id: string) => {
    if (!canManageSite) return;
    try {
      if (cloudOutreachIds.includes(id)) {
        await deleteDoc(doc(db, 'outreachLogs', id));
        setCloudOutreachIds((prev) => prev.filter((itemId) => itemId !== id));
      }
      setOutreachLog((prev) => prev.filter((item) => item.id !== id));
      showToast('Removed outreach log entry');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, `outreachLogs/${id}`);
      } catch (wrapped) {
        setFatalError(wrapped as Error);
      }
    }
  };

  const handleAddAdminUser = async (
    uid: string,
    email: string,
    role: AdminRole
  ): Promise<boolean> => {
    if (
      !user ||
      user.email?.toLowerCase() !== BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase() ||
      !user.emailVerified
    ) {
      showToast('Only the main admin account can create authorized users');
      return false;
    }
    const safeUid = sanitizeId(uid, 'admin');
    const cleanEmail = clampString(email.toLowerCase(), 160, '');
    if (!cleanEmail.includes('@')) {
      showToast('Enter a valid email address');
      return false;
    }
    if (adminRoster.some((a) => a.uid === safeUid)) {
      showToast('Revoke existing access for this UID before assigning a new role');
      return false;
    }
    const safeRole: AdminRole = role === 'moderator' ? 'moderator' : 'management';

    try {
      await setDoc(doc(db, 'admins', safeUid), {
        email: cleanEmail,
        role: safeRole,
        addedBy: user.uid,
        createdAt: serverTimestamp(),
      });
      setAdminRoster((prev) => [
        {
          uid: safeUid,
          email: cleanEmail,
          role: safeRole,
          addedBy: user.uid,
          createdAtLabel: new Date().toISOString().slice(0, 10),
        },
        ...prev.filter((a) => a.uid !== safeUid),
      ]);
      showToast(
        `Authorized ${safeRole === 'moderator' ? 'Moderator' : 'Management'} user: ${cleanEmail}`
      );
      return true;
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.CREATE, `admins/${safeUid}`);
      } catch (wrapped) {
        setFatalError(wrapped as Error);
      }
      return false;
    }
  };

  const handleRemoveAdminUser = async (uid: string) => {
    if (
      !user ||
      user.email?.toLowerCase() !== BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase() ||
      !user.emailVerified
    ) {
      showToast('Only the main admin account can revoke user access');
      return;
    }
    try {
      await deleteDoc(doc(db, 'admins', uid));
      setAdminRoster((prev) => prev.filter((a) => a.uid !== uid));
      showToast('Revoked user access');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, `admins/${uid}`);
      } catch (wrapped) {
        setFatalError(wrapped as Error);
      }
    }
  };

  const handleSetAsHero = async (asset: ExtendedPressAsset) => {
    if (!canManageSite) return;
    const nextConfig: SiteConfigData = { ...siteConfig, heroPortraitSrc: asset.src };
    setSiteConfig(nextConfig);
    await handleSaveSiteConfig(nextConfig);
  };

  const handleCopyShortLink = async () => {
    const shortUrl = siteConfig.officialShortUrl || CREATOR_PROFILE.officialShortUrl;
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopiedShortLink(true);
      showToast(`Copied official short link: ${shortUrl}`);
      setTimeout(() => setCopiedShortLink(false), 2200);
    } catch {
      showToast(`Official short link: ${shortUrl}`);
    }
  };

  const handleCopyCaption = async (text: string) => {
    if (!activeAsset) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCaptionId(activeAsset.id);
      showToast('Asset caption copied to clipboard');
      setTimeout(() => setCopiedCaptionId(null), 2000);
    } catch {
      showToast('Clipboard access blocked — select caption manually');
    }
  };

  const whatsappDigits = siteConfig.contactWhatsApp.replace(/[^0-9]/g, '');
  const whatsappLink = whatsappDigits
    ? `https://wa.me/${whatsappDigits.startsWith('88') ? whatsappDigits : `88${whatsappDigits}`}`
    : CREATOR_PROFILE.whatsappHref;
  const telDigits = siteConfig.contactPhone.replace(/[^0-9+]/g, '');
  const telLink = telDigits
    ? `tel:${telDigits.startsWith('+') ? telDigits : `+88${telDigits}`}`
    : CREATOR_PROFILE.telPhoneHref;

  const activeScene = HERO_REEL_SCENES[reelIndex] ?? HERO_REEL_SCENES[0];

  return (
    <MotionConfig reducedMotion="user">
      {isOnlineMelaOpen ? (
        <OnlineMelaPanel
          onBackToWebsiteAdmin={openAdminPanel}
          onBackToPublicSite={closeOnlineMelaPanel}
          onNotify={showToast}
        />
      ) : isAdminOpen ? (
        <>
          <AdminPanel
            authReady={authReady}
            user={user}
            isAdmin={isAdmin}
            staffRole={staffRole}
            isLoadingData={isLoadingData}
            siteConfig={siteConfig}
            extraChannels={extraChannels}
            promoInquiries={adminInquiries}
            supportMessages={supportMessages}
            actionStatuses={actionStatuses}
            outreachLog={outreachLog}
            adminRoster={adminRoster}
            onSignIn={handleSignIn}
            onSignInEmailPassword={handleSignInEmailPassword}
            onRegisterEmailPassword={handleRegisterEmailPassword}
            onSendPasswordReset={handleSendPasswordReset}
            onResendVerification={handleResendVerification}
            onRefreshAuthUser={handleRefreshAuthUser}
            onSignOut={handleSignOut}
            onCloseAdmin={closeAdminPanel}
            onOpenOnlineMela={openOnlineMelaPanel}
            onSaveSiteConfig={handleSaveSiteConfig}
            onAddExtraChannel={handleAddExtraChannel}
            onDeleteExtraChannel={handleDeleteExtraChannel}
            onUpdateInquiryStatus={handleUpdateInquiryStatus}
            onDeleteInquiry={handleDeleteInquiry}
            onUpdateSupportMessage={handleUpdateSupportMessage}
            onDeleteSupportMessage={handleDeleteSupportMessage}
            onUpdateMilestoneStatus={handleUpdateMilestoneStatus}
            onAddOutreachEntry={handleAddOutreachEntry}
            onUpdateOutreachStatus={handleUpdateOutreachStatus}
            onDeleteOutreachEntry={handleDeleteOutreachEntry}
            onAddAdminUser={handleAddAdminUser}
            onRemoveAdminUser={handleRemoveAdminUser}
            onRefreshAll={handleRefreshAll}
            onNotify={showToast}
          />

          <AnimatePresence>
            {toastMessage && (
              <motion.div
                key="admin-toast-notification"
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.96 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                role="status"
                aria-live="polite"
                className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 bg-slate-900 text-white text-xs font-medium rounded-lg shadow-lg border border-slate-800 no-print"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{toastMessage}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      ) : (
        <PublicSiteView
          isAdmin={canManageSite}
          siteConfig={siteConfig}
          extraChannels={extraChannels}
          actionStatuses={actionStatuses}
          outreachLog={outreachLog}
          sessionInquiries={sessionInquiries}
          liveChannelCounts={liveChannelCounts}
          setLiveChannelCounts={setLiveChannelCounts}
          isMotionPlaying={isMotionPlaying}
          setIsMotionPlaying={setIsMotionPlaying}
          reelIndex={reelIndex}
          setReelIndex={setReelIndex}
          activeScene={activeScene}
          whatsappLink={whatsappLink}
          telLink={telLink}
          copiedShortLink={copiedShortLink}
          onCopyShortLink={handleCopyShortLink}
          onOpenAdmin={openAdminPanel}
          onOpenOnlineMela={openOnlineMelaPanel}
          activeAsset={activeAsset}
          setActiveAsset={setActiveAsset}
          copiedCaptionId={copiedCaptionId}
          onCopyCaption={handleCopyCaption}
          onSetAsHero={handleSetAsHero}
          onSubmitInquiry={handleSubmitPromoInquiry}
          onDeleteSessionInquiry={handleDeleteSessionInquiry}
          onSubmitSupportMessage={handleSubmitSupportMessage}
          onNotify={showToast}
          toastMessage={toastMessage}
        />
      )}
    </MotionConfig>
  );
}

interface PublicSiteViewProps {
  isAdmin: boolean;
  siteConfig: SiteConfigData;
  extraChannels: ExtraSocialAccount[];
  actionStatuses: Record<string, MilestoneStatus>;
  outreachLog: OutreachLogEntry[];
  sessionInquiries: PromoInquiry[];
  liveChannelCounts: { facebook: number; youtube: number };
  setLiveChannelCounts: (counts: { facebook: number; youtube: number }) => void;
  isMotionPlaying: boolean;
  setIsMotionPlaying: (updater: (prev: boolean) => boolean) => void;
  reelIndex: number;
  setReelIndex: (idx: number) => void;
  activeScene: (typeof HERO_REEL_SCENES)[number];
  whatsappLink: string;
  telLink: string;
  copiedShortLink: boolean;
  onCopyShortLink: () => void;
  onOpenAdmin: () => void;
  onOpenOnlineMela: () => void;
  activeAsset: ExtendedPressAsset | null;
  setActiveAsset: (asset: ExtendedPressAsset | null) => void;
  copiedCaptionId: string | null;
  onCopyCaption: (text: string) => void;
  onSetAsHero: (asset: ExtendedPressAsset) => void;
  onSubmitInquiry: (inquiry: Omit<PromoInquiry, 'id' | 'createdAt'>) => Promise<void>;
  onDeleteSessionInquiry: (id: string) => void;
  onSubmitSupportMessage: (payload: {
    visitorName: string;
    visitorContact: string;
    topic: SupportMessageTopic;
    message: string;
    channelSource: SupportMessageChannel;
    aiTranscript: string;
  }) => Promise<void>;
  onNotify: (message: string) => void;
  toastMessage: string | null;
}

function PublicSiteView({
  isAdmin,
  siteConfig,
  extraChannels,
  actionStatuses,
  outreachLog,
  sessionInquiries,
  liveChannelCounts,
  setLiveChannelCounts,
  isMotionPlaying,
  setIsMotionPlaying,
  reelIndex,
  setReelIndex,
  activeScene,
  whatsappLink,
  telLink,
  copiedShortLink,
  onCopyShortLink,
  onOpenAdmin,
  onOpenOnlineMela,
  activeAsset,
  setActiveAsset,
  copiedCaptionId,
  onCopyCaption,
  onSetAsHero,
  onSubmitInquiry,
  onDeleteSessionInquiry,
  onSubmitSupportMessage,
  onNotify,
  toastMessage,
}: PublicSiteViewProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const [supportOpen, setSupportOpen] = useState(false);
  const [supportTab, setSupportTab] = useState<'chat' | 'inbox'>('chat');
  const openSendMessage = () => {
    setSupportTab('inbox');
    setSupportOpen(true);
  };
  const prefersReduced = useReducedMotion();
  const { scrollYProgress: pageScrollProgress } = useScroll();
  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const backdropY = useTransform(heroScrollProgress, [0, 1], [0, 72]);
  const heroTextY = useTransform(heroScrollProgress, [0, 1], [0, 32]);
  const heroPortraitY = useTransform(heroScrollProgress, [0, 1], [0, -44]);

  return (
      <div className="relative min-h-screen flex flex-col bg-[#090D16] text-slate-100">
        {/* Subtle 60fps ambient geometric background canvas & fast-cursor cosmic star burst */}
        <AmbientPageCanvas isPlaying={isMotionPlaying} />
        <CosmicCursorBurst />

        {/* Three-Zone Top Bar Contract */}
        <header className="sticky top-0 z-40 bg-[#060912]/85 backdrop-blur-xl border-b border-white/10">
          {/* Next-gen luminous prismatic scroll progress hairline */}
          {!prefersReduced && (
            <motion.div
              aria-hidden="true"
              style={{ scaleX: pageScrollProgress }}
              className="absolute bottom-0 left-0 right-0 h-[2px] origin-left bg-gradient-to-r from-red-500 via-amber-400 to-cyan-400"
            />
          )}
          <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4 lg:gap-6">
            <div className="flex items-center gap-2.5 shrink-0">
              <motion.a
                href="#overview"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                className="text-lg font-display font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded"
              >
                Blame Riad
              </motion.a>

              <motion.a
                href="#social-dashboard"
                aria-label="Verified Creator — view live channel metrics"
                title="Verified Digital Creator · View Live Metrics"
                animate={
                  prefersReduced
                    ? undefined
                    : {
                        y: [0, -2, 0],
                        boxShadow: [
                          '0 2px 10px rgba(16, 185, 129, 0.12)',
                          '0 4px 16px rgba(16, 185, 129, 0.28)',
                          '0 2px 10px rgba(16, 185, 129, 0.12)',
                        ],
                      }
                }
                transition={{
                  duration: 2.8,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                whileHover={{ scale: 1.04, y: -1 }}
                whileTap={{ scale: 0.96 }}
                className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-medium text-emerald-200 bg-emerald-500/12 border border-emerald-400/35 rounded-md backdrop-blur-sm whitespace-nowrap shrink-0 hover:bg-emerald-500/20 hover:border-emerald-300/55 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                  {!prefersReduced && (
                    <motion.span
                      animate={{ scale: [1, 1.9, 1], opacity: [0.65, 0, 0.65] }}
                      transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                      className="absolute inset-0 rounded-full bg-emerald-400"
                    />
                  )}
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                </span>
                <BadgeCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Verified Creator</span>
              </motion.a>
            </div>

            <nav
              aria-label="Primary sections"
              className="hidden lg:flex items-center gap-4 text-sm font-medium text-slate-300"
            >
              {[
                { href: '#social-dashboard', label: 'Live Counters' },
                { href: '#about-blame', label: 'About Blame' },
                { href: '#picture-album', label: 'Picture Album' },
                { href: '#media-roadmap', label: 'Strategy' },
                { href: '#brand-booking', label: 'Hire for Ads' },
                { href: '#social-insights', label: 'Analytics' },
              ].map((navItem) => (
                <motion.a
                  key={navItem.href}
                  href={navItem.href}
                  whileHover={{ y: -2, scale: 1.04 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: 'spring', stiffness: 440, damping: 24 }}
                  className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded px-1 py-0.5"
                >
                  {navItem.label}
                </motion.a>
              ))}
            </nav>

            <div className="flex items-center gap-2 shrink-0">
              <MagneticWrap strength={0.2}>
                <motion.button
                  whileHover={{ y: -1, scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  onClick={openSendMessage}
                  title="Send a direct message to Admin Inbox"
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Send Message</span>
                </motion.button>
              </MagneticWrap>

              <MagneticWrap strength={0.25}>
                <motion.button
                  whileHover={{ y: -1, scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  onClick={onCopyShortLink}
                  title="Copy official Blame Riad short link"
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 text-xs font-mono font-medium text-slate-200 bg-slate-900 border border-slate-700 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                >
                  {copiedShortLink ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Link2 className="w-3.5 h-3.5 text-red-400" />
                  )}
                  <span className="hidden md:inline">
                    {copiedShortLink ? 'Copied Short Link' : 'is.gd/blameriad'}
                  </span>
                </motion.button>
              </MagneticWrap>
            </div>
          </div>
        </header>

        <main className="flex-1">
          {/* Split-Screen Hero with Full-Bleed Animated Background Showreel, Next-Gen Spatial Grid & Parallax Depth */}
          <section
            ref={heroRef}
            id="overview"
            className="relative z-10 overflow-hidden bg-[#060912] text-white pt-12 pb-16 sm:pt-16 sm:pb-20 border-b border-white/10"
          >
            <motion.div
              style={prefersReduced ? undefined : { y: backdropY }}
              className="absolute inset-0 will-change-transform"
              aria-hidden="true"
            >
              <AnimatedHeroBackdrop activeIndex={reelIndex} isPlaying={isMotionPlaying} />
            </motion.div>

            {/* Next-gen spatial coordinate hairline grid + subtle cosmic radial blooms */}
            <div
              aria-hidden="true"
              className="nextgen-spatial-grid pointer-events-none absolute inset-0 z-[2] opacity-70"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-28 -left-24 w-[420px] h-[420px] rounded-full bg-red-600/12 blur-[110px] z-[2]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-12 -right-24 w-[420px] h-[420px] rounded-full bg-cyan-500/10 blur-[115px] z-[2]"
            />

            <div className="relative z-10 max-w-6xl mx-auto px-6">
              {/* Top Direct Social Links Strip (Read-only for visitors, managed via Admin Panel) */}
              <div className="pb-6 mb-8 border-b border-white/10">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={{
                      hidden: {},
                      visible: {
                        transition: { staggerChildren: 0.07, delayChildren: 0.05 },
                      },
                    }}
                    className="flex flex-wrap items-center gap-2.5"
                  >
                    <motion.span
                      variants={{
                        hidden: { opacity: 0, x: -8 },
                        visible: {
                          opacity: 1,
                          x: 0,
                          transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] },
                        },
                      }}
                      className="inline-flex items-center gap-2 text-xs font-mono text-slate-400 mr-1 whitespace-nowrap"
                    >
                      <motion.span
                        animate={
                          prefersReduced
                            ? undefined
                            : { opacity: [0.45, 1, 0.45], scale: [1, 1.35, 1] }
                        }
                        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                        className="w-1.5 h-1.5 rounded-full bg-red-500"
                        aria-hidden="true"
                      />
                      Direct Channels:
                    </motion.span>

                    <AnimatePresence initial={false}>
                      {[
                        {
                          id: 'facebook',
                          label: 'Facebook',
                          href: siteConfig.facebookUrl || 'https://www.facebook.com/blameriad',
                          icon: Facebook,
                          iconClass: 'text-blue-400',
                          hoverBorder:
                            'hover:border-blue-400/50 hover:shadow-[0_6px_22px_rgba(59,130,246,0.22)]',
                          sweepClass: 'from-blue-400/0 via-blue-400/20 to-blue-400/0',
                          ringClass: 'focus-visible:ring-blue-400',
                        },
                        {
                          id: 'youtube',
                          label: 'YouTube',
                          href: siteConfig.youtubeUrl || 'https://www.youtube.com/@blameriad',
                          icon: Youtube,
                          iconClass: 'text-red-400',
                          hoverBorder:
                            'hover:border-red-400/50 hover:shadow-[0_6px_22px_rgba(239,68,68,0.24)]',
                          sweepClass: 'from-red-400/0 via-red-400/20 to-red-400/0',
                          ringClass: 'focus-visible:ring-red-400',
                        },
                        {
                          id: 'instagram',
                          label: 'Instagram',
                          href:
                            siteConfig.instagramUrl || 'https://www.instagram.com/blameriad',
                          icon: Instagram,
                          iconClass: 'text-pink-400',
                          hoverBorder:
                            'hover:border-pink-400/50 hover:shadow-[0_6px_22px_rgba(244,114,182,0.22)]',
                          sweepClass: 'from-pink-400/0 via-pink-400/20 to-pink-400/0',
                          ringClass: 'focus-visible:ring-pink-400',
                        },
                        {
                          id: 'tiktok',
                          label: 'TikTok',
                          href: siteConfig.tiktokUrl || 'https://www.tiktok.com/@blameriad',
                          icon: Globe,
                          iconClass: 'text-cyan-400',
                          hoverBorder:
                            'hover:border-cyan-400/50 hover:shadow-[0_6px_22px_rgba(34,211,238,0.22)]',
                          sweepClass: 'from-cyan-400/0 via-cyan-400/20 to-cyan-400/0',
                          ringClass: 'focus-visible:ring-cyan-400',
                        },
                        {
                          id: 'whatsapp',
                          label: 'WhatsApp',
                          href: whatsappLink,
                          icon: MessageCircle,
                          iconClass: 'text-emerald-400',
                          hoverBorder:
                            'hover:border-emerald-400/50 hover:shadow-[0_6px_22px_rgba(52,211,153,0.22)]',
                          sweepClass: 'from-emerald-400/0 via-emerald-400/20 to-emerald-400/0',
                          ringClass: 'focus-visible:ring-emerald-400',
                        },
                      ].map((channel, idx) => {
                        const Icon = channel.icon;
                        return (
                          <motion.div
                            key={channel.id}
                            layout="position"
                            initial={{ opacity: 0, y: -10, scale: 0.92 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.16 } }}
                            transition={{
                              type: 'spring',
                              stiffness: 360,
                              damping: 24,
                              delay: idx < 5 ? 0.05 + idx * 0.07 : 0,
                            }}
                          >
                            <MagneticWrap strength={0.22}>
                              <motion.a
                                href={channel.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                whileHover={{ y: -2, scale: 1.03 }}
                                whileTap={{ scale: 0.95 }}
                                transition={{ type: 'spring', stiffness: 450, damping: 24 }}
                                className={`group relative overflow-hidden inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 text-xs font-medium text-slate-100 bg-white/[0.06] hover:bg-white/[0.11] border border-white/10 rounded-lg transition-[border-color,box-shadow,background-color] duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${channel.hoverBorder} ${channel.ringClass}`}
                              >
                                <span
                                  aria-hidden="true"
                                  className={`pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r ${channel.sweepClass}`}
                                />
                                <Icon
                                  className={`relative z-10 w-3.5 h-3.5 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-6 ${channel.iconClass}`}
                                />
                                <span className="relative z-10">{channel.label}</span>
                              </motion.a>
                            </MagneticWrap>
                          </motion.div>
                        );
                      })}

                      {extraChannels.map((acc) => (
                        <motion.div
                          key={acc.id}
                          layout="position"
                          initial={{ opacity: 0, scale: 0.85, x: -8 }}
                          animate={{ opacity: 1, scale: 1, x: 0 }}
                          exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.16 } }}
                          transition={{ type: 'spring', stiffness: 380, damping: 24 }}
                          className="inline-flex items-center rounded-lg bg-white/[0.06] border border-white/10 overflow-hidden hover:border-cyan-400/40 transition-colors"
                        >
                          <a
                            href={acc.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 text-xs font-medium text-slate-100 hover:bg-white/[0.06] transition-colors whitespace-nowrap"
                          >
                            <Globe className="w-3.5 h-3.5 text-cyan-400" />
                            <span>{acc.platform}</span>
                            <span className="font-mono text-slate-400">{acc.handle}</span>
                          </a>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </motion.div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
                <motion.div
                  initial={{ opacity: 0.9, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={prefersReduced ? undefined : { y: heroTextY }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  className="lg:col-span-7 flex flex-col justify-between py-2 will-change-transform"
                >
                  <div className="space-y-6">
                    <motion.p
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                      className="text-xs font-medium text-red-400 tracking-wide"
                    >
                      Official Creator Hub · Digital Creator &amp; Vlogger · Dhaka, Bangladesh
                    </motion.p>
                    <motion.h1
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
                      className="text-4xl sm:text-5xl lg:text-[56px] font-bold tracking-tight text-white leading-[1.06] [text-wrap:balance]"
                    >
                      {siteConfig.heroHeadline}
                    </motion.h1>
                    <motion.p
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
                      className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl"
                    >
                      {siteConfig.heroSubtitle}
                    </motion.p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3.5 pt-8">
                    <MagneticWrap strength={0.3}>
                      <motion.a
                        whileHover={{ y: -2, scale: 1.02 }}
                        whileTap={{ scale: 0.97 }}
                        href="#brand-booking"
                        className="group relative overflow-hidden inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-[0_8px_24px_rgba(220,38,38,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                      >
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-white/0 via-white/25 to-white/0"
                        />
                        <Megaphone className="relative z-10 w-4 h-4" />
                        <span className="relative z-10">Hire for Promotional Ad</span>
                      </motion.a>
                    </MagneticWrap>
                    <MagneticWrap strength={0.28}>
                      <motion.button
                        whileHover={{ y: -2, scale: 1.02 }}
                        whileTap={{ scale: 0.97 }}
                        type="button"
                        onClick={onOpenOnlineMela}
                        className="group relative overflow-hidden inline-flex items-center gap-2.5 min-h-[44px] px-4 py-2 text-sm font-semibold text-amber-100 hover:text-white bg-gradient-to-r from-[#0A0D16] via-[#121726] to-[#0A0D16] border border-amber-400/45 hover:border-amber-300/80 rounded-lg shadow-[0_10px_28px_rgba(217,175,78,0.2)] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                      >
                        <div className="relative z-10 w-7 h-7 rounded-md bg-black border border-amber-400/50 overflow-hidden shrink-0 shadow-inner">
                          <img
                            src="/assets/aistudio/image_610f3d0d_5a3ef1fe.jpg"
                            alt="Online Mela Logo"
                            className="w-full h-full object-cover object-[50%_38%] scale-[1.35]"
                          />
                        </div>
                        <span className="relative z-10 tracking-tight">
                          Online Mela Admin Panel
                        </span>
                      </motion.button>
                    </MagneticWrap>
                    <MagneticWrap strength={0.28}>
                      <motion.a
                        whileHover={{ y: -2, scale: 1.02 }}
                        whileTap={{ scale: 0.97 }}
                        href="#admin"
                        onClick={(e) => {
                          e.preventDefault();
                          onOpenAdmin();
                        }}
                        className="group relative overflow-hidden inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-semibold text-white bg-slate-900/90 hover:bg-slate-800 border border-white/20 hover:border-red-400/60 rounded-lg shadow-[0_8px_24px_rgba(0,0,0,0.35)] transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                      >
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-white/0 via-white/15 to-white/0"
                        />
                        <Shield className="relative z-10 w-4 h-4 text-red-400 shrink-0" />
                        <span className="relative z-10 tracking-tight">Admin Panel</span>
                      </motion.a>
                    </MagneticWrap>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0.9, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  style={prefersReduced ? undefined : { y: heroPortraitY }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="lg:col-span-5 relative flex flex-col will-change-transform"
                >
                  {/* Animated subtle orbital aura behind Hero portrait */}
                  {!prefersReduced && (
                    <motion.div
                      aria-hidden="true"
                      animate={{ scale: [1, 1.08, 1], opacity: [0.3, 0.55, 0.3] }}
                      transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                      className="pointer-events-none absolute -inset-3 rounded-2xl bg-gradient-to-tr from-red-600/20 via-transparent to-amber-500/15 blur-xl"
                    />
                  )}
                  <TiltCard3D maxTilt={5} className="relative flex-1 flex flex-col">
                    <div className="nextgen-prism-border group relative flex-1 min-h-[340px] lg:min-h-[430px] rounded-2xl overflow-hidden border border-white/15 bg-slate-900/90 shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.92 }}
                        aria-label="Inspect full creator portrait"
                        onClick={() =>
                          setActiveAsset({
                            id: 'hero-portrait-preview',
                            src: siteConfig.heroPortraitSrc,
                            title: 'Blame Riad — Official Creator Portrait',
                            caption:
                              'Official creator photograph for Blame Riad across Facebook, YouTube, and brand sponsorships.',
                            category: 'formal',
                            aspect: 'square',
                            resolutionLabel: 'Executive Suit · Editorial',
                            usageNote: 'Primary creator portrait displayed on Blame Riad brand hub.',
                          })
                        }
                        className="absolute top-3 right-3 z-20 inline-flex items-center justify-center w-9 h-9 rounded-lg bg-black/65 text-white border border-white/15 opacity-80 group-hover:opacity-100 hover:bg-red-600/90 hover:border-red-400/50 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                      >
                        <Maximize2 className="w-4 h-4" />
                      </motion.button>
                      <motion.div
                        animate={
                          isMotionPlaying
                            ? { scale: [1, 1.06, 1], y: [0, -6, 0] }
                            : { scale: 1, y: 0 }
                        }
                        transition={
                          isMotionPlaying
                            ? { duration: 14, repeat: Infinity, ease: 'easeInOut' }
                            : { duration: 0.3 }
                        }
                        className="w-full h-full"
                      >
                        <ResilientImage
                          src={siteConfig.heroPortraitSrc}
                          alt="Blame Riad — Bangladeshi digital creator official portrait"
                          title="Blame Riad Official Portrait"
                          className="w-full h-full object-cover object-top"
                        />
                      </motion.div>
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/60 to-transparent p-4">
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-xs font-mono text-slate-300 truncate">
                              Backdrop Reel · {activeScene.label}
                            </p>
                          </div>
                          <motion.button
                            whileHover={{ scale: 1.04 }}
                            whileTap={{ scale: 0.94 }}
                            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                            type="button"
                            onClick={() => setIsMotionPlaying((prev) => !prev)}
                            className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 text-xs font-medium text-white bg-white/15 hover:bg-white/25 border border-white/20 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                          >
                            {isMotionPlaying ? (
                              <>
                                <Pause className="w-3.5 h-3.5" />
                                Pause Reel
                              </>
                            ) : (
                              <>
                                <Play className="w-3.5 h-3.5" />
                                Play Reel
                              </>
                            )}
                          </motion.button>
                        </div>

                        {/* Interactive Scene Scrubber */}
                        <div className="grid grid-cols-4 gap-1.5 mt-3">
                          {HERO_REEL_SCENES.map((scene, idx) => {
                            const isCurrent = idx === reelIndex;
                            return (
                              <motion.button
                                key={scene.id}
                                type="button"
                                whileHover={{ scaleY: 1.5 }}
                                whileTap={{ scale: 0.95 }}
                                transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                                onClick={() => setReelIndex(idx)}
                                aria-label={`Switch background reel scene to ${scene.label}`}
                                className="group py-1.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 rounded"
                              >
                                <div className="h-1 w-full rounded-sm bg-white/20 overflow-hidden">
                                  <motion.div
                                    className="h-full bg-red-500"
                                    initial={false}
                                    animate={{
                                      width: isCurrent ? '100%' : idx < reelIndex ? '100%' : '0%',
                                      opacity: isCurrent ? 1 : 0.45,
                                    }}
                                    transition={{
                                      duration: isCurrent && isMotionPlaying ? 5.2 : 0.25,
                                      ease: 'linear',
                                    }}
                                  />
                                </div>
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </TiltCard3D>
                </motion.div>
              </div>

              {/* Full-Width 4-Column Key Metrics Strip Below Hero Split */}
              <div className="nextgen-prism-border mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-white/15 rounded-2xl bg-white/[0.04] backdrop-blur-xl divide-y sm:divide-y-0 sm:divide-x divide-white/10 shadow-[0_18px_50px_rgba(0,0,0,0.4)]">
                {[
                  {
                    label: 'Official Designation',
                    value: 'Creator & Vlogger',
                    sub: 'Blame Riad · Bangladesh',
                  },
                  {
                    label: 'Real-Time FB & YT Counter',
                    value: `${liveChannelCounts.facebook.toLocaleString()} · ${liveChannelCounts.youtube.toLocaleString()}`,
                    sub: `${siteConfig.facebookHandle} · Live Sync Active`,
                  },
                  {
                    label: 'Core Content Focus',
                    value: 'Vlogs, Bikes & Gaming',
                    sub: 'Lifestyle Vlogs · Free Fire Rooms',
                  },
                  {
                    label: 'Brand Partnerships',
                    value: 'Open for Promo Ads',
                    sub: `${siteConfig.contactWhatsApp} · ${siteConfig.contactPhone}`,
                  },
                ].map((metric, idx) => (
                  <motion.div
                    key={metric.label}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ y: -2 }}
                    transition={{ duration: 0.35, delay: 0.1 + idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
                    className="group relative p-6 hover:bg-white/[0.06] transition-colors overflow-hidden"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 left-0 h-[2px] w-0 bg-gradient-to-r from-red-500 to-amber-400 group-hover:w-full transition-all duration-300"
                    />
                    <p className="text-xs text-slate-300">{metric.label}</p>
                    <p className="text-lg font-semibold text-white mt-1 tabular-nums">
                      {metric.value}
                    </p>
                    <p className="text-xs font-mono text-slate-300 mt-1 truncate">{metric.sub}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          <KineticMarquee />

          <SocialDashboard
            facebookHandle={siteConfig.facebookHandle}
            facebookUrl={siteConfig.facebookUrl}
            youtubeUrl={siteConfig.youtubeUrl}
            facebookBaseline={siteConfig.facebookCount}
            youtubeBaseline={siteConfig.youtubeCount}
            onNotify={onNotify}
            onLiveCountsChange={setLiveChannelCounts}
          />

          <AboutBlameSection
            heroPortraitSrc={siteConfig.heroPortraitSrc}
            facebookHandle={siteConfig.facebookHandle}
            facebookUrl={siteConfig.facebookUrl}
            youtubeUrl={siteConfig.youtubeUrl}
            instagramUrl={siteConfig.instagramUrl}
            tiktokUrl={siteConfig.tiktokUrl}
            shortBiography={siteConfig.shortBiography}
            officialShortUrl={siteConfig.officialShortUrl}
            contactWhatsApp={siteConfig.contactWhatsApp}
            contactPhone={siteConfig.contactPhone}
            onSelectAsset={setActiveAsset}
            onOpenSendMessage={openSendMessage}
            onNotify={onNotify}
          />

          <PictureAlbumSection
            heroPortraitSrc={siteConfig.heroPortraitSrc}
            onSelectAsset={setActiveAsset}
            onNotify={onNotify}
          />

          <BrandBookingSection
            facebookHandle={siteConfig.facebookHandle}
            facebookUrl={siteConfig.facebookUrl}
            contactWhatsApp={siteConfig.contactWhatsApp}
            contactPhone={siteConfig.contactPhone}
            officialShortUrl={siteConfig.officialShortUrl}
            inquiries={sessionInquiries}
            onSubmitInquiry={onSubmitInquiry}
            onDeleteInquiry={onDeleteSessionInquiry}
            onNotify={onNotify}
          />

          <MediaStrategySection
            actionStatuses={actionStatuses}
            outreachLog={outreachLog}
          />

          <PitchStudioSection
            facebookHandle={siteConfig.facebookHandle}
            facebookUrl={siteConfig.facebookUrl}
            onNotify={onNotify}
          />

          <SocialInsights facebookHandle={siteConfig.facebookHandle} />
        </main>

        <footer className="relative z-10 border-t border-slate-800/80 bg-[#090D16] py-10">
          <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
            <div>
              <p className="font-semibold text-white">
                Blame Riad · Digital Creator &amp; Brand Hub
              </p>
              <p className="mt-1">
                Dhaka, Bangladesh · Facebook &amp; YouTube ({siteConfig.facebookHandle}) · Open for
                Brand Promotional Ads
              </p>
              <p className="mt-1.5 font-mono text-slate-300 flex flex-wrap items-center gap-x-2 gap-y-1">
                <motion.a
                  whileHover={{ y: -1, scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  href={siteConfig.officialShortUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-red-400 hover:text-red-300 transition-colors inline-block"
                >
                  is.gd/blameriad
                </motion.a>
                <span aria-hidden="true">·</span>
                <motion.a
                  whileHover={{ y: -1, scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors inline-block"
                >
                  WhatsApp: {siteConfig.contactWhatsApp}
                </motion.a>
                <span aria-hidden="true">·</span>
                <motion.a
                  whileHover={{ y: -1, scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  href={telLink}
                  className="hover:text-white transition-colors inline-block"
                >
                  Call: {siteConfig.contactPhone}
                </motion.a>
              </p>
              <p className="mt-2 text-slate-500">© 2026 Blame Riad. All rights reserved.</p>
            </div>
            <div className="flex flex-wrap items-center gap-5">
              {[
                { href: '#social-dashboard', label: 'Live Counters' },
                { href: '#about-blame', label: 'About Blame' },
                { href: '#picture-album', label: 'Picture Album' },
                { href: '#media-roadmap', label: 'Strategy' },
                { href: '#brand-booking', label: 'Hire for Ads' },
                { href: '#social-insights', label: 'Analytics' },
              ].map((link) => (
                <motion.a
                  key={link.href}
                  href={link.href}
                  whileHover={{ y: -1.5, scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                  className="hover:text-white transition-colors whitespace-nowrap inline-block"
                >
                  {link.label}
                </motion.a>
              ))}
              <button
                type="button"
                onClick={openSendMessage}
                className="inline-flex items-center gap-1.5 text-slate-200 hover:text-white font-medium transition-colors whitespace-nowrap"
              >
                <Send className="w-3.5 h-3.5 text-red-400" />
                Send Message
              </button>
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-1.5 text-red-400 hover:text-red-300 font-medium transition-colors whitespace-nowrap"
              >
                <Shield className="w-3.5 h-3.5" />
                Admin Panel
              </button>
            </div>
          </div>
        </footer>

        <LightboxModal
          asset={activeAsset}
          isHeroPortrait={activeAsset ? activeAsset.src === siteConfig.heroPortraitSrc : false}
          isAdmin={isAdmin}
          onClose={() => setActiveAsset(null)}
          onCopyCaption={onCopyCaption}
          onSetAsHero={onSetAsHero}
          copiedId={copiedCaptionId}
        />

        <SupportWidget
          siteConfig={siteConfig}
          whatsappLink={whatsappLink}
          isOpen={supportOpen}
          onOpenChange={setSupportOpen}
          activeTab={supportTab}
          onTabChange={setSupportTab}
          onSubmitSupportMessage={onSubmitSupportMessage}
        />

        <AnimatePresence>
          {toastMessage && (
            <motion.div
              key="toast-notification"
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              role="status"
              aria-live="polite"
              className="fixed bottom-24 right-5 z-50 flex items-center gap-2.5 px-4 py-3 bg-slate-900 text-white text-xs font-medium rounded-lg shadow-lg border border-slate-800 no-print"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{toastMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
  );
}
