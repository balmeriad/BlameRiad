import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  Copy,
  Check,
  Maximize2,
  Sparkles,
  BookOpen,
  MapPin,
  Briefcase,
  Award,
  Globe,
  Facebook,
  Youtube,
  Instagram,
  MessageCircle,
  ExternalLink,
  Phone,
  Link2,
  Send,
} from 'lucide-react';
import { CREATOR_PROFILE, DEFAULT_SOCIAL_LINKS, PRESS_ASSETS } from '../data/pressData';
import { ResilientImage } from './ResilientImage';
import { TiltCard3D } from './TiltCard3D';
import { MagneticWrap } from './MagneticButton';
import type { ExtendedPressAsset } from './LightboxModal';

interface AboutBlameSectionProps {
  heroPortraitSrc: string;
  facebookHandle?: string;
  facebookUrl?: string;
  youtubeUrl?: string;
  instagramUrl?: string;
  tiktokUrl?: string;
  shortBiography?: string;
  officialShortUrl?: string;
  contactWhatsApp?: string;
  contactPhone?: string;
  onSelectAsset: (asset: ExtendedPressAsset) => void;
  onOpenSendMessage?: () => void;
  onNotify: (msg: string) => void;
}

export function AboutBlameSection({
  heroPortraitSrc,
  facebookHandle = '@blameriad',
  facebookUrl = 'https://www.facebook.com/blameriad',
  youtubeUrl = DEFAULT_SOCIAL_LINKS.youtube,
  instagramUrl = DEFAULT_SOCIAL_LINKS.instagram,
  tiktokUrl = DEFAULT_SOCIAL_LINKS.tiktok,
  shortBiography = CREATOR_PROFILE.shortBiography,
  officialShortUrl = CREATOR_PROFILE.officialShortUrl,
  contactWhatsApp = CREATOR_PROFILE.contactWhatsApp,
  contactPhone = CREATOR_PROFILE.contactPhone,
  onSelectAsset,
  onOpenSendMessage,
  onNotify,
}: AboutBlameSectionProps) {
  const prefersReduced = useReducedMotion();
  const [copiedVerse, setCopiedVerse] = useState(false);
  const [activeVerseId, setActiveVerseId] = useState<string>(
    CREATOR_PROFILE.aboutBlameVerses[0]?.id ?? 'deep-solitude'
  );

  const activeVerse =
    CREATOR_PROFILE.aboutBlameVerses.find((v) => v.id === activeVerseId) ??
    CREATOR_PROFILE.aboutBlameVerses[0];

  const formalShowcaseAssets = PRESS_ASSETS.filter(
    (item) => item.category === 'formal'
  );

  const primaryPortrait = formalShowcaseAssets[0] ?? PRESS_ASSETS[0];
  const secondaryPortrait =
    formalShowcaseAssets[1] ?? formalShowcaseAssets[0] ?? PRESS_ASSETS[0];

  const primaryDisplaySrc = heroPortraitSrc || primaryPortrait.src;
  const secondaryDisplaySrc = secondaryPortrait.src;

  const handleCopyVerse = async () => {
    try {
      await navigator.clipboard.writeText(
        activeVerse ? activeVerse.text : CREATOR_PROFILE.aboutBlameVerse
      );
      setCopiedVerse(true);
      onNotify(
        activeVerse
          ? `"${activeVerse.title}" copied to clipboard`
          : 'About Blame verse copied to clipboard'
      );
      setTimeout(() => setCopiedVerse(false), 2200);
    } catch {
      onNotify('Unable to copy automatically — select text directly');
    }
  };

  const onlinePresenceChannels = [
    {
      id: 'fb',
      platform: 'Facebook Page',
      handle: facebookHandle,
      url: facebookUrl,
      role: 'Primary Video & Community Hub',
      icon: Facebook,
      accent: 'text-blue-400',
    },
    {
      id: 'yt',
      platform: 'YouTube',
      handle: '@blameriad',
      url: youtubeUrl,
      role: 'Long-Form Vlogs & Ride Stories',
      icon: Youtube,
      accent: 'text-red-400',
    },
    {
      id: 'ig',
      platform: 'Instagram',
      handle: '@blameriad',
      url: instagramUrl,
      role: 'Editorial Stills & Reels',
      icon: Instagram,
      accent: 'text-pink-400',
    },
    {
      id: 'tt',
      platform: 'TikTok',
      handle: '@blameriad',
      url: tiktokUrl,
      role: 'Short-Form Moto & Lifestyle Clips',
      icon: Globe,
      accent: 'text-cyan-400',
    },
    {
      id: 'short',
      platform: 'Official Short Link',
      handle: 'is.gd/blameriad',
      url: officialShortUrl,
      role: 'Unified Creator Directory Link',
      icon: Link2,
      accent: 'text-amber-400',
    },
    {
      id: 'wa',
      platform: 'WhatsApp & Direct Call',
      handle: contactWhatsApp,
      url: `https://wa.me/88${contactWhatsApp.replace(/[^0-9]/g, '')}`,
      role: `Bookings · Call ${contactPhone}`,
      icon: MessageCircle,
      accent: 'text-emerald-400',
    },
  ];

  return (
    <motion.section
      id="about-blame"
      initial={prefersReduced ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.06 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-10 py-16 sm:py-20 border-t border-slate-800/80 bg-[#080C15] overflow-hidden"
    >
      {/* Subtle atmospheric color accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/3 w-96 h-96 rounded-full bg-red-600/8 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-1/4 w-96 h-96 rounded-full bg-cyan-500/8 blur-[120px]"
      />

      <div className="relative z-10 max-w-6xl mx-auto px-6 space-y-8">
        {/* Section Title Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-mono font-medium text-red-400 tracking-wide mb-2">
              01 · About Blame · Biography, Career &amp; Online Presence
            </p>
            <h2 className="text-3xl sm:text-4xl font-display font-semibold tracking-tight text-white [text-wrap:balance]">
              About Blame Riad
            </h2>
            <p className="text-sm sm:text-base text-slate-300 mt-2.5 leading-relaxed">
              Short &amp; detailed biography, creator roles, Dhaka &amp; Pabna roots, career
              highlights, and verified social media channels paired with formal studio portraits.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {onOpenSendMessage && (
              <MagneticWrap strength={0.18}>
                <button
                  type="button"
                  onClick={onOpenSendMessage}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Message</span>
                </button>
              </MagneticWrap>
            )}
            <MagneticWrap strength={0.18}>
              <button
                type="button"
                onClick={handleCopyVerse}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-medium text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                {copiedVerse ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Copied Text</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-red-400" />
                    <span>Copy Bengali Verse</span>
                  </>
                )}
              </button>
            </MagneticWrap>
          </div>
        </div>

        {/* Row 1: Biography, Addresses & Roles + Executive Formal Studio Portraits */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Addresses, Roles, Short Biography & Detail Biography */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 nextgen-prism-border rounded-2xl border border-slate-800/90 bg-[#0D1322]/90 p-6 sm:p-7 flex flex-col justify-between gap-6 shadow-2xl"
          >
            {/* Origin, Addresses & Public Record Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-xl bg-[#080C16] border border-slate-800/90">
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                  <MapPin className="w-3.5 h-3.5 text-red-400" />
                  Born In
                </span>
                <p className="text-sm font-semibold text-white mt-1">
                  {CREATOR_PROFILE.bornIn}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#080C16] border border-slate-800/90">
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                  <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                  Present Address
                </span>
                <p className="text-sm font-semibold text-white mt-1">
                  {CREATOR_PROFILE.presentAddress}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#080C16] border border-slate-800/90">
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                  <MapPin className="w-3.5 h-3.5 text-amber-400" />
                  Permanent Address
                </span>
                <p className="text-sm font-semibold text-white mt-1">
                  {CREATOR_PROFILE.permanentAddress}
                </p>
              </div>
            </div>

            {/* Roles */}
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-cyan-300 mb-2.5">
                <Briefcase className="w-3.5 h-3.5 text-red-400" />
                <span>Roles &amp; Divisions</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {CREATOR_PROFILE.roles.map((role) => (
                  <div
                    key={role}
                    className="px-3.5 py-2.5 rounded-lg bg-[#080C16] border border-slate-800 text-xs sm:text-sm font-medium text-slate-100 flex items-center gap-2"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" aria-hidden="true" />
                    <span>{role}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Short Biography */}
            <div className="p-4 sm:p-5 rounded-xl bg-[#090F1D] border border-slate-800/90 space-y-2">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-semibold text-white">Short Biography</h3>
                <span className="text-xs font-mono text-cyan-300">Summary</span>
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">
                {shortBiography}
              </p>
            </div>

            {/* Detail Biography */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-2">
                <h3 className="text-sm font-semibold text-white">Detail Biography</h3>
                <span className="text-xs font-mono text-slate-400">Dhaka · Pabna</span>
              </div>
              <div className="space-y-3 text-sm text-slate-300 leading-relaxed">
                {CREATOR_PROFILE.detailBiography.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Right: Executive Formal Studio Portraits */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5">
            {[
              {
                asset: primaryPortrait,
                displaySrc: primaryDisplaySrc,
                label: 'Executive Studio Look',
                sub: 'Official Signature Portrait',
              },
              {
                asset: secondaryPortrait,
                displaySrc: secondaryDisplaySrc,
                label: 'Tailored Formal Edition',
                sub: 'Official Brand Dossier',
              },
            ].map((card, idx) => (
              <motion.div
                key={card.asset.id}
                initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.4, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="flex-1"
              >
                <TiltCard3D maxTilt={5} className="h-full">
                  <div className="group relative h-[280px] sm:h-[300px] lg:h-[310px] rounded-2xl overflow-hidden border border-slate-800/90 bg-slate-900 shadow-xl hover:border-cyan-400/45 transition-colors">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={card.displaySrc}
                        initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 1.03 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                        className="w-full h-full"
                      >
                        <ResilientImage
                          src={card.displaySrc}
                          alt={card.asset.title}
                          title={card.asset.title}
                          className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                        />
                      </motion.div>
                    </AnimatePresence>

                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/35 to-transparent" />

                    <div className="absolute top-3 left-3 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-black/70 border border-white/15 text-[11px] font-mono text-cyan-300 backdrop-blur-sm">
                      <Sparkles className="w-3 h-3 text-red-400" />
                      <span>{card.label}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        onSelectAsset({
                          ...card.asset,
                          src: card.displaySrc,
                        })
                      }
                      aria-label={`Inspect ${card.asset.title}`}
                      className="absolute top-3 right-3 z-20 inline-flex items-center gap-1 px-2.5 h-8 rounded-lg bg-black/70 hover:bg-red-600 text-white text-xs font-mono border border-white/15 transition-colors"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>View</span>
                    </button>

                    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 p-4">
                      <p className="text-[11px] font-mono text-slate-300">{card.sub}</p>
                      <h3 className="text-sm font-semibold text-white mt-0.5 line-clamp-1">
                        {card.asset.title}
                      </h3>
                    </div>
                  </div>
                </TiltCard3D>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Row 2: Bengali Verse + Career Highlights + Social Media & Online Presence */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Bengali Reflection */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 rounded-2xl border border-slate-800/90 bg-[#0D1322]/90 p-6 sm:p-7 flex flex-col justify-between shadow-xl"
          >
            <div>
              <div className="flex items-center justify-between gap-4 pb-3.5 mb-4 border-b border-slate-800/90">
                <div className="inline-flex items-center gap-2 text-xs font-mono text-cyan-300">
                  <BookOpen className="w-4 h-4 text-red-400" />
                  <span>About Blame · Signature Verse</span>
                </div>
                <span className="text-xs font-mono text-slate-400">{facebookHandle}</span>
              </div>

              {/* Verse Edition Selector */}
              <div
                role="tablist"
                aria-label="Signature Verse Editions"
                className="flex flex-wrap gap-1.5 mb-5"
              >
                {CREATOR_PROFILE.aboutBlameVerses.map((verse) => {
                  const isActive = verse.id === activeVerse?.id;
                  return (
                    <button
                      key={verse.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveVerseId(verse.id)}
                      lang="bn"
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                        isActive
                          ? 'bg-red-600/20 border-red-500/60 text-white'
                          : 'bg-[#080C16] border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                      }`}
                    >
                      {verse.label}
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeVerse?.id ?? 'default'}
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-3"
                >
                  {activeVerse && (
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 lang="bn" className="text-sm font-semibold text-white">
                        {activeVerse.title}
                      </h3>
                      <span
                        lang="bn"
                        className="text-[11px] font-mono text-cyan-300 shrink-0"
                      >
                        {activeVerse.subtitle}
                      </span>
                    </div>
                  )}

                  <blockquote
                    lang="bn"
                    className="text-[15px] text-slate-100 leading-[1.9] whitespace-pre-line font-normal tracking-[0.01em]"
                  >
                    {activeVerse ? activeVerse.text : CREATOR_PROFILE.aboutBlameVerse}
                  </blockquote>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
              <span>Public Standing</span>
              <span className="font-medium text-emerald-300">{CREATOR_PROFILE.publicStanding}</span>
            </div>
          </motion.div>

          {/* Career Highlights + Social Media & Online Presence */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* Career Highlights */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.4, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-2xl border border-slate-800/90 bg-[#0D1322]/90 p-6 sm:p-7 shadow-xl"
            >
              <div className="flex items-center justify-between gap-3 mb-5">
                <div className="inline-flex items-center gap-2">
                  <Award className="w-4 h-4 text-red-400" />
                  <h3 className="text-base sm:text-lg font-semibold text-white">Career Highlights</h3>
                </div>
                <span className="text-xs font-mono text-slate-400">
                  {CREATOR_PROFILE.careerHighlights.length} Milestones
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {CREATOR_PROFILE.careerHighlights.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl bg-[#080C16] border border-slate-800 hover:border-slate-700 transition-colors"
                  >
                    <span className="text-[11px] font-mono text-cyan-300 block">
                      {item.period}
                    </span>
                    <h4 className="text-sm font-semibold text-white mt-1">{item.title}</h4>
                    <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Social Media & Online Presence */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.4, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-2xl border border-slate-800/90 bg-[#0D1322]/90 p-6 sm:p-7 shadow-xl"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
                <div className="inline-flex items-center gap-2">
                  <Globe className="w-4 h-4 text-cyan-400" />
                  <h3 className="text-base sm:text-lg font-semibold text-white">
                    Social Media &amp; Online Presence
                  </h3>
                </div>
                <a
                  href={`tel:+88${contactPhone.replace(/[^0-9]/g, '')}`}
                  className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-300 hover:text-white transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Direct: {contactPhone}</span>
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {onlinePresenceChannels.map((ch) => {
                  const Icon = ch.icon;
                  return (
                    <a
                      key={ch.id}
                      href={ch.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group p-3.5 rounded-xl bg-[#080C16] border border-slate-800 hover:border-cyan-400/45 transition-colors flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0">
                          <Icon className={`w-4 h-4 ${ch.accent}`} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-white truncate">
                            {ch.platform}{' '}
                            <span className="font-mono text-slate-400 font-normal">
                              · {ch.handle}
                            </span>
                          </p>
                          <p className="text-[11px] text-slate-400 truncate mt-0.5">{ch.role}</p>
                        </div>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-300 transition-colors shrink-0" />
                    </a>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
