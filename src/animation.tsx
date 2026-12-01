'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';

/** Motion is opt-in: importing the core entry does not import animation libraries. */
export function MotionReveal({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  return <motion.div initial={false} whileInView={reduced ? undefined : { opacity: [0.65, 1], y: [12, 0] }} viewport={{ once: true }} transition={{ duration: .35 }}>{children}</motion.div>;
}

/** GSAP owns only this wrapper. Revert on preference changes and unmount. */
export function GsapReveal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let cancelled = false;
    let dispose = () => {};
    void import('gsap').then(({ gsap }) => {
      if (cancelled || !ref.current) return;
      const media = gsap.matchMedia();
      media.add('(prefers-reduced-motion: no-preference)', () => { gsap.fromTo(ref.current, { y: 16 }, { y: 0, duration: .45, clearProps: 'transform' }); });
      dispose = () => media.revert();
    }).catch(() => { /* Optional dependency unavailable: retain static content. */ });
    return () => { cancelled = true; dispose(); };
  }, []);
  return <div ref={ref}>{children}</div>;
}

/** Mount once per page, opt-in only. Native scrolling remains the fallback. */
export function useSmoothScroll(enabled = false) {
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    let stop = () => {};
    void import('lenis').then(({ default: Lenis }) => {
      if (cancelled) return;
      const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
      let instance: InstanceType<typeof Lenis> | undefined;
      function update() {
        instance?.destroy(); instance = undefined;
        if (!preference.matches) instance = new Lenis({ autoRaf: true, anchors: true });
      }
      update(); preference.addEventListener('change', update);
      stop = () => { preference.removeEventListener('change', update); instance?.destroy(); };
    }).catch(() => { /* Native scroll is still usable. */ });
    return () => { cancelled = true; stop(); };
  }, [enabled]);
}
