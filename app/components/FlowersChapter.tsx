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
          className="inline-flex items-center gap-2 rounded-full border border-[#DDD1BE] bg-[#FFFDF8] px-4 py-2 text-[13px] font-medium text-[#4A4036] transition-colors hover:bg-[#F1E8D7] cursor-pointer"
        >
          <ArrowLeftIcon className="w-3.5 h-3.5" />
          <span>Back to gifts</span>
        </button>
        <span className="text-[13px] font-medium text-[#6B5E51]">
          Bouquet · {GIFT_CONFIG.year}
        </span>
      </div>

      {/* Header */}
      <header className="text-center max-w-[540px] mx-auto mb-10">
        <h1 className="font-serif text-[clamp(2.5rem,5.4vw,3.5rem)] font-normal leading-[1.06] tracking-[-0.02em] text-[#2B241E]">
          {flowers.title}
        </h1>
        <p className="mt-2.5 text-[15px] leading-relaxed text-[#5C5044]">
          {flowers.subtitle}
        </p>
      </header>

      {/* Clean Symmetrical 3-Column Composition */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px_1fr] gap-6 lg:gap-9 items-center">
        {/* Left 3 cohesive warm stationery notes */}
        <div className="space-y-4 order-2 lg:order-1">
          {leftNotes.map((note, idx) => (
            <div
              key={idx}
              className="rounded-[14px] bg-[#FFFDF8] px-5 py-4 border border-[#E7DAC6] shadow-[0_8px_22px_rgba(78,56,42,0.06)] transition-transform duration-300 hover:-translate-y-0.5"
            >
              <p className="font-serif text-[1.08rem] leading-relaxed text-[#382F27]">
                “{note}”
              </p>
            </div>
          ))}
        </div>

        {/* Center Arched Deep Plum Bouquet */}
        <div className="order-1 lg:order-2 flex justify-center">
          <div className="w-full max-w-[300px] overflow-hidden rounded-t-[150px] rounded-b-[24px] bg-[#311D28] px-5 pt-7 pb-6 text-center shadow-[0_24px_56px_rgba(49,29,40,0.26)] ring-1 ring-[#F4D9E0]/20">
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
            <p className="mt-2.5 font-serif text-[1.42rem] text-[#FAF0F2]">
              Flowers for Helena
            </p>
            <div className="mt-1.5 inline-flex items-center gap-1.5 text-[12px] text-[#F3D5DE]">
              <HeartIcon className="w-3.5 h-3.5 text-[#F2B5C0]" />
              <span>Blooming all through {GIFT_CONFIG.year}</span>
            </div>
          </div>
        </div>

        {/* Right 3 cohesive warm stationery notes */}
        <div className="space-y-4 order-3">
          {rightNotes.map((note, idx) => (
            <div
              key={idx}
              className="rounded-[14px] bg-[#FFFDF8] px-5 py-4 border border-[#E7DAC6] shadow-[0_8px_22px_rgba(78,56,42,0.06)] transition-transform duration-300 hover:-translate-y-0.5"
            >
              <p className="font-serif text-[1.08rem] leading-relaxed text-[#382F27]">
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
