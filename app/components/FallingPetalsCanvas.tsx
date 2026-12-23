"use client";

import { gsap } from "gsap";
import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "../lib/motion-engine";

interface FallingPetalsCanvasProps {
  active: boolean;
}

interface PetalParticle {
  x: number;
  y: number;
  size: number;
  kind: "petal" | "leaf";
  color: string;
  veinColor: string;
  speedY: number;
  driftAmp: number;
  driftFreq: number;
  driftPhase: number;
  rot: number;
  rotSpeed: number;
  flipPhase: number;
  flipSpeed: number;
  alpha: number;
}

const PETAL_COLORS = [
  { fill: "#F1B4C1", vein: "#DF8FA1" },
  { fill: "#E598A8", vein: "#CF7C8E" },
  { fill: "#F8D5DC", vein: "#E4B2BC" },
  { fill: "#FCEEE6", vein: "#E6CDBF" },
  { fill: "#DDA0AD", vein: "#C27E8E" },
];

const LEAF_COLORS = [
  { fill: "#95A988", vein: "#708663" },
  { fill: "#A8B99C", vein: "#7F9472" },
  { fill: "#7F9673", vein: "#5E7452" },
];

function createParticle(w: number, h: number, randomY: boolean): PetalParticle {
  const isLeaf = Math.random() < 0.34;
  const palette = isLeaf
    ? LEAF_COLORS[Math.floor(Math.random() * LEAF_COLORS.length)]
    : PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)];

  return {
    x: Math.random() * w,
    y: randomY ? Math.random() * h : -28 - Math.random() * 90,
    size: isLeaf ? 11 + Math.random() * 8 : 10 + Math.random() * 9,
    kind: isLeaf ? "leaf" : "petal",
    color: palette.fill,
    veinColor: palette.vein,
    speedY: 26 + Math.random() * 34,
    driftAmp: 16 + Math.random() * 28,
    driftFreq: 0.55 + Math.random() * 0.75,
    driftPhase: Math.random() * Math.PI * 2,
    rot: Math.random() * Math.PI * 2,
    rotSpeed: (Math.random() - 0.5) * 0.95,
    flipPhase: Math.random() * Math.PI * 2,
    flipSpeed: 1.1 + Math.random() * 1.4,
    alpha: isLeaf ? 0.52 + Math.random() * 0.24 : 0.62 + Math.random() * 0.26,
  };
}

function drawRosePetal(
  ctx: CanvasRenderingContext2D,
  size: number,
  fill: string,
  vein: string
) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(0, -size * 0.82);
  ctx.bezierCurveTo(
    size * 0.72,
    -size * 0.62,
    size * 0.78,
    size * 0.38,
    0,
    size * 0.85
  );
  ctx.bezierCurveTo(
    -size * 0.78,
    size * 0.38,
    -size * 0.72,
    -size * 0.62,
    0,
    -size * 0.82
  );
  ctx.closePath();
  ctx.fill();

  // Subtle botanical petal highlight fold
  ctx.strokeStyle = vein;
  ctx.globalAlpha *= 0.35;
  ctx.lineWidth = 0.75;
  ctx.beginPath();
  ctx.moveTo(0, -size * 0.45);
  ctx.quadraticCurveTo(size * 0.14, size * 0.1, 0, size * 0.65);
  ctx.stroke();
}

function drawBotanicalLeaf(
  ctx: CanvasRenderingContext2D,
  size: number,
  fill: string,
  vein: string
) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.bezierCurveTo(
    size * 0.58,
    -size * 0.48,
    size * 0.54,
    size * 0.45,
    0,
    size
  );
  ctx.bezierCurveTo(
    -size * 0.54,
    size * 0.45,
    -size * 0.58,
    -size * 0.48,
    0,
    -size
  );
  ctx.closePath();
  ctx.fill();

  // Delicate center leaf vein
  ctx.strokeStyle = vein;
  ctx.globalAlpha *= 0.55;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(0, -size * 0.82);
  ctx.lineTo(0, size * 0.88);
  ctx.stroke();
}

/**
 * Ambient 60fps GPU-composited falling flower petals and botanical leaves
 * drifting smoothly from top to bottom on the main page (unified on GSAP ticker).
 */
export function FallingPetalsCanvas({ active }: FallingPetalsCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active || prefersReducedMotion()) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let w = window.innerWidth;
    let h = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const count = w < 640 ? 15 : 26;
    const particles: PetalParticle[] = Array.from({ length: count }, () =>
      createParticle(w, h, true)
    );

    const onTick = (timeSec: number, deltaMs: number) => {
      const dt = Math.min(deltaMs / 1000, 0.05);
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.y += p.speedY * dt;
        p.rot += p.rotSpeed * dt;

        const swayX =
          Math.sin(timeSec * p.driftFreq + p.driftPhase) * p.driftAmp;
        const drawX = p.x + swayX;
        const flipScaleY =
          0.42 + 0.58 * Math.abs(Math.cos(timeSec * p.flipSpeed + p.flipPhase));

        // Soft fade-in at top edge and fade-out at bottom edge
        const edgeFade =
          p.y < 60
            ? Math.max(0, p.y / 60)
            : p.y > h - 80
              ? Math.max(0, (h - p.y) / 80)
              : 1;

        if (p.y > h + 36) {
          particles[i] = createParticle(w, h, false);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha * edgeFade;
        ctx.translate(drawX, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, flipScaleY);

        if (p.kind === "leaf") {
          drawBotanicalLeaf(ctx, p.size, p.color, p.veinColor);
        } else {
          drawRosePetal(ctx, p.size, p.color, p.veinColor);
        }

        ctx.restore();
      }
    };

    gsap.ticker.add(onTick);

    return () => {
      gsap.ticker.remove(onTick);
      window.removeEventListener("resize", resize);
    };
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-15 block h-full w-full"
    />
  );
}
