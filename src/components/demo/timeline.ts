"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Moments (ms) in the looping hero story. Phone and dashboard read the same clock. */
export const T = {
  photo: 500,
  message: 1300,
  analyze: 2200,
  diagnosis: 4300,
  masters: 6900,
  select: 8500,
  sent: 9000,
  order: 9500,
  accept: 11700,
  accepted: 12300,
  end: 16800,
} as const;

export const stepStarts = [0, T.analyze, T.masters, T.accepted];

export function stepOf(t: number) {
  if (t >= T.accepted) return 3;
  if (t >= T.masters) return 2;
  if (t >= T.analyze) return 1;
  return 0;
}

/**
 * A 100 ms ticking clock that loops. It pauses while the stage is off screen, while the tab is
 * hidden, or when the user paused it; with reduced motion it rests on the final frame.
 */
export function useTimeline() {
  const ref = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [visible, setVisible] = useState(true);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const running = visible && !userPaused && !reduced;

  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    const id = window.setInterval(() => {
      if (document.hidden) {
        last = performance.now();
        return;
      }
      const now = performance.now();
      const delta = Math.min(now - last, 250);
      last = now;
      setT((prev) => (prev + delta >= T.end ? 0 : prev + delta));
    }, 100);
    return () => window.clearInterval(id);
  }, [running]);

  const jumpTo = useCallback((step: number) => setT(stepStarts[step] + 1), []);

  return {
    ref,
    t: reduced ? T.end - 1 : t,
    playing: running,
    paused: userPaused,
    togglePause: () => setUserPaused((p) => !p),
    jumpTo,
  };
}

/** Tailwind classes for an element that appears at a given moment. */
export const appear = (t: number, at: number, until = Infinity) =>
  t >= at && t < until
    ? "opacity-100 translate-y-0 scale-100"
    : "pointer-events-none opacity-0 translate-y-3 scale-[0.98]";
