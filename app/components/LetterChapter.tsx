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
          className="inline-flex items-center gap-2 rounded-full border border-[#DDD1BE] bg-[#FFFDF8] px-4 py-2 text-[13px] font-medium text-[#4A4036] transition-colors hover:bg-[#F1E8D7] cursor-pointer"
        >
          <ArrowLeftIcon className="w-3.5 h-3.5" />
          <span>Back to gifts</span>
        </button>
        <span className="text-[13px] font-medium text-[#6B5E51]">
          Letter · {GIFT_CONFIG.year}
        </span>
      </div>

      {/* Balanced 2-Column Editorial Letter + Polaroid Rail */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_0.75fr] gap-8 lg:gap-12 items-start">
        {/* Postage-Stamp Paper Letter */}
        <article className="postage-stamp-paper rounded-[12px] px-7 sm:px-11 py-8 sm:py-11">
          <div className="flex items-center justify-between border-b border-[#E3D5B2] pb-4">
            <span className="text-[13px] font-medium text-[#6E604C]">
              New Year Letter · {GIFT_CONFIG.year}
            </span>
            <HeartIcon className="w-4 h-4 text-[#C26E7C]" />
          </div>

          <h1 className="mt-6 font-serif text-[clamp(1.85rem,3.6vw,2.35rem)] font-normal leading-tight text-[#2E261F]">
            {letter.greeting}
          </h1>

          <div className="mt-5 space-y-5 font-serif text-[1.16rem] leading-[1.74] text-[#352C24] max-w-[60ch]">
            {letter.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          <div className="mt-9 flex items-end justify-between gap-4 pt-5 border-t border-[#E6DAC0]">
            <div>
              <p className="font-serif italic text-[1.08rem] text-[#5B4E41]">
                {letter.closing}
              </p>
              <p className="mt-1 font-serif text-[1.28rem] font-medium text-[#24422C]">
                {letter.signature}
              </p>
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

        {/* Cleanly Spaced Tilted Polaroid Memories (readable full-width on phone, 3-up tablet, vertical rail desktop) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-5 lg:gap-6">
          {[memories[1], memories[5], memories[6]].filter(Boolean).map((photo, idx) => {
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
