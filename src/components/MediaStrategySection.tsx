import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useReducedMotion } from 'motion/react';
import { CheckCircle2, Clock, CircleDashed } from 'lucide-react';
import {
  DEFAULT_OUTREACH_LOG,
  STRATEGY_PILLARS,
  type MilestoneStatus,
  type OutreachLogEntry,
  type StrategyCategory,
} from '../data/pressData';

interface MediaStrategySectionProps {
  actionStatuses?: Record<string, MilestoneStatus>;
  outreachLog?: OutreachLogEntry[];
}

type CategoryFilter = 'all' | StrategyCategory;

const FILTER_TABS: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'All Strategies' },
  { id: 'audience_growth', label: 'Growth Engine' },
  { id: 'brand_revenue', label: 'Brand & Ad Funnel' },
  { id: 'cross_platform', label: 'FB & YT Sync' },
  { id: 'events', label: 'Community Events' },
  { id: 'press', label: 'Press Desks' },
  { id: 'media', label: 'Podcasts & Expos' },
  { id: 'infrastructure', label: 'Brand Ops' },
  { id: 'thought_leadership', label: 'Op-Eds' },
];

const STATUS_META: Record<
  MilestoneStatus,
  { label: string; textClass: string; bgClass: string }
> = {
  planned: {
    label: 'Planned',
    textClass: 'text-slate-200',
    bgClass: 'bg-slate-800/90 border-slate-700',
  },
  in_progress: {
    label: 'In Progress',
    textClass: 'text-amber-300',
    bgClass: 'bg-amber-950/60 border-amber-800/70',
  },
  completed: {
    label: 'Completed',
    textClass: 'text-emerald-300',
    bgClass: 'bg-emerald-950/60 border-emerald-800/70',
  },
};

function StatusIcon({ status }: { status: MilestoneStatus }) {
  if (status === 'completed') {
    return <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />;
  }
  if (status === 'in_progress') {
    return <Clock className="w-4 h-4 text-amber-400 shrink-0" />;
  }
  return <CircleDashed className="w-4 h-4 text-slate-400 shrink-0" />;
}

export function MediaStrategySection({
  actionStatuses = {},
  outreachLog = DEFAULT_OUTREACH_LOG,
}: MediaStrategySectionProps) {
  const prefersReduced = useReducedMotion();
  const [activeFilter, setActiveFilter] = useState<CategoryFilter>('all');

  // Fluid-blob indicator physics for strategy category switcher
  const tabBarRef = useRef<HTMLDivElement | null>(null);
  const tabButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [isBlobReady, setIsBlobReady] = useState(false);
  const blobLeftRaw = useMotionValue(0);
  const blobWidthRaw = useMotionValue(100);
  const leadLeft = useSpring(blobLeftRaw, { stiffness: 320, damping: 22, mass: 0.72 });
  const leadWidth = useSpring(blobWidthRaw, { stiffness: 280, damping: 20, mass: 0.78 });
  const tailLeft = useSpring(blobLeftRaw, { stiffness: 175, damping: 18, mass: 1.25 });
  const tailWidth = useSpring(blobWidthRaw, { stiffness: 165, damping: 18, mass: 1.25 });

  const syncBlob = (catId: CategoryFilter) => {
    const bar = tabBarRef.current;
    const btn = tabButtonRefs.current[catId];
    if (!bar || !btn) return;
    blobLeftRaw.set(btn.offsetLeft);
    blobWidthRaw.set(btn.offsetWidth);
    setIsBlobReady(true);
  };

  useEffect(() => {
    syncBlob(activeFilter);
    const onResize = () => syncBlob(activeFilter);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [activeFilter]);

  const filteredPillars =
    activeFilter === 'all'
      ? STRATEGY_PILLARS
      : STRATEGY_PILLARS.filter((pillar) => pillar.category === activeFilter);

  const allActions = STRATEGY_PILLARS.flatMap((p) => p.actions);
  const completedActions = allActions.filter(
    (a) => (actionStatuses[a.id] ?? a.defaultStatus) === 'completed'
  ).length;
  const inProgressActions = allActions.filter(
    (a) => (actionStatuses[a.id] ?? a.defaultStatus) === 'in_progress'
  ).length;

  return (
    <motion.section
      id="media-roadmap"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.06 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-10 py-16 sm:py-20 border-t border-slate-800/80 bg-[#090D16]/95"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-red-400 tracking-wide mb-2">
              05 · Creator Growth, Brand &amp; Media Strategy
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white [text-wrap:balance]">
              Creator Strategy &amp; Media Roadmap
            </h2>
            <p className="text-sm sm:text-base text-slate-300 mt-3 leading-relaxed tracking-[0.01em]">
              Eight strategic pillars spanning audience growth loops, sponsor ad funnels,
              Facebook-to-YouTube cross-syncing, and national press citations across Bangladesh.
            </p>
          </div>

          <div className="flex items-center gap-6 text-sm font-mono tabular-nums text-slate-300 shrink-0">
            <div>
              <span className="text-xs text-slate-400 block">Completed</span>
              <span className="font-semibold text-white">
                {completedActions} / {allActions.length}
              </span>
            </div>
            <div className="h-8 w-px bg-slate-800" aria-hidden="true" />
            <div>
              <span className="text-xs text-slate-400 block">Active</span>
              <span className="font-semibold text-white">{inProgressActions}</span>
            </div>
          </div>
        </div>

        {/* Elastic Fluid-Blob Strategy Category Tabs */}
        <div className="overflow-x-auto no-scrollbar pb-2 mb-8">
          <div
            ref={tabBarRef}
            className="relative inline-flex items-center gap-1.5 p-1.5 bg-[#111827] border border-slate-800 rounded-2xl"
            role="tablist"
            aria-label="Filter creator strategy categories"
          >
            {isBlobReady && !prefersReduced && (
              <motion.span
                aria-hidden="true"
                style={{ left: tailLeft, width: tailWidth }}
                className="pointer-events-none absolute top-1.5 bottom-1.5 rounded-xl bg-gradient-to-r from-red-500/40 via-amber-400/30 to-cyan-400/40 blur-[6px]"
              />
            )}
            {isBlobReady && (
              <motion.span
                aria-hidden="true"
                key={`strategy-blob-${activeFilter}`}
                style={{ left: leadLeft, width: leadWidth }}
                initial={false}
                animate={
                  prefersReduced
                    ? undefined
                    : {
                        scaleX: [1.18, 0.94, 1.03, 1],
                        scaleY: [0.86, 1.06, 0.98, 1],
                      }
                }
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute top-1.5 bottom-1.5 rounded-xl bg-slate-800 border border-slate-600/80 shadow-[0_0_16px_rgba(239,68,68,0.22)]"
              />
            )}
            {FILTER_TABS.map((tab) => {
              const isActive = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabButtonRefs.current[tab.id] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setActiveFilter(tab.id);
                    syncBlob(tab.id);
                  }}
                  className={`relative z-10 min-h-[38px] px-3.5 py-1.5 text-xs font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                    isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Animated Pillars List — Film-Strip Wipe Transition */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeFilter}
            initial={{ opacity: 0, x: 24, clipPath: 'inset(0 0 0 4%)' }}
            animate={{ opacity: 1, x: 0, clipPath: 'inset(0 0 0 0%)' }}
            exit={{ opacity: 0, x: -24, clipPath: 'inset(0 4% 0 0)' }}
            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-8"
          >
            {filteredPillars.map((pillar, idx) => (
              <motion.div
                key={pillar.id}
                initial={{ opacity: 0, y: 20, scale: 0.985 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.08 }}
                whileHover={{ y: -2 }}
                transition={{ duration: 0.36, delay: idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="border border-slate-800 rounded-xl bg-[#111827]/90 p-6 sm:p-8 transition-[border-color,box-shadow] duration-200 hover:border-slate-700 hover:shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  <div className="lg:col-span-5 space-y-3">
                    <span className="text-xs font-mono font-medium text-red-400">
                      Pillar {pillar.number}
                    </span>
                    <h3 className="text-xl sm:text-2xl font-semibold text-white tracking-tight">
                      {pillar.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-300 tracking-[0.01em]">
                      {pillar.summary}
                    </p>
                    <p className="text-xs leading-relaxed text-slate-400 pt-2 border-t border-slate-800">
                      Editorial Rationale: {pillar.rationale}
                    </p>
                  </div>

                  <div className="lg:col-span-7 space-y-4">
                    {pillar.actions.map((action) => {
                      const status = actionStatuses[action.id] ?? action.defaultStatus;
                      const meta = STATUS_META[status];
                      return (
                        <motion.div
                          key={action.id}
                          layout="position"
                          whileHover={{ y: -2 }}
                          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                          className="bg-[#0D1320] border border-slate-800 rounded-xl p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 transition-[border-color,box-shadow] duration-200 hover:border-slate-600 hover:shadow-[0_10px_28px_rgba(0,0,0,0.4)]"
                        >
                          <div className="space-y-1.5 min-w-0">
                            <h4 className="text-base font-semibold text-white">
                              {action.title}
                            </h4>
                            <p className="text-sm leading-relaxed text-slate-300 tracking-[0.01em]">
                              {action.detail}
                            </p>
                            <p className="text-xs font-mono text-slate-400 pt-1">
                              Targets: {action.targetOutlets}
                            </p>
                          </div>

                          <span
                            className={`inline-flex items-center gap-2 min-h-[38px] px-3.5 py-2 text-xs font-medium rounded-lg border whitespace-nowrap shrink-0 ${meta.bgClass} ${meta.textClass}`}
                          >
                            <StatusIcon status={status} />
                            <span>{meta.label}</span>
                          </span>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>

        {/* Fixed Outreach & Publication Log */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="mt-14 border border-slate-800 rounded-xl bg-[#111827]/95 overflow-hidden transition-[border-color,box-shadow] duration-200 hover:border-slate-700 hover:shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
        >
          <div className="px-6 py-5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-white">
                Outreach &amp; Publication Log
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Active media campaigns across Bangladeshi journalists, podcasts, and community events
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-400">
              {outreachLog.length} tracked campaigns
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-xs font-medium text-slate-400 bg-[#0D1320]">
                  <th className="py-3.5 px-6">Outlet / Platform</th>
                  <th className="py-3.5 px-4">Desk / Section</th>
                  <th className="py-3.5 px-4">Story Hook</th>
                  <th className="py-3.5 px-4">Target Date</th>
                  <th className="py-3.5 px-6 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-sm">
                {outreachLog.map((entry) => {
                  const meta = STATUS_META[entry.status];
                  return (
                    <tr
                      key={entry.id}
                      className="hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-4 px-6 font-medium text-white whitespace-nowrap">
                        {entry.outlet}
                      </td>
                      <td className="py-4 px-4 text-slate-300 whitespace-nowrap">
                        {entry.section}
                      </td>
                      <td className="py-4 px-4 text-slate-300 min-w-[220px]">
                        {entry.angle}
                      </td>
                      <td className="py-4 px-4 font-mono tabular-nums text-xs text-slate-400 whitespace-nowrap">
                        {entry.date}
                      </td>
                      <td className="py-4 px-6 text-right whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1 text-xs font-medium rounded-md border whitespace-nowrap ${meta.bgClass} ${meta.textClass}`}
                        >
                          <StatusIcon status={entry.status} />
                          <span>{entry.status === 'completed' ? 'Completed' : meta.label}</span>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </motion.section>
  );
}
