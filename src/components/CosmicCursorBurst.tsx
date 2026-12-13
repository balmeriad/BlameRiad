import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

interface CosmicParticle {
  kind: 'star' | 'spark';
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  spin: number;
  alpha: number;
  decay: number;
  color: string;
  points: 4 | 5;
}

interface BurstShockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

const COSMIC_PALETTE = [
  '#ef4444', // Crimson Flare
  '#fb7185', // Neon Rose
  '#fbbf24', // Solar Amber
  '#22d3ee', // Prism Cyan
  '#38bdf8', // Electric Sky
  '#c084fc', // Nebula Violet
  '#f472b6', // Plasma Pink
  '#ffffff', // Starlight White
];

function drawStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  points: number,
  rotation: number
) {
  const inner = radius * 0.36;
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? radius : inner;
    const angle = rotation + (i * Math.PI) / points;
    const px = x + Math.cos(angle) * r;
    const py = y + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

export function CosmicCursorBurst() {
  const prefersReduced = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || prefersReduced) return;
    const finePointer = window.matchMedia('(pointer: fine)');
    if (!finePointer.matches) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const particles: CosmicParticle[] = [];
    const waves: BurstShockwave[] = [];
    let rafId = 0;
    let isRunning = false;
    let lastX = -1;
    let lastY = -1;
    let lastTime = 0;
    let hueIndex = 0;

    const nextColor = () => {
      const color = COSMIC_PALETTE[hueIndex % COSMIC_PALETTE.length];
      hueIndex++;
      return color;
    };

    const tick = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Expanding click burst shockwave rings
      for (let i = waves.length - 1; i >= 0; i--) {
        const w = waves[i];
        w.radius += (w.maxRadius - w.radius) * 0.16 + 1.5;
        w.alpha *= 0.88;

        if (w.alpha <= 0.02 || w.radius >= w.maxRadius) {
          waves.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = w.alpha;
        ctx.beginPath();
        ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
        ctx.strokeStyle = w.color;
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();
      }

      // Flowing & shooting cosmic stars + stardust sparks
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.prevX = p.x;
        p.prevY = p.y;
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.945;
        p.vy = p.vy * 0.945 + 0.035;
        p.rotation += p.spin;
        p.alpha -= p.decay;

        if (p.alpha <= 0.02) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;

        // Comet streak tail
        ctx.beginPath();
        ctx.moveTo(p.prevX - p.vx * 1.4, p.prevY - p.vy * 1.4);
        ctx.lineTo(p.x, p.y);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.kind === 'star' ? Math.max(1.1, p.size * 0.28) : Math.max(0.9, p.size * 0.5);
        ctx.lineCap = 'round';
        ctx.stroke();

        if (p.kind === 'star') {
          ctx.fillStyle = p.color;
          drawStar(ctx, p.x, p.y, p.size, p.points, p.rotation);
          ctx.fill();

          // White starlight core
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(0.75, p.size * 0.22), 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      ctx.restore();

      if (particles.length > 0 || waves.length > 0) {
        rafId = requestAnimationFrame(tick);
      } else {
        isRunning = false;
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    };

    const ensureLoop = () => {
      if (!isRunning) {
        isRunning = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    // Continuous smooth Color Burst stream as mouse cursor moves
    const handleMouseMove = (e: MouseEvent) => {
      const now = performance.now();
      if (lastX < 0 || lastY < 0) {
        lastX = e.clientX;
        lastY = e.clientY;
        lastTime = now;
        return;
      }

      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      const dist = Math.hypot(dx, dy);
      if (dist < 2.5) return;

      const dt = Math.max(8, now - lastTime);
      const speedPx = (dist / dt) * 1000;
      lastX = e.clientX;
      lastY = e.clientY;
      lastTime = now;

      const moveAngle = Math.atan2(dy, dx);
      const speedFactor = Math.min(1, speedPx / 1400);
      const emitCount = dist > 18 ? 4 : dist > 8 ? 2 : 1;

      for (let i = 0; i < emitCount; i++) {
        // Automatic flowing stream drifting backward & outward from cursor path
        const spread = (Math.random() - 0.5) * 1.9;
        const angle = moveAngle + Math.PI + spread;
        const velocity = 0.8 + Math.random() * (1.8 + speedFactor * 4.5);
        const isStar = i === 0 || Math.random() > 0.35;

        particles.push({
          kind: isStar ? 'star' : 'spark',
          x: e.clientX + (Math.random() - 0.5) * 6,
          y: e.clientY + (Math.random() - 0.5) * 6,
          prevX: e.clientX,
          prevY: e.clientY,
          vx: Math.cos(angle) * velocity,
          vy: Math.sin(angle) * velocity,
          size: isStar ? 2.6 + Math.random() * (2.2 + speedFactor * 3.2) : 1.3 + Math.random() * 1.6,
          rotation: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.14,
          alpha: 0.92,
          decay: 0.02 + Math.random() * 0.014,
          color: nextColor(),
          points: Math.random() > 0.45 ? 4 : 5,
        });
      }

      if (particles.length > 150) {
        particles.splice(0, particles.length - 150);
      }

      ensureLoop();
    };

    // Expressive Supernova Color Burst on Click / Pointerdown
    const handlePointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;

      const cx = e.clientX;
      const cy = e.clientY;

      // Dual prismatic expanding shockwaves
      waves.push(
        {
          x: cx,
          y: cy,
          radius: 4,
          maxRadius: 68,
          alpha: 0.72,
          color: '#22d3ee',
        },
        {
          x: cx,
          y: cy,
          radius: 2,
          maxRadius: 46,
          alpha: 0.85,
          color: '#ef4444',
        }
      );

      // Radial 360° burst of shooting cosmic stars & luminous sparks
      const totalBurst = 24;
      for (let i = 0; i < totalBurst; i++) {
        const baseAngle = (i / totalBurst) * Math.PI * 2;
        const angle = baseAngle + (Math.random() - 0.5) * 0.25;
        const speed = 2.8 + Math.random() * 6.4;
        const isStar = i % 3 !== 2;

        particles.push({
          kind: isStar ? 'star' : 'spark',
          x: cx,
          y: cy,
          prevX: cx,
          prevY: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: isStar ? 3.8 + Math.random() * 4.5 : 1.6 + Math.random() * 2.1,
          rotation: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.22,
          alpha: 1,
          decay: 0.017 + Math.random() * 0.014,
          color: nextColor(),
          points: i % 2 === 0 ? 4 : 5,
        });
      }

      if (particles.length > 180) {
        particles.splice(0, particles.length - 180);
      }

      ensureLoop();
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [prefersReduced]);

  if (prefersReduced) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-50 w-full h-full"
    />
  );
}
