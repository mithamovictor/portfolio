'use client';

import { useEffect, useRef, useState } from 'react';

interface CountUpProps {
  value: number;
  /** Optional text before/after the number (e.g. prefix="$", suffix="+"). */
  prefix?: string;
  suffix?: string;
  /** Fraction digits — 0 for counters, 1–2 for things like ratings. */
  decimals?: number;
  /** Animation length in ms. */
  duration?: number;
}

/**
 * Number that counts up from 0 → value the first time it scrolls into
 * view (IntersectionObserver + rAF ease-out cubic). Used for dashboard
 * stat counters. `prefers-reduced-motion` shows the final value at once.
 */
const CountUp = ({ value, prefix = '', suffix = '', decimals = 0, duration = 1200 }: CountUpProps) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const finish = () => {
      const t = window.setTimeout(() => setDisplay(value), 0);
      return () => window.clearTimeout(t);
    };

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return finish();
    }

    let raf = 0;
    const run = () => {
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3); // easeOutCubic
        setDisplay(value * eased);
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          run();
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value, duration]);

  return (
    <span ref={ref}>
      {prefix}
      {display.toLocaleString(undefined, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}
      {suffix}
    </span>
  );
};

export default CountUp;
