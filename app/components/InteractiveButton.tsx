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
      ? "bg-[#6B2737] text-[#FFF9F6] border border-[#6B2737] shadow-[0_10px_24px_rgba(107,39,55,0.22)] hover:text-[#FFFDFB]"
      : variant === "blush"
        ? "bg-[#F8DCE2] text-[#5B2030] border border-[#E7BDC6] shadow-[0_10px_24px_rgba(148,66,88,0.18)] hover:text-[#FFF9F6]"
        : "bg-[#FFF9F6]/92 text-[#492530] border border-[#E4C5CC] shadow-[0_6px_18px_rgba(116,52,68,0.08)] hover:text-[#FFF9F6]";

  const fillColor =
    variant === "forest"
      ? "bg-[#4A1724]"
      : variant === "blush"
        ? "bg-[#8F354B]"
        : "bg-[#6B2737]";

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
      className={`interactive-fill-btn relative isolate overflow-hidden inline-flex items-center justify-center gap-2 rounded-full px-6 py-2.5 text-[13.5px] font-medium tracking-[0.02em] transition-[color,transform,box-shadow] duration-300 active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A84D63] focus-visible:ring-offset-2 cursor-pointer ${variantClasses} ${className}`}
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
