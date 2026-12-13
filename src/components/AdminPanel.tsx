import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  CircleDashed,
  Clock,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  Image as ImageIcon,
  Inbox,
  KeyRound,
  LayoutDashboard,
  Link2,
  Lock,
  LogIn,
  LogOut,
  Mail,
  MessageCircle,
  MessageSquare,
  Plus,
  RefreshCw,
  Save,
  Search,
  Shield,
  ShieldAlert,
  Sliders,
  Store,
  Target,
  Trash2,
  UserPlus,
} from 'lucide-react';
import {
  PRESS_ASSETS,
  PROMO_PACKAGES,
  STRATEGY_PILLARS,
  type ExtraSocialAccount,
  type MilestoneStatus,
  type OutreachLogEntry,
} from '../data/pressData';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  FIREBASE_AUTH_PROVIDERS_URL,
  type AdminRole,
  type AdminUserRecord,
  type InquiryStatus,
  type PromoInquiryRecord,
  type SiteConfigData,
  type StaffAccessLevel,
  type SupportMessageRecord,
  type SupportMessageStatus,
} from '../firebase';
import { ResilientImage } from './ResilientImage';
import { MotionSelect } from './MotionSelect';

type AdminTab =
  | 'overview'
  | 'site'
  | 'counters'
  | 'inquiries'
  | 'support'
  | 'strategy'
  | 'access';

type AuthFormMode = 'signin' | 'register' | 'reset';

interface AdminPanelProps {
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  staffRole: StaffAccessLevel;
  isLoadingData: boolean;
  siteConfig: SiteConfigData;
  extraChannels: ExtraSocialAccount[];
  promoInquiries: PromoInquiryRecord[];
  supportMessages: SupportMessageRecord[];
  actionStatuses: Record<string, MilestoneStatus>;
  outreachLog: OutreachLogEntry[];
  adminRoster: AdminUserRecord[];
  onSignIn: () => Promise<void>;
  onSignInEmailPassword: (email: string, password: string) => Promise<void>;
  onRegisterEmailPassword: (email: string, password: string) => Promise<void>;
  onSendPasswordReset: (email: string) => Promise<void>;
  onResendVerification: () => Promise<void>;
  onRefreshAuthUser: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onCloseAdmin: () => void;
  onOpenOnlineMela: () => void;
  onSaveSiteConfig: (next: SiteConfigData) => Promise<void>;
  onAddExtraChannel: (platform: string, handle: string, url: string) => Promise<void>;
  onDeleteExtraChannel: (id: string) => Promise<void>;
  onUpdateInquiryStatus: (id: string, status: InquiryStatus) => Promise<void>;
  onDeleteInquiry: (id: string) => Promise<void>;
  onUpdateSupportMessage: (
    id: string,
    status: SupportMessageStatus,
    adminReply: string
  ) => Promise<void>;
  onDeleteSupportMessage: (id: string) => Promise<void>;
  onUpdateMilestoneStatus: (actionId: string, status: MilestoneStatus) => Promise<void>;
  onAddOutreachEntry: (entry: Omit<OutreachLogEntry, 'id'>) => Promise<void>;
  onUpdateOutreachStatus: (id: string, status: MilestoneStatus) => Promise<void>;
  onDeleteOutreachEntry: (id: string) => Promise<void>;
  onAddAdminUser: (uid: string, email: string, role: AdminRole) => Promise<boolean>;
  onRemoveAdminUser: (uid: string) => Promise<void>;
  onRefreshAll: () => Promise<void>;
  onNotify: (msg: string) => void;
}

const ADMIN_NAV_ITEMS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'support', label: 'Support Inbox', icon: MessageSquare },
  { id: 'inquiries', label: 'Promo Inquiries', icon: Inbox },
  { id: 'site', label: 'Site & Channels', icon: Globe },
  { id: 'counters', label: 'Counters & Hero', icon: Sliders },
  { id: 'strategy', label: 'Strategy & Outreach', icon: Target },
  { id: 'access', label: 'Authorized Admins', icon: Shield },
];

const INQUIRY_STATUS_STYLE: Record<InquiryStatus, string> = {
  new: 'text-cyan-300 bg-cyan-950/60 border-cyan-800/70',
  reviewed: 'text-amber-300 bg-amber-950/60 border-amber-800/70',
  booked: 'text-emerald-300 bg-emerald-950/60 border-emerald-800/70',
  archived: 'text-slate-400 bg-slate-900 border-slate-700',
};

const SUPPORT_STATUS_STYLE: Record<SupportMessageStatus, string> = {
  open: 'text-red-300 bg-red-950/60 border-red-800/70',
  replied: 'text-amber-300 bg-amber-950/60 border-amber-800/70',
  resolved: 'text-emerald-300 bg-emerald-950/60 border-emerald-800/70',
};

const MILESTONE_BADGE_STYLE: Record<
  MilestoneStatus,
  { label: string; style: string }
> = {
  planned: {
    label: 'Planned',
    style: 'text-slate-200 bg-slate-800 border-slate-700',
  },
  in_progress: {
    label: 'In Progress',
    style: 'text-amber-300 bg-amber-950/60 border-amber-800/70',
  },
  completed: {
    label: 'Completed',
    style: 'text-emerald-300 bg-emerald-950/60 border-emerald-800/70',
  },
};

function parseAuthError(error: unknown): { code: string; message: string } {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';
  switch (code) {
    case 'auth/operation-not-allowed':
      return {
        code,
        message:
          'Email/Password sign-in is not yet enabled in Firebase Console for this project. Enable it under Authentication -> Sign-in method, or sign in with Google below.',
      };
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return {
        code,
        message: 'Incorrect user ID or password. Please verify your credentials or continue with Google.',
      };
    case 'auth/email-already-in-use':
      return {
        code,
        message: 'This email already exists in Firebase Authentication. Sign in directly or continue with Google.',
      };
    case 'auth/weak-password':
      return {
        code,
        message: 'Password must be at least 6 characters long.',
      };
    case 'auth/too-many-requests':
      return {
        code,
        message: 'Too many login attempts. Please wait a moment and try again.',
      };
    default:
      return {
        code,
        message:
          error instanceof Error ? error.message : 'Authentication failed. Please try again.',
      };
  }
}

export function AdminPanel({
  authReady,
  user,
  isAdmin,
  staffRole,
  isLoadingData,
  siteConfig,
  extraChannels,
  promoInquiries,
  supportMessages,
  actionStatuses,
  outreachLog,
  adminRoster,
  onSignIn,
  onSignInEmailPassword,
  onRegisterEmailPassword,
  onSendPasswordReset,
  onResendVerification,
  onRefreshAuthUser,
  onSignOut,
  onCloseAdmin,
  onOpenOnlineMela,
  onSaveSiteConfig,
  onAddExtraChannel,
  onDeleteExtraChannel,
  onUpdateInquiryStatus,
  onDeleteInquiry,
  onUpdateSupportMessage,
  onDeleteSupportMessage,
  onUpdateMilestoneStatus,
  onAddOutreachEntry,
  onUpdateOutreachStatus,
  onDeleteOutreachEntry,
  onAddAdminUser,
  onRemoveAdminUser,
  onRefreshAll,
  onNotify,
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [draftConfig, setDraftConfig] = useState<SiteConfigData>(siteConfig);
  const [isSavingConfig, setIsSavingConfig] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);

  // Email & Password authentication form state
  const [authMode, setAuthMode] = useState<AuthFormMode>('signin');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<{ code: string; message: string } | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [isCheckingVerification, setIsCheckingVerification] = useState(false);

  // Sync draftConfig when parent siteConfig refreshes externally
  const lastSyncedSnapshotRef = useRef(JSON.stringify(siteConfig));
  useEffect(() => {
    const incomingSnapshot = JSON.stringify(siteConfig);
    if (incomingSnapshot !== lastSyncedSnapshotRef.current) {
      lastSyncedSnapshotRef.current = incomingSnapshot;
      setDraftConfig(siteConfig);
    }
  }, [siteConfig]);

  // Extra channel form state
  const [newPlatform, setNewPlatform] = useState('');
  const [newHandle, setNewHandle] = useState('');
  const [newChannelUrl, setNewChannelUrl] = useState('');

  // Inquiry filter & search
  const [inquiryFilter, setInquiryFilter] = useState<'all' | InquiryStatus>('all');
  const [inquiryQuery, setInquiryQuery] = useState('');

  // Support Inbox filter, search & draft replies
  const [supportFilter, setSupportFilter] = useState<'all' | SupportMessageStatus>('all');
  const [supportQuery, setSupportQuery] = useState('');
  const [supportReplyDrafts, setSupportReplyDrafts] = useState<Record<string, string>>({});

  // Outreach add form
  const [outletInput, setOutletInput] = useState('');
  const [sectionInput, setSectionInput] = useState('');
  const [angleInput, setAngleInput] = useState('');
  const [dateInput, setDateInput] = useState('2026-12-20');

  // Admin add form (Main Admin only)
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminRole, setNewAdminRole] = useState<'management' | 'moderator'>('management');

  const isMainAdmin = staffRole === 'main_admin';
  const canManageSite = staffRole === 'main_admin' || staffRole === 'management';
  const visibleNavItems = ADMIN_NAV_ITEMS.filter((item) => {
    if (item.id === 'access') return isMainAdmin;
    if (item.id === 'site' || item.id === 'counters') return canManageSite;
    return true;
  });
  const safeActiveTab: AdminTab = visibleNavItems.some((item) => item.id === activeTab)
    ? activeTab
    : 'overview';

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setAuthNotice(null);
    setIsSigningIn(true);
    try {
      await onSignIn();
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleCredentialsSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthNotice(null);
    setIsSigningIn(true);
    try {
      if (authMode === 'signin') {
        await onSignInEmailPassword(emailInput, passwordInput);
        setPasswordInput('');
      } else if (authMode === 'register') {
        await onRegisterEmailPassword(emailInput, passwordInput);
        setPasswordInput('');
        setAuthNotice(
          `Account created for ${emailInput.trim()}. Please verify your email inbox if prompted.`
        );
      } else {
        await onSendPasswordReset(emailInput);
        setAuthNotice(
          `Password setup / reset email sent to ${emailInput.trim()}. Check your inbox to set your password.`
        );
        setAuthMode('signin');
      }
    } catch (error) {
      setAuthError(parseAuthError(error));
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSaveConfigSubmit = async (e?: FormEvent) => {
    e?.preventDefault();
    setIsSavingConfig(true);
    try {
      await onSaveSiteConfig(draftConfig);
    } finally {
      setIsSavingConfig(false);
    }
  };

  const handleSelectHeroPortrait = async (src: string) => {
    const next = { ...draftConfig, heroPortraitSrc: src };
    setDraftConfig(next);
    setIsSavingConfig(true);
    try {
      await onSaveSiteConfig(next);
    } finally {
      setIsSavingConfig(false);
    }
  };

  const [isAddingChannel, setIsAddingChannel] = useState(false);
  const [isAddingOutreach, setIsAddingOutreach] = useState(false);
  const [isAddingAdmin, setIsAddingAdmin] = useState(false);

  const handleCreateChannel = async (e: FormEvent) => {
    e.preventDefault();
    if (isAddingChannel || !newPlatform.trim() || !newChannelUrl.trim()) return;
    setIsAddingChannel(true);
    try {
      await onAddExtraChannel(
        newPlatform.trim(),
        newHandle.trim() || '@blameriad',
        newChannelUrl.trim()
      );
      setNewPlatform('');
      setNewHandle('');
      setNewChannelUrl('');
    } finally {
      setIsAddingChannel(false);
    }
  };

  const handleCreateOutreach = async (e: FormEvent) => {
    e.preventDefault();
    if (isAddingOutreach || !outletInput.trim() || !angleInput.trim()) return;
    setIsAddingOutreach(true);
    try {
      await onAddOutreachEntry({
        outlet: outletInput.trim(),
        section: sectionInput.trim() || 'Digital & Youth Desk',
        angle: angleInput.trim(),
        date: dateInput || '2026-12-20',
        status: 'planned',
      });
      setOutletInput('');
      setSectionInput('');
      setAngleInput('');
    } finally {
      setIsAddingOutreach(false);
    }
  };

  const handleCreateAdmin = async (e: FormEvent) => {
    e.preventDefault();
    if (isAddingAdmin || !isMainAdmin || !newAdminUid.trim() || !newAdminEmail.trim()) return;
    setIsAddingAdmin(true);
    try {
      const created = await onAddAdminUser(
        newAdminUid.trim(),
        newAdminEmail.trim(),
        newAdminRole
      );
      if (created) {
        setNewAdminUid('');
        setNewAdminEmail('');
        setNewAdminRole('management');
      }
    } finally {
      setIsAddingAdmin(false);
    }
  };

  const allActions = STRATEGY_PILLARS.flatMap((p) => p.actions);
  const completedActionsCount = allActions.filter(
    (a) => (actionStatuses[a.id] ?? a.defaultStatus) === 'completed'
  ).length;
  const newInquiriesCount = promoInquiries.filter((i) => i.status === 'new').length;
  const openSupportCount = supportMessages.filter((m) => m.status === 'open').length;

  const filteredInquiries = promoInquiries.filter((inq) => {
    if (inquiryFilter !== 'all' && inq.status !== inquiryFilter) return false;
    if (!inquiryQuery.trim()) return true;
    const q = inquiryQuery.trim().toLowerCase();
    return (
      inq.brandName.toLowerCase().includes(q) ||
      inq.contactInfo.toLowerCase().includes(q) ||
      inq.brief.toLowerCase().includes(q) ||
      inq.platform.toLowerCase().includes(q)
    );
  });

  const filteredSupportMessages = supportMessages.filter((msg) => {
    if (supportFilter !== 'all' && msg.status !== supportFilter) return false;
    if (!supportQuery.trim()) return true;
    const q = supportQuery.trim().toLowerCase();
    return (
      msg.visitorName.toLowerCase().includes(q) ||
      msg.visitorContact.toLowerCase().includes(q) ||
      msg.topic.toLowerCase().includes(q) ||
      msg.message.toLowerCase().includes(q)
    );
  });

  // 1. Auth Loading Gate
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#060912] text-slate-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl border border-slate-800 bg-[#0D1322] p-8 text-center space-y-4">
          <RefreshCw className="w-6 h-6 text-red-400 animate-spin mx-auto" />
          <h1 className="text-lg font-display font-semibold text-white">
            Checking Admin Session
          </h1>
          <p className="text-xs text-slate-400">
            Verifying Google authentication status with Firebase...
          </p>
        </div>
      </div>
    );
  }

  // 2. Unauthenticated Sign-In Screen (User ID & Password + Google Sign-In)
  if (!user) {
    return (
      <div className="min-h-screen bg-[#060912] text-slate-100 flex flex-col">
        <header className="h-16 border-b border-slate-800/80 px-6 flex items-center justify-between bg-[#090D16]">
          <div className="flex items-center gap-3">
            <span className="text-base font-display font-bold text-white whitespace-nowrap">
              Blame Riad
            </span>
            <span className="text-slate-600">/</span>
            <span className="text-xs font-mono text-slate-400">Website Admin Panel</span>
          </div>
          <button
            type="button"
            onClick={onCloseAdmin}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 text-xs font-medium text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Public Site
          </button>
        </header>

        <main className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl border border-slate-800 bg-[#0D1322] p-7 sm:p-8 space-y-6 shadow-2xl">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-mono text-red-400">
                <Shield className="w-4 h-4" />
                <span>Protected Site Management</span>
              </div>
              <h1 className="text-2xl font-display font-semibold text-white [text-wrap:balance]">
                {authMode === 'signin'
                  ? 'Sign in to Blame Riad Admin'
                  : authMode === 'register'
                    ? 'First-Time Password Setup'
                    : 'Reset Admin Password'}
              </h1>
              <p className="text-xs text-slate-400 leading-relaxed">
                {authMode === 'signin'
                  ? 'Enter your authorized admin user ID (email) and password, or continue with Google.'
                  : authMode === 'register'
                    ? 'Register your authorized email with a password in Firebase Authentication.'
                    : 'Send a password setup or reset link to your authorized admin email.'}
              </p>
            </div>

            {authNotice && (
              <div className="p-3.5 rounded-xl bg-emerald-950/50 border border-emerald-800/70 text-xs text-emerald-200 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{authNotice}</span>
              </div>
            )}

            {authError && (
              <div className="p-3.5 rounded-xl bg-red-950/50 border border-red-800/70 text-xs text-red-200 space-y-2">
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <span>{authError.message}</span>
                </div>
                {authError.code === 'auth/operation-not-allowed' && (
                  <a
                    href={FIREBASE_AUTH_PROVIDERS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-cyan-300 hover:text-cyan-200 underline underline-offset-2 ml-6"
                  >
                    Open Firebase Sign-in Providers
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            )}

            <form onSubmit={handleCredentialsSubmit} className="space-y-4">
              <div>
                <label htmlFor="admin-login-email" className="block text-xs text-slate-300 mb-1.5">
                  User ID (Email)
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-login-email"
                    type="email"
                    required
                    autoComplete="username"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="Enter admin email"
                    className="w-full min-h-[42px] pl-10 pr-3.5 py-2 text-sm font-mono bg-[#060912] border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>
              </div>

              {authMode !== 'reset' && (
                <div>
                  <label
                    htmlFor="admin-login-password"
                    className="block text-xs text-slate-300 mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="admin-login-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete={
                        authMode === 'signin' ? 'current-password' : 'new-password'
                      }
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="Enter admin password"
                      className="w-full min-h-[42px] pl-10 pr-10 py-2 text-sm bg-[#060912] border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white transition-colors"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isSigningIn}
                className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-lg transition-colors"
              >
                {authMode === 'reset' ? (
                  <KeyRound className="w-4 h-4" />
                ) : (
                  <LogIn className="w-4 h-4" />
                )}
                {isSigningIn
                  ? 'Please wait...'
                  : authMode === 'signin'
                    ? 'Sign In to Admin Panel'
                    : authMode === 'register'
                      ? 'Create Password Login'
                      : 'Send Password Reset Email'}
              </button>
            </form>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-slate-800" />
              <span className="shrink mx-3 text-[11px] font-mono uppercase tracking-wider text-slate-500">
                or
              </span>
              <div className="flex-grow border-t border-slate-800" />
            </div>

            <button
              type="button"
              disabled={isSigningIn}
              onClick={handleGoogleSignIn}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[42px] px-5 py-2 text-xs font-medium text-slate-100 bg-slate-900 hover:bg-slate-800 border border-slate-700 disabled:opacity-60 rounded-lg transition-colors"
            >
              <LogIn className="w-3.5 h-3.5 text-red-400" />
              Continue with Google
            </button>
          </div>
        </main>
      </div>
    );
  }

  // 3a. Email Verification Pending Gate for Bootstrapped Admin Password Account
  if (
    !isAdmin &&
    !user.emailVerified &&
    user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()
  ) {
    return (
      <div className="min-h-screen bg-[#060912] text-slate-100 flex flex-col">
        <header className="h-16 border-b border-slate-800/80 px-6 flex items-center justify-between bg-[#090D16]">
          <div className="flex items-center gap-3">
            <span className="text-base font-display font-bold text-white whitespace-nowrap">
              Blame Riad
            </span>
            <span className="text-slate-600">/</span>
            <span className="text-xs font-mono text-slate-400">Website Admin Panel</span>
          </div>
          <button
            type="button"
            onClick={onCloseAdmin}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 text-xs font-medium text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Public Site
          </button>
        </header>

        <main className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl border border-amber-800/70 bg-[#0D1322] p-8 space-y-5 shadow-2xl">
            <div className="inline-flex items-center gap-2 text-amber-300">
              <Mail className="w-5 h-5" />
              <h1 className="text-xl font-display font-semibold text-white">
                Verify Admin Email Once
              </h1>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              Signed in as <span className="font-mono text-white">{user.email}</span>. To unlock
              Firestore admin writes safely, click the verification link sent to your inbox, then
              refresh status—or sign in once with Google.
            </p>
            <div className="flex flex-col gap-2.5 pt-1">
              <button
                type="button"
                disabled={isCheckingVerification}
                onClick={async () => {
                  setIsCheckingVerification(true);
                  try {
                    await onRefreshAuthUser();
                  } finally {
                    setIsCheckingVerification(false);
                  }
                }}
                className="w-full inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 text-xs font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-lg transition-colors"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${isCheckingVerification ? 'animate-spin' : ''}`}
                />
                I&apos;ve Verified — Check Status
              </button>
              <button
                type="button"
                onClick={() => void onResendVerification()}
                className="w-full inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
              >
                <Mail className="w-3.5 h-3.5" />
                Resend Verification Email
              </button>
              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="w-full inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 text-xs font-medium text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-lg transition-colors"
              >
                <LogIn className="w-3.5 h-3.5 text-red-400" />
                Verify Instantly via Google Sign-In
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center justify-center gap-1.5 min-h-[36px] px-4 py-1.5 text-xs font-medium text-slate-400 hover:text-white transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // 3b. Authenticated Non-Admin Access Denied Screen
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#060912] text-slate-100 flex flex-col">
        <header className="h-16 border-b border-slate-800/80 px-6 flex items-center justify-between bg-[#090D16]">
          <div className="flex items-center gap-3">
            <span className="text-base font-display font-bold text-white whitespace-nowrap">
              Blame Riad
            </span>
            <span className="text-slate-600">/</span>
            <span className="text-xs font-mono text-slate-400">Website Admin Panel</span>
          </div>
          <button
            type="button"
            onClick={onCloseAdmin}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 text-xs font-medium text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Public Site
          </button>
        </header>

        <main className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl border border-red-900/60 bg-[#0D1322] p-8 space-y-5 shadow-2xl">
            <div className="inline-flex items-center gap-2 text-red-400">
              <ShieldAlert className="w-5 h-5" />
              <h1 className="text-xl font-display font-semibold text-white">
                Admin Access Restricted
              </h1>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              Signed in as <span className="font-mono text-white">{user.email}</span>. This account
              is not listed as an authorized website administrator.
            </p>
            <div className="p-3.5 rounded-lg bg-[#080C16] border border-slate-800 text-xs text-slate-400 space-y-1">
              <p>Your Account UID (share with owner if requesting access):</p>
              <p className="font-mono text-slate-200 break-all select-all">{user.uid}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 text-xs font-medium text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                Switch Account
              </button>
              <button
                type="button"
                onClick={onCloseAdmin}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 text-xs font-medium text-slate-300 hover:text-white transition-colors"
              >
                Return to Website
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // 4. Verified Website Admin Console
  return (
    <div className="min-h-screen bg-[#060912] text-slate-100 flex flex-col">
      {/* Top Admin Header Bar */}
      <header className="sticky top-0 z-40 h-16 border-b border-slate-800 bg-[#090D16]/95 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="text-base font-display font-bold text-white whitespace-nowrap shrink-0">
            Blame Riad
          </span>
          <span className="text-slate-600 hidden sm:inline" aria-hidden="true">
            /
          </span>
          <span className="text-xs font-mono text-slate-400 hidden sm:inline whitespace-nowrap">
            Website Admin
          </span>
          <span className="text-slate-600 hidden md:inline" aria-hidden="true">
            /
          </span>
          <span className="text-xs font-medium text-slate-200 hidden md:inline truncate">
            {visibleNavItems.find((n) => n.id === safeActiveTab)?.label}
          </span>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenOnlineMela}
            className="inline-flex items-center gap-2 min-h-[38px] px-3 py-1.5 text-xs font-semibold text-amber-100 hover:text-white bg-[#0B0F1A] hover:bg-[#13192B] border border-amber-400/45 hover:border-amber-300/75 rounded-lg shadow-sm transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="w-5 h-5 rounded bg-black border border-amber-400/40 overflow-hidden shrink-0">
              <img
                src="/assets/aistudio/image_610f3d0d_5a3ef1fe.jpg"
                alt="Online Mela Logo"
                className="w-full h-full object-cover object-[50%_38%] scale-[1.35]"
              />
            </span>
            <span className="hidden sm:inline">Online Mela Admin Panel</span>
            <span className="sm:hidden">Online Mela</span>
          </button>

          <button
            type="button"
            disabled={isLoadingData}
            onClick={() => void onRefreshAll()}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoadingData ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <button
            type="button"
            onClick={onCloseAdmin}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Public Site
          </button>

          <button
            type="button"
            onClick={onSignOut}
            title={`Signed in as ${user.email}`}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Sign Out</span>
          </button>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Sidebar Navigation (250px on desktop, scrollable tab strip on mobile) */}
        <aside className="lg:w-[250px] shrink-0 border-b lg:border-b-0 lg:border-r border-slate-800 bg-[#090D16] p-3 lg:p-5 flex lg:flex-col justify-between gap-4">
          <nav
            aria-label="Admin sections"
            className="flex lg:flex-col gap-1.5 overflow-x-auto no-scrollbar"
          >
            {visibleNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = safeActiveTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex items-center justify-between gap-2.5 min-h-[40px] px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 text-left ${
                    isActive
                      ? 'bg-slate-800 text-white border border-slate-700'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900 border border-transparent'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-red-400' : 'text-slate-500'}`} />
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'inquiries' && newInquiriesCount > 0 && (
                    <span className="font-mono tabular-nums text-[11px] px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                      {newInquiriesCount}
                    </span>
                  )}
                  {item.id === 'support' && openSupportCount > 0 && (
                    <span className="font-mono tabular-nums text-[11px] px-1.5 py-0.5 rounded bg-red-950 text-red-300 border border-red-800">
                      {openSupportCount}
                    </span>
                  )}
                </button>
              );
            })}
            <button
              type="button"
              onClick={onOpenOnlineMela}
              className="lg:mt-3 inline-flex items-center justify-between gap-2 min-h-[42px] px-3 py-2 text-xs font-semibold rounded-lg bg-gradient-to-r from-[#0A0E19] via-[#131A2D] to-[#0A0E19] hover:from-[#11172A] hover:to-[#18213A] text-amber-100 hover:text-white border border-amber-400/45 hover:border-amber-300/75 shadow-sm transition-all whitespace-nowrap shrink-0 text-left cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <span className="w-5 h-5 rounded bg-black border border-amber-400/45 overflow-hidden shrink-0">
                  <img
                    src="/assets/aistudio/image_610f3d0d_5a3ef1fe.jpg"
                    alt="Online Mela Logo"
                    className="w-full h-full object-cover object-[50%_38%] scale-[1.35]"
                  />
                </span>
                <span>Online Mela Admin Panel</span>
              </span>
              <ExternalLink className="w-3.5 h-3.5 text-amber-300/80 shrink-0 hidden lg:inline" />
            </button>
          </nav>

          <div className="hidden lg:block pt-4 border-t border-slate-800 space-y-2 text-xs">
            <p className="text-slate-400">
              {isMainAdmin
                ? 'Main Admin (Owner)'
                : staffRole === 'moderator'
                  ? 'Moderator'
                  : 'Management'}
            </p>
            <p className="font-mono text-slate-200 truncate">{user.email}</p>
            <a
              href={siteConfig.officialShortUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-red-400 hover:text-red-300 font-mono pt-1"
            >
              <Link2 className="w-3.5 h-3.5" />
              <span>is.gd/blameriad</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </aside>

        {/* Main Workspace Canvas */}
        <main className="flex-1 p-5 sm:p-8 max-w-6xl w-full mx-auto space-y-8">
          {/* TAB 1: OVERVIEW */}
          {safeActiveTab === 'overview' && (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-display font-semibold text-white">
                    Website Overview &amp; Live Status
                  </h1>
                  <p className="text-sm text-slate-400 mt-1">
                    Central control console for Blame Riad&apos;s public creator website, inquiries,
                    and cloud-synced settings.
                  </p>
                </div>
                {canManageSite && (
                  <button
                    type="button"
                    disabled={isSavingConfig}
                    onClick={() => void handleSaveConfigSubmit()}
                    className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 text-xs font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <Save className="w-3.5 h-3.5" />
                    {isSavingConfig ? 'Syncing...' : 'Sync Config to Cloud'}
                  </button>
                )}
              </div>

              {/* Tabular KPI Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-slate-800 rounded-xl bg-[#0D1322] divide-y sm:divide-y-0 sm:divide-x divide-slate-800">
                <div className="p-5">
                  <p className="text-xs text-slate-400">Facebook Baseline</p>
                  <p className="text-2xl font-display font-semibold text-white mt-1.5 font-mono tabular-nums">
                    {siteConfig.facebookCount.toLocaleString()}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">{siteConfig.facebookHandle}</p>
                </div>
                <div className="p-5">
                  <p className="text-xs text-slate-400">YouTube Baseline</p>
                  <p className="text-2xl font-display font-semibold text-white mt-1.5 font-mono tabular-nums">
                    {siteConfig.youtubeCount.toLocaleString()}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">Channel Subscribers</p>
                </div>
                <div className="p-5">
                  <p className="text-xs text-slate-400">Promotional Inquiries</p>
                  <p className="text-2xl font-display font-semibold text-white mt-1.5 font-mono tabular-nums">
                    {promoInquiries.length}
                  </p>
                  <p className="text-xs text-cyan-300 mt-1 font-mono tabular-nums">
                    {newInquiriesCount} pending review
                  </p>
                </div>
                <div className="p-5">
                  <p className="text-xs text-slate-400">Strategy Milestones</p>
                  <p className="text-2xl font-display font-semibold text-white mt-1.5 font-mono tabular-nums">
                    {completedActionsCount} / {allActions.length}
                  </p>
                  <p className="text-xs text-slate-400 mt-1 font-mono tabular-nums">
                    {outreachLog.length} outreach logs
                  </p>
                </div>
              </div>

              {/* Quick Section Jump Cards */}
              <div
                className={`grid grid-cols-1 md:grid-cols-2 ${
                  canManageSite ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
                } gap-5`}
              >
                <div className="rounded-xl border border-slate-800 bg-[#0D1322] p-6 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <h2 className="text-base font-semibold text-white">
                      24/7 Support Inbox
                    </h2>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      View visitor support messages &amp; AI Live Chat handoffs ({openSupportCount}{' '}
                      open).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('support')}
                    className="inline-flex items-center justify-center min-h-[38px] px-4 py-2 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
                  >
                    Open Support ({supportMessages.length})
                  </button>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#0D1322] p-6 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <h2 className="text-base font-semibold text-white">
                      Brand Ad Inbox
                    </h2>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Review sponsor details, WhatsApp numbers, budget tiers, and update booking
                      statuses.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('inquiries')}
                    className="inline-flex items-center justify-center min-h-[38px] px-4 py-2 text-xs font-medium text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors"
                  >
                    Open Inquiries ({promoInquiries.length})
                  </button>
                </div>

                {canManageSite && (
                  <div className="rounded-xl border border-slate-800 bg-[#0D1322] p-6 flex flex-col justify-between gap-4">
                    <div className="space-y-1.5">
                      <h2 className="text-base font-semibold text-white">
                        Counters &amp; Hero Portrait
                      </h2>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        Adjust live Facebook/YouTube follower counts and switch the Hero portrait.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('counters')}
                      className="inline-flex items-center justify-center min-h-[38px] px-4 py-2 text-xs font-medium text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors"
                    >
                      Manage Counters &amp; Hero
                    </button>
                  </div>
                )}

                <div className="rounded-xl border border-slate-800 bg-[#0D1322] p-6 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <h2 className="text-base font-semibold text-white">
                      Fixed Strategy &amp; Outreach
                    </h2>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Update Planned, In Progress, or Completed statuses and outreach rows shown
                      read-only.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('strategy')}
                    className="inline-flex items-center justify-center min-h-[38px] px-4 py-2 text-xs font-medium text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors"
                  >
                    Edit Strategy &amp; Log
                  </button>
                </div>

                <div className="rounded-xl border border-amber-400/40 bg-gradient-to-br from-[#0B0F1A] via-[#101626] to-[#0D1322] p-6 flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="w-16 h-11 rounded-lg bg-black border border-amber-400/40 overflow-hidden p-1 flex items-center justify-center shrink-0">
                        <img
                          src="/assets/aistudio/image_610f3d0d_5a3ef1fe.jpg"
                          alt="Online Mela & Mobile Exchange Logo"
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-amber-300">
                        <Store className="w-3.5 h-3.5" />
                        Shop &amp; Mobile Exchange
                      </span>
                    </div>
                    <h2 className="text-base font-semibold text-white">
                      Online Mela Admin Panel
                    </h2>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Open the Online Mela dashboard for Role Admin &amp; Staff operations, cash
                      register, stock, commissions, and ledger.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenOnlineMela}
                    className="inline-flex items-center justify-center gap-2 min-h-[38px] px-4 py-2 text-xs font-semibold text-slate-950 bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500 hover:from-amber-200 hover:to-amber-400 rounded-lg transition-all cursor-pointer"
                  >
                    <Store className="w-3.5 h-3.5" />
                    Online Mela Admin Panel
                  </button>
                </div>
              </div>

              {/* Official Share Links Strip */}
              <div className="rounded-xl border border-slate-800 bg-[#0D1322] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-sm font-semibold text-white">Public Website Links</h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Changes saved in this Admin Panel sync to Firestore and reflect immediately on
                    your live site.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(siteConfig.officialShortUrl);
                        onNotify(`Copied ${siteConfig.officialShortUrl}`);
                      } catch {
                        onNotify('Clipboard access blocked — copy link manually');
                      }
                    }}
                    className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 text-xs font-mono text-slate-200 bg-slate-900 border border-slate-700 hover:bg-slate-800 rounded-lg transition-colors"
                  >
                    <Link2 className="w-3.5 h-3.5 text-red-400" />
                    {siteConfig.officialShortUrl}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SITE COPY & SOCIAL CHANNELS */}
          {safeActiveTab === 'site' && canManageSite && (
            <div className="space-y-8">
              <div>
                <h1 className="text-2xl font-display font-semibold text-white">
                  Site Identity, Bio &amp; Channels
                </h1>
                <p className="text-sm text-slate-400 mt-1">
                  Edit creator headlines, contact numbers, biography, and social channel URLs.
                </p>
              </div>

              <form
                onSubmit={handleSaveConfigSubmit}
                className="rounded-xl border border-slate-800 bg-[#0D1322] p-6 space-y-6"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="admin-hero-headline" className="block text-xs text-slate-300 mb-1.5">
                      Hero Headline
                    </label>
                    <input
                      id="admin-hero-headline"
                      type="text"
                      maxLength={140}
                      required
                      value={draftConfig.heroHeadline}
                      onChange={(e) =>
                        setDraftConfig({ ...draftConfig, heroHeadline: e.target.value })
                      }
                      className="w-full min-h-[40px] px-3.5 py-2 text-sm bg-[#060912] border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="admin-fb-handle" className="block text-xs text-slate-300 mb-1.5">
                      Creator Handle
                    </label>
                    <input
                      id="admin-fb-handle"
                      type="text"
                      maxLength={64}
                      required
                      value={draftConfig.facebookHandle}
                      onChange={(e) =>
                        setDraftConfig({ ...draftConfig, facebookHandle: e.target.value })
                      }
                      className="w-full min-h-[40px] px-3.5 py-2 text-sm font-mono bg-[#060912] border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="admin-hero-sub" className="block text-xs text-slate-300 mb-1.5">
                    Hero Description
                  </label>
                  <textarea
                    id="admin-hero-sub"
                    rows={3}
                    maxLength={500}
                    required
                    value={draftConfig.heroSubtitle}
                    onChange={(e) =>
                      setDraftConfig({ ...draftConfig, heroSubtitle: e.target.value })
                    }
                    className="w-full p-3.5 text-sm bg-[#060912] border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>

                <div>
                  <label htmlFor="admin-short-bio" className="block text-xs text-slate-300 mb-1.5">
                    About Blame — Short Biography
                  </label>
                  <textarea
                    id="admin-short-bio"
                    rows={3}
                    maxLength={1200}
                    required
                    value={draftConfig.shortBiography}
                    onChange={(e) =>
                      setDraftConfig({ ...draftConfig, shortBiography: e.target.value })
                    }
                    className="w-full p-3.5 text-sm bg-[#060912] border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-800">
                  <div>
                    <label htmlFor="admin-whatsapp" className="block text-xs text-slate-300 mb-1.5">
                      Booking WhatsApp
                    </label>
                    <input
                      id="admin-whatsapp"
                      type="text"
                      maxLength={40}
                      required
                      value={draftConfig.contactWhatsApp}
                      onChange={(e) =>
                        setDraftConfig({ ...draftConfig, contactWhatsApp: e.target.value })
                      }
                      className="w-full min-h-[40px] px-3.5 py-2 text-sm font-mono bg-[#060912] border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="admin-phone" className="block text-xs text-slate-300 mb-1.5">
                      Direct Voice Phone
                    </label>
                    <input
                      id="admin-phone"
                      type="text"
                      maxLength={40}
                      required
                      value={draftConfig.contactPhone}
                      onChange={(e) =>
                        setDraftConfig({ ...draftConfig, contactPhone: e.target.value })
                      }
                      className="w-full min-h-[40px] px-3.5 py-2 text-sm font-mono bg-[#060912] border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="admin-short-url" className="block text-xs text-slate-300 mb-1.5">
                      Official Short Link
                    </label>
                    <input
                      id="admin-short-url"
                      type="url"
                      maxLength={200}
                      required
                      value={draftConfig.officialShortUrl}
                      onChange={(e) =>
                        setDraftConfig({ ...draftConfig, officialShortUrl: e.target.value })
                      }
                      className="w-full min-h-[40px] px-3.5 py-2 text-sm font-mono bg-[#060912] border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-800">
                  <div>
                    <label htmlFor="admin-fb-url" className="block text-xs text-slate-300 mb-1.5">
                      Facebook Page URL
                    </label>
                    <input
                      id="admin-fb-url"
                      type="url"
                      maxLength={300}
                      value={draftConfig.facebookUrl}
                      onChange={(e) =>
                        setDraftConfig({ ...draftConfig, facebookUrl: e.target.value })
                      }
                      className="w-full min-h-[40px] px-3.5 py-2 text-sm bg-[#060912] border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="admin-yt-url" className="block text-xs text-slate-300 mb-1.5">
                      YouTube Channel URL
                    </label>
                    <input
                      id="admin-yt-url"
                      type="url"
                      maxLength={300}
                      value={draftConfig.youtubeUrl}
                      onChange={(e) =>
                        setDraftConfig({ ...draftConfig, youtubeUrl: e.target.value })
                      }
                      className="w-full min-h-[40px] px-3.5 py-2 text-sm bg-[#060912] border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="admin-ig-url" className="block text-xs text-slate-300 mb-1.5">
                      Instagram Profile URL
                    </label>
                    <input
                      id="admin-ig-url"
                      type="url"
                      maxLength={300}
                      value={draftConfig.instagramUrl}
                      onChange={(e) =>
                        setDraftConfig({ ...draftConfig, instagramUrl: e.target.value })
                      }
                      className="w-full min-h-[40px] px-3.5 py-2 text-sm bg-[#060912] border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="admin-tt-url" className="block text-xs text-slate-300 mb-1.5">
                      TikTok Profile URL
                    </label>
                    <input
                      id="admin-tt-url"
                      type="url"
                      maxLength={300}
                      value={draftConfig.tiktokUrl}
                      onChange={(e) =>
                        setDraftConfig({ ...draftConfig, tiktokUrl: e.target.value })
                      }
                      className="w-full min-h-[40px] px-3.5 py-2 text-sm bg-[#060912] border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={isSavingConfig}
                    className="inline-flex items-center gap-2 min-h-[42px] px-5 py-2 text-xs font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-lg transition-colors"
                  >
                    <Save className="w-4 h-4" />
                    {isSavingConfig ? 'Saving Changes...' : 'Save Site & Channels'}
                  </button>
                </div>
              </form>

              {/* Extra Direct Channels Manager */}
              <div className="rounded-xl border border-slate-800 bg-[#0D1322] p-6 space-y-5">
                <div>
                  <h2 className="text-base font-semibold text-white">
                    Custom Direct Channels
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Extra platforms added here appear in the top Direct Channels bar on the public
                    website.
                  </p>
                </div>

                <form
                  onSubmit={handleCreateChannel}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
                >
                  <div className="sm:col-span-3">
                    <label htmlFor="extra-platform" className="block text-xs text-slate-400 mb-1">
                      Platform
                    </label>
                    <input
                      id="extra-platform"
                      type="text"
                      required
                      maxLength={60}
                      value={newPlatform}
                      onChange={(e) => setNewPlatform(e.target.value)}
                      placeholder="e.g. X, Discord"
                      className="w-full min-h-[38px] px-3 py-1.5 text-xs bg-[#060912] border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label htmlFor="extra-handle" className="block text-xs text-slate-400 mb-1">
                      Handle
                    </label>
                    <input
                      id="extra-handle"
                      type="text"
                      maxLength={80}
                      value={newHandle}
                      onChange={(e) => setNewHandle(e.target.value)}
                      placeholder="@blameriad"
                      className="w-full min-h-[38px] px-3 py-1.5 text-xs font-mono bg-[#060912] border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label htmlFor="extra-url" className="block text-xs text-slate-400 mb-1">
                      URL
                    </label>
                    <input
                      id="extra-url"
                      type="text"
                      required
                      maxLength={300}
                      value={newChannelUrl}
                      onChange={(e) => setNewChannelUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full min-h-[38px] px-3 py-1.5 text-xs bg-[#060912] border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      disabled={isAddingChannel}
                      className="w-full inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 py-1.5 text-xs font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-lg transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      {isAddingChannel ? 'Adding...' : 'Add'}
                    </button>
                  </div>
                </form>

                {extraChannels.length === 0 ? (
                  <p className="text-xs text-slate-500 py-2">
                    No custom extra channels added yet.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-800 border-t border-slate-800">
                    {extraChannels.map((ch) => (
                      <div
                        key={ch.id}
                        className="py-3 flex items-center justify-between gap-4 text-sm"
                      >
                        <div className="min-w-0">
                          <p className="font-medium text-white">
                            {ch.platform}{' '}
                            <span className="font-mono text-xs text-slate-400">{ch.handle}</span>
                          </p>
                          <p className="text-xs text-slate-400 truncate">{ch.url}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void onDeleteExtraChannel(ch.id)}
                          aria-label={`Delete ${ch.platform}`}
                          className="inline-flex items-center justify-center min-w-[34px] min-h-[34px] rounded-md text-slate-400 hover:text-red-400 hover:bg-red-950/50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: LIVE COUNTERS & HERO PORTRAIT */}
          {safeActiveTab === 'counters' && canManageSite && (
            <div className="space-y-8">
              <div>
                <h1 className="text-2xl font-display font-semibold text-white">
                  Counter Baselines &amp; Hero Portrait
                </h1>
                <p className="text-sm text-slate-400 mt-1">
                  Calibrate real-time Facebook/YouTube follower baselines (hidden from public view)
                  and pick the active formal Hero portrait.
                </p>
              </div>

              <form
                onSubmit={handleSaveConfigSubmit}
                className="rounded-xl border border-slate-800 bg-[#0D1322] p-6 space-y-5"
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Activity className="w-4 h-4 text-red-400" />
                  <h2>Live Counter Baselines</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="admin-fb-count" className="block text-xs text-slate-300 mb-1.5">
                      Facebook Followers Baseline
                    </label>
                    <input
                      id="admin-fb-count"
                      type="number"
                      min={0}
                      max={1000000000}
                      value={draftConfig.facebookCount}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          facebookCount: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full min-h-[42px] px-3.5 py-2 text-sm font-mono tabular-nums bg-[#060912] border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="admin-yt-count" className="block text-xs text-slate-300 mb-1.5">
                      YouTube Subscribers Baseline
                    </label>
                    <input
                      id="admin-yt-count"
                      type="number"
                      min={0}
                      max={1000000000}
                      value={draftConfig.youtubeCount}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          youtubeCount: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full min-h-[42px] px-3.5 py-2 text-sm font-mono tabular-nums bg-[#060912] border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                  </div>
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={isSavingConfig}
                    className="inline-flex items-center gap-2 min-h-[40px] px-5 py-2 text-xs font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-lg transition-colors"
                  >
                    <Save className="w-4 h-4" />
                    {isSavingConfig ? 'Saving...' : 'Save Counter Baselines'}
                  </button>
                </div>
              </form>

              <div className="rounded-xl border border-slate-800 bg-[#0D1322] p-6 space-y-5">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-cyan-400" />
                    <h2 className="text-base font-semibold text-white">
                      Select Active Hero Portrait
                    </h2>
                  </div>
                  <span className="text-xs font-mono text-slate-400">
                    {PRESS_ASSETS.length} Formal Portraits
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {PRESS_ASSETS.map((asset) => {
                    const isActive = draftConfig.heroPortraitSrc === asset.src;
                    return (
                      <button
                        key={asset.id}
                        type="button"
                        onClick={() => void handleSelectHeroPortrait(asset.src)}
                        className={`group relative text-left rounded-xl overflow-hidden border transition-colors ${
                          isActive
                            ? 'border-emerald-400 ring-2 ring-emerald-500/40 bg-[#11192C]'
                            : 'border-slate-800 hover:border-slate-600 bg-[#080C16]'
                        }`}
                      >
                        <div className="h-44 w-full overflow-hidden bg-slate-900">
                          <ResilientImage
                            src={asset.src}
                            alt={asset.title}
                            title={asset.title}
                            className="w-full h-full object-cover object-top"
                          />
                        </div>
                        <div className="p-3 space-y-1">
                          <p className="text-xs font-medium text-white line-clamp-1">
                            {asset.title}
                          </p>
                          <p className="text-[11px] font-mono text-slate-400 flex items-center justify-between">
                            <span className="truncate">{asset.resolutionLabel}</span>
                            {isActive && (
                              <span className="text-emerald-400 inline-flex items-center gap-1 shrink-0">
                                <Check className="w-3 h-3" />
                                Active
                              </span>
                            )}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: PROMO INQUIRIES INBOX */}
          {safeActiveTab === 'inquiries' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-display font-semibold text-white">
                    Promotional Ad Inquiries
                  </h1>
                  <p className="text-sm text-slate-400 mt-1">
                    Brand inquiries submitted via your public booking form are stored securely for
                    admin review.
                  </p>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-400">
                  {filteredInquiries.length} of {promoInquiries.length} requests
                </span>
              </div>

              {/* Filter Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-1 p-1 bg-[#0D1322] border border-slate-800 rounded-lg overflow-x-auto">
                  {(['all', 'new', 'reviewed', 'booked', 'archived'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setInquiryFilter(status)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize whitespace-nowrap transition-colors ${
                        inquiryFilter === status
                          ? 'bg-slate-800 text-white'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={inquiryQuery}
                    onChange={(e) => setInquiryQuery(e.target.value)}
                    placeholder="Search brand, contact..."
                    className="w-full min-h-[38px] pl-9 pr-3 py-1.5 text-xs bg-[#0D1322] border border-slate-800 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>
              </div>

              {/* Inquiries Table / List */}
              {isLoadingData ? (
                <div className="rounded-xl border border-slate-800 bg-[#0D1322] p-6 space-y-3">
                  {[1, 2, 3].map((row) => (
                    <div key={row} className="h-12 rounded-lg bg-slate-800/50 animate-pulse" />
                  ))}
                </div>
              ) : filteredInquiries.length === 0 ? (
                <div className="rounded-xl border border-slate-800 bg-[#0D1322] p-10 text-center space-y-2">
                  <Inbox className="w-7 h-7 text-slate-500 mx-auto" />
                  <p className="text-sm font-medium text-white">No Promotional Inquiries Found</p>
                  <p className="text-xs text-slate-400">
                    Requests submitted through the public &quot;Hire Blame Riad&quot; booking form
                    will appear here.
                  </p>
                </div>
              ) : (
                <div className="rounded-xl border border-slate-800 bg-[#0D1322] divide-y divide-slate-800">
                  {filteredInquiries.map((inq) => {
                    const pkg = PROMO_PACKAGES.find((p) => p.id === inq.packageId);
                    const waDigits = inq.contactInfo.replace(/[^0-9]/g, '');
                    const hasPhone = waDigits.length >= 9;
                    const waReplyUrl = hasPhone
                      ? `https://wa.me/${waDigits.startsWith('88') ? waDigits : `88${waDigits}`}?text=${encodeURIComponent(
                          `Hi ${inq.brandName}, following up on your promotional ad inquiry for Blame Riad (${pkg?.title ?? inq.platform}).`
                        )}`
                      : null;
                    return (
                      <div
                        key={inq.id}
                        className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-800/25 transition-colors"
                      >
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                            <span
                              className={`px-2 py-0.5 rounded border uppercase text-[10px] ${INQUIRY_STATUS_STYLE[inq.status]}`}
                            >
                              {inq.status}
                            </span>
                            <span className="text-red-400">{inq.platform}</span>
                            <span className="text-slate-600">·</span>
                            <span className="text-emerald-400">{inq.budgetRange}</span>
                            <span className="text-slate-600">·</span>
                            <span className="text-slate-400 tabular-nums">{inq.createdAt}</span>
                          </div>
                          <p className="text-sm font-semibold text-white">
                            {inq.brandName}{' '}
                            <span className="font-normal font-mono text-xs text-slate-300">
                              ({inq.contactInfo})
                            </span>
                          </p>
                          <p className="text-xs text-slate-300 leading-relaxed">
                            <span className="text-slate-400">{pkg?.title ?? 'Campaign'}:</span>{' '}
                            {inq.brief}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                          <div className="w-36">
                            <MotionSelect
                              compact
                              ariaLabel={`Status for ${inq.brandName}`}
                              value={inq.status}
                              onChange={(val) =>
                                void onUpdateInquiryStatus(inq.id, val as InquiryStatus)
                              }
                              options={[
                                { value: 'new', label: 'New' },
                                { value: 'reviewed', label: 'Reviewed' },
                                { value: 'booked', label: 'Booked' },
                                { value: 'archived', label: 'Archived' },
                              ]}
                              buttonClassName="bg-[#060912] border-slate-700 text-slate-100"
                            />
                          </div>
                          {waReplyUrl && (
                            <a
                              href={waReplyUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 text-xs font-medium text-emerald-200 bg-emerald-950/60 border border-emerald-800/70 hover:bg-emerald-900/60 rounded-lg transition-colors whitespace-nowrap"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              WhatsApp
                            </a>
                          )}
                          {inq.contactInfo.includes('@') && (
                            <a
                              href={`mailto:${encodeURIComponent(inq.contactInfo.trim())}?subject=${encodeURIComponent(
                                `Re: Promotional Ad Inquiry — Blame Riad (${inq.brandName})`
                              )}`}
                              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 text-xs font-medium text-cyan-200 bg-cyan-950/60 border border-cyan-800/70 hover:bg-cyan-900/60 rounded-lg transition-colors whitespace-nowrap"
                            >
                              <Mail className="w-3.5 h-3.5" />
                              Email
                            </a>
                          )}
                          {canManageSite && (
                            <button
                              type="button"
                              onClick={() => void onDeleteInquiry(inq.id)}
                              aria-label={`Delete inquiry from ${inq.brandName}`}
                              className="inline-flex items-center justify-center min-w-[36px] min-h-[36px] rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-950/50 border border-slate-800 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 4B: 24/7 CUSTOMER SUPPORT INBOX */}
          {safeActiveTab === 'support' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-display font-semibold text-white">
                    24/7 Customer Support Inbox
                  </h1>
                  <p className="text-sm text-slate-400 mt-1">
                    Messages submitted via the bottom-right Support Inbox and AI Live Chat handoffs
                    appear here.
                  </p>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-400">
                  {filteredSupportMessages.length} of {supportMessages.length} messages
                </span>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-1 p-1 bg-[#0D1322] border border-slate-800 rounded-lg overflow-x-auto">
                  {(['all', 'open', 'replied', 'resolved'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setSupportFilter(status)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize whitespace-nowrap transition-colors ${
                        supportFilter === status
                          ? 'bg-slate-800 text-white'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={supportQuery}
                    onChange={(e) => setSupportQuery(e.target.value)}
                    placeholder="Search visitor, topic, message..."
                    className="w-full min-h-[38px] pl-9 pr-3 py-1.5 text-xs bg-[#0D1322] border border-slate-800 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>
              </div>

              {isLoadingData ? (
                <div className="rounded-xl border border-slate-800 bg-[#0D1322] p-6 space-y-3">
                  {[1, 2, 3].map((row) => (
                    <div key={row} className="h-14 rounded-lg bg-slate-800/50 animate-pulse" />
                  ))}
                </div>
              ) : filteredSupportMessages.length === 0 ? (
                <div className="rounded-xl border border-slate-800 bg-[#0D1322] p-10 text-center space-y-2">
                  <MessageSquare className="w-7 h-7 text-slate-500 mx-auto" />
                  <p className="text-sm font-medium text-white">No Support Messages Yet</p>
                  <p className="text-xs text-slate-400">
                    Messages sent through the 24/7 AI Customer Support widget will appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredSupportMessages.map((msg) => {
                    const replyValue = supportReplyDrafts[msg.id] ?? msg.adminReply;
                    const waDigits = msg.visitorContact.replace(/[^0-9]/g, '');
                    const hasPhone = waDigits.length >= 9;
                    const waReplyUrl = hasPhone
                      ? `https://wa.me/${waDigits.startsWith('88') ? waDigits : `88${waDigits}`}?text=${encodeURIComponent(
                          `Hi ${msg.visitorName}, thanks for contacting Blame Riad 24/7 Support regarding "${msg.topic}".`
                        )}`
                      : null;

                    return (
                      <div
                        key={msg.id}
                        className="rounded-xl border border-slate-800 bg-[#0D1322] p-5 space-y-4"
                      >
                        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                          <div className="space-y-1.5 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                              <span
                                className={`px-2 py-0.5 rounded border uppercase text-[10px] ${SUPPORT_STATUS_STYLE[msg.status]}`}
                              >
                                {msg.status}
                              </span>
                              <span className="text-red-400">{msg.topic}</span>
                              <span className="text-slate-600">·</span>
                              <span className="text-cyan-300">
                                {msg.channelSource === 'ai_live_chat'
                                  ? 'AI Live Chat Handoff'
                                  : 'Support Inbox'}
                              </span>
                              <span className="text-slate-600">·</span>
                              <span className="text-slate-400 tabular-nums">{msg.createdAt}</span>
                            </div>
                            <p className="text-sm font-semibold text-white">
                              {msg.visitorName}{' '}
                              <span className="font-normal font-mono text-xs text-slate-300">
                                ({msg.visitorContact})
                              </span>
                            </p>
                            <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-wrap">
                              {msg.message}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                            <div className="w-36">
                              <MotionSelect
                                compact
                                ariaLabel={`Support status for ${msg.visitorName}`}
                                value={msg.status}
                                onChange={(val) =>
                                  void onUpdateSupportMessage(
                                    msg.id,
                                    val as SupportMessageStatus,
                                    replyValue
                                  )
                                }
                                options={[
                                  { value: 'open', label: 'Open' },
                                  { value: 'replied', label: 'Replied' },
                                  { value: 'resolved', label: 'Resolved' },
                                ]}
                                buttonClassName="bg-[#060912] border-slate-700 text-slate-100"
                              />
                            </div>
                            {waReplyUrl && (
                              <a
                                href={waReplyUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 text-xs font-medium text-emerald-200 bg-emerald-950/60 border border-emerald-800/70 hover:bg-emerald-900/60 rounded-lg transition-colors whitespace-nowrap"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                Reply WhatsApp
                              </a>
                            )}
                            {msg.visitorContact.includes('@') && (
                              <a
                                href={`mailto:${encodeURIComponent(msg.visitorContact.trim())}?subject=${encodeURIComponent(
                                  `Re: ${msg.topic} — Blame Riad Support`
                                )}&body=${encodeURIComponent(replyValue || '')}`}
                                className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 text-xs font-medium text-cyan-200 bg-cyan-950/60 border border-cyan-800/70 hover:bg-cyan-900/60 rounded-lg transition-colors whitespace-nowrap"
                              >
                                <Mail className="w-3.5 h-3.5" />
                                Reply Email
                              </a>
                            )}
                            {canManageSite && (
                              <button
                                type="button"
                                onClick={() => void onDeleteSupportMessage(msg.id)}
                                aria-label={`Delete support message from ${msg.visitorName}`}
                                className="inline-flex items-center justify-center min-w-[36px] min-h-[36px] rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-950/50 border border-slate-800 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>

                        {msg.aiTranscript && (
                          <details className="rounded-lg border border-slate-800 bg-[#080C16] p-3 text-xs">
                            <summary className="cursor-pointer font-mono text-cyan-300 select-none">
                              View Attached AI Live Chat Conversation
                            </summary>
                            <pre className="mt-2 whitespace-pre-wrap font-sans text-slate-300 leading-relaxed">
                              {msg.aiTranscript}
                            </pre>
                          </details>
                        )}

                        <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row gap-2.5">
                          <input
                            type="text"
                            maxLength={2000}
                            value={replyValue}
                            onChange={(e) =>
                              setSupportReplyDrafts((prev) => ({
                                ...prev,
                                [msg.id]: e.target.value,
                              }))
                            }
                            placeholder="Add admin reply / follow-up note..."
                            className="flex-1 min-h-[38px] px-3 py-1.5 text-xs bg-[#060912] border border-slate-700 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              void onUpdateSupportMessage(
                                msg.id,
                                msg.status === 'open' ? 'replied' : msg.status,
                                replyValue
                              )
                            }
                            className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-4 py-1.5 text-xs font-medium text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors whitespace-nowrap"
                          >
                            <Save className="w-3.5 h-3.5" />
                            Save Reply Note
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: STRATEGY MILESTONES & OUTREACH LOG */}
          {safeActiveTab === 'strategy' && (
            <div className="space-y-8">
              <div>
                <h1 className="text-2xl font-display font-semibold text-white">
                  Strategy Milestones &amp; Outreach Log
                </h1>
                <p className="text-sm text-slate-400 mt-1">
                  These statuses appear fixed on the public website and can be updated anytime from
                  this admin console.
                </p>
              </div>

              {/* Strategy Action Milestones */}
              <div className="rounded-xl border border-slate-800 bg-[#0D1322] overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
                  <h2 className="text-base font-semibold text-white">
                    Strategy Roadmap Actions
                  </h2>
                  <span className="text-xs font-mono tabular-nums text-slate-400">
                    {completedActionsCount} / {allActions.length} Completed
                  </span>
                </div>
                <div className="divide-y divide-slate-800">
                  {STRATEGY_PILLARS.map((pillar) =>
                    pillar.actions.map((action) => {
                      const status = actionStatuses[action.id] ?? action.defaultStatus;
                      return (
                        <div
                          key={action.id}
                          className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-800/20"
                        >
                          <div className="min-w-0 space-y-0.5">
                            <p className="text-[11px] font-mono text-slate-400">
                              Pillar {pillar.number} · {pillar.title}
                            </p>
                            <p className="text-sm font-medium text-white">{action.title}</p>
                            <p className="text-xs text-slate-400">{action.targetOutlets}</p>
                          </div>
                          <div className="w-40 shrink-0">
                            <MotionSelect
                              compact
                              ariaLabel={`Milestone status for ${action.title}`}
                              value={status}
                              onChange={(val) =>
                                void onUpdateMilestoneStatus(action.id, val as MilestoneStatus)
                              }
                              options={[
                                { value: 'planned', label: 'Planned' },
                                { value: 'in_progress', label: 'In Progress' },
                                { value: 'completed', label: 'Completed' },
                              ]}
                              buttonClassName={MILESTONE_BADGE_STYLE[status].style}
                            />
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Outreach & Publication Log Management */}
              <div className="rounded-xl border border-slate-800 bg-[#0D1322] overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-semibold text-white">
                      Outreach &amp; Publication Log
                    </h2>
                    <p className="text-xs text-slate-400">
                      Add, edit status, or delete outreach rows shown on the public roadmap table.
                    </p>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-slate-400">
                    {outreachLog.length} entries
                  </span>
                </div>

                <form
                  onSubmit={handleCreateOutreach}
                  className="grid grid-cols-1 md:grid-cols-12 gap-3 p-5 bg-[#080C16] border-b border-slate-800"
                >
                  <input
                    type="text"
                    required
                    maxLength={140}
                    value={outletInput}
                    onChange={(e) => setOutletInput(e.target.value)}
                    placeholder="Outlet (e.g. Dhaka Tribune)"
                    className="md:col-span-3 min-h-[38px] px-3 py-1.5 text-xs bg-[#0D1322] border border-slate-700 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                  <input
                    type="text"
                    maxLength={120}
                    value={sectionInput}
                    onChange={(e) => setSectionInput(e.target.value)}
                    placeholder="Section / Platform"
                    className="md:col-span-2 min-h-[38px] px-3 py-1.5 text-xs bg-[#0D1322] border border-slate-700 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                  <input
                    type="text"
                    required
                    maxLength={260}
                    value={angleInput}
                    onChange={(e) => setAngleInput(e.target.value)}
                    placeholder="Campaign angle / story hook"
                    className="md:col-span-4 min-h-[38px] px-3 py-1.5 text-xs bg-[#0D1322] border border-slate-700 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                  <input
                    type="date"
                    value={dateInput}
                    onChange={(e) => setDateInput(e.target.value)}
                    className="md:col-span-2 min-h-[38px] px-3 py-1.5 text-xs font-mono bg-[#0D1322] border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                  <button
                    type="submit"
                    disabled={isAddingOutreach}
                    className="md:col-span-1 inline-flex items-center justify-center gap-1 min-h-[38px] px-3 py-1.5 text-xs font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-lg transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {isAddingOutreach ? '...' : 'Add'}
                  </button>
                </form>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-xs font-medium text-slate-400 bg-[#080C16]">
                        <th className="py-3 px-6">Outlet</th>
                        <th className="py-3 px-4">Desk</th>
                        <th className="py-3 px-4">Story Hook</th>
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4">Status</th>
                        {canManageSite && <th className="py-3 px-6 text-right">Remove</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 text-xs">
                      {outreachLog.map((entry) => (
                        <tr key={entry.id} className="hover:bg-slate-800/30">
                          <td className="py-3.5 px-6 font-medium text-white whitespace-nowrap">
                            {entry.outlet}
                          </td>
                          <td className="py-3.5 px-4 text-slate-300 whitespace-nowrap">
                            {entry.section}
                          </td>
                          <td className="py-3.5 px-4 text-slate-300 min-w-[200px]">
                            {entry.angle}
                          </td>
                          <td className="py-3.5 px-4 font-mono tabular-nums text-slate-400 whitespace-nowrap">
                            {entry.date}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="w-36">
                              <MotionSelect
                                compact
                                ariaLabel={`Outreach status for ${entry.outlet}`}
                                value={entry.status}
                                onChange={(val) =>
                                  void onUpdateOutreachStatus(entry.id, val as MilestoneStatus)
                                }
                                options={[
                                  { value: 'planned', label: 'Planned' },
                                  { value: 'in_progress', label: 'In Progress' },
                                  { value: 'completed', label: 'Completed' },
                                ]}
                                buttonClassName={MILESTONE_BADGE_STYLE[entry.status].style}
                              />
                            </div>
                          </td>
                          {canManageSite && (
                            <td className="py-3.5 px-6 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => void onDeleteOutreachEntry(entry.id)}
                                aria-label={`Delete ${entry.outlet}`}
                                className="inline-flex items-center justify-center min-w-[32px] min-h-[32px] rounded-md text-slate-400 hover:text-red-400 hover:bg-red-950/50 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: AUTHORIZED ADMINS & USER CREATION (STRICTLY MAIN ADMIN ONLY) */}
          {safeActiveTab === 'access' && isMainAdmin && (
            <div className="space-y-8">
              <div>
                <h1 className="text-2xl font-display font-semibold text-white">
                  Authorized Admins &amp; User Roles
                </h1>
                <p className="text-sm text-slate-400 mt-1">
                  Main Admin only: create and revoke Management or Moderator access for your team.
                </p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#0D1322] p-6 space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-400">Main Admin (Owner)</p>
                    <p className="text-sm font-mono text-white mt-0.5">{user.email}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300">
                    <CheckCircle2 className="w-4 h-4" />
                    Verified Main Admin
                  </span>
                </div>
                <div className="pt-3 border-t border-slate-800 text-xs text-slate-400 space-y-1">
                  <p>
                    Session UID: <span className="font-mono text-slate-200 select-all">{user.uid}</span>
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#0D1322] p-6 space-y-5">
                <div>
                  <h2 className="text-base font-semibold text-white">
                    Create Authorized User (Main Admin Only)
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Add a verified Firebase user by UID and email, and assign either Management or
                    Moderator permissions.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-lg border border-cyan-900/60 bg-cyan-950/25 p-3.5 space-y-1">
                    <p className="font-semibold text-cyan-300">Management Role</p>
                    <p className="text-slate-300 leading-relaxed">
                      Full site identity, channels, live counters, hero portrait, strategy, promo
                      inquiries, and support inbox (including delete). Cannot access Authorized
                      Admins.
                    </p>
                  </div>
                  <div className="rounded-lg border border-amber-900/60 bg-amber-950/25 p-3.5 space-y-1">
                    <p className="font-semibold text-amber-300">Moderator Role</p>
                    <p className="text-slate-300 leading-relaxed">
                      Reply to Support Inbox, update Promo Inquiries, and log Strategy/Outreach
                      updates. Cannot edit site config, delete records, or create users.
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={handleCreateAdmin}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
                >
                  <div className="sm:col-span-4">
                    <label htmlFor="admin-add-uid" className="block text-xs text-slate-400 mb-1">
                      Firebase User UID
                    </label>
                    <input
                      id="admin-add-uid"
                      type="text"
                      required
                      maxLength={128}
                      value={newAdminUid}
                      onChange={(e) => setNewAdminUid(e.target.value)}
                      placeholder="e.g. XyZ92k..."
                      className="w-full min-h-[38px] px-3 py-1.5 text-xs font-mono bg-[#060912] border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label htmlFor="admin-add-email" className="block text-xs text-slate-400 mb-1">
                      User Email
                    </label>
                    <input
                      id="admin-add-email"
                      type="email"
                      required
                      maxLength={160}
                      value={newAdminEmail}
                      onChange={(e) => setNewAdminEmail(e.target.value)}
                      placeholder="team@example.com"
                      className="w-full min-h-[38px] px-3 py-1.5 text-xs bg-[#060912] border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <span className="block text-xs text-slate-400 mb-1">Role</span>
                    <MotionSelect
                      compact
                      ariaLabel="Authorized user role"
                      value={newAdminRole}
                      onChange={(val) =>
                        setNewAdminRole(val === 'moderator' ? 'moderator' : 'management')
                      }
                      options={[
                        { value: 'management', label: 'Management' },
                        { value: 'moderator', label: 'Moderator' },
                      ]}
                      buttonClassName="bg-[#060912] border-slate-700 text-slate-100"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      disabled={isAddingAdmin}
                      className="w-full inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 py-1.5 text-xs font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-lg transition-colors"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      {isAddingAdmin ? 'Saving...' : 'Create'}
                    </button>
                  </div>
                </form>

                {adminRoster.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No Management or Moderator users created yet. Only Main Admin has access.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-800 border-t border-slate-800">
                    {adminRoster.map((adm) => {
                      const isModerator = adm.role === 'moderator';
                      return (
                        <div
                          key={adm.uid}
                          className="py-3 flex items-center justify-between gap-4 text-xs"
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-medium text-white">{adm.email}</p>
                              <span
                                className={`px-2 py-0.5 rounded border text-[10px] font-mono uppercase ${
                                  isModerator
                                    ? 'text-amber-300 bg-amber-950/60 border-amber-800/70'
                                    : 'text-cyan-300 bg-cyan-950/60 border-cyan-800/70'
                                }`}
                              >
                                {isModerator ? 'Moderator' : 'Management'}
                              </span>
                            </div>
                            <p className="font-mono text-slate-400 truncate">
                              UID: {adm.uid} · Added {adm.createdAtLabel}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => void onRemoveAdminUser(adm.uid)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-red-400 hover:bg-red-950/50 rounded-md transition-colors shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Revoke
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#0D1322] p-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3 text-xs text-slate-400">
                  <Clock className="w-4 h-4 text-slate-500 shrink-0" />
                  <span>
                    All user roles and access changes enforce server-side Cloud Firestore rules.
                  </span>
                </div>
                <CircleDashed className="w-4 h-4 text-slate-600 hidden sm:block" />
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
