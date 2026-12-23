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
            className="inline-flex items-center gap-2 rounded-full border border-[#DDD1BE] bg-[#FFFDF8] px-4 py-2 text-[13px] font-medium text-[#4A4036] transition-colors hover:bg-[#F1E8D7] cursor-pointer"
          >
            <ArrowLeftIcon className="w-3.5 h-3.5" />
            <span>Back to gifts</span>
          </button>
          <span className="text-[13px] font-medium text-[#6B5E51]">
            Wishes · {GIFT_CONFIG.year}
          </span>
        </div>

        <p className="text-[14px] font-medium text-[#7B4350]">
          {closing.yearBadge}
        </p>

        <h1 className="mt-3 max-w-[18ch] font-serif text-[clamp(2.25rem,5vw,3.3rem)] font-normal leading-[1.1] tracking-[-0.015em] text-[#2D2620] text-balance">
          {closing.headline}
        </h1>

        {/* Petite framed bouquet keepsake */}
        <div className="relative mt-7 w-[184px] aspect-[3/4] overflow-hidden rounded-t-[92px] rounded-b-[20px] bg-[#311D28] p-2.5 shadow-[0_20px_44px_rgba(49,29,40,0.22)]">
          <Image
            src={assetPath("/images/bouquet.jpg")}
            alt="New Year watercolor bouquet for Helena"
            fill
            sizes="184px"
            className="object-contain p-1.5"
          />
        </div>

        <p className="mt-7 max-w-[50ch] text-[16px] leading-[1.72] text-[#453C33]">
          {closing.message}
        </p>

        {/* Three gentle wishes for 2027 */}
        <div className="mt-8 w-full max-w-[520px] rounded-[20px] bg-[#FAF2D6] px-7 py-6 text-left border border-[#E5D9B5]">
          <p className="text-[13px] font-medium text-[#6E6049]">
            Small wishes for {GIFT_CONFIG.year}
          </p>
          <ul className="mt-4 space-y-3">
            {closing.wishes.map((wish, index) => (
              <li
                key={index}
                className="flex items-start gap-3 font-serif text-[1.1rem] leading-snug text-[#352D25]"
              >
                <HeartIcon className="w-3.5 h-3.5 mt-1.5 shrink-0 text-[#B86A75]" />
                <span>{wish}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 pt-4 border-t border-[#E5D7B0] font-serif italic text-[1.06rem] text-[#574B3E] text-right">
            {GIFT_CONFIG.senderName}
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
