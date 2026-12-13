import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Copy, Check, Download, MapPin, Building2 } from 'lucide-react';
import {
  CREATOR_PROFILE,
  OUTLET_TARGETS,
  PITCH_TEMPLATES,
  type PartnerPlatformFilter,
} from '../data/pressData';
import { MotionSelect } from './MotionSelect';
import { MagneticWrap } from './MagneticButton';

interface PitchStudioSectionProps {
  facebookHandle: string;
  facebookUrl: string;
  onNotify: (message: string) => void;
}

type DraftMode = 'pitch' | 'wikipedia';

const OUTLET_FILTER_TABS: { id: PartnerPlatformFilter; label: string }[] = [
  { id: 'all', label: 'All Dhaka Partners' },
  { id: 'facebook', label: 'Facebook Partners' },
  { id: 'youtube', label: 'YouTube Partners' },
  { id: 'press', label: 'Dhaka National Press' },
];

export function PitchStudioSection({
  facebookHandle,
  facebookUrl,
  onNotify,
}: PitchStudioSectionProps) {
  const [platformFilter, setPlatformFilter] = useState<PartnerPlatformFilter>('all');
  const [selectedOutletId, setSelectedOutletId] = useState(OUTLET_TARGETS[0].id);
  const [selectedTemplateId, setSelectedTemplateId] = useState(PITCH_TEMPLATES[0].id);
  const [draftMode, setDraftMode] = useState<DraftMode>('pitch');
  const [eventDate, setEventDate] = useState('December 2026');
  const [reliefPartner, setReliefPartner] = useState(
    'Bangladesh Winter & Flood Relief Initiative'
  );
  const [customQuote, setCustomQuote] = useState(
    'Building a creator and vlogger community in Dhaka and across Bangladesh starts with authentic storytelling—connecting Bengali lifestyle, motorcycle rides, mobile gaming, and positive brand partnerships.'
  );
  const [copied, setCopied] = useState(false);

  const filteredOutlets = OUTLET_TARGETS.filter((item) => {
    if (platformFilter === 'facebook') return item.platforms.includes('Facebook');
    if (platformFilter === 'youtube') return item.platforms.includes('YouTube');
    if (platformFilter === 'press') return item.platforms.includes('Print / Web');
    return true;
  });

  const outlet = OUTLET_TARGETS.find((o) => o.id === selectedOutletId) ?? OUTLET_TARGETS[0];
  const template = PITCH_TEMPLATES.find((t) => t.id === selectedTemplateId) ?? PITCH_TEMPLATES[0];

  const compiledPitchText = [
    `To: ${outlet.contactRole} — ${outlet.name} (${outlet.dhakaHub})`,
    `Desk & Channels: ${outlet.section} · [${outlet.platforms.join(' / ')}]`,
    `Subject: ${template.subjectLine}`,
    '',
    `Dear ${outlet.name} Editorial & Digital Media Team,`,
    '',
    ...template.bodyParagraphs,
    '',
    `Dhaka Media Collaboration Format: ${outlet.format}`,
    `Scheduled Window / Campaign Focus: ${eventDate} · ${reliefPartner}`,
    '',
    `Spokesperson Quote (Blame Riad — Digital Creator & Vlogger): "${customQuote}"`,
    '',
    'Verified Media Kit Summary:',
    `- Digital Creator & Vlogger: ${CREATOR_PROFILE.brandName} (${facebookHandle})`,
    `- Facebook & YouTube Channels: ${facebookUrl || CREATOR_PROFILE.officialShortUrl}`,
    `- Official Creator Hub Short Link: ${CREATOR_PROFILE.officialShortUrl}`,
    `- Direct Booking & Media Contact: WhatsApp ${CREATOR_PROFILE.contactWhatsApp} · Phone ${CREATOR_PROFILE.contactPhone}`,
    `- Origin & Focus: ${CREATOR_PROFILE.origin} · ${CREATOR_PROFILE.primaryFocus}`,
    `- Public Standing: ${CREATOR_PROFILE.publicStanding}`,
    '',
    'Best regards,',
    'Media & Brand Relations — Blame Riad',
  ].join('\n');

  const compiledWikipediaDraft = [
    `== Blame Riad ==`,
    `'''Blame Riad''' is a Bangladeshi digital creator and vlogger known for his Facebook Page, video vlogs, and community presence featuring Bengali-language lifestyle commentary, motorcycle and automotive culture, and mobile gaming content.`,
    '',
    `=== Background ===`,
    `Originally from Bangladesh, he grew up developing an interest in digital social communities, lifestyle vlogging, and online multiplayer mobile gaming in South Asia. Exact biographical details including his legal name, date of birth, and educational background are not publicly disclosed.`,
    '',
    `=== Career ===`,
    `Operating across Facebook and YouTube under the Digital Creator & Vlogger identity '''Blame Riad''' (${facebookHandle}), he produces Bengali lifestyle vlogs, automotive and motorcycle road features, brand collaborations, and community gaming content including custom room matches in ''Garena Free Fire''.`,
    '',
    `=== Media & Public Notability Citations Needed (WP:GNG) ===`,
    `* Target Dhaka Citation 1: ${outlet.name} (${outlet.dhakaHub} · ${outlet.platforms.join(' & ')}) — "${template.subjectLine}" (Planned: ${eventDate})`,
    `* Secondary Independent Sources Required: Minimum 2–3 in-depth features in national Dhaka outlets (e.g., Somoy TV Digital, The Daily Star, Prothom Alo, Jamuna Digital, Dhaka Tribune, The Business Standard) covering community events such as "${reliefPartner}".`,
    '',
    `=== Public Record ===`,
    `His work remains independent of mainstream film or television drama productions, and his public profile maintains a non-political, non-sectarian entertainment and brand-safe focus with no recorded controversies or platform bans.`,
  ].join('\n');

  const activeText = draftMode === 'pitch' ? compiledPitchText : compiledWikipediaDraft;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeText);
      setCopied(true);
      onNotify(
        draftMode === 'pitch'
          ? `Pitch for ${outlet.name} copied to clipboard`
          : 'Wikipedia sandbox draft copied to clipboard'
      );
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify('Clipboard access blocked — select text manually to copy');
    }
  };

  const handleDownload = () => {
    const filename =
      draftMode === 'pitch'
        ? `blame-riad-pitch-${outlet.id}.md`
        : 'blame-riad-wikipedia-sandbox-draft.md';
    const blob = new Blob([activeText], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    onNotify(`Downloaded ${filename}`);
  };

  return (
    <motion.section
      id="pitch-studio"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.06 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-10 py-16 sm:py-20 border-t border-slate-800/80 bg-[#0B0F19]/90"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-red-400 tracking-wide mb-2">
              05 · Dhaka Target Outlets (Facebook &amp; YouTube) &amp; Pitch Studio
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white [text-wrap:balance]">
              Dhaka Media Partners &amp; Outreach Studio
            </h2>
            <p className="text-sm sm:text-base text-slate-300 mt-3 leading-relaxed tracking-[0.01em]">
              Select a Dhaka newsroom, broadcast digital desk, or Facebook &amp; YouTube media
              partner below to generate tailored collaboration pitches or log outreach targets.
            </p>
          </div>

          <div
            className="inline-flex items-center p-1 bg-[#111827] border border-slate-800 rounded-xl shrink-0"
            role="tablist"
            aria-label="Draft output format"
          >
            <motion.button
              whileHover={{ y: -1, scale: 1.02 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 420, damping: 26 }}
              type="button"
              role="tab"
              aria-selected={draftMode === 'pitch'}
              onClick={() => setDraftMode('pitch')}
              className={`relative min-h-[40px] px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                draftMode === 'pitch' ? 'text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {draftMode === 'pitch' && (
                <motion.span
                  layoutId="pitchModeIndicator"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 bg-slate-800 rounded-lg shadow-sm border border-slate-700"
                />
              )}
              <span className="relative z-10">Journalist &amp; Partner Pitch</span>
            </motion.button>
            <motion.button
              whileHover={{ y: -1, scale: 1.02 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 420, damping: 26 }}
              type="button"
              role="tab"
              aria-selected={draftMode === 'wikipedia'}
              onClick={() => setDraftMode('wikipedia')}
              className={`relative min-h-[40px] px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                draftMode === 'wikipedia' ? 'text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {draftMode === 'wikipedia' && (
                <motion.span
                  layoutId="pitchModeIndicator"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 bg-slate-800 rounded-lg shadow-sm border border-slate-700"
                />
              )}
              <span className="relative z-10">Wikipedia Sandbox Draft</span>
            </motion.button>
          </div>
        </div>

        {/* Dhaka Target Outlets & Facebook/YouTube Media Partner Directory */}
        <div className="mb-10 bg-[#111827]/95 border border-slate-800 rounded-xl p-6 sm:p-7">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-800">
            <div>
              <h3 className="text-lg font-semibold text-white">
                Target Outlets in Dhaka · Facebook &amp; YouTube Media Partners
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Click any Dhaka partner to load its desk details into the Pitch Studio below
              </p>
            </div>
            <div
              className="flex items-center gap-1.5 p-1 bg-[#090D16] border border-slate-800 rounded-xl overflow-x-auto"
              role="tablist"
              aria-label="Filter Dhaka media partners by platform"
            >
              {OUTLET_FILTER_TABS.map((tab) => {
                const isActive = platformFilter === tab.id;
                return (
                  <motion.button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    whileHover={{ y: -1, scale: 1.02 }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                    onClick={() => setPlatformFilter(tab.id)}
                    className={`relative min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                      isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="outletFilterIndicator"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute inset-0 bg-slate-800 rounded-lg shadow-sm border border-slate-700"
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
              key={platformFilter}
              initial={{ opacity: 0, x: 22, clipPath: 'inset(0 7% 0 0)' }}
              animate={{ opacity: 1, x: 0, clipPath: 'inset(0 0% 0 0)' }}
              exit={{ opacity: 0, x: -22, clipPath: 'inset(0 0 0 7%)' }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-5"
            >
              {filteredOutlets.map((item, idx) => {
                const isSelected = item.id === selectedOutletId;
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 14, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    whileHover={{ y: -3, scale: 1.01 }}
                    transition={{
                      duration: 0.26,
                      delay: Math.min(idx * 0.06, 0.35),
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className={`relative rounded-xl border p-4 flex flex-col justify-between gap-3 transition-[border-color,background-color] duration-200 ${
                      isSelected
                        ? 'bg-[#151D2F] border-red-500/80 shadow-[0_10px_28px_rgba(220,38,38,0.14)]'
                        : 'bg-[#0B0F19] border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <motion.button
                      whileTap={{ scale: 0.99 }}
                      type="button"
                      onClick={() => setSelectedOutletId(item.id)}
                      className="w-full text-left space-y-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-mono">
                        <span className="inline-flex items-center gap-1 text-red-400 truncate">
                          <MapPin className="w-3 h-3 shrink-0" />
                          {item.dhakaHub}
                        </span>
                        <span className="text-slate-400 shrink-0">
                          {item.platforms.join(' · ')}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-white">{item.name}</p>
                      <p className="text-xs text-slate-300">{item.section}</p>
                      <p className="text-xs text-slate-400 line-clamp-2">{item.angleFit}</p>
                    </motion.button>

                    <div className="pt-2.5 border-t border-slate-800/80 flex items-center justify-between gap-2">
                      <span className="text-xs font-mono text-slate-500 truncate">
                        {item.partnerType}
                      </span>
                      <span className="text-[11px] font-mono text-cyan-400/90 shrink-0">
                        {isSelected ? 'Selected' : 'View Details'}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Controls Panel */}
          <motion.div
            whileHover={{ y: -2 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 bg-[#111827]/95 border border-slate-800 rounded-xl p-6 sm:p-8 space-y-6 transition-[border-color,box-shadow] duration-200 hover:border-slate-700 hover:shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
          >
            <div>
              <label
                htmlFor="outlet-select"
                className="block text-xs font-medium text-slate-300 mb-2"
              >
                Selected Dhaka Outlet / Media Partner
              </label>
              <MotionSelect
                id="outlet-select"
                ariaLabel="Selected Dhaka Outlet or Media Partner"
                value={selectedOutletId}
                onChange={(val) => setSelectedOutletId(val)}
                options={OUTLET_TARGETS.map((item) => ({
                  value: item.id,
                  label: `${item.name} (${item.dhakaHub})`,
                  meta: item.platforms.join(' · '),
                }))}
              />
              <p className="text-xs text-slate-400 mt-2">
                Channels: {outlet.platforms.join(' · ')} · Format: {outlet.format}
              </p>
            </div>

            {/* Concise Future Own Outlet Expansion Plan */}
            <div className="p-4 rounded-xl bg-[#090D16] border border-slate-800/90 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white">
                  <Building2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  Future Own Outlet Expansion Plan
                </span>
                <span className="text-[11px] font-mono text-red-400">4 Planned Hubs</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                If Blame Riad launches its own independent brand outlets &amp; creator hubs in the future, operations are planned across four priority locations:
              </p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { name: 'Pabna Sadar', note: 'Permanent Roots & Regional Hub' },
                  { name: 'Uttara', note: 'North Dhaka Flagship Studio' },
                  { name: 'Banani', note: 'Executive Brand & Media Lounge' },
                  { name: 'Mirpur', note: 'Community & Vlogging Base' },
                ].map((hub) => (
                  <div
                    key={hub.name}
                    className="p-2.5 rounded-lg bg-[#0E1422] border border-slate-800/90"
                  >
                    <p className="text-xs font-semibold text-slate-100 flex items-center gap-1.5">
                      <MapPin className="w-3 h-3 text-red-400 shrink-0" />
                      <span>{hub.name}</span>
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                      {hub.note}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="angle-select"
                className="block text-xs font-medium text-slate-300 mb-2"
              >
                Story Angle / Event Hook
              </label>
              <MotionSelect
                id="angle-select"
                ariaLabel="Story Angle or Event Hook"
                value={selectedTemplateId}
                onChange={(val) => setSelectedTemplateId(val)}
                options={PITCH_TEMPLATES.map((tpl) => ({
                  value: tpl.id,
                  label: tpl.label,
                }))}
              />
              <p className="text-xs text-slate-400 mt-2">{template.hookSummary}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="event-date"
                  className="block text-xs font-medium text-slate-300 mb-2"
                >
                  Target Month / Date
                </label>
                <input
                  id="event-date"
                  type="text"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-[#090D16] border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>
              <div>
                <label
                  htmlFor="relief-partner"
                  className="block text-xs font-medium text-slate-300 mb-2"
                >
                  Campaign / Charity Partner
                </label>
                <input
                  id="relief-partner"
                  type="text"
                  value={reliefPartner}
                  onChange={(e) => setReliefPartner(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-[#090D16] border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="custom-quote"
                className="block text-xs font-medium text-slate-300 mb-2"
              >
                Attributed Creator &amp; Vlogger Statement
              </label>
              <textarea
                id="custom-quote"
                rows={4}
                value={customQuote}
                onChange={(e) => setCustomQuote(e.target.value)}
                className="w-full p-3.5 text-sm leading-relaxed bg-[#090D16] border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
          </motion.div>

          {/* Live Animated Preview Output */}
          <motion.div
            whileHover={{ y: -2 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 bg-[#111827]/95 border border-slate-800 rounded-xl overflow-hidden transition-[border-color,box-shadow] duration-200 hover:border-slate-700 hover:shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-b border-slate-800 bg-[#0D1320]">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">
                  {draftMode === 'pitch'
                    ? `Outreach Draft · ${outlet.name}`
                    : 'Wikipedia Neutral Sandbox Structure'}
                </p>
                <p className="text-xs text-slate-400 font-mono">
                  {draftMode === 'pitch'
                    ? `${outlet.dhakaHub} · ${outlet.platforms.join(' & ')}`
                    : 'Requires ≥ 3 published independent news citations'}
                </p>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <motion.button
                  whileHover={{ y: -1.5, scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 text-xs font-medium text-slate-100 bg-slate-900 border border-slate-700 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'Copied' : 'Copy Draft'}
                </motion.button>
                <MagneticWrap strength={0.22}>
                  <motion.button
                    whileHover={{ y: -1.5, scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                    type="button"
                    onClick={handleDownload}
                    className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                  >
                    <Download className="w-4 h-4" />
                    Download .md
                  </motion.button>
                </MagneticWrap>
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.pre
                key={`${draftMode}-${selectedOutletId}-${selectedTemplateId}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="p-6 sm:p-8 text-sm leading-relaxed text-slate-200 font-sans whitespace-pre-wrap break-words bg-[#111827] tracking-[0.01em]"
              >
                {activeText}
              </motion.pre>
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </motion.section>
  );
}
