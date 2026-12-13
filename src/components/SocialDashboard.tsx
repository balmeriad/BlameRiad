import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Activity,
  ExternalLink,
  Eye,
  Facebook,
  RefreshCw,
  TrendingUp,
  Users,
  Youtube,
} from 'lucide-react';
import { MagneticWrap } from './MagneticButton';

export interface SocialChannelMetrics {
  platform: 'facebook' | 'youtube';
  channelName: string;
  handle: string;
  profileUrl: string;
  followersCount: number;
  monthlyViews: number;
  engagementRate: string;
  dailyDelta: number;
  lastSyncedAt: string;
}

export interface UseSocialMetricsResult {
  metrics: SocialChannelMetrics;
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

/**
 * Placeholder API service for Meta Graph API (Facebook Page Insights).
 * Replace the simulated response with a server-side proxy call (e.g. GET /api/social/facebook)
 * using a Meta Page Access Token when connecting live production credentials.
 */
async function fetchFacebookPageMetricsService(
  handle: string,
  profileUrl: string,
  previousCount: number
): Promise<SocialChannelMetrics> {
  await new Promise((resolve) => setTimeout(resolve, 350));

  const increment = Math.floor(Math.random() * 4);
  const nextCount = previousCount + increment;

  return {
    platform: 'facebook',
    channelName: 'Blame Riad (Facebook Page)',
    handle: handle || '@blameriad',
    profileUrl: profileUrl || 'https://www.facebook.com/blameriad',
    followersCount: nextCount,
    monthlyViews: 148500 + increment * 42,
    engagementRate: '6.8%',
    dailyDelta: 340 + increment,
    lastSyncedAt: new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }),
  };
}

/**
 * Placeholder API service for YouTube Data API v3 (channels.list).
 * Replace the simulated response with a server-side proxy call (e.g. GET /api/social/youtube)
 * using your YouTube Data API key when connecting live production credentials.
 */
async function fetchYouTubeChannelMetricsService(
  handle: string,
  profileUrl: string,
  previousCount: number
): Promise<SocialChannelMetrics> {
  await new Promise((resolve) => setTimeout(resolve, 420));

  const increment = Math.floor(Math.random() * 3);
  const nextCount = previousCount + increment;

  return {
    platform: 'youtube',
    channelName: 'Blame Riad (YouTube Vlogs)',
    handle: handle || '@blameriad',
    profileUrl: profileUrl || 'https://www.youtube.com/@blameriad',
    followersCount: nextCount,
    monthlyViews: 92400 + increment * 35,
    engagementRate: '5.4%',
    dailyDelta: 185 + increment,
    lastSyncedAt: new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }),
  };
}

const STORAGE_KEY_COUNTS = 'blame_riad_social_counters_v1';

function readStoredCounts(): { facebook: number; youtube: number } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_COUNTS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (typeof parsed.facebook === 'number' && typeof parsed.youtube === 'number') {
        return parsed;
      }
    }
  } catch {
    // Ignore storage errors
  }
  return { facebook: 42850, youtube: 18420 };
}

export function useFacebookMetrics(
  handle: string,
  profileUrl: string,
  autoSync: boolean
): UseSocialMetricsResult & { setCount: (count: number) => void } {
  const [metrics, setMetrics] = useState<SocialChannelMetrics>(() => {
    const initial = readStoredCounts().facebook;
    return {
      platform: 'facebook',
      channelName: 'Blame Riad (Facebook Page)',
      handle: handle || '@blameriad',
      profileUrl: profileUrl || 'https://www.facebook.com/blameriad',
      followersCount: initial,
      monthlyViews: 148500,
      engagementRate: '6.8%',
      dailyDelta: 340,
      lastSyncedAt: 'Just now',
    };
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const followersRef = useRef(metrics.followersCount);

  useEffect(() => {
    followersRef.current = metrics.followersCount;
  }, [metrics.followersCount]);

  const setCount = useCallback((count: number) => {
    const sanitized = Math.max(0, Math.round(count));
    followersRef.current = sanitized;
    setMetrics((prev) => ({
      ...prev,
      followersCount: sanitized,
      lastSyncedAt: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
    }));
    try {
      const stored = readStoredCounts();
      localStorage.setItem(
        STORAGE_KEY_COUNTS,
        JSON.stringify({ ...stored, facebook: sanitized })
      );
    } catch {
      // Ignore storage errors
    }
  }, []);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const next = await fetchFacebookPageMetricsService(
        handle,
        profileUrl,
        followersRef.current
      );
      followersRef.current = next.followersCount;
      setMetrics(next);
      try {
        const stored = readStoredCounts();
        localStorage.setItem(
          STORAGE_KEY_COUNTS,
          JSON.stringify({ ...stored, facebook: next.followersCount })
        );
      } catch {
        // Ignore storage quota errors
      }
    } catch {
      setError('Facebook Graph API placeholder sync unavailable');
    } finally {
      setIsLoading(false);
    }
  }, [handle, profileUrl]);

  useEffect(() => {
    setMetrics((prev) => ({
      ...prev,
      handle: handle || '@blameriad',
      profileUrl: profileUrl || 'https://www.facebook.com/blameriad',
    }));
  }, [handle, profileUrl]);

  useEffect(() => {
    if (!autoSync) return;
    const timer = setInterval(() => {
      void refresh();
    }, 3800);
    return () => clearInterval(timer);
  }, [autoSync, refresh]);

  return { metrics, isLoading, error, refresh, setCount };
}

export function useYouTubeMetrics(
  handle: string,
  profileUrl: string,
  autoSync: boolean
): UseSocialMetricsResult & { setCount: (count: number) => void } {
  const [metrics, setMetrics] = useState<SocialChannelMetrics>(() => {
    const initial = readStoredCounts().youtube;
    return {
      platform: 'youtube',
      channelName: 'Blame Riad (YouTube Vlogs)',
      handle: handle || '@blameriad',
      profileUrl: profileUrl || 'https://www.youtube.com/@blameriad',
      followersCount: initial,
      monthlyViews: 92400,
      engagementRate: '5.4%',
      dailyDelta: 185,
      lastSyncedAt: 'Just now',
    };
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const followersRef = useRef(metrics.followersCount);

  useEffect(() => {
    followersRef.current = metrics.followersCount;
  }, [metrics.followersCount]);

  const setCount = useCallback((count: number) => {
    const sanitized = Math.max(0, Math.round(count));
    followersRef.current = sanitized;
    setMetrics((prev) => ({
      ...prev,
      followersCount: sanitized,
      lastSyncedAt: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
    }));
    try {
      const stored = readStoredCounts();
      localStorage.setItem(
        STORAGE_KEY_COUNTS,
        JSON.stringify({ ...stored, youtube: sanitized })
      );
    } catch {
      // Ignore storage errors
    }
  }, []);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const next = await fetchYouTubeChannelMetricsService(
        handle,
        profileUrl,
        followersRef.current
      );
      followersRef.current = next.followersCount;
      setMetrics(next);
      try {
        const stored = readStoredCounts();
        localStorage.setItem(
          STORAGE_KEY_COUNTS,
          JSON.stringify({ ...stored, youtube: next.followersCount })
        );
      } catch {
        // Ignore storage quota errors
      }
    } catch {
      setError('YouTube Data API placeholder sync unavailable');
    } finally {
      setIsLoading(false);
    }
  }, [handle, profileUrl]);

  useEffect(() => {
    setMetrics((prev) => ({
      ...prev,
      handle: handle || '@blameriad',
      profileUrl: profileUrl || 'https://www.youtube.com/@blameriad',
    }));
  }, [handle, profileUrl]);

  useEffect(() => {
    if (!autoSync) return;
    const timer = setInterval(() => {
      void refresh();
    }, 4500);
    return () => clearInterval(timer);
  }, [autoSync, refresh]);

  return { metrics, isLoading, error, refresh, setCount };
}

interface SocialDashboardProps {
  facebookHandle: string;
  facebookUrl: string;
  youtubeUrl?: string;
  facebookBaseline?: number;
  youtubeBaseline?: number;
  onNotify: (message: string) => void;
  onLiveCountsChange?: (counts: { facebook: number; youtube: number }) => void;
}

export function SocialDashboard({
  facebookHandle,
  facebookUrl,
  youtubeUrl = 'https://www.youtube.com/@blameriad',
  facebookBaseline,
  youtubeBaseline,
  onNotify,
  onLiveCountsChange,
}: SocialDashboardProps) {
  const [autoSync, setAutoSync] = useState(true);

  const facebook = useFacebookMetrics(facebookHandle, facebookUrl, autoSync);
  const youtube = useYouTubeMetrics(facebookHandle, youtubeUrl, autoSync);

  useEffect(() => {
    if (typeof facebookBaseline === 'number' && facebookBaseline >= 0) {
      facebook.setCount(facebookBaseline);
    }
  }, [facebookBaseline, facebook.setCount]);

  useEffect(() => {
    if (typeof youtubeBaseline === 'number' && youtubeBaseline >= 0) {
      youtube.setCount(youtubeBaseline);
    }
  }, [youtubeBaseline, youtube.setCount]);

  useEffect(() => {
    onLiveCountsChange?.({
      facebook: facebook.metrics.followersCount,
      youtube: youtube.metrics.followersCount,
    });
  }, [facebook.metrics.followersCount, youtube.metrics.followersCount, onLiveCountsChange]);

  const isSyncing = facebook.isLoading || youtube.isLoading;
  const combinedReach =
    facebook.metrics.followersCount + youtube.metrics.followersCount;
  const combinedMonthlyViews =
    facebook.metrics.monthlyViews + youtube.metrics.monthlyViews;

  const handleManualSync = async () => {
    await Promise.all([facebook.refresh(), youtube.refresh()]);
    onNotify('Synced Real-Time Facebook & YouTube counters');
  };

  const cards = [
    {
      id: 'facebook',
      data: facebook.metrics,
      isLoading: facebook.isLoading,
      error: facebook.error,
      metricLabel: 'Real-Time Facebook Followers',
      accentClass: 'text-blue-400',
      borderHover: 'hover:border-blue-500/50',
      icon: Facebook,
    },
    {
      id: 'youtube',
      data: youtube.metrics,
      isLoading: youtube.isLoading,
      error: youtube.error,
      metricLabel: 'Real-Time YouTube Subscribers',
      accentClass: 'text-red-400',
      borderHover: 'hover:border-red-500/50',
      icon: Youtube,
    },
  ];

  return (
    <motion.section
      id="social-dashboard"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-10 py-14 sm:py-16 border-t border-slate-800/80 bg-[#090D16]/95"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-red-400 tracking-wide mb-2">
              01 · Real-Time Facebook &amp; YouTube Live Counter
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white [text-wrap:balance]">
              Real-Time Facebook &amp; YouTube Counter
            </h2>
            <p className="text-sm text-slate-300 mt-2 leading-relaxed">
              Live follower &amp; subscriber counters, 30-day video views, and engagement rates
              across Facebook and YouTube for sponsors and Dhaka media partners.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <MagneticWrap strength={0.2}>
              <motion.button
                whileHover={{ y: -1.5, scale: 1.02 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                type="button"
                aria-pressed={autoSync}
                onClick={() => setAutoSync((prev) => !prev)}
                className={`inline-flex items-center gap-2 min-h-[40px] px-4 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                  autoSync
                    ? 'bg-emerald-950/60 border-emerald-700/70 text-emerald-300 hover:bg-emerald-900/60'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Activity className={`w-3.5 h-3.5 ${autoSync ? 'animate-pulse' : ''}`} />
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={autoSync ? 'on' : 'paused'}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.14 }}
                  >
                    {autoSync ? 'Live Sync: On' : 'Live Sync: Paused'}
                  </motion.span>
                </AnimatePresence>
              </motion.button>
            </MagneticWrap>
            <MagneticWrap strength={0.25}>
              <motion.button
                whileHover={{ y: -1.5, scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                type="button"
                disabled={isSyncing}
                onClick={handleManualSync}
                className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 text-xs font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                {isSyncing ? 'Syncing...' : 'Sync Counters'}
              </motion.button>
            </MagneticWrap>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {cards.map((card, idx) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.id}
                initial={{ opacity: 0, y: 20, scale: 0.97 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.1 }}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.34, delay: idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
                className={`bg-[#111827]/95 border border-slate-800 rounded-xl p-6 sm:p-7 transition-[border-color,box-shadow] duration-200 hover:shadow-[0_12px_32px_rgba(0,0,0,0.45)] ${card.borderHover}`}
              >
                <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-800">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#090D16] border border-slate-800 shrink-0">
                      <Icon className={`w-5 h-5 ${card.accentClass}`} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold text-white truncate">
                        {card.data.channelName}
                      </h3>
                      <p className="text-xs font-mono text-slate-400 truncate">
                        {card.data.handle} · Synced {card.data.lastSyncedAt}
                      </p>
                    </div>
                  </div>
                  <motion.a
                    whileHover={{ x: 2, scale: 1.04 }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                    href={card.data.profileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded px-2 py-1"
                  >
                    Open
                    <ExternalLink className="w-3.5 h-3.5" />
                  </motion.a>
                </div>

                <div className="py-5">
                  <p className="text-xs font-medium text-slate-400">{card.metricLabel}</p>
                  <div className="flex items-baseline justify-between gap-4 mt-1.5">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.p
                        key={card.data.followersCount}
                        initial={{ opacity: 0.6, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        className="text-3xl sm:text-4xl font-bold tracking-tight text-white tabular-nums font-display"
                      >
                        {card.data.followersCount.toLocaleString()}
                      </motion.p>
                    </AnimatePresence>
                    <span className="inline-flex items-center gap-1 text-xs font-mono text-emerald-400 tabular-nums shrink-0">
                      <TrendingUp className="w-3.5 h-3.5" />
                      +{card.data.dailyDelta.toLocaleString()} / 24h
                    </span>
                  </div>
                  {card.error && (
                    <p className="text-xs text-amber-400 mt-2">{card.error}</p>
                  )}
                </div>

                <div className="pt-4 mt-4 border-t border-slate-800/80 space-y-4 text-xs">
                  <div className="h-1 w-full bg-slate-800/90 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: card.id === 'facebook' ? 0.84 : 0.68 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.85, delay: 0.15 + idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
                      className={`h-full origin-left rounded-full ${
                        card.id === 'facebook'
                          ? 'bg-gradient-to-r from-blue-500 to-cyan-400'
                          : 'bg-gradient-to-r from-red-600 to-amber-400'
                      }`}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-slate-400 flex items-center gap-1.5">
                        <Eye className="w-3.5 h-3.5 text-slate-500" />
                        30-Day Views
                      </span>
                      <p className="text-sm font-semibold text-slate-100 mt-1 font-mono tabular-nums">
                        {card.data.monthlyViews.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-400 flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-slate-500" />
                        Avg Engagement
                      </span>
                      <p className="text-sm font-semibold text-slate-100 mt-1 font-mono tabular-nums">
                        {card.data.engagementRate}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Combined Cross-Platform Summary Strip */}
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.34, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6 grid grid-cols-1 sm:grid-cols-3 border border-slate-800 rounded-xl bg-[#111827]/80 divide-y sm:divide-y-0 sm:divide-x divide-slate-800"
        >
          <div className="p-5">
            <p className="text-xs text-slate-400">Combined Audience Reach</p>
            <p className="text-xl font-semibold text-white mt-1 font-mono tabular-nums">
              {combinedReach.toLocaleString()}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs text-slate-400">Combined 30-Day Video Views</p>
            <p className="text-xl font-semibold text-white mt-1 font-mono tabular-nums">
              {combinedMonthlyViews.toLocaleString()}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs text-slate-400">Cross-Platform Engagement</p>
            <p className="text-xl font-semibold text-white mt-1 font-mono tabular-nums">
              6.1% Blended Avg
            </p>
          </div>
        </motion.div>
      </div>
    </motion.section>
  );
}
