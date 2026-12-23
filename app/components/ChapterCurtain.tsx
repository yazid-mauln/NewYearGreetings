"use client";

import { gsap } from "gsap";
import { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { EASE, getLastPointer, prefersReducedMotion } from "../lib/motion-engine";

export interface ChapterCurtainHandle {
  transitionTo: (label: string, onCommit: () => void) => void;
}

export const ChapterCurtain = forwardRef<ChapterCurtainHandle>(
  function ChapterCurtain(_, ref) {
    const rootRef = useRef<HTMLDivElement | null>(null);
    const panelRef = useRef<HTMLDivElement | null>(null);
    const labelRef = useRef<HTMLDivElement | null>(null);
    const busyRef = useRef(false);
    const [curtainLabel, setCurtainLabel] = useState("");

    useImperativeHandle(ref, () => ({
      transitionTo(label: string, onCommit: () => void) {
        if (busyRef.current) {
          onCommit();
          return;
        }

        if (prefersReducedMotion() || !rootRef.current || !panelRef.current) {
          onCommit();
          return;
        }

        busyRef.current = true;
        setCurtainLabel(label);

        const { x, y } = getLastPointer();
        const root = rootRef.current;
        const panel = panelRef.current;
        const text = labelRef.current;

        const tl = gsap.timeline({
          onComplete: () => {
            busyRef.current = false;
          },
        });

        tl.set(root, { autoAlpha: 1, pointerEvents: "auto" })
          .fromTo(
            panel,
            { clipPath: `circle(0% at ${x}px ${y}px)` },
            {
              clipPath: `circle(155% at ${x}px ${y}px)`,
              duration: 0.52,
              ease: EASE.inOut,
            }
          )
          .fromTo(
            text,
            { autoAlpha: 0, y: 12 },
            { autoAlpha: 1, y: 0, duration: 0.28, ease: EASE.out },
            "-=0.2"
          )
          .add(() => {
            onCommit();
          })
          .to(text, {
            autoAlpha: 0,
            y: -10,
            duration: 0.22,
            ease: EASE.soft,
            delay: 0.08,
          })
          .to(
            panel,
            {
              clipPath: "circle(0% at 50% 50%)",
              duration: 0.56,
              ease: EASE.inOut,
            },
            "-=0.06"
          )
          .set(root, { autoAlpha: 0, pointerEvents: "none" });
      },
    }));

    return (
      <div
        ref={rootRef}
        aria-hidden="true"
        className="fixed inset-0 z-50 invisible opacity-0 pointer-events-none"
      >
        <div
          ref={panelRef}
          className="absolute inset-0 flex items-center justify-center bg-[#2E1C28]"
        >
          <div
            ref={labelRef}
            className="text-center px-6 opacity-0 select-none"
          >
            <p className="text-[10.5px] tracking-[0.28em] uppercase text-[#DFBFC9]/75">
              HELENA · 2027
            </p>
            <p className="mt-2 font-serif italic text-[clamp(1.7rem,4vw,2.6rem)] text-[#FBF6EE]">
              {curtainLabel}
            </p>
          </div>
        </div>
      </div>
    );
  }
);
