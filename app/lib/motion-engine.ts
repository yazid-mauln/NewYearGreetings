"use client";

import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export const prefersReducedMotion = (): boolean =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const isTouchDevice = (): boolean =>
  typeof window !== "undefined" &&
  window.matchMedia("(hover: none), (pointer: coarse)").matches;

export interface ScrollSnapshot {
  y: number;
  velocity: number;
  progress: number;
  direction: 1 | -1;
}

const scrollSnapshot: ScrollSnapshot = {
  y: 0,
  velocity: 0,
  progress: 0,
  direction: 1,
};

export const idleState = {
  t: 0,
  x: 0,
  y: 0,
};

let lenisInstance: Lenis | null = null;
let engineBooted = false;
const scrollListeners = new Set<(s: ScrollSnapshot) => void>();

export function bootMotionEngine(): () => void {
  if (typeof window === "undefined" || engineBooted) return () => {};
  engineBooted = true;

  const reduced = prefersReducedMotion();
  const touch = isTouchDevice();
  const aim = { x: 0, y: 0 };

  const onPointerMove = (e: PointerEvent) => {
    if (!reduced && !touch) {
      aim.x = e.clientX / window.innerWidth - 0.5;
      aim.y = e.clientY / window.innerHeight - 0.5;
    }
  };

  window.addEventListener("pointermove", onPointerMove, { passive: true });

  const nativeScroll = () => {
    const max = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const nextY = window.scrollY;
    scrollSnapshot.direction = nextY >= scrollSnapshot.y ? 1 : -1;
    scrollSnapshot.velocity = nextY - scrollSnapshot.y;
    scrollSnapshot.y = nextY;
    scrollSnapshot.progress = max > 0 ? Math.min(1, nextY / max) : 0;
    scrollListeners.forEach((fn) => fn(scrollSnapshot));
  };

  if (!reduced) {
    lenisInstance = new Lenis({
      lerp: 0.095,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.15,
    });

    lenisInstance.on("scroll", (l: Lenis) => {
      scrollSnapshot.direction = l.velocity >= 0 ? 1 : -1;
      scrollSnapshot.y = l.scroll;
      scrollSnapshot.velocity = l.velocity;
      scrollSnapshot.progress = l.limit > 0 ? l.scroll / l.limit : 0;
      if (touch) {
        aim.y = gsap.utils.clamp(-0.5, 0.5, l.velocity / 40);
      }
      ScrollTrigger.update();
      scrollListeners.forEach((fn) => fn(scrollSnapshot));
    });
  } else {
    window.addEventListener("scroll", nativeScroll, { passive: true });
  }

  const tickerCallback = (time: number) => {
    if (document.hidden) return;
    if (lenisInstance) {
      lenisInstance.raf(time * 1000);
    }
    if (!reduced) {
      const r = gsap.ticker.deltaRatio();
      if (touch) aim.y *= Math.pow(0.9, r);
      const k = 1 - Math.pow(0.94, r);
      idleState.t = time;
      idleState.x += (aim.x - idleState.x) * k;
      idleState.y += (aim.y - idleState.y) * k;
    }
  };

  gsap.ticker.add(tickerCallback);
  gsap.ticker.lagSmoothing(0);

  return () => {
    engineBooted = false;
    gsap.ticker.remove(tickerCallback);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("scroll", nativeScroll);
    lenisInstance?.destroy();
    lenisInstance = null;
  };
}

export function onScrollChange(fn: (s: ScrollSnapshot) => void): () => void {
  scrollListeners.add(fn);
  return () => {
    scrollListeners.delete(fn);
  };
}

export function resetScrollImmediate(): void {
  if (lenisInstance) {
    lenisInstance.scrollTo(0, { immediate: true, force: true });
  } else if (typeof window !== "undefined") {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }
  scrollSnapshot.y = 0;
  scrollSnapshot.velocity = 0;
  scrollSnapshot.progress = 0;
  scrollListeners.forEach((fn) => fn(scrollSnapshot));
  ScrollTrigger.refresh();
}

export function stopSmoothScroll(): void {
  lenisInstance?.stop();
}

export function startSmoothScroll(): void {
  lenisInstance?.start();
}
