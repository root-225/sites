import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, useGSAP);
gsap.defaults({ ease: 'none' });

/** Shared media conditions for gsap.matchMedia(). */
export const MQ = {
  motion: '(prefers-reduced-motion: no-preference)',
  reduce: '(prefers-reduced-motion: reduce)',
  desktop: '(min-width: 900px)',
} as const;

export const prefersReduced = () => window.matchMedia(MQ.reduce).matches;

let lenis: Lenis | null = null;

export function initLenis() {
  if (prefersReduced()) return () => {};
  lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9 });
  lenis.on('scroll', ScrollTrigger.update);
  const raf = (time: number) => lenis?.raf(time * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(raf);
    lenis?.destroy();
    lenis = null;
  };
}

export const getLenis = () => lenis;

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 1.6 });
  else el.scrollIntoView({ behavior: prefersReduced() ? 'auto' : 'smooth' });
}

/**
 * Palette transitions, in scroll pixels. Sections and pinned timelines register
 * sources; one master trigger resolves the palette from the scroll position, so
 * big jumps or reverse scrolls can never apply transitions out of order.
 */
export type PaletteTransition = { a: number; b: number; to: string };
export const paletteSources = new Set<() => PaletteTransition[]>();

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

export { gsap, ScrollTrigger, useGSAP };
