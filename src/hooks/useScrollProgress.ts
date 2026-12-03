import { useEffect, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useStore } from '../state/useStore';

gsap.registerPlugin(ScrollTrigger);

/**
 * Single master scroll controller combining Lenis smooth scroll + GSAP ScrollTrigger.
 * Drives Zustand `scrollProgress` (0 -> 1) across the 900vh page container.
 * No other component or scene may register its own scroll listener.
 */
export function useScrollProgress(containerRef: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateReducedMotion = () => {
      useStore.getState().setReducedMotion(mediaQuery.matches);
    };
    updateReducedMotion();
    mediaQuery.addEventListener('change', updateReducedMotion);

    const lenis = new Lenis({
      lerp: mediaQuery.matches ? 1 : 0.085,
      smoothWheel: !mediaQuery.matches,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.25,
    });

    const timelineProxy = { progress: 0 };
    let prevProgress = 0;
    let smoothedVelocity = 0;
    let lastTimeMs = performance.now();

    const masterTimeline = gsap.timeline({
      scrollTrigger: {
        trigger: container,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        invalidateOnRefresh: true,
      },
    });

    masterTimeline.to(timelineProxy, {
      progress: 1,
      ease: 'none',
      duration: 1,
      onUpdate: () => {
        useStore.getState().setScrollProgress(timelineProxy.progress);
      },
    });

    const handleLenisScroll = () => {
      ScrollTrigger.update();
    };
    lenis.on('scroll', handleLenisScroll);

    const onTick = (timeSec: number) => {
      const nowMs = timeSec * 1000;
      lenis.raf(nowMs);

      const dt = Math.max(0.001, (nowMs - lastTimeMs) / 1000);
      lastTimeMs = nowMs;

      const currProgress = useStore.getState().scrollProgress;
      const instantaneousVelocity = (currProgress - prevProgress) / dt;
      prevProgress = currProgress;

      smoothedVelocity += (instantaneousVelocity - smoothedVelocity) * Math.min(1, dt * 10);
      if (Math.abs(smoothedVelocity) < 0.0005) smoothedVelocity = 0;
      useStore.getState().setScrollVelocity(smoothedVelocity);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    const scrollToProgress = (targetProgress: number) => {
      const clamped = Math.min(1, Math.max(0, targetProgress));
      const maxScroll = Math.max(0, container.scrollHeight - window.innerHeight);
      const targetY = clamped * maxScroll;
      lenis.scrollTo(targetY, {
        immediate: useStore.getState().reducedMotion,
      });
    };

    useStore.getState().setScrollToHandler(scrollToProgress);

    const returnTarget = useStore.getState().pendingReturnProgress;
    if (returnTarget !== null) {
      useStore.getState().clearPendingReturnProgress();
      requestAnimationFrame(() => {
        const maxScroll = Math.max(0, container.scrollHeight - window.innerHeight);
        lenis.scrollTo(returnTarget * maxScroll, { immediate: true });
        useStore.getState().setScrollProgress(returnTarget);
        ScrollTrigger.refresh();
      });
    }

    const handleResize = () => {
      ScrollTrigger.refresh();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      mediaQuery.removeEventListener('change', updateReducedMotion);
      useStore.getState().setScrollToHandler(null);
      gsap.ticker.remove(onTick);
      masterTimeline.kill();
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
      lenis.off('scroll', handleLenisScroll);
      lenis.destroy();
    };
  }, [containerRef]);
}
