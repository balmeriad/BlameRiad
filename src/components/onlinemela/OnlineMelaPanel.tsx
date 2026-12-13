import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Banknote,
  BookOpen,
  Box,
  Calculator,
  CalendarCheck,
  CheckCircle2,
  Database,
  FileText,
  History,
  Home,
  ListChecks,
  LogOut,
  Menu,
  MinusCircle,
  Percent,
  PlusCircle,
  RefreshCw,
  RotateCcw,
  Tag,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { onlineMelaApi } from './api';
import { OnlineMelaLogin } from './OnlineMelaLogin';
import type {
  OnlineMelaBootstrapPayload,
  OnlineMelaRole,
  OnlineMelaTab,
  OnlineMelaUser,
} from './types';
import {
  AddExpenseView,
  AddIncomeView,
  DashboardView,
} from './views/DashboardAndEntries';
import {
  CashRegisterView,
  ProductsDashboardView,
} from './views/CashAndProducts';
import {
  IncomeSheetView,
  ManageAllIncomesView,
  MonthlyProfitView,
  StaffCommissionReportView,
  StaffLedgerView,
} from './views/ReportsAndLedger';
import {
  AttendanceView,
  BackupView,
  CategoriesView,
  DataResetView,
  LoginHistoryView,
  StaffSalaryView,
  UsersManagementView,
} from './views/AdminManagementViews';

interface OnlineMelaPanelProps {
  onBackToWebsiteAdmin: () => void;
  onBackToPublicSite: () => void;
  onNotify?: (msg: string) => void;
}

interface SidebarNavItem {
  id: OnlineMelaTab;
  label: string;
  icon: typeof Home;
  minRole: 'staff' | 'admin' | 'ownership';
  section: 'core' | 'management';
}

const SIDEBAR_ITEMS: SidebarNavItem[] = [
  { id: 'dashboard', label: 'ড্যাশবোর্ড', icon: Home, minRole: 'staff', section: 'core' },
  {
    id: 'add-income',
    label: 'ইনকাম এন্ট্রি করুন',
    icon: PlusCircle,
    minRole: 'staff',
    section: 'core',
  },
  {
    id: 'add-expense',
    label: 'খরচ যোগ করুন',
    icon: MinusCircle,
    minRole: 'staff',
    section: 'core',
  },
  {
    id: 'cash-register',
    label: 'ক্যাশ রেজিস্টার',
    icon: Calculator,
    minRole: 'staff',
    section: 'core',
  },
  {
    id: 'products',
    label: 'প্রোডাক্ট ড্যাশবোর্ড',
    icon: Box,
    minRole: 'staff',
    section: 'core',
  },
  {
    id: 'income-sheet',
    label: 'ইনকাম শিট',
    icon: FileText,
    minRole: 'staff',
    section: 'core',
  },
  {
    id: 'commission-report',
    label: 'স্টাফ কমিশন রিপোর্ট',
    icon: Percent,
    minRole: 'staff',
    section: 'core',
  },
  {
    id: 'staff-ledger',
    label: 'স্টাফ লেজার ও ক্যাশ',
    icon: BookOpen,
    minRole: 'staff',
    section: 'core',
  },
  {
    id: 'manage-incomes',
    label: 'সকল ইনকাম ম্যানেজ',
    icon: ListChecks,
    minRole: 'admin',
    section: 'management',
  },
  {
    id: 'staff-salary',
    label: 'স্টাফ বেতন (Salary)',
    icon: Banknote,
    minRole: 'admin',
    section: 'management',
  },
  {
    id: 'monthly-profit',
    label: 'মাসিক লাভ',
    icon: TrendingUp,
    minRole: 'admin',
    section: 'management',
  },
  {
    id: 'categories',
    label: 'ক্যাটাগরি',
    icon: Tag,
    minRole: 'admin',
    section: 'management',
  },
  {
    id: 'users',
    label: 'ইউজার ম্যানেজমেন্ট',
    icon: Users,
    minRole: 'admin',
    section: 'management',
  },
  {
    id: 'attendance',
    label: 'হাজিরা (Attendance)',
    icon: CalendarCheck,
    minRole: 'admin',
    section: 'management',
  },
  {
    id: 'login-history',
    label: 'লগইন হিস্ট্রি',
    icon: History,
    minRole: 'admin',
    section: 'management',
  },
  {
    id: 'backup',
    label: 'ডাটা ব্যাকআপ',
    icon: Database,
    minRole: 'admin',
    section: 'management',
  },
  {
    id: 'reset',
    label: 'ডাটা রিসেট',
    icon: RotateCcw,
    minRole: 'ownership',
    section: 'management',
  },
];

function hasRoleAccess(userRole: OnlineMelaRole, minRole: 'staff' | 'admin' | 'ownership'): boolean {
  if (minRole === 'staff') return true;
  if (minRole === 'admin') return userRole === 'admin' || userRole === 'ownership';
  return userRole === 'ownership';
}

function getLocalToday(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export function OnlineMelaPanel({
  onBackToWebsiteAdmin,
  onBackToPublicSite,
  onNotify,
}: OnlineMelaPanelProps) {
  const [authStatusLoading, setAuthStatusLoading] = useState(true);
  const [needsOwnerSetup, setNeedsOwnerSetup] = useState(false);
  const [ownerUsername, setOwnerUsername] = useState('onlinemela');

  // Strict in-memory token (never stored in localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [data, setData] = useState<OnlineMelaBootstrapPayload | null>(null);
  const [loadingWorkspace, setLoadingWorkspace] = useState(false);

  const [activeTab, setActiveTab] = useState<OnlineMelaTab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [panelToast, setPanelToast] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const today = getLocalToday();

  const notifyLocal = useCallback(
    (message: string, type: 'success' | 'error' = 'success') => {
      setPanelToast({ type, message });
      onNotify?.(message);
    },
    [onNotify]
  );

  useEffect(() => {
    if (!panelToast) return;
    const timer = setTimeout(() => setPanelToast(null), 3500);
    return () => clearTimeout(timer);
  }, [panelToast]);

  const checkAuthStatus = useCallback(async () => {
    setAuthStatusLoading(true);
    try {
      const status = await onlineMelaApi.getAuthStatus();
      setNeedsOwnerSetup(status.needsOwnerSetup);
      setOwnerUsername(status.ownerUsername || 'onlinemela');
    } catch {
      setNeedsOwnerSetup(false);
    } finally {
      setAuthStatusLoading(false);
    }
  }, []);

  useEffect(() => {
    void checkAuthStatus();
  }, [checkAuthStatus]);

  const lastAppliedRevisionRef = useRef<number>(0);
  const silentRefreshInFlightRef = useRef<boolean>(false);
  const queuedSilentRefreshRef = useRef<boolean>(false);
  const syncChannelRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') return;
    const channel = new BroadcastChannel('blameriad-onlinemela-sync');
    syncChannelRef.current = channel;
    return () => {
      syncChannelRef.current = null;
      channel.close();
    };
  }, []);

  const refreshBootstrap = useCallback(
    async (authToken: string, options: { silent?: boolean } = {}) => {
      const silent = Boolean(options.silent);
      if (silent) {
        if (silentRefreshInFlightRef.current) {
          queuedSilentRefreshRef.current = true;
          return;
        }
        silentRefreshInFlightRef.current = true;
      } else {
        setLoadingWorkspace(true);
      }

      try {
        const payload = await onlineMelaApi.bootstrap(authToken);
        if (typeof payload.revision === 'number') {
          lastAppliedRevisionRef.current = Math.max(
            lastAppliedRevisionRef.current,
            payload.revision
          );
        }
        setData(payload);
      } catch (error) {
        const msg =
          error instanceof Error ? error.message : 'ডাটা লোড করতে সমস্যা হয়েছে।';
        if (msg.includes('সেশন') || msg.includes('401')) {
          notifyLocal(msg, 'error');
          setToken(null);
          setData(null);
        } else if (!silent) {
          notifyLocal(msg, 'error');
        }
      } finally {
        if (silent) {
          silentRefreshInFlightRef.current = false;
          if (queuedSilentRefreshRef.current) {
            queuedSilentRefreshRef.current = false;
            void refreshBootstrap(authToken, { silent: true });
          }
        } else {
          setLoadingWorkspace(false);
        }
      }
    },
    [notifyLocal]
  );

  // Automatic real-time sync (SSE + BroadcastChannel + focus/visibility catch-up)
  useEffect(() => {
    if (!token) {
      lastAppliedRevisionRef.current = 0;
      return;
    }

    const controller = new AbortController();

    onlineMelaApi.subscribeEvents(token, {
      signal: controller.signal,
      onConnected: (revision) => {
        if (revision > lastAppliedRevisionRef.current) {
          void refreshBootstrap(token, { silent: true });
        }
      },
      onChange: (revision) => {
        if (revision > lastAppliedRevisionRef.current) {
          void refreshBootstrap(token, { silent: true });
        }
      },
      onUnauthorized: () => {
        setToken(null);
        setData(null);
        notifyLocal('সেশন মেয়াদোত্তীর্ণ হয়েছে অথবা অ্যাকাউন্ট পরিবর্তিত হয়েছে। অনুগ্রহ করে আবার লগইন করুন।', 'error');
      },
    });

    const channel = syncChannelRef.current;
    const handleBroadcast = (event: MessageEvent<{ revision?: number }>) => {
      const rev = typeof event.data?.revision === 'number' ? event.data.revision : 0;
      if (rev === 0 || rev > lastAppliedRevisionRef.current) {
        void refreshBootstrap(token, { silent: true });
      }
    };
    channel?.addEventListener('message', handleBroadcast);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        void refreshBootstrap(token, { silent: true });
      }
    };
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      controller.abort();
      channel?.removeEventListener('message', handleBroadcast);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [token, refreshBootstrap, notifyLocal]);

  const handleAuthenticated = async (newToken: string, _user: OnlineMelaUser) => {
    lastAppliedRevisionRef.current = 0;
    setToken(newToken);
    setNeedsOwnerSetup(false);
    setActiveTab('dashboard');
    await refreshBootstrap(newToken);
  };

  const handleLogout = async () => {
    const activeToken = token;
    lastAppliedRevisionRef.current = 0;
    setToken(null);
    setData(null);
    setMobileMenuOpen(false);
    if (activeToken) {
      try {
        await onlineMelaApi.logout(activeToken);
      } catch {
        // Ignore network error on logout cleanup
      }
    }
    void checkAuthStatus();
  };

  const runMutation = async (fn: (activeToken: string) => Promise<void>, successMessage?: string) => {
    if (!token) {
      throw new Error('লগইন সেশন পাওয়া যায়নি। অনুগ্রহ করে পুনরায় লগইন করুন।');
    }
    try {
      await fn(token);
      await refreshBootstrap(token, { silent: true });
      syncChannelRef.current?.postMessage({ revision: lastAppliedRevisionRef.current });
      if (successMessage) notifyLocal(successMessage, 'success');
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : 'অপারেশন সম্পন্ন করা যায়নি।';
      notifyLocal(msg, 'error');
      if (msg.includes('সেশন') || msg.includes('401')) {
        setToken(null);
        setData(null);
      }
      throw error;
    }
  };

  // 1. Auth Status Check Loader
  if (authStatusLoading) {
    return (
      <div
        style={{ fontFamily: '"Hind Siliguri", var(--font-sans)' }}
        className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#4F46E5] via-[#4338CA] to-[#3B82F6] text-white p-6"
      >
        <div className="bg-white/10 border border-white/20 backdrop-blur-md rounded-2xl px-8 py-7 text-center space-y-3">
          <RefreshCw className="w-7 h-7 animate-spin mx-auto text-white" />
          <p className="text-sm font-semibold">Online Mela Admin Panel লোড হচ্ছে...</p>
        </div>
      </div>
    );
  }

  // 2. Login / First-Run Ownership Setup Gate
  if (!token) {
    return (
      <OnlineMelaLogin
        needsOwnerSetup={needsOwnerSetup}
        ownerUsername={ownerUsername}
        onAuthenticated={(tok, usr) => void handleAuthenticated(tok, usr)}
        onBackToWebsiteAdmin={onBackToWebsiteAdmin}
      />
    );
  }

  // 3. Initial Workspace Bootstrap Loading
  if (!data) {
    return (
      <div
        style={{ fontFamily: '"Hind Siliguri", var(--font-sans)' }}
        className="min-h-screen flex items-center justify-center bg-[#F4F6FA] text-slate-800 p-6"
      >
        <div className="bg-white border border-slate-200 rounded-2xl shadow-lg px-8 py-7 text-center space-y-3">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto text-indigo-600" />
          <p className="text-sm font-semibold">দোকানের হিসাব-নিকাশ লোড হচ্ছে...</p>
        </div>
      </div>
    );
  }

  const currentUser = data.user;
  const isAdmin = currentUser.role === 'ownership' || currentUser.role === 'admin';
  const isOwner = currentUser.role === 'ownership';

  const visibleItems = SIDEBAR_ITEMS.filter((item) =>
    hasRoleAccess(currentUser.role, item.minRole)
  );
  const coreItems = visibleItems.filter((item) => item.section === 'core');
  const managementItems = visibleItems.filter((item) => item.section === 'management');

  const safeActiveTab: OnlineMelaTab = visibleItems.some((i) => i.id === activeTab)
    ? activeTab
    : 'dashboard';

  const roleBadgeLabel =
    currentUser.role === 'ownership'
      ? 'OWNERSHIP'
      : currentUser.role === 'admin'
        ? 'ADMIN'
        : 'STAFF';

  const handleSelectTab = (tab: OnlineMelaTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  const handleDownloadBackup = async () => {
    if (!token) return;
    try {
      const backupPayload = await onlineMelaApi.getBackup(token);
      const blob = new Blob([JSON.stringify(backupPayload, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `onlinemela-backup-${today}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      notifyLocal('Online Mela ব্যাকআপ ডাউনলোড সম্পন্ন হয়েছে।', 'success');
    } catch (error) {
      notifyLocal(
        error instanceof Error ? error.message : 'ব্যাকআপ ডাউনলোড ব্যর্থ হয়েছে।',
        'error'
      );
    }
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full justify-between py-5 px-3.5">
      <div className="space-y-4">
        {/* Brand Crest + Profile Header */}
        <div className="px-2 pb-4 border-b border-white/10 text-center space-y-2.5">
          <div className="mx-auto rounded-xl bg-[#050608] border border-amber-400/35 px-2.5 py-2 shadow-md overflow-hidden">
            <img
              src="/assets/aistudio/image_610f3d0d_5a3ef1fe.jpg"
              alt="Online Mela & Mobile Exchange Logo"
              className="w-full h-14 object-contain mx-auto"
            />
          </div>

          <div className="pt-1 flex items-center justify-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-md overflow-hidden border border-white/25 shrink-0">
              {currentUser.avatarUrl ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{currentUser.name.slice(0, 1).toLowerCase()}</span>
              )}
            </div>
            <div className="text-left min-w-0">
              <p className="text-xs font-bold text-white truncate">{currentUser.name}</p>
              <span className="inline-block mt-0.5 px-2 py-0.5 rounded bg-white text-[#1E1B4B] text-[9px] font-bold tracking-wider uppercase">
                {roleBadgeLabel}
              </span>
            </div>
          </div>
        </div>

        {/* Core Navigation Items */}
        <nav aria-label="Online Mela core navigation" className="space-y-1">
          {coreItems.map((item) => {
            const Icon = item.icon;
            const isActive = safeActiveTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-[13px] font-medium transition-all cursor-pointer text-left ${
                  isActive
                    ? 'bg-gradient-to-r from-[#4F46E5] to-[#3B82F6] text-white shadow-md shadow-indigo-950/40'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Admin / Ownership Navigation Items */}
        {managementItems.length > 0 && (
          <div className="pt-3 border-t border-white/10 space-y-1">
            {managementItems.map((item) => {
              const Icon = item.icon;
              const isActive = safeActiveTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-[13px] font-medium transition-all cursor-pointer text-left ${
                    isActive
                      ? 'bg-gradient-to-r from-[#4F46E5] to-[#3B82F6] text-white shadow-md shadow-indigo-950/40'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="pt-4 mt-4 border-t border-white/10 space-y-1.5">
        <button
          type="button"
          onClick={onBackToWebsiteAdmin}
          className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-lg text-xs font-medium text-indigo-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
          <span>ওয়েবসাইট অ্যাডমিন</span>
        </button>
        <button
          type="button"
          onClick={onBackToPublicSite}
          className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <Home className="w-3.5 h-3.5 shrink-0" />
          <span>পাবলিক ওয়েবসাইট</span>
        </button>
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-red-300 hover:text-white hover:bg-red-500/20 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5 shrink-0" />
          <span>লগআউট</span>
        </button>
      </div>
    </div>
  );

  return (
    <div
      style={{ fontFamily: '"Hind Siliguri", var(--font-sans)' }}
      className="min-h-screen bg-[#F4F6FA] text-slate-900 flex flex-col lg:flex-row"
    >
      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-40 h-14 bg-[#1E1B4B] text-white px-4 flex items-center justify-between shadow-md no-print">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
            className="p-1.5 rounded-lg hover:bg-white/10"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="w-7 h-7 rounded-md bg-black border border-amber-400/40 overflow-hidden shrink-0">
            <img
              src="/assets/aistudio/image_610f3d0d_5a3ef1fe.jpg"
              alt="Online Mela Logo"
              className="w-full h-full object-cover object-[50%_38%] scale-[1.35]"
            />
          </div>
          <span className="font-bold text-sm">Online Mela Admin</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => token && void refreshBootstrap(token)}
            className="p-1.5 rounded-lg hover:bg-white/10"
            title="রিফ্রেশ"
          >
            <RefreshCw className={`w-4 h-4 ${loadingWorkspace ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={onBackToWebsiteAdmin}
            className="px-2.5 py-1 text-xs font-medium bg-white/15 rounded-lg"
          >
            Website Admin
          </button>
        </div>
      </header>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-[250px] max-w-[82vw] bg-gradient-to-b from-[#1E1B4B] to-[#17193B] text-white h-full overflow-y-auto shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close menu"
              className="absolute top-3 right-3 p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Desktop Fixed Navy Sidebar matching Screenshot 1 */}
      <aside className="hidden lg:block w-[236px] shrink-0 bg-gradient-to-b from-[#1E1B4B] to-[#17193B] text-white min-h-screen sticky top-0 max-h-screen overflow-y-auto shadow-xl no-print">
        {renderSidebarContent()}
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-7 max-w-[1440px] w-full mx-auto">
        {safeActiveTab === 'dashboard' && (
          <DashboardView
            today={today}
            isAdmin={isAdmin}
            users={data.users}
            incomes={data.incomes}
            expenses={data.expenses}
            withdrawals={data.withdrawals}
            salaryRecords={data.salaryRecords}
            onQuickMarkSalaryPaid={(id) =>
              runMutation(async (tok) => {
                await onlineMelaApi.updateSalary(tok, id, { status: 'paid' });
              }, 'স্টাফের বেতন পরিশোধিত (Paid) হিসেবে সংরক্ষণ হয়েছে।')
            }
            onQuickGeneratePendingSalary={(month) =>
              runMutation(async (tok) => {
                await onlineMelaApi.generatePendingSalaries(tok, month);
              }, `${month} মাসের Pending বেতন তালিকা তৈরি হয়েছে।`)
            }
            onNavigate={handleSelectTab}
          />
        )}

        {safeActiveTab === 'add-income' && (
          <AddIncomeView
            today={today}
            currentUser={currentUser}
            isAdmin={isAdmin}
            categories={data.categories}
            users={data.users}
            incomes={data.incomes}
            onCreateIncome={(payload) =>
              runMutation(async (tok) => {
                await onlineMelaApi.createIncome(tok, payload);
              }, 'নতুন ইনকাম সফলভাবে সংরক্ষণ করা হয়েছে।')
            }
          />
        )}

        {safeActiveTab === 'add-expense' && (
          <AddExpenseView
            today={today}
            isAdmin={isAdmin}
            expenses={data.expenses}
            onCreateExpense={(payload) =>
              runMutation(async (tok) => {
                await onlineMelaApi.createExpense(tok, payload);
              }, 'খরচের এন্ট্রি সফলভাবে যুক্ত হয়েছে।')
            }
            onDeleteExpense={(id) =>
              runMutation(async (tok) => {
                await onlineMelaApi.deleteExpense(tok, id);
              }, 'খরচের রেকর্ড ডিলিট করা হয়েছে।')
            }
          />
        )}

        {safeActiveTab === 'cash-register' && (
          <CashRegisterView
            today={today}
            isAdmin={isAdmin}
            users={data.users}
            incomes={data.incomes}
            expenses={data.expenses}
            productSales={data.productSales}
            withdrawals={data.withdrawals}
            onNavigate={handleSelectTab}
          />
        )}

        {safeActiveTab === 'products' && (
          <ProductsDashboardView
            today={today}
            isAdmin={isAdmin}
            products={data.products}
            productSales={data.productSales}
            onCreateProduct={(payload) =>
              runMutation(async (tok) => {
                await onlineMelaApi.createProduct(tok, payload);
              }, 'নতুন প্রোডাক্ট যোগ করা হয়েছে।')
            }
            onUpdateProduct={(id, payload) =>
              runMutation(async (tok) => {
                await onlineMelaApi.updateProduct(tok, id, payload);
              }, 'প্রোডাক্ট তথ্য আপডেট করা হয়েছে।')
            }
            onCreateSale={(payload) =>
              runMutation(async (tok) => {
                await onlineMelaApi.createProductSale(tok, payload);
              }, 'প্রোডাক্ট বিক্রি সম্পন্ন হয়েছে।')
            }
            onUpdateSale={(id, payload) =>
              runMutation(async (tok) => {
                await onlineMelaApi.updateProductSale(tok, id, payload);
              }, 'বিক্রয় তথ্য আপডেট করা হয়েছে।')
            }
            onDeleteSale={(id) =>
              runMutation(async (tok) => {
                await onlineMelaApi.deleteProductSale(tok, id);
              }, 'বিক্রয় রেকর্ড ডিলিট ও স্টক সমন্বয় করা হয়েছে।')
            }
          />
        )}

        {safeActiveTab === 'income-sheet' && (
          <IncomeSheetView
            today={today}
            incomes={data.incomes}
            onNavigate={handleSelectTab}
          />
        )}

        {safeActiveTab === 'commission-report' && (
          <StaffCommissionReportView
            today={today}
            isAdmin={isAdmin}
            users={data.users}
            incomes={data.incomes}
            withdrawals={data.withdrawals}
            onNavigate={handleSelectTab}
          />
        )}

        {safeActiveTab === 'staff-ledger' && (
          <StaffLedgerView
            today={today}
            isAdmin={isAdmin}
            users={data.users}
            incomes={data.incomes}
            withdrawals={data.withdrawals}
            onCreateWithdrawal={(payload) =>
              runMutation(async (tok) => {
                await onlineMelaApi.createWithdrawal(tok, payload);
              }, 'স্টাফ উত্তোলন এন্ট্রি সংরক্ষিত হয়েছে।')
            }
            onDeleteWithdrawal={(id) =>
              runMutation(async (tok) => {
                await onlineMelaApi.deleteWithdrawal(tok, id);
              }, 'উত্তোলন রেকর্ড ডিলিট করা হয়েছে।')
            }
            onNavigate={handleSelectTab}
          />
        )}

        {safeActiveTab === 'manage-incomes' && isAdmin && (
          <ManageAllIncomesView
            categories={data.categories}
            users={data.users}
            incomes={data.incomes}
            onUpdateIncome={(id, payload) =>
              runMutation(async (tok) => {
                await onlineMelaApi.updateIncome(tok, id, payload);
              }, 'ইনকাম এন্ট্রি আপডেট করা হয়েছে।')
            }
            onDeleteIncome={(id) =>
              runMutation(async (tok) => {
                await onlineMelaApi.deleteIncome(tok, id);
              }, 'ইনকাম এন্ট্রি ডিলিট করা হয়েছে।')
            }
            onNavigate={handleSelectTab}
          />
        )}

        {safeActiveTab === 'staff-salary' && isAdmin && (
          <StaffSalaryView
            today={today}
            users={data.users}
            salaryRecords={data.salaryRecords}
            onCreateSalary={(payload) =>
              runMutation(async (tok) => {
                await onlineMelaApi.createSalary(tok, payload);
              }, 'স্টাফের বেতন এন্ট্রি সংরক্ষণ হয়েছে।')
            }
            onGeneratePending={(month) =>
              runMutation(async (tok) => {
                await onlineMelaApi.generatePendingSalaries(tok, month);
              }, `${month} মাসের বেতনভুক্ত স্টাফদের Pending তালিকা তৈরি হয়েছে।`)
            }
            onUpdateSalary={(id, payload) =>
              runMutation(async (tok) => {
                await onlineMelaApi.updateSalary(tok, id, payload);
              }, 'বেতনের তথ্য আপডেট করা হয়েছে।')
            }
            onDeleteSalary={(id) =>
              runMutation(async (tok) => {
                await onlineMelaApi.deleteSalary(tok, id);
              }, 'বেতনের রেকর্ড ডিলিট করা হয়েছে।')
            }
          />
        )}

        {safeActiveTab === 'monthly-profit' && isAdmin && (
          <MonthlyProfitView
            today={today}
            incomes={data.incomes}
            expenses={data.expenses}
            productSales={data.productSales}
            withdrawals={data.withdrawals}
            onNavigate={handleSelectTab}
          />
        )}

        {safeActiveTab === 'categories' && isAdmin && (
          <CategoriesView
            today={today}
            categories={data.categories}
            onCreateCategory={(name) =>
              runMutation(async (tok) => {
                await onlineMelaApi.createCategory(tok, name);
              }, 'নতুন ক্যাটাগরি সংরক্ষণ করা হয়েছে।')
            }
            onUpdateCategory={(id, name) =>
              runMutation(async (tok) => {
                await onlineMelaApi.updateCategory(tok, id, name);
              }, 'ক্যাটাগরি আপডেট করা হয়েছে।')
            }
            onDeleteCategory={(id) =>
              runMutation(async (tok) => {
                await onlineMelaApi.deleteCategory(tok, id);
              }, 'ক্যাটাগরি ডিলিট করা হয়েছে।')
            }
          />
        )}

        {safeActiveTab === 'users' && isAdmin && (
          <UsersManagementView
            today={today}
            currentUser={currentUser}
            users={data.users}
            onCreateUser={(payload) =>
              runMutation(async (tok) => {
                await onlineMelaApi.createUser(tok, payload);
              }, 'নতুন ইউজার সফলভাবে তৈরি হয়েছে।')
            }
            onUpdateUser={(id, payload) =>
              runMutation(async (tok) => {
                await onlineMelaApi.updateUser(tok, id, payload);
              }, 'ইউজার তথ্য আপডেট করা হয়েছে।')
            }
            onDeleteUser={(id) =>
              runMutation(async (tok) => {
                await onlineMelaApi.deleteUser(tok, id);
              }, 'ইউজার ডিলিট করা হয়েছে।')
            }
          />
        )}

        {safeActiveTab === 'attendance' && isAdmin && (
          <AttendanceView
            today={today}
            users={data.users}
            records={data.loginHistory}
            onNavigate={handleSelectTab}
          />
        )}

        {safeActiveTab === 'login-history' && isAdmin && (
          <LoginHistoryView records={data.loginHistory} />
        )}

        {safeActiveTab === 'backup' && isAdmin && (
          <BackupView
            isOwner={isOwner}
            onDownloadBackup={handleDownloadBackup}
            onRestoreBackup={(payload) =>
              runMutation(async (tok) => {
                await onlineMelaApi.restoreBackup(tok, payload);
              }, 'ব্যাকআপ থেকে ডাটা রিস্টোর সম্পন্ন হয়েছে।')
            }
          />
        )}

        {safeActiveTab === 'reset' && isOwner && (
          <DataResetView
            isOwner={isOwner}
            onResetDatabase={(payload) =>
              runMutation(async (tok) => {
                await onlineMelaApi.resetDatabase(tok, payload);
              }, 'ডাটাবেস রিসেট সম্পন্ন হয়েছে।')
            }
          />
        )}
      </main>

      {/* Floating Panel Toast */}
      {panelToast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 text-xs font-medium rounded-xl shadow-xl border no-print ${
            panelToast.type === 'error'
              ? 'bg-red-950 text-red-100 border-red-800'
              : 'bg-slate-900 text-white border-slate-800'
          }`}
        >
          {panelToast.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          <span>{panelToast.message}</span>
        </div>
      )}
    </div>
  );
}
