import { useRef, useState, type ReactNode } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useMotionTemplate,
  useReducedMotion,
} from 'motion/react';

interface TiltCard3DProps {
  children: ReactNode;
  maxTilt?: number;
  className?: string;
}

export function TiltCard3D({
  children,
  maxTilt = 7,
  className = '',
}: TiltCard3DProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();
  const [isHovered, setIsHovered] = useState(false);

  const rotateXRaw = useMotionValue(0);
  const rotateYRaw = useMotionValue(0);
  const glareXRaw = useMotionValue(50);
  const glareYRaw = useMotionValue(50);

  const rotateX = useSpring(rotateXRaw, { stiffness: 260, damping: 24, mass: 0.45 });
  const rotateY = useSpring(rotateYRaw, { stiffness: 260, damping: 24, mass: 0.45 });
  const glareX = useSpring(glareXRaw, { stiffness: 220, damping: 26 });
  const glareY = useSpring(glareYRaw, { stiffness: 220, damping: 26 });

  const glareBackground = useMotionTemplate`radial-gradient(280px circle at ${glareX}% ${glareY}%, rgba(255, 255, 255, 0.22), rgba(255, 255, 255, 0.06) 44%, transparent 74%)`;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || e.pointerType !== 'mouse') return;
    const node = cardRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const rY = (px - 0.5) * 2 * maxTilt;
    const rX = (0.5 - py) * 2 * maxTilt;

    rotateXRaw.set(rX);
    rotateYRaw.set(rY);
    glareXRaw.set(Math.max(0, Math.min(100, px * 100)));
    glareYRaw.set(Math.max(0, Math.min(100, py * 100)));
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || e.pointerType !== 'mouse') return;
    setIsHovered(true);
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    rotateXRaw.set(0);
    rotateYRaw.set(0);
    glareXRaw.set(50);
    glareYRaw.set(50);
  };

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div style={{ perspective: '950px' }} className={className}>
      <motion.div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        whileHover={{ scale: 1.015 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full h-full will-change-transform"
      >
        {children}

        {/* Dynamic cursor-tracking specular light glare overlay */}
        <motion.div
          aria-hidden="true"
          style={{
            background: glareBackground,
            opacity: isHovered ? 1 : 0,
          }}
          transition={{ duration: 0.2 }}
          className="pointer-events-none absolute inset-0 rounded-xl transition-opacity duration-200 z-20"
        />
      </motion.div>
    </div>
  );
}
