import { useEffect, useRef } from 'react';

interface AmbientPageCanvasProps {
  isPlaying: boolean;
}

export function AmbientPageCanvas({ isPlaying }: AmbientPageCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animId = 0;
    let t = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    resize();
    window.addEventListener('resize', resize);

    const motes = Array.from({ length: 24 }, (_, i) => ({
      x: (i * 97.3) % 100,
      y: (i * 53.7) % 100,
      r: 0.9 + (i % 3) * 0.55,
      vy: -0.012 - (i % 4) * 0.005,
      vx: ((i % 3) - 1) * 0.008,
      alpha: 0.08 + (i % 4) * 0.04,
    }));

    const draw = () => {
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);

      // Subtle architectural wave ribbons tailored for deep dark obsidian canvas
      const bands = [
        { yBase: height * 0.24, amp: 30, freq: 0.0022, speed: 0.45, color: 'rgba(248, 250, 252, 0.045)' },
        { yBase: height * 0.54, amp: 38, freq: 0.0018, speed: -0.35, color: 'rgba(220, 38, 38, 0.085)' },
        { yBase: height * 0.8, amp: 26, freq: 0.0025, speed: 0.3, color: 'rgba(148, 163, 184, 0.05)' },
      ];

      for (const band of bands) {
        ctx.beginPath();
        ctx.moveTo(0, band.yBase);
        for (let x = 0; x <= width; x += 24) {
          const y =
            band.yBase +
            Math.sin(x * band.freq + t * band.speed) * band.amp +
            Math.cos(x * band.freq * 0.5 - t * band.speed * 0.7) * (band.amp * 0.4);
          ctx.lineTo(x, y);
        }
        ctx.lineWidth = 1.25;
        ctx.strokeStyle = band.color;
        ctx.stroke();
      }

      for (const m of motes) {
        if (isPlaying && !prefersReduced) {
          m.x = (m.x + m.vx + 100) % 100;
          m.y = (m.y + m.vy + 100) % 100;
        }
        ctx.beginPath();
        ctx.arc((m.x / 100) * width, (m.y / 100) * height, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(226, 232, 240, ${m.alpha})`;
        ctx.fill();
      }

      if (isPlaying && !prefersReduced) {
        t += 0.02;
        animId = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      window.removeEventListener('resize', resize);
      if (animId) cancelAnimationFrame(animId);
    };
  }, [isPlaying]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-0"
    />
  );
}
