import { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Copy, Check, Download, Star, Trash2 } from 'lucide-react';
import type { PressImageAsset } from '../data/pressData';
import { ResilientImage } from './ResilientImage';

export interface ExtendedPressAsset extends PressImageAsset {
  isCustom?: boolean;
}

interface LightboxModalProps {
  asset: ExtendedPressAsset | null;
  isHeroPortrait: boolean;
  isAdmin?: boolean;
  onClose: () => void;
  onCopyCaption: (text: string) => void;
  onSetAsHero?: (asset: ExtendedPressAsset) => void;
  onRemoveCustomAsset?: (id: string) => void;
  copiedId: string | null;
}

export function LightboxModal({
  asset,
  isHeroPortrait,
  isAdmin = false,
  onClose,
  onCopyCaption,
  onSetAsHero,
  onRemoveCustomAsset,
  copiedId,
}: LightboxModalProps) {
  useEffect(() => {
    if (!asset) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [asset, onClose]);

  const isCopied = asset ? copiedId === asset.id : false;

  return (
    <AnimatePresence>
      {asset && (
        <motion.div
          key="lightbox-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-title"
          onClick={onClose}
        >
          <motion.div
            key={asset.id}
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 6 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-5xl bg-[#111827] rounded-xl overflow-hidden border border-slate-800 shadow-2xl text-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-800">
              <div className="min-w-0">
                <h3 id="lightbox-title" className="text-base font-semibold text-white truncate">
                  {asset.title}
                </h3>
                <p className="text-xs text-slate-400 font-mono mt-0.5">
                  {asset.resolutionLabel}
                </p>
              </div>
              <motion.button
                whileTap={{ scale: 0.95 }}
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center min-w-[40px] min-h-[40px] rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                aria-label="Close press asset viewer"
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            <div className="bg-[#070A11] flex items-center justify-center max-h-[62vh] overflow-hidden">
              <ResilientImage
                src={asset.src}
                alt={asset.caption}
                title={asset.title}
                className="max-h-[62vh] w-auto object-contain"
              />
            </div>

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 px-6 py-4 bg-[#0D1320] border-t border-slate-800">
              <div className="space-y-1 max-w-xl">
                <p className="text-sm text-slate-200">{asset.caption}</p>
                <p className="text-xs text-slate-400">{asset.usageNote}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {isAdmin && onSetAsHero && (
                  <motion.button
                    whileHover={{ y: -1.5, scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                    type="button"
                    onClick={() => onSetAsHero(asset)}
                    disabled={isHeroPortrait}
                    className={`inline-flex items-center gap-2 min-h-[40px] px-4 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                      isHeroPortrait
                        ? 'bg-emerald-950/60 border-emerald-800 text-emerald-300 cursor-default'
                        : 'bg-slate-900 border-slate-700 text-slate-100 hover:bg-slate-800'
                    }`}
                  >
                    <Star className="w-4 h-4" />
                    {isHeroPortrait ? 'Active Hero Portrait' : 'Set as Hero Portrait'}
                  </motion.button>
                )}
                <motion.button
                  whileHover={{ y: -1.5, scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                  type="button"
                  onClick={() => onCopyCaption(`${asset.title} — ${asset.caption}`)}
                  className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 text-xs font-medium text-slate-100 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                >
                  {isCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  {isCopied ? 'Copied Caption' : 'Copy Caption'}
                </motion.button>
                <motion.a
                  whileHover={{ y: -1.5, scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                  href={asset.src}
                  download={`${asset.id}.jpg`}
                  className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                >
                  <Download className="w-4 h-4" />
                  Save Photo
                </motion.a>
                {isAdmin && asset.isCustom && onRemoveCustomAsset && (
                  <motion.button
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.92 }}
                    type="button"
                    onClick={() => {
                      onRemoveCustomAsset(asset.id);
                      onClose();
                    }}
                    aria-label="Remove uploaded photo"
                    className="inline-flex items-center justify-center min-w-[40px] min-h-[40px] rounded-lg border border-red-900 text-red-400 hover:bg-red-950/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </motion.button>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
