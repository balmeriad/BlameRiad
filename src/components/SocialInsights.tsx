import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  Activity,
  BarChart3,
  Cpu,
  Flame,
  TrendingUp,
  Video,
  Zap,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

type TimeRange = '7d' | '30d' | '90d' | '6m';

interface EngagementTrendPoint {
  period: string;
  reach: number;
  interactions: number;
  engagementRate: number;
  vectorDelta: string;
}

interface ContentFormatMetric {
  format: string;
  interactions: number;
  avgRate: number;
  neonColor: string;
}

const RANGE_TABS: { id: TimeRange; label: string }[] = [
  { id: '7d', label: '7 Days' },
  { id: '30d', label: '30 Days' },
  { id: '90d', label: '90 Days' },
  { id: '6m', label: '6 Months' },
];

const ENGAGEMENT_SERIES: Record<TimeRange, EngagementTrendPoint[]> = {
  '7d': [
    { period: 'Mon', reach: 18200, interactions: 1420, engagementRate: 5.9, vectorDelta: '+4.2%' },
    { period: 'Tue', reach: 21400, interactions: 1790, engagementRate: 6.2, vectorDelta: '+17.6%' },
    { period: 'Wed', reach: 24900, interactions: 2180, engagementRate: 6.5, vectorDelta: '+16.4%' },
    { period: 'Thu', reach: 23100, interactions: 1960, engagementRate: 6.3, vectorDelta: '-7.2%' },
    { period: 'Fri', reach: 31800, interactions: 2890, engagementRate: 7.4, vectorDelta: '+37.7%' },
    { period: 'Sat', reach: 35600, interactions: 3340, engagementRate: 7.8, vectorDelta: '+11.9%' },
    { period: 'Sun', reach: 38400, interactions: 3680, engagementRate: 8.1, vectorDelta: '+7.9%' },
  ],
  '30d': [
    { period: 'Wk 1', reach: 94000, interactions: 6120, engagementRate: 5.8, vectorDelta: '+12.4%' },
    { period: 'Wk 2', reach: 112500, interactions: 7650, engagementRate: 6.3, vectorDelta: '+19.7%' },
    { period: 'Wk 3', reach: 128400, interactions: 9120, engagementRate: 6.7, vectorDelta: '+14.1%' },
    { period: 'Wk 4', reach: 148500, interactions: 11240, engagementRate: 7.2, vectorDelta: '+15.6%' },
  ],
  '90d': [
    { period: 'Sep', reach: 342000, interactions: 22400, engagementRate: 5.9, vectorDelta: '+15.5%' },
    { period: 'Oct', reach: 418000, interactions: 29800, engagementRate: 6.5, vectorDelta: '+22.2%' },
    { period: 'Nov', reach: 483400, interactions: 36900, engagementRate: 7.1, vectorDelta: '+15.6%' },
  ],
  '6m': [
    { period: 'Jun', reach: 215000, interactions: 12900, engagementRate: 4.9, vectorDelta: '+8.1%' },
    { period: 'Jul', reach: 258000, interactions: 16200, engagementRate: 5.4, vectorDelta: '+20.0%' },
    { period: 'Aug', reach: 296000, interactions: 19100, engagementRate: 5.7, vectorDelta: '+14.7%' },
    { period: 'Sep', reach: 342000, interactions: 22400, engagementRate: 5.9, vectorDelta: '+15.5%' },
    { period: 'Oct', reach: 418000, interactions: 29800, engagementRate: 6.5, vectorDelta: '+22.2%' },
    { period: 'Nov', reach: 483400, interactions: 36900, engagementRate: 7.1, vectorDelta: '+15.6%' },
  ],
};

const FORMAT_BREAKDOWN: Record<TimeRange, ContentFormatMetric[]> = {
  '7d': [
    { format: 'Moto Reels', interactions: 4850, avgRate: 8.2, neonColor: '#22d3ee' },
    { format: 'Lifestyle Vlogs', interactions: 4210, avgRate: 7.4, neonColor: '#f43f5e' },
    { format: 'Gaming Live', interactions: 3180, avgRate: 6.5, neonColor: '#a855f7' },
    { format: 'Brand Promos', interactions: 2640, avgRate: 6.1, neonColor: '#fbbf24' },
  ],
  '30d': [
    { format: 'Moto Reels', interactions: 14200, avgRate: 7.9, neonColor: '#22d3ee' },
    { format: 'Lifestyle Vlogs', interactions: 11850, avgRate: 7.1, neonColor: '#f43f5e' },
    { format: 'Gaming Live', interactions: 8940, avgRate: 6.4, neonColor: '#a855f7' },
    { format: 'Brand Promos', interactions: 7420, avgRate: 6.0, neonColor: '#fbbf24' },
  ],
  '90d': [
    { format: 'Moto Reels', interactions: 38900, avgRate: 7.8, neonColor: '#22d3ee' },
    { format: 'Lifestyle Vlogs', interactions: 32400, avgRate: 6.9, neonColor: '#f43f5e' },
    { format: 'Gaming Live', interactions: 24100, avgRate: 6.2, neonColor: '#a855f7' },
    { format: 'Brand Promos', interactions: 19800, avgRate: 5.9, neonColor: '#fbbf24' },
  ],
  '6m': [
    { format: 'Moto Reels', interactions: 68400, avgRate: 7.5, neonColor: '#22d3ee' },
    { format: 'Lifestyle Vlogs', interactions: 56200, avgRate: 6.8, neonColor: '#f43f5e' },
    { format: 'Gaming Live', interactions: 41800, avgRate: 6.1, neonColor: '#a855f7' },
    { format: 'Brand Promos', interactions: 33900, avgRate: 5.8, neonColor: '#fbbf24' },
  ],
};

const RANGE_SUMMARY: Record<
  TimeRange,
  { avgEngagement: string; reachGrowth: string; topFormat: string; retention: string }
> = {
  '7d': {
    avgEngagement: '6.9%',
    reachGrowth: '+24.6%',
    topFormat: 'Moto & Ride Reels',
    retention: '64% Avg Watch',
  },
  '30d': {
    avgEngagement: '6.8%',
    reachGrowth: '+31.8%',
    topFormat: 'Moto & Ride Reels',
    retention: '62% Avg Watch',
  },
  '90d': {
    avgEngagement: '6.5%',
    reachGrowth: '+41.3%',
    topFormat: 'Lifestyle & Moto Vlogs',
    retention: '61% Avg Watch',
  },
  '6m': {
    avgEngagement: '6.1%',
    reachGrowth: '+124.8%',
    topFormat: 'Facebook Reels + Vlogs',
    retention: '59% Avg Watch',
  },
};

function formatCompactAxis(value: number): string {
  if (value >= 1000) {
    return `${(value / 1000).toFixed(value % 1000 === 0 ? 0 : 1)}k`;
  }
  return String(value);
}

interface NeonTooltipPayloadItem {
  name?: string;
  value?: number;
  color?: string;
  payload?: Partial<EngagementTrendPoint & ContentFormatMetric>;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: NeonTooltipPayloadItem[];
  label?: string;
}

function NeonMicroTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const nodeMeta = payload[0]?.payload;
  return (
    <div className="rounded-xl border border-cyan-400/50 bg-[#050812]/95 px-4 py-3 shadow-[0_0_26px_rgba(34,211,238,0.28)] backdrop-blur-md text-xs min-w-[195px]">
      <div className="flex items-center justify-between gap-3 border-b border-cyan-500/20 pb-1.5 mb-2">
        <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-cyan-300">
          <Zap className="w-3 h-3 text-cyan-400" />
          {label}
        </span>
        {nodeMeta?.vectorDelta && (
          <span className="font-mono text-[11px] font-semibold text-emerald-300">
            {nodeMeta.vectorDelta}
          </span>
        )}
        {typeof nodeMeta?.avgRate === 'number' && !nodeMeta?.vectorDelta && (
          <span className="font-mono text-[11px] font-semibold text-amber-300">
            {nodeMeta.avgRate}% ER
          </span>
        )}
      </div>

      <div className="space-y-1.5">
        {payload.map((entry, idx) => (
          <div key={idx} className="flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{
                  backgroundColor: entry.color || '#22d3ee',
                  boxShadow: `0 0 8px ${entry.color || '#22d3ee'}`,
                }}
                aria-hidden="true"
              />
              {entry.name}:
            </span>
            <span className="font-mono font-bold text-white tabular-nums">
              {typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}
            </span>
          </div>
        ))}
        {typeof nodeMeta?.engagementRate === 'number' && (
          <div className="pt-1.5 mt-1 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span>Vector Efficiency</span>
            <span className="text-cyan-300 font-semibold">{nodeMeta.engagementRate}% ER</span>
          </div>
        )}
      </div>
    </div>
  );
}

interface SocialInsightsProps {
  facebookHandle: string;
}

export function SocialInsights({ facebookHandle }: SocialInsightsProps) {
  const [range, setRange] = useState<TimeRange>('30d');
  const [hoveredBarIdx, setHoveredBarIdx] = useState<number | null>(null);
  const [liveThroughput, setLiveThroughput] = useState<number>(482);
  const prefersReduced = useReducedMotion();

  const trendData = ENGAGEMENT_SERIES[range];
  const formatData = FORMAT_BREAKDOWN[range];
  const summary = RANGE_SUMMARY[range];

  // Subtle live real-time vector throughput ticker
  useEffect(() => {
    if (prefersReduced) return;
    const timer = setInterval(() => {
      setLiveThroughput((prev) => {
        const delta = Math.round((Math.random() - 0.44) * 26);
        return Math.max(410, Math.min(590, prev + delta));
      });
    }, 2200);
    return () => clearInterval(timer);
  }, [prefersReduced]);

  return (
    <motion.section
      id="social-insights"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-10 py-14 sm:py-16 border-t border-cyan-500/20 bg-[#04070F] overflow-hidden"
    >
      {/* Ambient Neon Floor Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-cyan-500/8 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-1/4 w-96 h-96 rounded-full bg-rose-500/10 blur-[120px]"
      />

      <div className="relative z-10 max-w-6xl mx-auto px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <p className="text-xs font-mono font-medium text-cyan-400 tracking-wide">
                07 · Neon Analytics Engine
              </p>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-400/30 text-[11px] font-mono text-cyan-300">
                <Activity className="w-3 h-3 text-cyan-400" />
                Live Vector Stream: {liveThroughput} req/min
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white [text-wrap:balance]">
              Real-Time Neon Telemetry &amp; Audience Growth
            </h2>
            <p className="text-sm text-slate-300 mt-2 leading-relaxed">
              High-contrast neon metrics engine tracking organic reach, interaction vectors, and format velocity for {facebookHandle || '@blameriad'}. Hover any data node for instant vector micro-tooltips.
            </p>
          </div>

          <div
            className="inline-flex items-center gap-1 p-1 bg-[#080E1E] border border-cyan-500/25 rounded-xl shrink-0 shadow-[0_0_24px_rgba(34,211,238,0.08)]"
            role="tablist"
            aria-label="Select engagement trend range"
          >
            {RANGE_TABS.map((tab) => {
              const isActive = range === tab.id;
              return (
                <motion.button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  whileHover={{ y: -1, scale: 1.02 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                  onClick={() => setRange(tab.id)}
                  className={`relative min-h-[36px] px-3.5 py-1.5 text-xs font-mono font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                    isActive ? 'text-white' : 'text-slate-400 hover:text-cyan-200'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="insightsRangeIndicator"
                      transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                      className="absolute inset-0 bg-gradient-to-r from-cyan-500/25 to-rose-500/25 rounded-lg border border-cyan-400/50 shadow-[0_0_16px_rgba(34,211,238,0.28)]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </motion.button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={range}
            initial={{ opacity: 0, x: 18, clipPath: 'inset(0 6% 0 0)' }}
            animate={{ opacity: 1, x: 0, clipPath: 'inset(0 0% 0 0)' }}
            exit={{ opacity: 0, x: -18, clipPath: 'inset(0 0 0 6%)' }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* High-Contrast Neon KPI Readouts */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {[
                {
                  label: 'Avg Engagement Rate',
                  value: summary.avgEngagement,
                  icon: TrendingUp,
                  accent: 'text-cyan-400',
                  borderGlow: 'hover:border-cyan-400/60 hover:shadow-[0_0_24px_rgba(34,211,238,0.18)]',
                },
                {
                  label: 'Facebook Reach Growth',
                  value: summary.reachGrowth,
                  icon: Flame,
                  accent: 'text-rose-400',
                  borderGlow: 'hover:border-rose-400/60 hover:shadow-[0_0_24px_rgba(244,63,94,0.18)]',
                },
                {
                  label: 'Top Performing Format',
                  value: summary.topFormat,
                  icon: Video,
                  accent: 'text-purple-400',
                  borderGlow: 'hover:border-purple-400/60 hover:shadow-[0_0_24px_rgba(168,85,247,0.18)]',
                },
                {
                  label: 'Reel Watch Retention',
                  value: summary.retention,
                  icon: BarChart3,
                  accent: 'text-amber-400',
                  borderGlow: 'hover:border-amber-400/60 hover:shadow-[0_0_24px_rgba(251,191,36,0.18)]',
                },
              ].map((stat, idx) => {
                const Icon = stat.icon;
                return (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 18, scale: 0.97 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{ duration: 0.3, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                    className={`bg-[#080E1E] border border-slate-800/90 rounded-xl p-5 transition-all duration-200 ${stat.borderGlow}`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                      <span>{stat.label}</span>
                      <Icon className={`w-4 h-4 ${stat.accent} shrink-0`} />
                    </div>
                    <p className="text-lg sm:text-xl font-semibold text-white mt-2 font-mono tabular-nums truncate">
                      {stat.value}
                    </p>
                  </motion.div>
                );
              })}
            </div>

            {/* Neon Recharts Visualizations */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Primary AreaChart: Glowing Neon Reach & Vector Interactions */}
              <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.98 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.32, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-7 bg-[#080E1E] border border-cyan-500/25 rounded-xl p-6 shadow-[0_0_32px_rgba(34,211,238,0.06)]"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                  <div>
                    <h3 className="text-base font-semibold text-white flex items-center gap-2">
                      <Cpu className="w-4 h-4 text-cyan-400" />
                      Reach &amp; Interaction Telemetry Stream
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Hover nodes to isolate live audience vectors &amp; growth deltas
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-xs font-mono text-slate-300">
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-[0_0_8px_#f43f5e]"
                        aria-hidden="true"
                      />
                      Reach
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]"
                        aria-hidden="true"
                      />
                      Interactions
                    </span>
                  </div>
                </div>

                <div className="h-[265px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trendData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="neonReachGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.48} />
                          <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.02} />
                        </linearGradient>
                        <linearGradient id="neonInteractGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.45} />
                          <stop offset="95%" stopColor="#22d3ee" stopOpacity={0.02} />
                        </linearGradient>
                        <filter id="neonStrokeGlow" height="200%">
                          <feGaussianBlur stdDeviation="2.5" result="blur" />
                          <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                          </feMerge>
                        </filter>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#162238" vertical={false} />
                      <XAxis
                        dataKey="period"
                        stroke="#475569"
                        tick={{ fill: '#94a3b8', fontSize: 12 }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        stroke="#475569"
                        tickFormatter={formatCompactAxis}
                        tick={{ fill: '#94a3b8', fontSize: 11 }}
                        tickLine={false}
                        axisLine={false}
                        width={46}
                      />
                      <Tooltip
                        content={<NeonMicroTooltip />}
                        cursor={{ stroke: '#22d3ee', strokeWidth: 1.5, strokeDasharray: '4 4' }}
                      />
                      <Area
                        type="monotone"
                        dataKey="reach"
                        name="Organic Reach"
                        stroke="#f43f5e"
                        strokeWidth={2.6}
                        filter="url(#neonStrokeGlow)"
                        fillOpacity={1}
                        fill="url(#neonReachGrad)"
                        activeDot={{
                          r: 6,
                          fill: '#f43f5e',
                          stroke: '#ffffff',
                          strokeWidth: 2,
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="interactions"
                        name="Vector Interactions"
                        stroke="#22d3ee"
                        strokeWidth={2.6}
                        filter="url(#neonStrokeGlow)"
                        fillOpacity={1}
                        fill="url(#neonInteractGrad)"
                        activeDot={{
                          r: 6,
                          fill: '#22d3ee',
                          stroke: '#ffffff',
                          strokeWidth: 2,
                        }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>

              {/* Secondary BarChart: Vibrant Neon Glowing Data Bars */}
              <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.98 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.32, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-5 bg-[#080E1E] border border-rose-500/25 rounded-xl p-6 shadow-[0_0_32px_rgba(244,63,94,0.06)]"
              >
                <div className="mb-5">
                  <h3 className="text-base font-semibold text-white">
                    Neon Format Performance Bars
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Real-time engagement density across reels, vlogs, gaming &amp; sponsors
                  </p>
                </div>

                <div className="h-[265px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={formatData}
                      margin={{ top: 10, right: 8, left: 0, bottom: 0 }}
                      onMouseMove={(state) => {
                        if (typeof state?.activeTooltipIndex === 'number') {
                          setHoveredBarIdx(state.activeTooltipIndex);
                        }
                      }}
                      onMouseLeave={() => setHoveredBarIdx(null)}
                    >
                      <defs>
                        <filter id="neonBarGlow" height="160%">
                          <feGaussianBlur stdDeviation="3" result="blur" />
                          <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                          </feMerge>
                        </filter>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#162238" vertical={false} />
                      <XAxis
                        dataKey="format"
                        stroke="#475569"
                        tick={{ fill: '#94a3b8', fontSize: 11 }}
                        tickLine={false}
                        axisLine={false}
                        interval={0}
                      />
                      <YAxis
                        stroke="#475569"
                        tickFormatter={formatCompactAxis}
                        tick={{ fill: '#94a3b8', fontSize: 11 }}
                        tickLine={false}
                        axisLine={false}
                        width={42}
                      />
                      <Tooltip
                        content={<NeonMicroTooltip />}
                        cursor={{ fill: 'rgba(34, 211, 238, 0.08)' }}
                      />
                      <Bar
                        dataKey="interactions"
                        name="Interactions"
                        radius={[8, 8, 2, 2]}
                        maxBarSize={46}
                        filter="url(#neonBarGlow)"
                      >
                        {formatData.map((entry, idx) => (
                          <Cell
                            key={entry.format}
                            fill={entry.neonColor}
                            fillOpacity={hoveredBarIdx === null || hoveredBarIdx === idx ? 0.92 : 0.35}
                            stroke={hoveredBarIdx === idx ? '#ffffff' : entry.neonColor}
                            strokeWidth={hoveredBarIdx === idx ? 1.5 : 0}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.section>
  );
}
