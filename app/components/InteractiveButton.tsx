"use client";

import { gsap } from "gsap";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { useRef } from "react";
import { EASE, isTouchDevice, prefersReducedMotion } from "../lib/motion-engine";

interface InteractiveButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "forest" | "outline" | "blush";
  children: ReactNode;
}

export function InteractiveButton({
  variant = "forest",
  className = "",
  children,
  onClick,
  ...rest
}: InteractiveButtonProps) {
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const fillRef = useRef<HTMLSpanElement | null>(null);
  const closedRef = useRef(true);

  const getOrigin = (e: React.PointerEvent<HTMLButtonElement>) => {
    const rect = btnRef.current?.getBoundingClientRect();
    if (!rect) return "50% 50%";
    return `${Math.round(e.clientX - rect.left)}px ${Math.round(e.clientY - rect.top)}px`;
  };

  const openFill = (origin: string) => {
    const fill = fillRef.current;
    if (!fill || isTouchDevice() || prefersReducedMotion()) return;
    if (closedRef.current) {
      gsap.set(fill, { clipPath: `circle(0% at ${origin})` });
    }
    closedRef.current = false;
    gsap.to(fill, {
      clipPath: `circle(160% at ${origin})`,
      duration: 0.52,
      ease: EASE.soft,
      overwrite: true,
    });
  };

  const closeFill = (origin: string) => {
    const fill = fillRef.current;
    if (!fill || isTouchDevice() || prefersReducedMotion()) return;
    gsap.to(fill, {
      clipPath: `circle(0% at ${origin})`,
      duration: 0.44,
      ease: EASE.soft,
      overwrite: true,
      onComplete: () => {
        closedRef.current = true;
      },
    });
  };

  const variantClasses =
    variant === "forest"
      ? "bg-[#24422C] text-[#FBF6EE] border border-[#24422C] hover:text-[#FFFDF8]"
      : variant === "blush"
        ? "bg-[#F7D7DC] text-[#4B232C] border border-[#E5B7C0] hover:text-[#FFFDF8]"
        : "bg-[#FFFDF8]/90 text-[#2B241E] border border-[#CFC0AA] hover:text-[#FBF6EE]";

  const fillColor =
    variant === "forest"
      ? "bg-[#2E1C28]"
      : variant === "blush"
        ? "bg-[#9E495A]"
        : "bg-[#24422C]";

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={onClick}
      onPointerEnter={(e) => openFill(getOrigin(e))}
      onPointerLeave={(e) => closeFill(getOrigin(e))}
      onFocus={() => {
        if (btnRef.current?.matches(":focus-visible")) openFill("50% 50%");
      }}
      onBlur={() => closeFill("50% 50%")}
      className={`interactive-fill-btn relative isolate overflow-hidden inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[11.5px] font-medium tracking-[0.16em] uppercase transition-[color,transform,box-shadow] duration-300 active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B86A75] focus-visible:ring-offset-2 cursor-pointer ${variantClasses} ${className}`}
      {...rest}
    >
      <span
        ref={fillRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 -z-10 ${fillColor}`}
        style={{ clipPath: "circle(0% at 50% 50%)" }}
      />
      <span className="relative z-10 inline-flex items-center gap-2">
        {children}
      </span>
    </button>
  );
}
