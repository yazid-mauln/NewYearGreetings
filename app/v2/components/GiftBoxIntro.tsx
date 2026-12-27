"use client";

import Image from "next/image";
import { GIFT_CONFIG } from "../../data/gift-config";
import { assetPath } from "../../lib/asset-path";

interface GiftBoxIntroProps {
  opening: boolean;
  onOpen: () => void;
  onSkip: () => void;
}

export function GiftBoxIntro({ opening, onOpen, onSkip }: GiftBoxIntroProps) {
  return (
    <section
      aria-label={`Open New Year gift box for ${GIFT_CONFIG.recipientName}`}
      className="xoxo-intro-stage fixed inset-0 z-40 flex flex-col items-center justify-center px-6 text-center select-none"
    >
      {/* Discreet Top-Right Skip Intro Pill */}
      <div className="fixed right-5 top-5 z-50">
        <button
          type="button"
          onClick={onSkip}
          className="xoxo-glass-pill rounded-full px-4 py-2 text-[13px] font-medium cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          Skip intro
        </button>
      </div>

      {/* Centered Polka-Dot & Crimson Ribbon Gift Box */}
      <button
        type="button"
        onClick={onOpen}
        disabled={opening}
        aria-label={`Open the gift box for ${GIFT_CONFIG.recipientName}`}
        className="group relative flex flex-col items-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-4 focus-visible:ring-offset-[#8B0B1E] rounded-3xl p-4"
      >
        <div
          className={`relative h-[220px] w-[220px] sm:h-[265px] sm:w-[265px] ${
            opening ? "animate-xoxo-gift-open" : "animate-xoxo-gift-float"
          }`}
        >
          <Image
            src={assetPath("/images/v2-stickers/gift-box.png")}
            alt="Cream polka-dot gift box tied with a red satin bow"
            fill
            priority
            sizes="(max-width: 640px) 220px, 265px"
            className="object-contain xoxo-sticker transition-transform duration-300 group-hover:scale-105"
          />
        </div>

        <h1 className="mt-6 font-script text-[clamp(2.4rem,5.5vw,3.35rem)] font-medium leading-none text-[#FFF9F6] drop-shadow-[0_4px_14px_rgba(32,2,6,0.45)]">
          For {GIFT_CONFIG.affectionateName}
        </h1>
        <p className="mt-1.5 font-serif italic text-[1rem] text-[#FBE1E6]/90">
          {GIFT_CONFIG.recipientName} · {GIFT_CONFIG.year}
        </p>

        <span className="mt-3 inline-block text-[13.5px] tracking-wide text-[#F9D5DB]/90 transition-opacity group-hover:text-white">
          {opening ? "Opening your gift..." : "Tap to open your 2027 gift"}
        </span>
      </button>
    </section>
  );
}
