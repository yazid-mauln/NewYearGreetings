"use client";

import Image from "next/image";
import { GIFT_CONFIG } from "../data/gift-config";
import { assetPath } from "../lib/asset-path";
import { ArrowLeftIcon, HeartIcon } from "./icons";
import { InteractiveButton } from "./InteractiveButton";

interface FlowersChapterProps {
  onBack: () => void;
}

export function FlowersChapter({ onBack }: FlowersChapterProps) {
  const { flowers } = GIFT_CONFIG;
  const leftNotes = flowers.notes.slice(0, 3);
  const rightNotes = flowers.notes.slice(3, 6);

  return (
    <div className="animate-gentle-reveal w-full">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-4 mb-8">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-full border border-[#E5C7CE] bg-[#FFF9F6] px-4 py-2 text-[13px] font-medium text-[#5A2D39] transition-colors hover:bg-[#F8E4E9] cursor-pointer"
        >
          <ArrowLeftIcon className="w-3.5 h-3.5" />
          <span>Back to gifts</span>
        </button>
        <span className="font-script text-[1.25rem] text-[#8F4356]">
          Bouquet · {GIFT_CONFIG.year}
        </span>
      </div>

      {/* Header */}
      <header className="text-center max-w-[560px] mx-auto mb-10">
        <p className="font-script text-[1.5rem] leading-none text-[#9B4257]">
          Every petal carries a wish for you
        </p>
        <h1 className="mt-2 font-serif text-[clamp(2.55rem,5.4vw,3.6rem)] font-normal leading-[1.06] tracking-[-0.02em] text-[#351F26]">
          {flowers.title}
        </h1>
        <p className="mt-2.5 text-[15px] leading-relaxed text-[#6B5058]">
          {flowers.subtitle}
        </p>
      </header>

      {/* Romantic 3-Column Composition: Hand-Pinned Rose Slips + Velvet Wine Arched Bouquet */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_310px_1fr] gap-6 lg:gap-9 items-center">
        {/* Left 3 warm rosewater love slips */}
        <div className="space-y-4 order-2 lg:order-1">
          {leftNotes.map((note, idx) => (
            <div
              key={idx}
              className={`relative rounded-[16px] px-5 py-4 border shadow-[0_10px_24px_rgba(126,52,70,0.08)] transition-transform duration-300 hover:-translate-y-0.5 hover:rotate-0 ${
                idx % 2 === 0
                  ? "bg-[#FDF0F3] border-[#EFCBD4] lg:-rotate-[0.8deg]"
                  : "bg-[#FFF9F4] border-[#EED8D4] lg:rotate-[0.7deg]"
              }`}
            >
              <HeartIcon className="w-3 h-3 text-[#C85A73] mb-1.5" />
              <p className="font-serif text-[1.1rem] leading-relaxed text-[#3E242C]">
                “{note}”
              </p>
            </div>
          ))}
        </div>

        {/* Center Arched Velvet Wine Bouquet with delicate champagne inner frame */}
        <div className="order-1 lg:order-2 flex justify-center">
          <div className="relative w-full max-w-[310px] overflow-hidden rounded-t-[155px] rounded-b-[26px] bg-gradient-to-b from-[#3F1A2A] to-[#2B111C] p-3 text-center shadow-[0_26px_60px_rgba(63,26,42,0.3)] ring-1 ring-[#F5CED8]/35">
            <div className="rounded-t-[146px] rounded-b-[20px] border border-[#EBC5CE]/30 px-4 pt-6 pb-5">
              <div className="relative mx-auto w-full aspect-[3/4] transition-transform duration-500 hover:scale-[1.04]">
                <Image
                  src={assetPath("/images/bouquet.jpg")}
                  alt="Watercolor flower bouquet for Helena"
                  fill
                  loading="eager"
                  sizes="280px"
                  className="object-contain"
                />
              </div>
              <p className="mt-2.5 font-serif italic text-[1.48rem] text-[#FFF1F4]">
                Flowers for Helena
              </p>
              <div className="mt-1.5 inline-flex items-center gap-1.5 text-[12px] text-[#F5D2DC]">
                <HeartIcon className="w-3.5 h-3.5 text-[#F2A5B7]" />
                <span>Blooming all through {GIFT_CONFIG.year}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right 3 warm rosewater love slips */}
        <div className="space-y-4 order-3">
          {rightNotes.map((note, idx) => (
            <div
              key={idx}
              className={`relative rounded-[16px] px-5 py-4 border shadow-[0_10px_24px_rgba(126,52,70,0.08)] transition-transform duration-300 hover:-translate-y-0.5 hover:rotate-0 ${
                idx % 2 === 1
                  ? "bg-[#FDF0F3] border-[#EFCBD4] lg:rotate-[0.8deg]"
                  : "bg-[#FFF9F4] border-[#EED8D4] lg:-rotate-[0.7deg]"
              }`}
            >
              <HeartIcon className="w-3 h-3 text-[#C85A73] mb-1.5" />
              <p className="font-serif text-[1.1rem] leading-relaxed text-[#3E242C]">
                “{note}”
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Action */}
      <div className="mt-12 flex justify-center">
        <InteractiveButton variant="forest" onClick={onBack}>
          <ArrowLeftIcon className="w-3.5 h-3.5" />
          <span>Back to Other Gifts</span>
        </InteractiveButton>
      </div>
    </div>
  );
}
