import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';

export interface ReelScene {
  id: string;
  src: string;
  label: string;
}

export const HERO_REEL_SCENES: ReelScene[] = [
  {
    id: 'scene-formal-suit',
    src: '/src/assets/images/riad_sameface_suit_studio_1795607015592.jpg',
    label: 'Executive Suit Studio',
  },
  {
    id: 'scene-sedan-suit',
    src: '/src/assets/images/riad_sameface_sedan_suit_1795607016984.jpg',
    label: 'Executive Sedan & Suit',
  },
  {
    id: 'scene-booth-suit',
    src: '/src/assets/images/riad_sameface_booth_suit_1795607042931.jpg',
    label: 'Midnight-Navy Three-Piece Suit',
  },
  {
    id: 'scene-fz-blazer',
    src: '/src/assets/images/riad_sameface_fz_blazer_1795607044473.jpg',
    label: 'Formal Blazer & Yamaha FZ',
  },
];

interface AnimatedHeroBackdropProps {
  activeIndex: number;
  isPlaying: boolean;
}

export function AnimatedHeroBackdrop({
  activeIndex,
  isPlaying,
}: AnimatedHeroBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const currentScene = HERO_REEL_SCENES[activeIndex] ?? HERO_REEL_SCENES[0];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animId = 0;
    let time = 0;

    const handleResize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    const particles = Array.from({ length: 28 }, (_, i) => ({
      x: (i * 137.5) % 100,
      y: (i * 73.1) % 100,
      r: 1 + (i % 3) * 0.7,
      vx: ((i % 5) - 2) * 0.015 + 0.01,
      vy: -0.02 - (i % 4) * 0.008,
      alpha: 0.14 + (i % 4) * 0.05,
    }));

    const drawFrame = () => {
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);

      // Subtle atmospheric volumetric light sweep
      const sweepX = width * (0.5 + 0.35 * Math.sin(time * 0.35));
      const sweepY = height * (0.4 + 0.2 * Math.cos(time * 0.25));
      const grad = ctx.createRadialGradient(sweepX, sweepY, 20, sweepX, sweepY, width * 0.65);
      grad.addColorStop(0, 'rgba(220, 38, 38, 0.14)');
      grad.addColorStop(0.5, 'rgba(30, 41, 59, 0.08)');
      grad.addColorStop(1, 'rgba(9, 13, 22, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Subtle floating dust / cinema bokeh motes
      for (const p of particles) {
        if (isPlaying && !prefersReduced) {
          p.x = (p.x + p.vx + 100) % 100;
          p.y = (p.y + p.vy + 100) % 100;
        }
        const px = (p.x / 100) * width;
        const py = (p.y / 100) * height;
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(248, 250, 252, ${p.alpha})`;
        ctx.fill();
      }

      if (isPlaying && !prefersReduced) {
        time += 0.016;
        animId = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animId) cancelAnimationFrame(animId);
    };
  }, [isPlaying]);

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#090D16]" aria-hidden="true">
      <AnimatePresence mode="sync">
        <motion.div
          key={currentScene.id}
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{
            opacity: 0.42,
            scale: isPlaying ? 1.12 : 1.04,
            x: isPlaying ? [0, -18, 0] : 0,
            y: isPlaying ? [0, -10, 0] : 0,
          }}
          exit={{ opacity: 0 }}
          transition={{
            opacity: { duration: 1.1, ease: [0.16, 1, 0.3, 1] },
            scale: { duration: 6, ease: 'linear' },
            x: { duration: 6, ease: 'easeInOut' },
            y: { duration: 6, ease: 'easeInOut' },
          }}
          className="absolute inset-0"
        >
          <img
            src={currentScene.src}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-top filter saturate-75 contrast-105"
          />
        </motion.div>
      </AnimatePresence>

      {/* Canvas motion light-sweep overlay */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />

      {/* Measured contrast scrim for crisp WCAG AAA legibility */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#090D16]/95 via-[#090D16]/82 to-[#090D16]/55" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#090D16] via-transparent to-[#090D16]/45" />
    </div>
  );
}
