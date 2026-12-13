import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useReducedMotion } from 'motion/react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Maximize2,
  Pause,
  Play,
  Sparkles,
} from 'lucide-react';
import { CREATOR_PROFILE, PRESS_ASSETS } from '../data/pressData';
import { ResilientImage } from './ResilientImage';
import { TiltCard3D } from './TiltCard3D';
import type { ExtendedPressAsset } from './LightboxModal';

export interface AlbumCategory {
  id: string;
  label: string;
}

export interface AlbumPhoto {
  id: string;
  src: string;
  title: string;
  caption: string;
  categoryId: string;
  aspect: 'wide' | 'square';
  resolutionLabel: string;
  usageNote: string;
}

const DEFAULT_CATEGORIES: AlbumCategory[] = [
  { id: 'all', label: 'All Portraits' },
  { id: 'about-blame', label: 'About Blame' },
  { id: 'formal', label: 'Executive Suits' },
  { id: 'lifestyle', label: 'Blazers & Events' },
  { id: 'automotive', label: 'Automotive Formal' },
];

const ALBUM_PHOTOS: AlbumPhoto[] = PRESS_ASSETS.map((a) => ({
  id: a.id,
  src: a.src,
  title: a.title,
  caption: a.caption,
  categoryId: a.category,
  aspect: a.aspect,
  resolutionLabel: a.resolutionLabel,
  usageNote: a.usageNote,
}));

interface PictureAlbumSectionProps {
  heroPortraitSrc: string;
  onSelectAsset: (asset: ExtendedPressAsset) => void;
  onNotify: (msg: string) => void;
}

export function PictureAlbumSection({
  heroPortraitSrc,
  onSelectAsset,
}: PictureAlbumSectionProps) {
  const prefersReduced = useReducedMotion();

  const [activeCatId, setActiveCatId] = useState<string>('all');
  const [viewerMode, setViewerMode] = useState<'grid' | 'spotlight'>('grid');
  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const [spotlightDir, setSpotlightDir] = useState<1 | -1>(1);
  const [isSpotlightPlaying, setIsSpotlightPlaying] = useState(false);

  // Fluid Blob Physics measurements & dual-spring lagging trail
  const tabBarRef = useRef<HTMLDivElement | null>(null);
  const tabButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [isBlobReady, setIsBlobReady] = useState(false);
  const [stretchDirection, setStretchDirection] = useState<-1 | 0 | 1>(0);
  const prevXRef = useRef(0);

  const blobLeftRaw = useMotionValue(0);
  const blobWidthRaw = useMotionValue(90);

  const leadLeft = useSpring(blobLeftRaw, { stiffness: 320, damping: 21, mass: 0.72 });
  const leadWidth = useSpring(blobWidthRaw, { stiffness: 280, damping: 19, mass: 0.78 });
  const tailLeft = useSpring(blobLeftRaw, { stiffness: 175, damping: 18, mass: 1.25 });
  const tailWidth = useSpring(blobWidthRaw, { stiffness: 165, damping: 18, mass: 1.25 });

  const syncBlobToCategory = (catId: string) => {
    const bar = tabBarRef.current;
    const btn = tabButtonRefs.current[catId];
    if (!bar || !btn) return;
    const nextLeft = btn.offsetLeft;
    const nextWidth = btn.offsetWidth;

    if (nextLeft > prevXRef.current + 2) setStretchDirection(1);
    else if (nextLeft < prevXRef.current - 2) setStretchDirection(-1);
    prevXRef.current = nextLeft;

    blobLeftRaw.set(nextLeft);
    blobWidthRaw.set(nextWidth);
    setIsBlobReady(true);
  };

  useEffect(() => {
    syncBlobToCategory(activeCatId);
    const handleResize = () => syncBlobToCategory(activeCatId);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [activeCatId]);

  const countForCategory = (catId: string) => {
    if (catId === 'all') return ALBUM_PHOTOS.length;
    if (catId === 'about-blame') {
      return ALBUM_PHOTOS.filter((p) => p.categoryId === 'formal').length;
    }
    return ALBUM_PHOTOS.filter((p) => p.categoryId === catId).length;
  };

  const filteredPhotos = useMemo(() => {
    if (activeCatId === 'all') return ALBUM_PHOTOS;
    if (activeCatId === 'about-blame') {
      return ALBUM_PHOTOS.filter((p) => p.categoryId === 'formal');
    }
    return ALBUM_PHOTOS.filter((p) => p.categoryId === activeCatId);
  }, [activeCatId]);

  useEffect(() => {
    setSpotlightIndex(0);
  }, [activeCatId]);

  useEffect(() => {
    if (!isSpotlightPlaying || viewerMode !== 'spotlight' || filteredPhotos.length <= 1) return;
    const timer = setInterval(() => {
      setSpotlightDir(1);
      setSpotlightIndex((prev) => (prev + 1) % filteredPhotos.length);
    }, 3600);
    return () => clearInterval(timer);
  }, [isSpotlightPlaying, viewerMode, filteredPhotos.length]);

  const handleSelectCategory = (catId: string) => {
    setActiveCatId(catId);
    syncBlobToCategory(catId);
  };

  const toLightboxAsset = (photo: AlbumPhoto): ExtendedPressAsset => ({
    id: photo.id,
    src: photo.src,
    title: photo.title,
    caption: photo.caption,
    category:
      photo.categoryId === 'formal' ||
      photo.categoryId === 'automotive' ||
      photo.categoryId === 'lifestyle'
        ? photo.categoryId
        : 'formal',
    aspect: photo.aspect,
    resolutionLabel: photo.resolutionLabel,
    usageNote: photo.usageNote,
  });

  const currentSpotlightPhoto =
    filteredPhotos[spotlightIndex] ?? filteredPhotos[0] ?? ALBUM_PHOTOS[0];

  return (
    <section
      id="picture-album"
      className="relative z-10 py-16 sm:py-20 border-t border-slate-800/80 bg-[#070B14] overflow-hidden"
    >
      {/* Subtle Ambient Prism Highlights */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-1/4 w-96 h-96 rounded-full bg-cyan-500/8 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/4 w-96 h-96 rounded-full bg-red-600/10 blur-[120px]"
      />

      <div className="relative z-10 max-w-6xl mx-auto px-6">
        {/* Editorial Gallery Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-mono font-medium text-cyan-400 tracking-wide mb-2">
              02 · Official Portrait Collection · Executive &amp; Formal Look
            </p>
            <h2 className="text-3xl sm:text-4xl font-display font-semibold tracking-tight text-white [text-wrap:balance]">
              Picture Album &amp; Formal Portfolio
            </h2>
            <p className="text-sm text-slate-300 mt-2 leading-relaxed">
              Curated formal look collection featuring tailored suits, blazers, and broadcast
              appearances of Blame Riad across Dhaka &amp; Bangladesh.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {/* Motion Category Viewer Mode Switch */}
            <div className="inline-flex items-center p-1 rounded-xl bg-[#0D1425] border border-slate-800">
              <button
                type="button"
                onClick={() => setViewerMode('grid')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors ${
                  viewerMode === 'grid'
                    ? 'bg-slate-800 text-white border border-slate-700'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                Grid View
              </button>
              <button
                type="button"
                onClick={() => setViewerMode('spotlight')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors ${
                  viewerMode === 'spotlight'
                    ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                Motion Viewer
              </button>
            </div>
          </div>
        </div>

        {/* Fluid Blob Physics Category Selector */}
        <div className="mb-8 overflow-x-auto no-scrollbar pb-2">
          <div
            ref={tabBarRef}
            role="tablist"
            aria-label="Picture album categories with fluid blob indicator"
            className="relative inline-flex items-center gap-1.5 p-1.5 rounded-2xl bg-[#0B1222] border border-slate-800/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
          >
            {isBlobReady && !prefersReduced && (
              <motion.span
                aria-hidden="true"
                style={{
                  left: tailLeft,
                  width: tailWidth,
                }}
                animate={{
                  scaleX: stretchDirection !== 0 ? [1, 1.24, 0.94, 1] : 1,
                  scaleY: stretchDirection !== 0 ? [1, 0.78, 1.06, 1] : 1,
                }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-none absolute top-1.5 bottom-1.5 rounded-xl bg-gradient-to-r from-red-500/45 via-fuchsia-500/40 to-cyan-400/50 blur-[6px]"
              />
            )}

            {isBlobReady && (
              <motion.span
                aria-hidden="true"
                key={`blob-core-${activeCatId}`}
                style={{
                  left: leadLeft,
                  width: leadWidth,
                }}
                initial={false}
                animate={
                  prefersReduced
                    ? undefined
                    : {
                        scaleX: [1.22, 0.92, 1.04, 1],
                        scaleY: [0.84, 1.08, 0.98, 1],
                        borderRadius: [
                          '20px 10px 20px 10px',
                          '10px 18px 10px 18px',
                          '12px',
                        ],
                      }
                }
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute top-1.5 bottom-1.5 rounded-xl bg-gradient-to-r from-red-600/85 via-rose-500/80 to-cyan-500/80 border border-white/30 shadow-[0_0_24px_rgba(34,211,238,0.42)]"
              />
            )}

            {DEFAULT_CATEGORIES.map((cat) => {
              const isSelected = activeCatId === cat.id;
              const count = countForCategory(cat.id);
              return (
                <button
                  key={cat.id}
                  ref={(el) => {
                    tabButtonRefs.current[cat.id] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelectCategory(cat.id)}
                  className={`relative z-10 inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-xl whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                    isSelected ? 'text-white' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <span>{cat.label}</span>
                  <span
                    className={`font-mono text-[10px] px-1.5 py-0.5 rounded ${
                      isSelected ? 'bg-black/30 text-white' : 'bg-slate-800/80 text-slate-400'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dedicated About Blame Poem Header when browsing the About Blame category */}
        <AnimatePresence>
          {activeCatId === 'about-blame' && (
            <motion.div
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="mb-8 p-6 sm:p-7 rounded-2xl bg-gradient-to-br from-[#0E1526] via-[#0B1120] to-[#130D1B] border border-cyan-500/25 shadow-xl"
            >
              <div className="space-y-3 max-w-2xl">
                <div className="inline-flex items-center gap-2 text-xs font-mono text-cyan-300">
                  <BookOpen className="w-4 h-4 text-red-400" />
                  <span>About Blame · Signature Reflection &amp; Executive Portraits</span>
                </div>
                <blockquote
                  lang="bn"
                  className="text-sm sm:text-base text-slate-100 leading-[1.85] whitespace-pre-line"
                >
                  {CREATOR_PROFILE.aboutBlameVerse}
                </blockquote>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Animated Category Viewer */}
        {viewerMode === 'spotlight' ? (
          <div className="space-y-4">
            <div className="relative rounded-2xl border border-slate-800 bg-[#0B1222] overflow-hidden shadow-2xl">
              <div className="relative h-[400px] sm:h-[520px] w-full overflow-hidden">
                <AnimatePresence mode="wait" custom={spotlightDir}>
                  <motion.div
                    key={currentSpotlightPhoto.id}
                    custom={spotlightDir}
                    initial={
                      prefersReduced
                        ? { opacity: 0 }
                        : {
                            opacity: 0,
                            x: spotlightDir * 70,
                            scale: 0.94,
                          }
                    }
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={
                      prefersReduced
                        ? { opacity: 0 }
                        : {
                            opacity: 0,
                            x: spotlightDir * -70,
                            scale: 0.96,
                          }
                    }
                    transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                    className="absolute inset-0"
                  >
                    <ResilientImage
                      src={currentSpotlightPhoto.src}
                      alt={currentSpotlightPhoto.title}
                      title={currentSpotlightPhoto.title}
                      className="w-full h-full object-cover object-top"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/35 to-transparent" />
                  </motion.div>
                </AnimatePresence>

                {/* Top Viewer Actions */}
                <div className="absolute top-4 right-4 z-20 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsSpotlightPlaying((p) => !p)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/70 hover:bg-black/90 text-xs font-mono text-white border border-white/15 backdrop-blur-sm transition-colors"
                  >
                    {isSpotlightPlaying ? (
                      <>
                        <Pause className="w-3.5 h-3.5 text-cyan-400" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 text-red-400" />
                        Auto Slide
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectAsset(toLightboxAsset(currentSpotlightPhoto))}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600/90 hover:bg-red-500 text-xs font-medium text-white border border-white/20 transition-colors"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    Full View
                  </button>
                </div>

                {/* Prev / Next Arrows */}
                {filteredPhotos.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Previous album photo"
                      onClick={() => {
                        setSpotlightDir(-1);
                        setSpotlightIndex(
                          (prev) => (prev - 1 + filteredPhotos.length) % filteredPhotos.length
                        );
                      }}
                      className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/65 hover:bg-red-600 text-white border border-white/20 flex items-center justify-center transition-colors"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next album photo"
                      onClick={() => {
                        setSpotlightDir(1);
                        setSpotlightIndex((prev) => (prev + 1) % filteredPhotos.length);
                      }}
                      className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/65 hover:bg-red-600 text-white border border-white/20 flex items-center justify-center transition-colors"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}

                {/* Bottom Caption Bar */}
                <div className="absolute inset-x-0 bottom-0 z-10 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="max-w-2xl">
                    <span className="font-mono text-xs text-cyan-300">
                      {spotlightIndex + 1} / {filteredPhotos.length} ·{' '}
                      {currentSpotlightPhoto.resolutionLabel}
                    </span>
                    <h3 className="text-xl sm:text-2xl font-display font-semibold text-white mt-1">
                      {currentSpotlightPhoto.title}
                    </h3>
                    <p className="text-sm text-slate-300 mt-1">{currentSpotlightPhoto.caption}</p>
                  </div>
                </div>
              </div>

              {/* Animated Filmstrip Thumbnails */}
              <div className="p-3 bg-[#070B14] border-t border-slate-800 flex items-center gap-2.5 overflow-x-auto no-scrollbar">
                {filteredPhotos.map((photo, idx) => {
                  const isCurrent = idx === spotlightIndex;
                  return (
                    <motion.button
                      key={photo.id}
                      type="button"
                      aria-label={`View ${photo.title}`}
                      whileHover={{ y: -2, scale: 1.04 }}
                      whileTap={{ scale: 0.94 }}
                      onClick={() => {
                        setSpotlightDir(idx >= spotlightIndex ? 1 : -1);
                        setSpotlightIndex(idx);
                      }}
                      className={`relative w-16 h-12 rounded-lg overflow-hidden border shrink-0 transition-all ${
                        isCurrent
                          ? 'border-cyan-400 ring-2 ring-cyan-400/50 scale-105'
                          : 'border-slate-700 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={photo.src}
                        alt=""
                        className="w-full h-full object-cover object-top"
                      />
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* Animated Motion Grid View */
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCatId}
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -14, scale: 0.985 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
            >
              {filteredPhotos.map((photo, idx) => {
                const isHero = photo.src === heroPortraitSrc;
                const catLabel =
                  DEFAULT_CATEGORIES.find((c) => c.id === photo.categoryId)?.label ??
                  'Formal Look';
                return (
                  <motion.article
                    key={photo.id}
                    layout="position"
                    initial={prefersReduced ? false : { opacity: 0, y: 20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{
                      type: 'spring',
                      stiffness: 310,
                      damping: 25,
                      delay: prefersReduced ? 0 : Math.min(idx, 8) * 0.055,
                    }}
                  >
                    <TiltCard3D maxTilt={6} className="h-full">
                      <div className="group relative h-[320px] rounded-2xl overflow-hidden border border-slate-800/90 bg-slate-900 shadow-xl hover:border-cyan-400/45 transition-colors">
                        <ResilientImage
                          src={photo.src}
                          alt={photo.title}
                          title={photo.title}
                          className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                        />

                        {/* Top Actions */}
                        <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onSelectAsset(toLightboxAsset(photo))}
                            aria-label={`Inspect ${photo.title}`}
                            className="inline-flex items-center gap-1 px-2.5 h-8 rounded-lg bg-black/70 hover:bg-red-600 text-white text-xs font-mono border border-white/15 transition-colors backdrop-blur-sm"
                          >
                            <Maximize2 className="w-3.5 h-3.5" />
                            <span>{isHero ? 'Hero' : 'View'}</span>
                          </button>
                        </div>

                        {/* Clean Editorial Category Label */}
                        <span className="pointer-events-none absolute top-3 left-3 z-10 px-2.5 py-0.5 rounded bg-black/70 border border-white/15 text-[10px] font-mono text-cyan-300 backdrop-blur-sm">
                          {catLabel}
                        </span>

                        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-slate-950/95 via-slate-950/80 to-transparent p-4">
                          <p className="text-[11px] font-mono text-slate-400 truncate">
                            {photo.resolutionLabel}
                          </p>
                          <h3 className="text-sm font-semibold text-white mt-0.5 leading-snug line-clamp-1">
                            {photo.title}
                          </h3>
                          <p className="text-xs text-slate-300 mt-0.5 line-clamp-1">
                            {photo.caption}
                          </p>
                        </div>
                      </div>
                    </TiltCard3D>
                  </motion.article>
                );
              })}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </section>
  );
}
