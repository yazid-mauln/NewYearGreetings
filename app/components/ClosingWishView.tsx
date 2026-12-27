"use client";

import Image from "next/image";
import { GIFT_CONFIG } from "../data/gift-config";
import { assetPath } from "../lib/asset-path";
import { ArrowLeftIcon, HeartIcon, ReplayIcon } from "./icons";
import { InteractiveButton } from "./InteractiveButton";

interface ClosingWishViewProps {
  onBackToHub: () => void;
  onReplayEnvelope: () => void;
}

const FLOATING_PETALS = [
  { left: "8%", delay: "0s", dur: "11s", driftX: "24px", rot: "160deg", size: 12 },
  { left: "22%", delay: "2.4s", dur: "13s", driftX: "-20px", rot: "-140deg", size: 10 },
  { left: "39%", delay: "1.1s", dur: "10.5s", driftX: "30px", rot: "190deg", size: 13 },
  { left: "61%", delay: "3.2s", dur: "12.5s", driftX: "-26px", rot: "-170deg", size: 11 },
  { left: "78%", delay: "0.8s", dur: "11.5s", driftX: "18px", rot: "145deg", size: 12 },
  { left: "91%", delay: "4s", dur: "13.5s", driftX: "-16px", rot: "-155deg", size: 10 },
];

export function ClosingWishView({
  onBackToHub,
  onReplayEnvelope,
}: ClosingWishViewProps) {
  const { closing } = GIFT_CONFIG;

  return (
    <div className="relative animate-gentle-reveal">
      {/* Gentle drifting rose petals */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
      >
        {FLOATING_PETALS.map((petal, idx) => (
          <span
            key={idx}
            className="animate-petal-drift absolute top-0 rounded-tl-full rounded-br-full bg-[#E8A7B4]/55"
            style={
              {
                left: petal.left,
                width: `${petal.size}px`,
                height: `${petal.size * 1.45}px`,
                animationDelay: petal.delay,
                "--drift-dur": petal.dur,
                "--drift-x": petal.driftX,
                "--drift-rot": petal.rot,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      <div className="flex flex-col items-center text-center pt-2 pb-4 w-full">
        <div className="w-full flex items-center justify-between gap-4 mb-8">
          <button
            type="button"
            onClick={onBackToHub}
            className="inline-flex items-center gap-2 rounded-full border border-[#E5C7CE] bg-[#FFF9F6] px-4 py-2 text-[13px] font-medium text-[#5A2D39] transition-colors hover:bg-[#F8E4E9] cursor-pointer"
          >
            <ArrowLeftIcon className="w-3.5 h-3.5" />
            <span>Back to gifts</span>
          </button>
          <span className="font-script text-[1.25rem] text-[#8F4356]">
            Wishes · {GIFT_CONFIG.year}
          </span>
        </div>

        <p className="font-script text-[1.6rem] leading-none text-[#9B4257]">
          {closing.yearBadge}
        </p>

        <h1 className="mt-3 max-w-[18ch] font-serif italic text-[clamp(2.35rem,5.2vw,3.45rem)] font-normal leading-[1.1] tracking-[-0.015em] text-[#351F26] text-balance">
          {closing.headline}
        </h1>

        {/* Velvet wine arched bouquet keepsake with champagne inner hairline */}
        <div className="relative mt-7 w-[196px] overflow-hidden rounded-t-[98px] rounded-b-[22px] bg-gradient-to-b from-[#3F1A2A] to-[#2B111C] p-2.5 shadow-[0_22px_50px_rgba(63,26,42,0.26)] ring-1 ring-[#F5CED8]/35">
          <div className="relative w-full aspect-[3/4] overflow-hidden rounded-t-[90px] rounded-b-[16px] border border-[#EBC5CE]/30">
            <Image
              src={assetPath("/images/bouquet.jpg")}
              alt="New Year watercolor bouquet for Helena"
              fill
              sizes="196px"
              className="object-contain p-2"
            />
          </div>
        </div>

        <p className="mt-7 max-w-[50ch] font-serif text-[1.16rem] leading-[1.76] text-[#4C2F38]">
          {closing.message}
        </p>

        {/* Three gentle wishes for 2027 on warm rosewater stationery */}
        <div className="mt-8 w-full max-w-[530px] rounded-[22px] bg-gradient-to-b from-[#FDF1F0] to-[#FFF8F2] px-7 py-6 text-left border border-[#EED2D8] shadow-[0_16px_40px_rgba(126,52,70,0.09)]">
          <p className="font-script text-[1.35rem] text-[#9A475C]">
            Small wishes for {GIFT_CONFIG.year}
          </p>
          <ul className="mt-4 space-y-3.5">
            {closing.wishes.map((wish, index) => (
              <li
                key={index}
                className="flex items-start gap-3 font-serif text-[1.12rem] leading-snug text-[#3D242C]"
              >
                <HeartIcon className="w-3.5 h-3.5 mt-1.5 shrink-0 text-[#C85A73]" />
                <span>{wish}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 pt-4 border-t border-[#ECD2D6] font-script text-[1.6rem] leading-none text-[#6B2737] text-right">
            {GIFT_CONFIG.senderName} ♥
          </p>
        </div>

        {/* Actions */}
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
          <InteractiveButton variant="forest" onClick={onBackToHub}>
            {closing.backToHubLabel}
          </InteractiveButton>
          <InteractiveButton variant="outline" onClick={onReplayEnvelope}>
            <ReplayIcon className="w-3.5 h-3.5" />
            <span>{closing.replayEnvelopeLabel}</span>
          </InteractiveButton>
        </div>
      </div>
    </div>
  );
}
