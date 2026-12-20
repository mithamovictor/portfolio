'use client';

import { CSSProperties, ReactNode, useEffect, useRef, useState } from 'react';

interface RevealProps {
  children: ReactNode;
  /** Stagger delay (ms) applied once the element enters the viewport. */
  delay?: number;
  /** animate.css animation name without the `animate__` prefix. */
  animation?: string;
  style?: CSSProperties;
}

/**
 * Scroll-triggered reveal — watches the element with an
 * IntersectionObserver and plays an animate.css animation the first
 * time it scrolls near the viewport (rootMargin triggers slightly
 * early so the animation is already running as it enters). Fires once;
 * scrolling back up does not replay it. Content stays in the SSR HTML,
 * so nothing is hidden if JS never runs.
 */
const Reveal = ({ children, delay = 0, animation = 'fadeInUp', style }: RevealProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // No motion preference or no IO support → show immediately.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || typeof IntersectionObserver === 'undefined') {
      const t = window.setTimeout(() => setVisible(true), 0);
      return () => window.clearTimeout(t);
    }

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={visible ? `animate__animated animate__${animation}` : undefined}
      style={visible && delay ? { animationDelay: `${delay}ms`, ...style } : style}
    >
      {children}
    </div>
  );
};

export default Reveal;
