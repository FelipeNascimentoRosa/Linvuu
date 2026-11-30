import { useEffect } from 'react';
import Lenis from 'lenis';
import { APK } from '../plataforma';

/** Rolagem suave editorial (Lenis, MIT) apenas na web quando o usuário não pede movimento reduzido. */
export function SmoothScroll() {
  useEffect(() => {
    if (APK || typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      touchMultiplier: 1.1,
    });
    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);
  return null;
}
