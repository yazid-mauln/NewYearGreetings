"use client";

import Image from "next/image";
import { GIFT_CONFIG } from "../data/gift-config";
import { assetPath } from "../lib/asset-path";
import { HeartIcon } from "./icons";

interface EnvelopeStageProps {
  phase: "idle" | "flap-open" | "fading";
  onOpen: () => void;
}

export function EnvelopeStage({ phase, onOpen }: EnvelopeStageProps) {
  const isFlapOpen = phase === "flap-open" || phase === "fading";
  const isFading = phase === "fading";

  return (
    <section
      aria-label="New Year greeting envelope for Helena"
      className={`fixed inset-0 z-20 flex flex-col items-center justify-center bg-[#FAF0EB] paper-grain px-6 overflow-hidden transition-opacity duration-500 ${
        isFading ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* Warm candlelit rosewater radial ambiance */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(248,205,216,0.46),transparent_56%),radial-gradient(circle_at_14%_16%,rgba(244,195,208,0.34),transparent_42%),radial-gradient(circle_at_86%_84%,rgba(246,210,196,0.38),transparent_44%)]"
      />

      {/* Soft watercolor floral corner accents framing the love letter */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -left-10 -top-10 h-48 w-48 sm:h-64 sm:w-64 opacity-45 transition-opacity duration-500 ${
          isFlapOpen ? "opacity-0" : "opacity-45"
        }`}
      >
        <Image
          src={assetPath("/images/flowers/flower-1.png")}
          alt=""
          fill
          sizes="256px"
          className="object-contain -rotate-12"
        />
      </div>
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -right-10 -bottom-10 h-48 w-48 sm:h-64 sm:w-64 opacity-45 transition-opacity duration-500 ${
          isFlapOpen ? "opacity-0" : "opacity-45"
        }`}
      >
        <Image
          src={assetPath("/images/flowers/flower-2.png")}
          alt=""
          fill
          sizes="256px"
          className="object-contain rotate-12"
        />
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center text-center">
        <p
          className={`mb-2 font-script text-[1.45rem] sm:text-[1.6rem] text-[#9A4256] transition-opacity duration-300 ${
            isFlapOpen ? "opacity-0" : "opacity-100"
          }`}
        >
          A little love letter, sealed for you
        </p>

        <h1
          className={`mb-5 font-serif text-[clamp(1.85rem,4vw,2.65rem)] font-normal tracking-[-0.02em] text-[#351F26] transition-opacity duration-300 ${
            isFlapOpen ? "opacity-0" : "opacity-100"
          }`}
        >
          {GIFT_CONFIG.envelope.heading}
        </h1>

        <button
          type="button"
          onClick={onOpen}
          disabled={phase !== "idle"}
          aria-label={`Open envelope for ${GIFT_CONFIG.recipientName}`}
          className="group relative flex flex-col items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B86A75] focus-visible:ring-offset-8 focus-visible:ring-offset-[#F2EFE3] rounded-2xl cursor-pointer"
        >
          <div
            className={`relative w-[290px] sm:w-[345px] md:w-[380px] aspect-[4/3] transition-transform duration-500 ease-out ${
              phase === "idle"
                ? "animate-envelope-float group-hover:scale-[1.04] group-hover:-translate-y-1.5 group-active:scale-[0.97]"
                : "scale-[1.04]"
            }`}
            style={{ perspective: "900px" }}
          >
            {/* Peeking handwritten botanical letter card rising out of the envelope when tapped */}
            <div
              aria-hidden="true"
              className={`absolute left-1/2 -translate-x-1/2 w-[56%] rounded-[4px] bg-[#FCF8EC] border border-[#DFD2B8] px-4 py-3 text-center shadow-[0_10px_24px_rgba(88,68,48,0.16)] transition-all duration-500 ease-out ${
                isFlapOpen
                  ? "-top-[6%] opacity-100 -translate-y-3 scale-100"
                  : "top-[24%] opacity-0 translate-y-2 scale-95"
              }`}
              style={{ zIndex: isFlapOpen ? 15 : 5 }}
            >
              <p className="font-serif italic text-[0.78rem] text-[#8E646C]">
                For {GIFT_CONFIG.recipientName}
              </p>
              <p className="mt-0.5 text-[8.5px] tracking-[0.22em] uppercase text-[#756857]">
                Happy New Year {GIFT_CONFIG.year}
              </p>
              <div className="mx-auto mt-1.5 h-[1px] w-10 bg-[#D7C7AE]" />
            </div>

            {/* Opened triangular linen flap flipping upward */}
            <div
              aria-hidden="true"
              className={`absolute left-[22.5%] right-[22.5%] top-[23%] h-[28%] origin-top transition-all duration-500 ease-out pointer-events-none ${
                isFlapOpen ? "opacity-95" : "opacity-0"
              }`}
              style={{
                zIndex: isFlapOpen ? 4 : 12,
                transform: isFlapOpen ? "rotateX(170deg)" : "rotateX(0deg)",
                clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                background:
                  "linear-gradient(180deg, #E8DCC5 0%, #EFE5D1 100%)",
                boxShadow: "0 -4px 14px rgba(84,65,44,0.12)",
              }}
            />

            {/* Main illustrated linen envelope seamlessly masked into #F2EFE3 */}
            <div
              className="relative z-10 w-full h-full"
              style={{
                WebkitMaskImage:
                  "radial-gradient(ellipse 62% 58% at 50% 50%, black 52%, transparent 92%)",
                maskImage:
                  "radial-gradient(ellipse 62% 58% at 50% 50%, black 52%, transparent 92%)",
              }}
            >
              <Image
                src={assetPath("/images/envelope.jpg")}
                alt="Illustrated linen envelope with wildflowers and lavender wax seal"
                fill
                loading="eager"
                fetchPriority="high"
                sizes="(max-width: 640px) 290px, (max-width: 768px) 345px, 380px"
                className="object-contain select-none pointer-events-none"
              />
            </div>
          </div>

          <span
            className={`mt-6 inline-flex items-center gap-2.5 rounded-full bg-[#6B2737] px-7 py-2.5 font-serif text-[1.2rem] sm:text-[1.28rem] tracking-wide text-[#FFF9F6] shadow-[0_12px_28px_rgba(107,39,55,0.26)] transition-all duration-300 ${
              isFlapOpen
                ? "opacity-0 translate-y-2"
                : "group-hover:bg-[#4E1A27] group-hover:-translate-y-0.5 group-hover:shadow-[0_16px_34px_rgba(107,39,55,0.34)]"
            }`}
          >
            <HeartIcon className="w-4 h-4 text-[#F7C5D0]" />
            <span>{GIFT_CONFIG.envelope.prompt}</span>
          </span>
        </button>

        {GIFT_CONFIG.envelope.whisper ? (
          <p
            className={`mt-3 text-[13px] text-[#6B6054] transition-opacity duration-300 ${
              isFlapOpen ? "opacity-0" : "opacity-100"
            }`}
          >
            {GIFT_CONFIG.envelope.whisper}
          </p>
        ) : null}
      </div>
    </section>
  );
}
