"use client";

import { useEffect, useRef } from "react";
import { assetPath } from "../../lib/asset-path";
import { prefersReducedMotion } from "../../lib/motion-engine";

interface CrimsonFloralBurstProps {
  active: boolean;
  onCanopyPeak: () => void;
  onComplete: () => void;
}

const FLOWER_SRCS = [
  assetPath("/images/flowers/flower-1.png"),
  assetPath("/images/flowers/flower-2.png"),
  assetPath("/images/flowers/flower-3.png"),
  assetPath("/images/flowers/flower-4.png"),
  assetPath("/images/v2-stickers/bouquet-xoxo.png"),
];

interface BloomParticle {
  imgIndex: number;
  tx: number;
  ty: number;
  sizeRatio: number;
  delayMs: number;
  riseDurationMs: number;
  baseRot: number;
  spinDelta: number;
  fallDelayRatio: number;
  fallSpeed: number;
}

function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function createBurstParticles(): BloomParticle[] {
  const rand = seededRandom(20270214);
  const particles: BloomParticle[] = [];

  // 128 lush blooms spraying upward out of the gift box to cover the entire viewport,
  // then cascading downward off the bottom edge like the TikTok video (00:02 - 00:06.5).
  for (let i = 0; i < 128; i++) {
    const col = i % 10;
    const row = Math.floor(i / 10);
    const gx = (col + 0.5) / 10 + (rand() - 0.5) * 0.14;
    const gy = (row + 0.5) / 13 + (rand() - 0.5) * 0.14;
    particles.push({
      imgIndex: i % 11 === 0 ? 4 : Math.floor(rand() * 4),
      tx: gx,
      ty: gy,
      sizeRatio: 0.2 + rand() * 0.17,
      delayMs: rand() * 720,
      riseDurationMs: 850 + rand() * 520,
      baseRot: (rand() - 0.5) * Math.PI * 2,
      spinDelta: (rand() - 0.5) * 0.8,
      fallDelayRatio: (1 - gy) * 0.35 + rand() * 0.18,
      fallSpeed: 0.9 + rand() * 0.45,
    });
  }

  return particles;
}

function easeOutQuart(t: number): number {
  const inv = 1 - Math.max(0, Math.min(1, t));
  return 1 - inv * inv * inv * inv;
}

function easeInCubic(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x * x * x;
}

export function CrimsonFloralBurst({
  active,
  onCanopyPeak,
  onComplete,
}: CrimsonFloralBurstProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesRef = useRef<HTMLImageElement[]>([]);

  useEffect(() => {
    imagesRef.current = FLOWER_SRCS.map((src) => {
      const img = new window.Image();
      img.decoding = "async";
      img.src = src;
      return img;
    });
  }, []);

  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reduced = prefersReducedMotion();
    if (reduced) {
      onCanopyPeak();
      const timer = window.setTimeout(onComplete, 120);
      return () => window.clearTimeout(timer);
    }

    const particles = createBurstParticles();
    const startMs = performance.now();
    const peakMs = 1550;
    const cascadeStartMs = 1850;
    const totalDurationMs = 3150;
    let peakFired = false;
    let raf = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const frame = () => {
      const now = performance.now();
      const elapsed = now - startMs;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const originX = w * 0.5;
      const originY = h * 0.56;
      const refDim = Math.max(w, h);

      ctx.clearRect(0, 0, w, h);

      if (!peakFired && elapsed >= peakMs) {
        peakFired = true;
        onCanopyPeak();
      }

      // Warm crimson-rose floral backdrop glow at peak fullness
      if (elapsed > 950 && elapsed < cascadeStartMs + 550) {
        const riseIn = Math.min(1, (elapsed - 950) / 550);
        const fadeOut =
          elapsed > cascadeStartMs
            ? 1 - Math.min(1, (elapsed - cascadeStartMs) / 550)
            : 1;
        const alpha = riseIn * fadeOut * 0.85;
        if (alpha > 0.01) {
          ctx.fillStyle = `rgba(128, 14, 32, ${alpha.toFixed(3)})`;
          ctx.fillRect(0, 0, w, h);
        }
      }

      const imgs = imagesRef.current;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const riseT = (elapsed - p.delayMs) / p.riseDurationMs;
        if (riseT <= 0) continue;

        const img = imgs[p.imgIndex];
        if (!img || !img.complete || img.naturalWidth === 0) continue;

        const bloomP = easeOutQuart(riseT);
        const targetX = p.tx * w;
        const targetY = p.ty * h;

        let x = originX + (targetX - originX) * bloomP;
        let y = originY + (targetY - originY) * bloomP;

        // Cascade downward off the bottom edge (matching 00:05.5 - 00:07.0 of video)
        let alpha = Math.min(1, riseT * 2.5);
        if (elapsed > cascadeStartMs) {
          const cascadeNorm =
            (elapsed - cascadeStartMs) / (totalDurationMs - cascadeStartMs);
          const localFall = Math.max(
            0,
            (cascadeNorm - p.fallDelayRatio) / (1 - p.fallDelayRatio + 0.01)
          );
          const easedFall = easeInCubic(localFall);
          y += easedFall * h * 1.35 * p.fallSpeed;
          x += Math.sin(p.baseRot + localFall * 3) * 18 * localFall;
          alpha *= 1 - Math.max(0, (localFall - 0.65) / 0.35);
        }

        if (alpha <= 0.01 || y > h + refDim * 0.35) continue;

        const scale = 0.14 + 0.86 * bloomP;
        const size = refDim * p.sizeRatio * scale;
        const rot = p.baseRot + p.spinDelta * bloomP;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.drawImage(img, -size / 2, -size / 2, size, size);
        ctx.restore();
      }

      if (elapsed >= totalDurationMs) {
        onComplete();
        return;
      }

      raf = window.requestAnimationFrame(frame);
    };

    raf = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [active, onCanopyPeak, onComplete]);

  if (!active) return null;

  return (
    <div
      role="presentation"
      aria-hidden="true"
      className="fixed inset-0 z-50 pointer-events-none overflow-hidden"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
