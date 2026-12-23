"use client";

import Image from "next/image";
import { assetPath } from "../lib/asset-path";

interface BotanicalCassetteProps {
  labelTitle: string;
  sideLabel: string;
  isPlaying: boolean;
  activeTrackNumber?: string;
}

function CassetteReel({ isPlaying }: { isPlaying: boolean }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className="w-full h-full animate-reel-spin"
      style={{
        animationPlayState: isPlaying ? "running" : "paused",
      }}
      aria-hidden="true"
    >
      {/* Translucent dark spool rim */}
      <circle
        cx="50"
        cy="50"
        r="45"
        fill="rgba(38, 25, 18, 0.45)"
        stroke="rgba(235, 226, 210, 0.25)"
        strokeWidth="2.5"
      />
      {/* Vintage ivory-white toothed cassette hub */}
      <circle
        cx="50"
        cy="50"
        r="31"
        fill="#EFE9DC"
        stroke="#B8AF9E"
        strokeWidth="2.5"
      />
      {/* Six radial teeth */}
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <g key={angle} transform={`rotate(${angle} 50 50)`}>
          <rect
            x="45.5"
            y="18"
            width="9"
            height="13"
            rx="2"
            fill="#6C6254"
          />
        </g>
      ))}
      {/* Inner spindle hole */}
      <circle
        cx="50"
        cy="50"
        r="15"
        fill="#3B2B22"
        stroke="#C7BEAE"
        strokeWidth="2"
      />
      {/* Subtle rotation reference mark */}
      <circle cx="50" cy="30" r="2.2" fill="#8EA282" />
    </svg>
  );
}

export function BotanicalCassette({
  labelTitle,
  sideLabel,
  isPlaying,
  activeTrackNumber,
}: BotanicalCassetteProps) {
  return (
    <div className="relative z-10 w-full max-w-[465px] mx-auto -mt-1 -mb-3 sm:-mt-2 sm:-mb-4 select-none">
      <div
        className="relative w-full aspect-[3/2]"
        style={{
          WebkitMaskImage:
            "radial-gradient(ellipse 48% 49% at 50% 50%, black 66%, transparent 98%)",
          maskImage:
            "radial-gradient(ellipse 48% 49% at 50% 50%, black 66%, transparent 98%)",
        }}
      >
        <Image
          src={assetPath("/images/cassette.jpg")}
          alt="Vintage sage-green botanical cassette tape for Helena"
          fill
          loading="eager"
          sizes="(max-width: 640px) 92vw, 490px"
          className="object-contain pointer-events-none"
        />

        {/* Handwritten title printed onto the blank upper cream cassette label */}
        <div
          className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none"
          style={{ top: "26.5%", width: "44%" }}
        >
          <span className="font-serif italic text-[#4E463C] text-[clamp(0.85rem,2.4vw,1.18rem)] leading-none tracking-wide text-center">
            {labelTitle}
          </span>
          <span className="mt-1.5 block w-28 sm:w-36 h-[1px] bg-[#A79E8D]/45" />
        </div>

        {/* Left spinning tape reel — calibrated to exact measured circular hole (35.82%, 48.08%) */}
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
          style={{
            left: "35.82%",
            top: "48.08%",
            width: "7.37%",
            height: "11.06%",
          }}
        >
          <CassetteReel isPlaying={isPlaying} />
        </div>

        {/* Right spinning tape reel — calibrated to exact measured circular hole (64.02%, 48.08%) */}
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
          style={{
            left: "64.02%",
            top: "48.08%",
            width: "7.37%",
            height: "11.06%",
          }}
        >
          <CassetteReel isPlaying={isPlaying} />
        </div>

        {/* Micro side label cleanly centered between the bottom flowers */}
        <div
          className="absolute left-1/2 -translate-x-1/2 pointer-events-none"
          style={{ top: "59.6%" }}
        >
          <span className="text-[8px] sm:text-[9px] font-medium tracking-[0.22em] uppercase text-[#756C5E]/90 whitespace-nowrap">
            {isPlaying && activeTrackNumber
              ? `PLAYING · TRACK ${activeTrackNumber}`
              : sideLabel}
          </span>
        </div>
      </div>
    </div>
  );
}
