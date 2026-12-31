"use client";

import { gsap } from "gsap";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { assetPath } from "../lib/asset-path";
import {
  idleState,
  onScrollChange,
  prefersReducedMotion,
} from "../lib/motion-engine";
import { playNootNoot } from "../lib/sound-engine";

export interface FloatingDraggablePinguProps {
  /** Appears smoothly when user scrolls into section 2 onward */
  visible: boolean;
}

const FLOAT_QUOTES = [
  "Noot noot!",
  "I love u sayangkuu cintakuuu",
  "Wishing you a 2027 full of laughter and warm hugs, Jinji!",
  "Noot noot! Ure so cute and i love u so much!",
];

export function FloatingDraggablePingu({
  visible,
}: FloatingDraggablePinguProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);

  // Position state in px from top-left (starts gently at right side of viewport)
  const posRef = useRef<{ x: number; y: number } | null>(null);
  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    startClientX: number;
    startClientY: number;
    originX: number;
    originY: number;
    movedDist: number;
    velX: number;
    velY: number;
  }>({
    active: false,
    pointerId: -1,
    startClientX: 0,
    startClientY: 0,
    originX: 0,
    originY: 0,
    movedDist: 0,
    velX: 0,
    velY: 0,
  });

  const scrollVelRef = useRef(0);
  const spinBoostRef = useRef(0);
  const voiceToggleRef = useRef(false);
  const visibleRef = useRef(visible);
  useEffect(() => {
    visibleRef.current = visible;
  }, [visible]);

  const [isDragging, setIsDragging] = useState(false);
  const [activeQuote, setActiveQuote] = useState<string | null>(null);
  const quoteTimerRef = useRef<number | null>(null);

  // Track scroll velocity so floating Pingu sways smoothly as Helena scrolls
  useEffect(() => {
    return onScrollChange((s) => {
      scrollVelRef.current = gsap.utils.clamp(-35, 35, s.velocity);
    });
  }, []);

  // Initialize default floating position on right side of screen + clamp on resize
  useEffect(() => {
    const size = window.innerWidth < 640 ? 124 : 156;
    const clampPos = (x: number, y: number) => ({
      x: Math.max(12, Math.min(window.innerWidth - size - 12, x)),
      y: Math.max(16, Math.min(window.innerHeight - size - 16, y)),
    });

    if (!posRef.current) {
      const isPhone = window.innerWidth < 640;
      posRef.current = clampPos(
        window.innerWidth - size - (isPhone ? 12 : 24),
        isPhone ? window.innerHeight - size - 16 : window.innerHeight * 0.14
      );
    }

    const onResize = () => {
      if (!posRef.current) return;
      posRef.current = clampPos(posRef.current.x, posRef.current.y);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Load pingu2.glb into lightweight transparent Three.js WebGL canvas on GSAP's single clock
  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    let disposed = false;
    let renderer: THREE.WebGLRenderer | null = null;
    let loadedRoot: THREE.Group | null = null;

    const scene = new THREE.Scene();
    const size = Math.max(host.clientWidth, 124);
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0.15, 3.25);

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(size, size);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setClearColor(0x000000, 0);

    host.innerHTML = "";
    host.appendChild(renderer.domElement);

    // Bright rim + studio lights so Pingu's dark head pops crisply over the #131011 dark gallery
    const hemi = new THREE.HemisphereLight(0xfffaf0, 0xf2c6d0, 1.85);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff6e5, 2.0);
    key.position.set(2.8, 3.6, 4.2);
    scene.add(key);

    const backRim = new THREE.DirectionalLight(0xffd2dc, 1.85);
    backRim.position.set(-2.6, 2.8, -2.5);
    scene.add(backRim);

    const rightRim = new THREE.DirectionalLight(0xffe7c7, 1.2);
    rightRim.position.set(3.2, -1.2, -1.8);
    scene.add(rightRim);

    const pivot = new THREE.Group();
    scene.add(pivot);

    const loader = new GLTFLoader();
    loader.load(assetPath("/models/pingu2.glb"), (gltf) => {
      if (disposed) return;
      const model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const sz = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(sz);
      box.getCenter(center);

      const maxDim = Math.max(sz.x, sz.y, sz.z) || 1;
      const scale = 1.68 / maxDim;
      model.scale.setScalar(scale);
      model.position.set(
        -center.x * scale,
        -center.y * scale,
        -center.z * scale
      );
      pivot.add(model);
      loadedRoot = pivot;
    });

    const reduced = prefersReducedMotion();
    let lastRenderSec = -1;

    // Unified GSAP single-clock floating + drag tilt + 3D render (~30fps idle, full rate while dragging)
    const onTick = (timeSec: number) => {
      if (disposed || !visibleRef.current || document.hidden) return;

      const drag = dragRef.current;
      if (!drag.active && spinBoostRef.current <= 0.002 && timeSec - lastRenderSec < 0.032) {
        return;
      }
      lastRenderSec = timeSec;

      const wrap = wrapperRef.current;
      const pos = posRef.current;

      // Decay drag velocity & scroll velocity smoothly
      drag.velX *= 0.86;
      drag.velY *= 0.86;
      scrollVelRef.current *= 0.9;

      if (wrap && pos) {
        const floatY =
          reduced || drag.active ? 0 : Math.sin(timeSec * 1.9) * 14;
        const floatX =
          reduced || drag.active ? 0 : Math.cos(timeSec * 1.25) * 7;
        const tiltDeg = gsap.utils.clamp(
          -18,
          18,
          drag.velX * 0.55 + (drag.active ? 0 : Math.sin(timeSec * 1.4) * 4)
        );
        wrap.style.transform = `translate3d(${(pos.x + floatX).toFixed(1)}px, ${(pos.y + floatY).toFixed(1)}px, 0) rotate(${tiltDeg.toFixed(2)}deg)`;
      }

      if (loadedRoot) {
        if (spinBoostRef.current > 0.002) {
          spinBoostRef.current *= 0.9;
        } else {
          spinBoostRef.current = 0;
        }

        loadedRoot.rotation.y =
          (reduced ? 0 : Math.sin(timeSec * 1.1) * 0.34) +
          idleState.x * 0.5 +
          spinBoostRef.current * Math.PI * 2;
        loadedRoot.rotation.x =
          (reduced ? 0 : Math.cos(timeSec * 1.3) * 0.08) +
          scrollVelRef.current * 0.012 +
          drag.velY * 0.012;
        loadedRoot.rotation.z = -drag.velX * 0.014;
      }

      renderer?.render(scene, camera);
    };

    gsap.ticker.add(onTick);

    return () => {
      disposed = true;
      gsap.ticker.remove(onTick);
      if (quoteTimerRef.current) window.clearTimeout(quoteTimerRef.current);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material?.dispose();
          }
        }
      });
      renderer?.dispose();
      if (renderer?.domElement && renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  const triggerNoot = () => {
    spinBoostRef.current = 1;
    voiceToggleRef.current = !voiceToggleRef.current;
    playNootNoot(voiceToggleRef.current ? "pinga" : "pingu");

    const nextQuote =
      FLOAT_QUOTES[Math.floor(Math.random() * FLOAT_QUOTES.length)];
    setActiveQuote(nextQuote);
    if (quoteTimerRef.current) window.clearTimeout(quoteTimerRef.current);
    quoteTimerRef.current = window.setTimeout(() => setActiveQuote(null), 2100);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!posRef.current) return;
    e.preventDefault();
    const pointerId = e.pointerId;
    dragRef.current = {
      active: true,
      pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      originX: posRef.current.x,
      originY: posRef.current.y,
      movedDist: 0,
      velX: 0,
      velY: 0,
    };
    setIsDragging(true);

    const onWinMove = (ev: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag.active || !posRef.current) return;

      const dx = ev.clientX - drag.startClientX;
      const dy = ev.clientY - drag.startClientY;
      drag.movedDist = Math.hypot(dx, dy);

      const size = window.innerWidth < 640 ? 124 : 156;
      const nextX = Math.max(
        12,
        Math.min(window.innerWidth - size - 12, drag.originX + dx)
      );
      const nextY = Math.max(
        16,
        Math.min(window.innerHeight - size - 16, drag.originY + dy)
      );

      drag.velX = nextX - posRef.current.x;
      drag.velY = nextY - posRef.current.y;
      posRef.current = { x: nextX, y: nextY };
    };

    const onWinUp = () => {
      window.removeEventListener("pointermove", onWinMove);
      window.removeEventListener("pointerup", onWinUp);
      window.removeEventListener("pointercancel", onWinUp);

      const drag = dragRef.current;
      if (!drag.active) return;
      const wasTap = drag.movedDist < 7;
      drag.active = false;
      setIsDragging(false);

      if (wasTap) {
        triggerNoot();
      }
    };

    window.addEventListener("pointermove", onWinMove, { passive: true });
    window.addEventListener("pointerup", onWinUp, { passive: true });
    window.addEventListener("pointercancel", onWinUp, { passive: true });
  };

  return (
    <div
      ref={wrapperRef}
      role="button"
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      aria-label="Floating 3D Pingu, drag to move or tap for noot noot sound"
      onPointerDown={handlePointerDown}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          triggerNoot();
        }
      }}
      style={{
        touchAction: "none",
      }}
      className={`fixed left-0 top-0 z-30 h-[124px] w-[124px] sm:h-[156px] sm:w-[156px] select-none transition-opacity duration-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B5C0] rounded-full ${
        visible
          ? "opacity-100 pointer-events-auto"
          : "opacity-0 pointer-events-none"
      } ${isDragging ? "cursor-grabbing scale-105" : "cursor-grab"}`}
    >
      {/* Subtle warm moonlight aura behind floating Pingu so dark head pops on #131011 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 rounded-full bg-[radial-gradient(circle,rgba(247,215,220,0.28)_0%,rgba(247,215,220,0.08)_55%,transparent_75%)]"
      />

      {/* Pop-up Noot Noot Speech Bubble on tap */}
      {activeQuote ? (
        <div className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#FBF6EE] px-3.5 py-1 font-serif italic text-[0.9rem] text-[#2B241E] shadow-[0_8px_22px_rgba(0,0,0,0.45)] border border-[#E5D7C0]">
          {activeQuote}
        </div>
      ) : null}

      <div ref={canvasHostRef} className="relative h-full w-full" />
    </div>
  );
}
