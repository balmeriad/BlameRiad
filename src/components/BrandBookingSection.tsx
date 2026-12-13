import { useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  AlertCircle,
  Briefcase,
  Check,
  Copy,
  Download,
  ExternalLink,
  Megaphone,
  MessageCircle,
  Phone,
  Send,
  Trash2,
} from 'lucide-react';
import { CREATOR_PROFILE, PROMO_PACKAGES, type PromoInquiry } from '../data/pressData';
import { MotionSelect } from './MotionSelect';
import { MagneticWrap } from './MagneticButton';

interface BrandBookingSectionProps {
  facebookHandle: string;
  facebookUrl: string;
  contactWhatsApp?: string;
  contactPhone?: string;
  officialShortUrl?: string;
  inquiries: PromoInquiry[];
  onSubmitInquiry: (inquiry: Omit<PromoInquiry, 'id' | 'createdAt'>) => Promise<void> | void;
  onDeleteInquiry: (id: string) => void;
  onNotify: (message: string) => void;
}

const BUDGET_OPTIONS = [
  'BDT 2,000 – 5,000 (Story / Shoutout)',
  'BDT 5,000 – 15,000 (Facebook Reel / Vlog)',
  'BDT 15,000 – 35,000 (Cross-Platform Package)',
  'BDT 35,000+ (Monthly Retainer / Event Launch)',
];

const PLATFORM_OPTIONS: PromoInquiry['platform'][] = [
  'Facebook & YouTube',
  'Facebook Page',
  'YouTube Channel',
];

export function BrandBookingSection({
  facebookHandle,
  facebookUrl,
  contactWhatsApp = CREATOR_PROFILE.contactWhatsApp,
  contactPhone = CREATOR_PROFILE.contactPhone,
  officialShortUrl = CREATOR_PROFILE.officialShortUrl,
  inquiries,
  onSubmitInquiry,
  onDeleteInquiry,
  onNotify,
}: BrandBookingSectionProps) {
  const [selectedPackageId, setSelectedPackageId] = useState(PROMO_PACKAGES[0].id);
  const [brandName, setBrandName] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [platform, setPlatform] = useState<PromoInquiry['platform']>('Facebook & YouTube');
  const [budgetRange, setBudgetRange] = useState(BUDGET_OPTIONS[1]);
  const [brief, setBrief] = useState('');
  const [copiedBrief, setCopiedBrief] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const selectedPackage =
    PROMO_PACKAGES.find((pkg) => pkg.id === selectedPackageId) ?? PROMO_PACKAGES[0];

  const compiledBrief = [
    `PROMOTIONAL AD BOOKING BRIEF — ${CREATOR_PROFILE.brandName} (${CREATOR_PROFILE.roleTitle})`,
    '',
    `Selected Ad Format: ${selectedPackage.title}`,
    `Requested Platform: ${platform}`,
    `Estimated Budget Range: ${budgetRange}`,
    `Creator Channels: ${facebookHandle} (${facebookUrl || 'https://www.facebook.com/blameriad'}) · ${officialShortUrl}`,
    `Direct Booking Contact: WhatsApp ${contactWhatsApp} · Call ${contactPhone}`,
    '',
    `Brand / Sponsor Name: ${brandName.trim() || '[Your Brand Name]'}`,
    `Contact Person / Phone / Email: ${contactInfo.trim() || '[Your WhatsApp or Email]'}`,
    '',
    'Campaign Notes & Deliverables:',
    brief.trim() ||
      '60-90s Bengali promotional integration featuring product demonstration, pinned CTA link, and 24-hour story amplification.',
    '',
    'Included Format Deliverables:',
    ...selectedPackage.deliverables.map((item) => `- ${item}`),
  ].join('\n');

  const handleCopyBrief = async () => {
    try {
      await navigator.clipboard.writeText(compiledBrief);
      setCopiedBrief(true);
      onNotify('Promotional booking brief copied to clipboard');
      setTimeout(() => setCopiedBrief(false), 2000);
    } catch {
      onNotify('Clipboard access blocked — select brief manually');
    }
  };

  const handleDownloadBrief = () => {
    const blob = new Blob([compiledBrief], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'blame-riad-promotional-ad-brief.md';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    onNotify('Downloaded blame-riad-promotional-ad-brief.md');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!brandName.trim() || !contactInfo.trim() || isSubmitting) return;
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      await onSubmitInquiry({
        brandName: brandName.trim(),
        contactInfo: contactInfo.trim(),
        packageId: selectedPackageId,
        platform,
        budgetRange,
        brief:
          brief.trim() ||
          `${selectedPackage.title} campaign request for ${platform}.`,
      });
      setBrandName('');
      setContactInfo('');
      setBrief('');
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Could not submit promotional inquiry right now. Please try again or use WhatsApp.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const waDigits = contactWhatsApp.replace(/[^0-9]/g, '');
  const normalizedWaDigits = waDigits
    ? waDigits.startsWith('88')
      ? waDigits
      : `88${waDigits}`
    : '8801336556060';
  const telDigits = contactPhone.replace(/[^0-9+]/g, '');
  const normalizedTel = telDigits
    ? telDigits.startsWith('+')
      ? telDigits
      : `+${telDigits.startsWith('88') ? telDigits : `88${telDigits}`}`
    : '+8801727531390';
  const whatsappDirectUrl = `https://wa.me/${normalizedWaDigits}?text=${encodeURIComponent(
    compiledBrief
  )}`;

  return (
    <motion.section
      id="brand-booking"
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
              03 · Brand Sponsorships &amp; Promotional Ad Booking
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white [text-wrap:balance]">
              Hire Blame Riad for Promotional Ads
            </h2>
            <p className="text-sm sm:text-base text-slate-300 mt-3 leading-relaxed tracking-[0.01em]">
              Available for commercial brand promotions, sponsored lifestyle &amp; motorcycle vlogs,
              product reviews, and Dhaka launch campaigns across Facebook and YouTube.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <MagneticWrap strength={0.28}>
              <motion.a
                whileTap={{ scale: 0.97 }}
                href={`https://wa.me/${normalizedWaDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 text-xs font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp: {contactWhatsApp}
              </motion.a>
            </MagneticWrap>
            <motion.a
              whileHover={{ y: -1.5, scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
              href={`tel:${normalizedTel}`}
              className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 text-xs font-medium text-slate-100 bg-slate-900 border border-slate-700 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 font-mono"
            >
              <Phone className="w-3.5 h-3.5 text-red-400" />
              Call {contactPhone}
            </motion.a>
            <MagneticWrap strength={0.28}>
              <motion.a
                whileHover={{ y: -1.5, scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                href={facebookUrl || 'https://www.facebook.com/blameriad'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                <Megaphone className="w-4 h-4" />
                Facebook Page
                <ExternalLink className="w-3.5 h-3.5" />
              </motion.a>
            </MagneticWrap>
            <motion.button
              whileHover={{ y: -1.5, scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
              type="button"
              onClick={handleDownloadBrief}
              className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 text-xs font-medium text-slate-100 bg-slate-900 border border-slate-700 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
            >
              <Download className="w-4 h-4" />
              Download Brief
            </motion.button>
          </div>
        </div>

        {/* Selectable Promotional Ad Formats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {PROMO_PACKAGES.map((pkg, idx) => {
            const isSelected = pkg.id === selectedPackageId;
            return (
              <motion.button
                key={pkg.id}
                type="button"
                initial={{ opacity: 0, y: 18, scale: 0.97 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.1 }}
                whileHover={{ y: -3, scale: 1.01 }}
                whileTap={{ scale: 0.985 }}
                transition={{ duration: 0.3, delay: idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => setSelectedPackageId(pkg.id)}
                className={`relative text-left rounded-xl p-5 border transition-[border-color,background-color,box-shadow] duration-200 flex flex-col justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                  isSelected
                    ? 'bg-[#151D2F] border-red-500/80 shadow-[0_12px_30px_rgba(220,38,38,0.16)]'
                    : 'bg-[#111827]/90 border-slate-800 hover:border-slate-600'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="selectedPackageHighlight"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-red-500/60"
                  />
                )}
                <div className="space-y-2.5 relative z-10">
                  <div className="flex items-center justify-between gap-2 text-xs font-mono">
                    <span className={isSelected ? 'text-red-400' : 'text-slate-400'}>
                      {pkg.channels}
                    </span>
                    <span className="text-slate-500">{pkg.turnaround}</span>
                  </div>
                  <h3 className="text-base font-semibold text-white leading-snug">
                    {pkg.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-300">{pkg.summary}</p>
                </div>
                <div className="pt-3 border-t border-slate-800/90 text-xs text-slate-400 relative z-10">
                  <span className="font-medium text-slate-300">Ideal for:</span> {pkg.idealFor}
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Interactive Promo Booking Form + Compiled Sponsor Brief */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <motion.form
            onSubmit={handleSubmit}
            whileHover={{ y: -2 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 bg-[#111827]/95 border border-slate-800 rounded-xl p-6 sm:p-8 space-y-5 transition-[border-color,box-shadow] duration-200 hover:border-slate-700 hover:shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
          >
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-800">
              <div>
                <h3 className="text-lg font-semibold text-white">
                  Submit a Promotional Ad Request
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Selected format: {selectedPackage.title}
                </p>
              </div>
              <Briefcase className="w-5 h-5 text-red-400 shrink-0" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="promo-brand-name"
                  className="block text-xs font-medium text-slate-300 mb-2"
                >
                  Brand / Company Name
                </label>
                <input
                  id="promo-brand-name"
                  type="text"
                  required
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="e.g. Dhaka Moto Gear"
                  className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-[#090D16] border border-slate-700 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>
              <div>
                <label
                  htmlFor="promo-contact-info"
                  className="block text-xs font-medium text-slate-300 mb-2"
                >
                  WhatsApp Number or Business Email
                </label>
                <input
                  id="promo-contact-info"
                  type="text"
                  required
                  value={contactInfo}
                  onChange={(e) => setContactInfo(e.target.value)}
                  placeholder="e.g. +880 17XX-XXXXXX"
                  className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-[#090D16] border border-slate-700 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="promo-platform"
                  className="block text-xs font-medium text-slate-300 mb-2"
                >
                  Target Channel
                </label>
                <MotionSelect
                  id="promo-platform"
                  ariaLabel="Target Channel"
                  value={platform}
                  onChange={(val) => setPlatform(val as PromoInquiry['platform'])}
                  options={PLATFORM_OPTIONS.map((opt) => ({ value: opt, label: opt }))}
                />
              </div>
              <div>
                <label
                  htmlFor="promo-budget"
                  className="block text-xs font-medium text-slate-300 mb-2"
                >
                  Estimated Campaign Budget
                </label>
                <MotionSelect
                  id="promo-budget"
                  ariaLabel="Estimated Campaign Budget"
                  value={budgetRange}
                  onChange={(val) => setBudgetRange(val)}
                  options={BUDGET_OPTIONS.map((opt) => ({ value: opt, label: opt }))}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="promo-brief"
                className="block text-xs font-medium text-slate-300 mb-2"
              >
                Product Details &amp; Campaign Timeline
              </label>
              <textarea
                id="promo-brief"
                rows={4}
                value={brief}
                onChange={(e) => setBrief(e.target.value)}
                placeholder="Describe your product, launch date in Dhaka/Bangladesh, and key promotional talking points..."
                className="w-full p-3.5 text-sm leading-relaxed bg-[#090D16] border border-slate-700 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>

            {submitError && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-red-950/60 border border-red-800/80 text-xs text-red-200 flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>{submitError}</span>
              </div>
            )}

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-400">
                WhatsApp: <span className="font-mono text-slate-200">{contactWhatsApp}</span> · Call:{' '}
                <span className="font-mono text-slate-200">{contactPhone}</span>
              </span>
              <MagneticWrap strength={0.25}>
                <motion.button
                  whileHover={{ y: -1.5, scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 min-h-[42px] px-5 py-2 text-xs font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                >
                  <Send className="w-4 h-4" />
                  {isSubmitting ? 'Sending...' : 'Submit Promo Inquiry'}
                </motion.button>
              </MagneticWrap>
            </div>
          </motion.form>

          {/* Compiled Campaign Brief Output */}
          <motion.div
            whileHover={{ y: -2 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 bg-[#111827]/95 border border-slate-800 rounded-xl overflow-hidden transition-[border-color,box-shadow] duration-200 hover:border-slate-700 hover:shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-slate-800 bg-[#0D1320]">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">
                  Ready-to-Send Campaign Brief
                </p>
                <p className="text-xs font-mono text-slate-400">
                  {selectedPackage.title} · {platform}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <motion.button
                  whileHover={{ y: -1.5, scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                  type="button"
                  onClick={handleCopyBrief}
                  className="inline-flex items-center gap-2 min-h-[38px] px-3.5 py-1.5 text-xs font-medium text-slate-100 bg-slate-900 border border-slate-700 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                >
                  {copiedBrief ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                  {copiedBrief ? 'Copied Brief' : 'Copy Brief'}
                </motion.button>
                <MagneticWrap strength={0.25}>
                  <motion.a
                    whileHover={{ y: -1.5, scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                    href={whatsappDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 min-h-[38px] px-3.5 py-1.5 text-xs font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Send via WhatsApp
                  </motion.a>
                </MagneticWrap>
              </div>
            </div>

            <pre className="p-6 text-xs sm:text-sm leading-relaxed text-slate-200 font-sans whitespace-pre-wrap break-words bg-[#111827] tracking-[0.01em]">
              {compiledBrief}
            </pre>
          </motion.div>
        </div>

        {/* Submitted Brand Promotional Ad Inquiries Ledger */}
        <AnimatePresence>
          {inquiries.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="mt-10 border border-slate-800 rounded-xl bg-[#111827]/95 overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-slate-800 bg-[#0D1320] flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-semibold text-white">
                    Submitted Promotional Ad Inquiries
                  </h3>
                  <p className="text-xs text-slate-400">
                    Sent directly to Blame Riad Admin Panel (only Admin can review or reply)
                  </p>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-400">
                  {inquiries.length} {inquiries.length === 1 ? 'request' : 'requests'}
                </span>
              </div>
              <div className="divide-y divide-slate-800/80">
                {inquiries.map((inq) => {
                  const pkg = PROMO_PACKAGES.find((p) => p.id === inq.packageId);
                  return (
                    <div
                      key={inq.id}
                      className="px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-800/30 transition-colors"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                          <span className="text-red-400 font-semibold">{inq.platform}</span>
                          <span className="text-slate-500">·</span>
                          <span className="text-emerald-400">{inq.budgetRange}</span>
                          <span className="text-slate-500">·</span>
                          <span className="text-slate-400">{inq.createdAt}</span>
                        </div>
                        <p className="text-sm font-semibold text-white">
                          {inq.brandName} — <span className="font-normal text-slate-300">{inq.contactInfo}</span>
                        </p>
                        <p className="text-xs text-slate-400">
                          {pkg?.title ?? 'Custom Campaign'}: {inq.brief}
                        </p>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        type="button"
                        onClick={() => onDeleteInquiry(inq.id)}
                        aria-label={`Remove inquiry from ${inq.brandName}`}
                        className="inline-flex items-center justify-center min-w-[36px] min-h-[36px] rounded-md text-slate-400 hover:text-red-400 hover:bg-red-950/50 transition-colors self-start md:self-center"
                      >
                        <Trash2 className="w-4 h-4" />
                      </motion.button>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}
