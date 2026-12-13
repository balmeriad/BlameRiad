import { useRef } from 'react';
import {
  motion,
  useScroll,
  useVelocity,
  useSpring,
  useTransform,
  useMotionValue,
  useAnimationFrame,
  useReducedMotion,
} from 'motion/react';

const MARQUEE_ITEMS = [
  { text: 'VLOGS', solid: true },
  { text: 'STORYTELLING', solid: false },
  { text: 'CINEMATOGRAPHY', solid: true },
  { text: 'BEHIND THE SCENES', solid: false },
  { text: 'MOTO RIDES', solid: true },
  { text: 'BRAND CAMPAIGNS', solid: false },
];

export function KineticMarquee() {
  const prefersReduced = useReducedMotion();
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 50,
    stiffness: 380,
  });

  // Dynamically scales speed & reverses direction smoothly based on scroll velocity
  const velocityFactor = useTransform(smoothVelocity, [-2400, 0, 2400], [-3.5, 0, 3.5]);
  const directionFactor = useRef<number>(-1);

  useAnimationFrame((_, delta) => {
    if (prefersReduced) return;

    const vf = velocityFactor.get();
    if (vf < -0.1) {
      directionFactor.current = 1;
    } else if (vf > 0.1) {
      directionFactor.current = -1;
    }

    const baseSpeed = 2.6; // % per second
    const moveBy =
      directionFactor.current * baseSpeed * (delta / 1000) +
      vf * -1.4 * (delta / 1000);

    let next = baseX.get() + moveBy;
    if (next <= -50) {
      next += 50;
    } else if (next > 0) {
      next -= 50;
    }
    baseX.set(next);
  });

  const xPercent = useTransform(baseX, (v) => `${v}%`);

  const renderTrack = (copyKey: string) => (
    <div key={copyKey} className="flex items-center shrink-0">
      {MARQUEE_ITEMS.map((item, idx) => (
        <span key={`${copyKey}-${idx}`} className="inline-flex items-center">
          <span
            className={`font-display text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-tight px-5 select-none whitespace-nowrap ${
              item.solid ? 'text-slate-100' : 'text-transparent'
            }`}
            style={
              item.solid
                ? undefined
                : {
                    WebkitTextStroke: '1px rgba(226, 232, 240, 0.42)',
                  }
            }
          >
            {item.text}
          </span>
          <span
            className="text-red-500 text-lg sm:text-xl font-bold select-none"
            aria-hidden="true"
          >
            •
          </span>
        </span>
      ))}
    </div>
  );

  if (prefersReduced) {
    return (
      <div
        aria-label="Creator Disciplines"
        className="relative z-10 border-b border-slate-800/80 bg-[#070A12] py-4 overflow-hidden"
      >
        <div className="max-w-6xl mx-auto px-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          {MARQUEE_ITEMS.map((item, idx) => (
            <span
              key={idx}
              className="font-display text-lg font-bold tracking-tight text-slate-200 whitespace-nowrap"
            >
              {item.text}
            </span>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      aria-label="Creator Disciplines Ticker"
      className="relative z-10 border-b border-slate-800/80 bg-[#070A12] py-4 overflow-hidden select-none"
    >
      {/* Edge fade masks for clean editorial framing */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-24 z-10 bg-gradient-to-r from-[#070A12] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-24 z-10 bg-gradient-to-l from-[#070A12] to-transparent"
      />

      <motion.div
        style={{ x: xPercent }}
        className="flex w-max will-change-transform"
      >
        {renderTrack('track-a')}
        {renderTrack('track-b')}
      </motion.div>
    </div>
  );
}
