import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronDown } from 'lucide-react';

export interface MotionSelectOption {
  value: string;
  label: string;
  meta?: string;
}

interface MotionSelectProps {
  id?: string;
  ariaLabel?: string;
  value: string;
  options: MotionSelectOption[];
  onChange: (value: string) => void;
  buttonClassName?: string;
  compact?: boolean;
}

export function MotionSelect({
  id,
  ariaLabel,
  value,
  options,
  onChange,
  buttonClassName = '',
  compact = false,
}: MotionSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const selectedOption = options.find((opt) => opt.value === value) ?? options[0];

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative">
      <motion.button
        id={id}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        whileHover={{ y: -1 }}
        whileTap={{ scale: 0.985 }}
        transition={{ type: 'spring', stiffness: 420, damping: 26 }}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between gap-2 text-left rounded-lg border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
          compact
            ? 'min-h-[36px] px-2.5 py-1 text-xs font-medium'
            : 'min-h-[42px] px-3.5 py-2 text-sm bg-[#090D16] border-slate-700 hover:border-slate-500 text-slate-100'
        } ${buttonClassName}`}
      >
        <span className="truncate">{selectedOption?.label ?? value}</span>
        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ type: 'spring', stiffness: 380, damping: 26 }}
          className="shrink-0 text-slate-400"
        >
          <ChevronDown className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
        </motion.span>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="listbox"
            aria-label={ariaLabel || 'Options'}
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.97 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className={`absolute left-0 right-0 z-50 mt-1.5 rounded-xl border border-slate-700/90 bg-[#0D1320]/98 backdrop-blur-md shadow-[0_16px_40px_rgba(0,0,0,0.6)] p-1.5 max-h-64 overflow-y-auto ${
              compact ? 'min-w-[140px]' : ''
            }`}
          >
            {options.map((opt, idx) => {
              const isSelected = opt.value === value;
              return (
                <motion.button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    duration: 0.16,
                    delay: Math.min(idx * 0.025, 0.18),
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  whileHover={{ x: 3 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    onChange(opt.value);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-left rounded-lg transition-colors ${
                    compact ? 'text-xs' : 'text-sm'
                  } ${
                    isSelected
                      ? 'bg-red-600/20 text-white font-medium'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  }`}
                >
                  <div className="min-w-0">
                    <span className="block truncate">{opt.label}</span>
                    {opt.meta && (
                      <span className="block text-[11px] font-mono text-slate-400 truncate">
                        {opt.meta}
                      </span>
                    )}
                  </div>
                  {isSelected && (
                    <motion.span
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 450, damping: 24 }}
                      className="shrink-0 text-red-400"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </motion.span>
                  )}
                </motion.button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
