'use client';

import { useEffect, useState } from 'react';

/**
 * Hero terminal card body — custom typewriter (no libraries).
 * Types each line character-by-character with a randomized cadence,
 * pauses between lines, and leaves a blinking CSS caret on the last
 * line. `prefers-reduced-motion` renders everything instantly.
 */

const LINES: { text: string; color: string }[] = [
  { text: '$ whoami', color: '#f0523d' },
  { text: 'victor_mithamo', color: '#4dc3ff' },
  { text: '$ stack --primary', color: '#797979' },
  { text: 'java · spring-boot · microservices', color: '#e7e7e7' },
  { text: 'react · next.js · node.js', color: '#e7e7e7' },
  { text: 'postgresql · mongodb · redis', color: '#e7e7e7' },
  { text: '$ status: open_to_work', color: '#2e9e5b' },
  { text: '> book a call → /contact', color: '#f6f6f6' },
];

const CHAR_MS = 34; // base ms per character
const CHAR_JITTER_MS = 46; // random extra per char for organic feel
const LINE_PAUSE_MS = 420; // pause after a line completes

const Terminal = () => {
  const [lineIdx, setLineIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);

  // Type one character (or advance to the next line) on a timeout chain.
  // setState only ever runs inside the timeout callback — never sync in
  // the effect body.
  useEffect(() => {
    // Honor reduced-motion: show the full card immediately.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const t = window.setTimeout(() => {
        setLineIdx(LINES.length - 1);
        setCharIdx(LINES[LINES.length - 1].text.length);
      }, 0);
      return () => window.clearTimeout(t);
    }

    const line = LINES[lineIdx];
    let delay: number;
    let advance: () => void;

    if (charIdx < line.text.length) {
      delay = CHAR_MS + Math.random() * CHAR_JITTER_MS;
      advance = () => setCharIdx((c) => c + 1);
    } else if (lineIdx < LINES.length - 1) {
      delay = LINE_PAUSE_MS;
      advance = () => {
        setLineIdx((i) => i + 1);
        setCharIdx(0);
      };
    } else {
      return; // fully typed — nothing left to schedule
    }

    const t = window.setTimeout(advance, delay);
    return () => window.clearTimeout(t);
  }, [lineIdx, charIdx]);

  const done = lineIdx === LINES.length - 1 && charIdx >= LINES[LINES.length - 1].text.length;

  return (
    <>
      {LINES.map((line, i) => {
        // Completed lines render in full; the active line renders its
        // typed prefix; upcoming lines stay empty (minHeight reserves space).
        const text = i < lineIdx ? line.text : i === lineIdx ? line.text.slice(0, charIdx) : '';
        const typing = i === lineIdx && charIdx < line.text.length;
        return (
          <div key={i} style={{ color: line.color, minHeight: '1.4em', whiteSpace: 'pre-wrap' }}>
            {text}
            {typing && <span className="term-caret" />}
            {done && i === LINES.length - 1 && <span className="term-caret" />}
          </div>
        );
      })}
    </>
  );
};

export default Terminal;
