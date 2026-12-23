"use client";

import Image from "next/image";
import { GIFT_CONFIG } from "../data/gift-config";
import { assetPath } from "../lib/asset-path";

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
      className={`fixed inset-0 z-20 flex flex-col items-center justify-center bg-[#F2EFE3] paper-grain px-6 transition-opacity duration-500 ${
        isFading ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <div className="flex flex-col items-center justify-center text-center">
        <h1
          className={`mb-5 font-serif text-[clamp(1.65rem,3.6vw,2.35rem)] font-normal tracking-[-0.02em] text-[#3B3128] transition-opacity duration-300 ${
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
            className={`mt-6 inline-flex items-center gap-2 rounded-full border border-[#DFC7CA] bg-[#FBF6EE]/88 px-6 py-2 font-serif text-[1.22rem] sm:text-[1.32rem] tracking-wide text-[#7E3C49] shadow-sm transition-all duration-300 ${
              isFlapOpen
                ? "opacity-0 translate-y-2"
                : "group-hover:bg-[#2E1C28] group-hover:text-[#FBF6EE] group-hover:border-[#2E1C28] group-hover:-translate-y-0.5"
            }`}
          >
            {GIFT_CONFIG.envelope.prompt}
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
