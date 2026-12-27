"use client";

import Image from "next/image";
import { GIFT_CONFIG } from "../data/gift-config";
import { assetPath } from "../lib/asset-path";
import { ArrowLeftIcon, HeartIcon } from "./icons";
import { InteractiveButton } from "./InteractiveButton";

interface LetterChapterProps {
  onBack: () => void;
}

export function LetterChapter({ onBack }: LetterChapterProps) {
  const { letter, memories } = GIFT_CONFIG;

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
          Love Letter · {GIFT_CONFIG.year}
        </span>
      </div>

      {/* Balanced 2-Column Romantic Love Letter + Polaroid Rail */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_0.75fr] gap-8 lg:gap-12 items-start">
        {/* Candlelit Rose-Ivory Love Letter Stationery */}
        <article className="postage-stamp-paper rounded-[18px] px-8 sm:px-12 py-9 sm:py-12">
          <div className="flex items-center justify-between border-b border-[#EED2D8] pb-4">
            <span className="font-script text-[1.25rem] text-[#9A475C]">
              New Year Love Letter · {GIFT_CONFIG.year}
            </span>
            <HeartIcon className="w-4 h-4 text-[#C64D68]" />
          </div>

          <h1 className="mt-6 font-serif italic text-[clamp(1.95rem,3.8vw,2.55rem)] font-normal leading-tight text-[#3A1E28]">
            {letter.greeting}
          </h1>

          <div className="mt-5 space-y-5 font-serif text-[1.18rem] leading-[1.78] text-[#422A32] max-w-[60ch]">
            {letter.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          <div className="mt-9 flex items-end justify-between gap-4 pt-6 border-t border-[#EED2D8]">
            <div className="flex items-center gap-4">
              {/* Miniature crimson wax heart seal beside the signature */}
              <div
                aria-hidden="true"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#C94B64_0%,#8F243B_62%,#5F1526_100%)] shadow-[0_6px_16px_rgba(107,32,50,0.3)] ring-2 ring-[#E8B2BF]"
              >
                <HeartIcon className="w-4 h-4 text-[#FFE1E7]" />
              </div>
              <div>
                <p className="font-serif italic text-[1.08rem] text-[#7A515C]">
                  {letter.closing}
                </p>
                <p className="mt-0.5 font-script text-[1.7rem] leading-none text-[#6B2737]">
                  {letter.signature}
                </p>
              </div>
            </div>

            <div className="relative h-16 w-16 shrink-0 opacity-95">
              <Image
                src={assetPath("/images/flowers/flower-1.png")}
                alt=""
                fill
                sizes="64px"
                className="object-contain"
              />
            </div>
          </div>
        </article>

        {/* Cleanly Spaced Tilted Polaroid Memories (3 unique photos: memory-2, memory-3, memory-4) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-5 lg:gap-6">
          {[memories[1], memories[2], memories[3]].filter(Boolean).map((photo, idx) => {
            const tilts = ["lg:-rotate-2", "lg:rotate-2", "lg:-rotate-1"];
            return (
              <figure
                key={photo.id}
                className={`relative rounded-[4px] bg-white p-2.5 pb-6 shadow-[0_12px_28px_rgba(68,51,38,0.12)] border border-[#ECE4D6] transition-transform duration-300 hover:rotate-0 hover:scale-[1.02] ${tilts[idx % tilts.length]}`}
              >
                <span
                  aria-hidden="true"
                  className="washi-tape absolute -top-2.5 left-1/2 -translate-x-1/2 h-4 w-14 rounded-[1px]"
                />
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F2ECE1]">
                  <Image
                    src={photo.src}
                    alt={photo.caption}
                    fill
                    sizes="(max-width: 640px) 88vw, (max-width: 1024px) 30vw, 260px"
                    className="object-cover object-[50%_22%]"
                  />
                </div>
                <figcaption className="mt-2.5 text-center font-serif text-[0.94rem] text-[#53473C]">
                  {photo.caption}
                </figcaption>
              </figure>
            );
          })}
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
