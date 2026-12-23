"use client";

import { gsap } from "gsap";
import { useEffect, useRef, useState } from "react";
import { assetPath } from "../lib/asset-path";
import { prefersReducedMotion } from "../lib/motion-engine";

interface FloralBloomOverlayProps {
  active: boolean;
  onCanopyPeak: () => void;
  onComplete: () => void;
}

const FLOWER_SRCS = [
  assetPath("/images/flowers/flower-1.png"),
  assetPath("/images/flowers/flower-2.png"),
  assetPath("/images/flowers/flower-3.png"),
  assetPath("/images/flowers/flower-4.png"),
];

interface FlowerSprite {
  imgIndex: number;
  tx: number;
  ty: number;
  sizeRatio: number;
  delayMs: number;
  bloomDurationMs: number;
  baseRot: number;
  spinDelta: number;
  floatPhase: number;
  floatAmp: number;
  exitBoost: number;
}

function createSeededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function buildFlowerCanopy(): FlowerSprite[] {
  const rand = createSeededRandom(20270101);
  const sprites: FlowerSprite[] = [];

  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2 + (rand() - 0.5) * 0.35;
    const dist = 0.02 + rand() * 0.14;
    sprites.push({
      imgIndex: i % 4,
      tx: Math.cos(angle) * dist,
      ty: Math.sin(angle) * dist,
      sizeRatio: 0.2 + rand() * 0.12,
      delayMs: rand() * 240,
      bloomDurationMs: 1100 + rand() * 340,
      baseRot: (rand() - 0.5) * Math.PI * 2,
      spinDelta: (rand() - 0.5) * 0.55,
      floatPhase: rand() * Math.PI * 2,
      floatAmp: 3 + rand() * 5,
      exitBoost: 0.7 + rand() * 0.4,
    });
  }

  for (let i = 0; i < 28; i++) {
    const angle = (i / 28) * Math.PI * 2 + (rand() - 0.5) * 0.22;
    const dist = 0.15 + rand() * 0.22;
    sprites.push({
      imgIndex: Math.floor(rand() * 4),
      tx: Math.cos(angle) * dist * 1.15,
      ty: Math.sin(angle) * dist,
      sizeRatio: 0.24 + rand() * 0.14,
      delayMs: 210 + rand() * 400,
      bloomDurationMs: 1200 + rand() * 400,
      baseRot: (rand() - 0.5) * Math.PI * 2,
      spinDelta: (rand() - 0.5) * 0.5,
      floatPhase: rand() * Math.PI * 2,
      floatAmp: 4 + rand() * 6,
      exitBoost: 1.0 + rand() * 0.5,
    });
  }

  for (let i = 0; i < 40; i++) {
    const angle = (i / 40) * Math.PI * 2 + (rand() - 0.5) * 0.18;
    const dist = 0.34 + rand() * 0.32;
    sprites.push({
      imgIndex: Math.floor(rand() * 4),
      tx: Math.cos(angle) * dist * 1.18,
      ty: Math.sin(angle) * dist * 1.05,
      sizeRatio: 0.28 + rand() * 0.16,
      delayMs: 440 + rand() * 500,
      bloomDurationMs: 1250 + rand() * 420,
      baseRot: (rand() - 0.5) * Math.PI * 2,
      spinDelta: (rand() - 0.5) * 0.45,
      floatPhase: rand() * Math.PI * 2,
      floatAmp: 5 + rand() * 6,
      exitBoost: 1.2 + rand() * 0.6,
    });
  }

  for (let i = 0; i < 24; i++) {
    const gx = ((i % 6) + 0.5) / 6 - 0.5 + (rand() - 0.5) * 0.12;
    const gy = (Math.floor(i / 6) + 0.5) / 4 - 0.5 + (rand() - 0.5) * 0.14;
    sprites.push({
      imgIndex: (i + 1) % 4,
      tx: gx * 1.06,
      ty: gy * 1.06,
      sizeRatio: 0.26 + rand() * 0.15,
      delayMs: 640 + rand() * 460,
      bloomDurationMs: 1120 + rand() * 360,
      baseRot: (rand() - 0.5) * Math.PI * 2,
      spinDelta: (rand() - 0.5) * 0.38,
      floatPhase: rand() * Math.PI * 2,
      floatAmp: 4 + rand() * 5,
      exitBoost: 1.35 + rand() * 0.45,
    });
  }

  return sprites;
}

function easeOutQuart(t: number): number {
  const inv = 1 - Math.max(0, Math.min(1, t));
  return 1 - inv * inv * inv * inv;
}

function easeInOutCubic(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function FloralBloomOverlay({
  active,
  onCanopyPeak,
  onComplete,
}: FloralBloomOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const dismissAtRef = useRef<number | null>(null);
  const [showTapHint, setShowTapHint] = useState(false);

  useEffect(() => {
    const loaded: HTMLImageElement[] = FLOWER_SRCS.map((src) => {
      const img = new window.Image();
      img.decoding = "async";
      img.src = src;
      return img;
    });
    imagesRef.current = loaded;
  }, []);

  useEffect(() => {
    if (!active) {
      dismissAtRef.current = null;
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reducedMotion = prefersReducedMotion();
    const sprites = buildFlowerCanopy();
    let peakFired = false;
    let completed = false;
    const startMs = performance.now();
    const autoDismissMs = reducedMotion ? 500 : 2550;
    const exitDurationMs = reducedMotion ? 320 : 950;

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

    const triggerEarlyPart = () => {
      const elapsed = performance.now() - startMs;
      if (elapsed > 1350 && dismissAtRef.current === null) {
        dismissAtRef.current = performance.now();
        setShowTapHint(false);
      }
    };

    window.addEventListener("wheel", triggerEarlyPart, { passive: true });
    window.addEventListener("touchmove", triggerEarlyPart, { passive: true });

    // Runs on GSAP's single clock (gsap.ticker)
    const tick = () => {
      const now = performance.now();
      const elapsed = now - startMs;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const cx = w * 0.5;
      const cy = h * 0.5;
      const refDim = Math.max(w, h);

      ctx.clearRect(0, 0, w, h);

      if (!peakFired && elapsed >= (reducedMotion ? 220 : 1550)) {
        peakFired = true;
        onCanopyPeak();
        if (!reducedMotion) {
          setShowTapHint(true);
        }
      }

      if (dismissAtRef.current === null && elapsed >= autoDismissMs) {
        dismissAtRef.current = now;
        setShowTapHint(false);
      }

      const exitProgress =
        dismissAtRef.current !== null
          ? Math.min(1, (now - dismissAtRef.current) / exitDurationMs)
          : 0;
      const easedExit = easeInOutCubic(exitProgress);

      if (elapsed > 1050 && exitProgress < 1) {
        const canopyFill = Math.min(1, (elapsed - 1050) / 520);
        const veilAlpha = canopyFill * (1 - easedExit) * 0.88;
        if (veilAlpha > 0.005) {
          ctx.fillStyle = `rgba(246, 229, 227, ${veilAlpha.toFixed(3)})`;
          ctx.fillRect(0, 0, w, h);
        }
      }

      const imgs = imagesRef.current;

      for (let i = 0; i < sprites.length; i++) {
        const sp = sprites[i];
        const localT = (elapsed - sp.delayMs) / sp.bloomDurationMs;
        if (localT <= 0) continue;

        const img = imgs[sp.imgIndex];
        if (!img || !img.complete || img.naturalWidth === 0) continue;

        const bloomP = easeOutQuart(localT);
        const breathX = reducedMotion
          ? 0
          : Math.sin(elapsed * 0.0014 + sp.floatPhase) * sp.floatAmp;
        const breathY = reducedMotion
          ? 0
          : Math.cos(elapsed * 0.0012 + sp.floatPhase) * sp.floatAmp;

        const radialScale = 1 + easedExit * 0.42 * sp.exitBoost;
        const x = cx + sp.tx * w * bloomP * radialScale + breathX;
        const y =
          cy + sp.ty * h * bloomP * radialScale + breathY - easedExit * 22;

        const scale = (0.08 + 0.92 * bloomP) * (1 + easedExit * 0.18);
        const drawSize = refDim * sp.sizeRatio * scale;
        const rot = sp.baseRot + sp.spinDelta * bloomP + easedExit * 0.18;

        const alphaIn = Math.min(1, localT * 2.8);
        const alphaOut = 1 - easedExit;
        const alpha = alphaIn * alphaOut;

        if (alpha <= 0.01) continue;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.drawImage(img, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
        ctx.restore();
      }

      if (exitProgress >= 1 && !completed) {
        completed = true;
        gsap.ticker.remove(tick);
        onComplete();
      }
    };

    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("resize", resize);
      window.removeEventListener("wheel", triggerEarlyPart);
      window.removeEventListener("touchmove", triggerEarlyPart);
      setShowTapHint(false);
    };
  }, [active, onCanopyPeak, onComplete]);

  if (!active) return null;

  return (
    <div
      role="presentation"
      onClick={() => {
        if (dismissAtRef.current === null) {
          dismissAtRef.current = performance.now();
          setShowTapHint(false);
        }
      }}
      className="fixed inset-0 z-40 overflow-hidden cursor-pointer select-none"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />

      <div
        className={`pointer-events-none fixed inset-x-0 bottom-12 flex justify-center transition-opacity duration-500 ${
          showTapHint ? "opacity-100" : "opacity-0"
        }`}
      >
        <span className="rounded-full bg-[#3A2229]/42 backdrop-blur-[4px] px-4 py-1.5 font-serif italic text-[1.05rem] tracking-wide text-[#FFF9F2] shadow-sm">
          Tap or scroll
        </span>
      </div>
    </div>
  );
}
