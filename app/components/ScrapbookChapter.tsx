"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { GIFT_CONFIG, type MemoryPhoto } from "../data/gift-config";
import { assetPath } from "../lib/asset-path";
import { prefersReducedMotion } from "../lib/motion-engine";
import {
  playCameraShutter,
  playCassetteClick,
  playPageFlip,
} from "../lib/sound-engine";
import { ArrowLeftIcon, CloseIcon, HeartIcon } from "./icons";
import { InteractiveButton } from "./InteractiveButton";

interface ScrapbookChapterProps {
  onBack?: () => void;
  fullViewport?: boolean;
}

interface FlipState {
  from: number;
  to: number;
  direction: "next" | "prev";
}

const FLIP_DURATION_MS = 820;

const CUTOUT_MADE = [
  { ch: "M", bg: "#E94E77", fg: "#FFFDF9", rot: "-6deg", font: "font-serif font-bold" },
  { ch: "a", bg: "#FAF3E3", fg: "#C62839", rot: "4deg", font: "font-sans font-bold" },
  { ch: "d", bg: "#2B241E", fg: "#FAF3E3", rot: "-4deg", font: "font-serif font-semibold" },
  { ch: "e", bg: "#E76F82", fg: "#FFFDF9", rot: "6deg", font: "font-serif italic font-bold" },
];

const CUTOUT_WITH = [
  { ch: "w", bg: "#6E5239", fg: "#FAF3E3", rot: "-5deg", font: "font-serif font-bold" },
  { ch: "i", bg: "#F4C542", fg: "#2B241E", rot: "5deg", font: "font-sans font-bold" },
  { ch: "t", bg: "#F279A6", fg: "#FFFDF9", rot: "-3deg", font: "font-serif italic font-bold" },
  { ch: "h", bg: "#3B8EA5", fg: "#FFFDF9", rot: "5deg", font: "font-sans font-bold" },
];

const CUTOUT_LOVE = [
  { ch: "L", bg: "#A4243B", fg: "#FFFDF9", rot: "-5deg", font: "font-serif font-bold" },
  { ch: "O", bg: "#F4A3B4", fg: "#6D1B2A", rot: "4deg", font: "font-serif font-bold" },
  { ch: "V", bg: "#2C5E9E", fg: "#FFFDF9", rot: "-6deg", font: "font-sans font-bold" },
  { ch: "E", bg: "#241E1B", fg: "#FFFDF9", rot: "5deg", font: "font-serif font-bold" },
];

const CUTOUT_I_LOVE_YOU = [
  { ch: "I", bg: "#FFFDF8", fg: "#D83462", rot: "-5deg", font: "font-serif font-bold" },
  { ch: "L", bg: "#241E1B", fg: "#FFFDF8", rot: "3deg", font: "font-serif font-bold" },
  { ch: "o", bg: "#FFFDF8", fg: "#6A4B3C", rot: "-4deg", font: "font-serif font-bold" },
  { ch: "v", bg: "#5B9A6E", fg: "#FFFDF8", rot: "5deg", font: "font-sans font-bold" },
  { ch: "e", bg: "#F5C64F", fg: "#2B241E", rot: "-5deg", font: "font-serif italic font-bold" },
  { ch: "y", bg: "#FFFDF8", fg: "#B9375E", rot: "4deg", font: "font-serif font-bold" },
  { ch: "o", bg: "#241E1B", fg: "#FFFDF8", rot: "-4deg", font: "font-sans font-bold" },
  { ch: "u", bg: "#F6956F", fg: "#FFFDF8", rot: "5deg", font: "font-serif font-bold" },
];

const MINI_ENVELOPE_NOTES = [
  "Your laugh makes my whole day brighter",
  "How warm and patient your heart is",
  "Our late-night talks about everything",
  "Your goofy photobooth faces",
  "How safe I feel right beside you",
  "Always choosing us through 2027",
];

const LITTLE_THINGS_NOTES = [
  "how you always make me smile even on tired days",
  "how comfortable silence feels when we are together",
  "how lucky I am to step into 2027 holding your hand",
];

const SECRET_POCKET_NOTES = [
  { title: "Noot noot!", body: "Our little Pingu energy forever" },
  { title: "Lucky us", body: "Two souls never meet by accident" },
  { title: "2027 wish", body: "More trips, photos & warm hugs" },
];

const CLOCK_POSITIONS = [
  { x: 50, y: 12 },
  { x: 69, y: 18 },
  { x: 82, y: 31 },
  { x: 86, y: 50 },
  { x: 81, y: 69 },
  { x: 68, y: 82 },
  { x: 50, y: 87 },
  { x: 31, y: 82 },
  { x: 18, y: 69 },
  { x: 14, y: 50 },
  { x: 18, y: 31 },
  { x: 31, y: 18 },
];

function CutoutLetter({
  ch,
  bg,
  fg,
  rot,
  font,
  sizeClass = "h-10 w-9 sm:h-11 sm:w-10 text-[1.5rem] sm:text-[1.7rem]",
}: {
  ch: string;
  bg: string;
  fg: string;
  rot: string;
  font: string;
  sizeClass?: string;
}) {
  return (
    <span
      style={{ backgroundColor: bg, color: fg, transform: `rotate(${rot})` }}
      className={`inline-flex items-center justify-center rounded-[3px] shadow-[0_3px_7px_rgba(45,28,16,0.28)] border border-black/10 leading-none select-none ${font} ${sizeClass}`}
    >
      {ch}
    </span>
  );
}

/** Growing pink paper heart-flower inspired by frame 00:12 */
function PaperHeartFlower({
  stemHeight,
  leafSide,
}: {
  stemHeight: number;
  leafSide: "left" | "right" | "both";
}) {
  return (
    <div className="flex flex-col items-center">
      {/* Layered pink/blush paper heart blossom */}
      <div className="relative flex items-center justify-center -mb-2 z-10">
        <svg
          viewBox="0 0 64 58"
          className="w-12 h-11 drop-shadow-[0_3px_5px_rgba(68,36,22,0.22)]"
          aria-hidden="true"
        >
          <path
            d="M32 54 C14 41 4 30 4 18 C4 9 11 3 19 3 C25 3 29 7 32 12 C35 7 39 3 45 3 C53 3 60 9 60 18 C60 30 50 41 32 54 Z"
            fill="#F45E9B"
          />
          <path
            d="M32 45 C19 35 12 27 12 19 C12 13 17 9 22 9 C26 9 30 12 32 16 C34 12 38 9 42 9 C47 9 52 13 52 19 C52 27 45 35 32 45 Z"
            fill="#FAD0DF"
          />
        </svg>
      </div>
      {/* Green paper stem + cut leaves */}
      <div
        className="relative w-2.5 rounded-t-[2px] bg-[#2D8B57] shadow-[inset_1px_0_2px_rgba(255,255,255,0.25)]"
        style={{ height: `${stemHeight}px` }}
      >
        {(leafSide === "left" || leafSide === "both") && (
          <span
            aria-hidden="true"
            className="absolute -left-5 top-4 h-3.5 w-5 rounded-tl-full rounded-br-full bg-[#3BA169] -rotate-18 shadow-xs"
          />
        )}
        {(leafSide === "right" || leafSide === "both") && (
          <span
            aria-hidden="true"
            className="absolute -right-5 top-7 h-3.5 w-5 rounded-tr-full rounded-bl-full bg-[#3BA169] rotate-18 shadow-xs"
          />
        )}
      </div>
    </div>
  );
}

/** Multi-tone pink/crimson paper puzzle heart inspired by frame 00:42 */
function PuzzleHeartSvg({ popped }: { popped: boolean }) {
  return (
    <svg
      viewBox="0 0 140 128"
      className={`w-[132px] h-[120px] drop-shadow-[0_6px_12px_rgba(62,32,20,0.25)] transition-transform duration-300 ${
        popped ? "scale-108" : "scale-100"
      }`}
      aria-hidden="true"
    >
      <defs>
        <clipPath id="scrapbook-heart-clip">
          <path d="M70 120 C26 88 8 64 8 38 C8 18 23 6 40 6 C53 6 63 14 70 25 C77 14 87 6 100 6 C117 6 132 18 132 38 C132 64 114 88 70 120 Z" />
        </clipPath>
      </defs>
      <g clipPath="url(#scrapbook-heart-clip)">
        <rect x="0" y="0" width="48" height="44" fill="#D82C65" />
        <rect x="48" y="0" width="46" height="44" fill="#9E3C5C" />
        <rect x="94" y="0" width="48" height="44" fill="#F86279" />
        <rect x="0" y="44" width="48" height="42" fill="#8C485B" />
        <rect x="48" y="44" width="46" height="42" fill="#E9426C" />
        <rect x="94" y="44" width="48" height="42" fill="#7D1829" />
        <rect x="0" y="86" width="70" height="44" fill="#D82C65" />
        <rect x="70" y="86" width="70" height="44" fill="#9A2A48" />

        {/* Puzzle piece interlocking tabs & cutout lines */}
        <circle cx="48" cy="24" r="7" fill="#D82C65" />
        <circle cx="94" cy="24" r="7" fill="#F86279" />
        <circle cx="48" cy="64" r="7" fill="#E9426C" />
        <circle cx="94" cy="64" r="7" fill="#7D1829" />
        <circle cx="24" cy="44" r="7" fill="#8C485B" />
        <circle cx="70" cy="44" r="7" fill="#9E3C5C" />
        <circle cx="114" cy="44" r="7" fill="#F86279" />
        <circle cx="70" cy="86" r="7" fill="#E9426C" />

        <path
          d="M48 0 V128 M94 0 V128 M0 44 H140 M0 86 H140"
          stroke="rgba(48,14,22,0.32)"
          strokeWidth="1.5"
          fill="none"
        />
      </g>
      <path
        d="M70 120 C26 88 8 64 8 38 C8 18 23 6 40 6 C53 6 63 14 70 25 C77 14 87 6 100 6 C117 6 132 18 132 38 C132 64 114 88 70 120 Z"
        fill="none"
        stroke="#5A1A28"
        strokeWidth="2.2"
      />
    </svg>
  );
}

export function ScrapbookChapter({
  onBack,
  fullViewport = false,
}: ScrapbookChapterProps) {
  const { scrapbook, memories, recipientName, senderShortName, year } =
    GIFT_CONFIG;
  const pages = scrapbook.pages;
  const totalPages = pages.length;

  const [currentPage, setCurrentPage] = useState(0);
  const [flipState, setFlipState] = useState<FlipState | null>(null);
  const [mobileAnimDir, setMobileAnimDir] = useState<"next" | "prev" | null>(
    null
  );
  const [selectedPhoto, setSelectedPhoto] = useState<MemoryPhoto | null>(null);
  const [digicamFlash, setDigicamFlash] = useState(false);

  // Interactive handmade craft states (envelopes, puzzle heart, secret pockets)
  const [openEnvelopeIdx, setOpenEnvelopeIdx] = useState<number | null>(0);
  const [heartPopped, setHeartPopped] = useState(false);
  const [openPocketIdx, setOpenPocketIdx] = useState<number | null>(0);

  const flipTimerRef = useRef<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  // Preload all 10 Scrapbook photos on mount for zero-flash page turns
  useEffect(() => {
    const preloadUrls = [
      ...memories.slice(4, 14).map((m) => m.src),
      assetPath("/images/flowers/flower-1.png"),
      assetPath("/images/flowers/flower-2.png"),
    ];
    preloadUrls.forEach((src) => {
      const img = new window.Image();
      img.src = src;
    });
  }, [memories]);

  useEffect(() => {
    return () => {
      if (flipTimerRef.current !== null) {
        window.clearTimeout(flipTimerRef.current);
      }
    };
  }, []);

  const turnToPage = useCallback(
    (targetIndex: number) => {
      if (
        flipState !== null ||
        targetIndex < 0 ||
        targetIndex >= totalPages ||
        targetIndex === currentPage
      ) {
        return;
      }

      const direction: "next" | "prev" =
        targetIndex > currentPage ? "next" : "prev";

      playPageFlip();

      if (prefersReducedMotion()) {
        setCurrentPage(targetIndex);
        setMobileAnimDir(null);
        return;
      }

      const isDesktop =
        typeof window !== "undefined" && window.innerWidth >= 768;

      if (!isDesktop) {
        setMobileAnimDir(direction);
        setCurrentPage(targetIndex);
        return;
      }

      setFlipState({ from: currentPage, to: targetIndex, direction });

      flipTimerRef.current = window.setTimeout(() => {
        setCurrentPage(targetIndex);
        setFlipState(null);
        flipTimerRef.current = null;
      }, FLIP_DURATION_MS);
    },
    [currentPage, flipState, totalPages]
  );

  const handleNext = useCallback(() => {
    if (currentPage < totalPages - 1) {
      turnToPage(currentPage + 1);
    }
  }, [currentPage, totalPages, turnToPage]);

  const handlePrev = useCallback(() => {
    if (currentPage > 0) {
      turnToPage(currentPage - 1);
    }
  }, [currentPage, turnToPage]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (selectedPhoto) {
        if (e.key === "Escape") setSelectedPhoto(null);
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrev();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleNext, handlePrev, selectedPhoto]);

  const handleBookTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleBookTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const delta = endX - touchStartXRef.current;
    touchStartXRef.current = null;

    if (Math.abs(delta) < 48) return;
    if (delta < 0) handleNext();
    else handlePrev();
  };

  const triggerDigicamShutter = () => {
    playCameraShutter();
    setDigicamFlash(true);
    window.setTimeout(() => setDigicamFlash(false), 180);
  };

  const handleToggleEnvelope = (idx: number) => {
    playCassetteClick();
    setOpenEnvelopeIdx((prev) => (prev === idx ? null : idx));
  };

  const handleTogglePocket = (idx: number) => {
    playCassetteClick();
    setOpenPocketIdx((prev) => (prev === idx ? null : idx));
  };

  const handleTapHeart = () => {
    playCassetteClick();
    setHeartPopped(true);
    window.setTimeout(() => setHeartPopped(false), 380);
  };

  /**
   * LEFT PAGE OF EACH KRAFT-PAPER SPREAD (0..3)
   */
  const renderLeftPage = (pageIdx: number, isLeafClone = false) => {
    const page = pages[pageIdx];
    const p1Photo = memories[4]; // memory-5.jpg
    const p2Photo = memories[5]; // memory-6.jpg
    const p4Photo = memories[9]; // memory-10.jpg
    const p4Strip = [memories[10], memories[11], memories[12], memories[13]].filter(
      Boolean
    );

    // PAGE 1 LEFT: "Made with LOVE" magazine-cutout collage + interactive 3D Pingu
    if (pageIdx === 0) {
      return (
        <div className="kraft-paper h-full px-6 sm:px-8 md:pr-12 py-6 flex flex-col justify-between gap-3">
          {/* Magazine cutout ransom-note collage title (Ref frame 00:00) */}
          <div className="flex flex-col items-center gap-2 pt-1">
            <div className="flex items-center gap-1.5">
              {CUTOUT_MADE.map((item, i) => (
                <CutoutLetter key={`m-${i}`} {...item} />
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              {CUTOUT_WITH.map((item, i) => (
                <CutoutLetter key={`w-${i}`} {...item} />
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              {CUTOUT_LOVE.map((item, i) => (
                <CutoutLetter key={`l-${i}`} {...item} />
              ))}
            </div>
          </div>

          {/* Pinned couple keepsake mat on Page 1 Left (keeps only floating pingu2 across the site) */}
          <button
            type="button"
            disabled={isLeafClone}
            onClick={() => p1Photo && setSelectedPhoto(p1Photo)}
            aria-label="Enlarge couple keepsake photograph"
            className="group relative mx-auto w-full max-w-[340px] rounded-[12px] bg-[#FAF4E8] border border-[#E7D8BE] p-3 pb-4 shadow-[0_10px_22px_rgba(68,40,18,0.18)] -rotate-2 transition-transform duration-300 hover:rotate-0 cursor-pointer"
          >
            <span
              aria-hidden="true"
              className="washi-tape absolute -top-2.5 left-1/2 -translate-x-1/2 h-4 w-16 rounded-[1px]"
            />
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[4px] bg-[#F2ECE1]">
              <Image
                src={assetPath("/images/scraptbook/41.jpeg")}
                alt="Helena and Papoi keepsake photo"
                fill
                loading="eager"
                sizes="340px"
                className="object-cover object-[50%_22%] transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>
          </button>

          <div className="flex items-center justify-between pt-2 border-t border-[#7B4F2C]/25 text-[12px] font-medium text-[#4D301A]">
            <span>{recipientName} · {year}</span>
            <span>Pg. 1</span>
          </div>
        </div>
      );
    }

    // PAGE 2 LEFT: "things I ♥ about you" interactive crimson mini-envelopes (Ref frame 00:10)
    if (pageIdx === 1) {
      return (
        <div className="kraft-paper h-full px-6 sm:px-8 md:pr-12 py-6 flex flex-col justify-between gap-3">
          {/* Handmade pink paper oval labels */}
          <div className="flex items-center justify-center gap-3 pt-1">
            <span className="rounded-full bg-[#F6B1C8] px-4 py-1 font-script text-[1.45rem] leading-none text-[#4C1829] shadow-xs -rotate-3 border border-[#E58EAD]">
              things
            </span>
            <span className="rounded-full bg-[#F6B1C8] px-3.5 py-1 font-script text-[1.45rem] leading-none text-[#4C1829] shadow-xs rotate-3 border border-[#E58EAD]">
              I
            </span>
            <HeartIcon className="w-5 h-5 text-[#C82233]" />
            <span className="rounded-full bg-[#F6B1C8] px-4 py-1 font-script text-[1.45rem] leading-none text-[#4C1829] shadow-xs -rotate-2 border border-[#E58EAD]">
              about you
            </span>
          </div>

          {/* 6 Interactive Crimson Paper Mini-Envelopes */}
          <div className="grid grid-cols-2 gap-3 my-auto">
            {MINI_ENVELOPE_NOTES.map((note, idx) => {
              const isOpen = openEnvelopeIdx === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isLeafClone}
                  onClick={() => handleToggleEnvelope(idx)}
                  aria-expanded={isOpen}
                  aria-label={`Open red envelope ${idx + 1}`}
                  className="group relative h-[96px] rounded-[6px] bg-[#C92334] text-left shadow-[0_6px_14px_rgba(68,26,18,0.28)] border border-[#A01A28] overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFFDF8]"
                >
                  {/* Envelope triangular flap */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 top-0 h-11 bg-[#B31C2B] transition-opacity duration-200 ${
                      isOpen ? "opacity-20" : "opacity-100"
                    }`}
                    style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)" }}
                  />

                  {isOpen ? (
                    <div className="relative z-10 h-full w-full bg-[#FFF9EC] p-2.5 flex items-center justify-center text-center border-2 border-[#C92334] rounded-[5px]">
                      <p className="font-script text-[1.08rem] leading-tight text-[#3E241C]">
                        {note}
                      </p>
                    </div>
                  ) : (
                    <div className="relative z-10 h-full w-full flex flex-col items-center justify-center gap-1 text-[#FFDDE1]">
                      <HeartIcon className="w-4 h-4 text-[#780E1A] drop-shadow-xs transition-transform duration-200 group-hover:scale-125" />
                      <span className="text-[10.5px] font-medium text-[#FFE6EA]/90">
                        Tap to open
                      </span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#7B4F2C]/25 text-[12px] font-medium text-[#4D301A]">
            <span>Tap any red envelope</span>
            <span>Pg. 3</span>
          </div>
        </div>
      );
    }

    // PAGE 3 LEFT: "Miss You ♥" Clock + "What I Love" Puzzle Heart (Ref frames 00:24 & 00:42)
    if (pageIdx === 2) {
      return (
        <div className="kraft-paper h-full px-6 sm:px-8 md:pr-12 py-6 flex flex-col justify-between gap-3">
          {/* Top Half: Iconic "Miss You" All-the-Time Clock */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex flex-col items-start">
              <p className="font-script text-[1.85rem] leading-none text-[#A31B2E]">
                Miss You ♥
              </p>
              <p className="mt-2 font-script text-[1.28rem] leading-tight text-[#4A2918]">
                All the time,
                <br />
                every hour.
              </p>
            </div>

            {/* White clock face with black rim & "I miss you" around every hour */}
            <div className="relative h-[168px] w-[168px] shrink-0 rounded-full bg-[#FFFDF9] border-[5px] border-[#1F1A18] shadow-[0_8px_18px_rgba(52,28,16,0.28)]">
              {CLOCK_POSITIONS.map((pos, idx) => (
                <span
                  key={idx}
                  style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 text-[7px] font-medium leading-none text-[#3C6A8C] whitespace-nowrap select-none"
                >
                  I miss you
                </span>
              ))}
              {/* Hour hand */}
              <span
                aria-hidden="true"
                className="absolute left-1/2 bottom-1/2 w-[4px] h-[40px] -translate-x-1/2 origin-bottom rounded-full bg-[#1F1A18]"
              />
              {/* Minute hand */}
              <span
                aria-hidden="true"
                className="absolute left-1/2 top-1/2 h-[3.5px] w-[46px] -translate-y-1/2 origin-left rounded-full bg-[#1F1A18]"
              />
              <span
                aria-hidden="true"
                className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#C82233]"
              />
            </div>
          </div>

          {/* Bottom Half: "What I Love:" Multi-Tone Puzzle Heart + 4x "- You" Legend */}
          <div className="rounded-[12px] bg-[#C6956C]/55 border border-[#8E5D36]/30 px-4 py-3.5">
            <p className="font-script text-[1.6rem] leading-none text-[#2D1A12] mb-2">
              What I Love:
            </p>
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={isLeafClone}
                onClick={handleTapHeart}
                aria-label="Tap heart puzzle"
                className="cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFFDF8] rounded-xl"
              >
                <PuzzleHeartSvg popped={heartPopped} />
              </button>

              <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 pr-1">
                {[
                  { color: "#D82C65", label: "You" },
                  { color: "#F86279", label: "helena" },
                  { color: "#8C485B", label: "nji" },
                  { color: "#7D1829", label: "my jinji" },
                ].map((swatch, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span
                      style={{ backgroundColor: swatch.color }}
                      className="h-4 w-4 rounded-[2px] border border-black/20 shadow-xs shrink-0"
                    />
                    <span className="font-script text-[1.3rem] leading-none text-[#2D1A12]">
                      - {swatch.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#7B4F2C]/25 text-[12px] font-medium text-[#4D301A]">
            <span>{p2Photo ? "Handmade with heart" : page.locationLabel}</span>
            <span>Pg. 5</span>
          </div>
        </div>
      );
    }

    // PAGE 4 LEFT: Finale photo + 4 mini photos + interactive "Only We Understand" pockets (Ref frame 00:44)
    return (
      <div className="kraft-paper h-full px-6 sm:px-8 md:pr-12 py-6 flex flex-col justify-between gap-3">
        {/* Main finale photo in red-bordered handmade craft mat */}
        {p4Photo ? (
          <button
            type="button"
            disabled={isLeafClone}
            onClick={() => setSelectedPhoto(p4Photo)}
            aria-label="Enlarge keepsake photograph"
            className="group relative w-full max-w-[300px] mx-auto rounded-[5px] bg-[#FFFDF8] p-2 shadow-[0_8px_18px_rgba(56,30,16,0.24)] border-2 border-[#C82838] -rotate-1 transition-transform duration-300 hover:rotate-0 text-left cursor-pointer"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F2ECE1]">
              <Image
                src={p4Photo.src}
                alt="Helena and Papoi memory"
                fill
                loading="eager"
                sizes="300px"
                className="object-cover object-[50%_22%] transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>
          </button>
        ) : null}

        {/* 4 Unique Mini Contact Strip Photos (memory-11..14) */}
        <div className="grid grid-cols-4 gap-2 w-full max-w-[310px] mx-auto">
          {p4Strip.map((photo) => (
            <button
              key={photo.id}
              type="button"
              disabled={isLeafClone}
              onClick={() => setSelectedPhoto(photo)}
              aria-label={`View photo ${photo.caption}`}
              className="relative aspect-square overflow-hidden rounded-[4px] border-2 border-[#FFFDF8] bg-[#F2ECE1] shadow-sm transition-transform duration-200 hover:scale-105 cursor-pointer"
            >
              <Image
                src={photo.src}
                alt={photo.caption}
                fill
                loading="eager"
                sizes="85px"
                className="object-cover object-[50%_22%]"
              />
            </button>
          ))}
        </div>

        {/* Interactive "Only We Understand" grey heart pockets with pull-up yellow notes (Ref 00:44) */}
        <div>
          <p className="font-script text-[1.22rem] leading-none text-[#3B2114] mb-1 text-center">
            Only We Understand (tap a pocket)
          </p>
          <div className="grid grid-cols-3 gap-2.5">
            {SECRET_POCKET_NOTES.map((item, idx) => {
              const isPulled = openPocketIdx === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isLeafClone}
                  onClick={() => handleTogglePocket(idx)}
                  aria-expanded={isPulled}
                  aria-label={`Pull out note ${item.title}`}
                  className="relative h-[116px] flex flex-col justify-end cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFFDF8] rounded-[4px]"
                >
                  {/* Yellow slip sliding cleanly upward out of the grey pocket */}
                  <div
                    className={`absolute inset-x-1.5 rounded-t-[4px] bg-[#FAF0A8] border border-[#DFCE6E] px-1.5 py-1 text-center shadow-xs transition-all duration-300 ${
                      isPulled
                        ? "bottom-[50px] h-[64px] z-20 shadow-md"
                        : "bottom-[42px] h-[34px] z-0"
                    }`}
                  >
                    <p className="font-script text-[0.94rem] font-semibold leading-none text-[#4A3918]">
                      {item.title}
                    </p>
                    {isPulled ? (
                      <p className="mt-1 text-[9.5px] leading-tight text-[#4D3B1A]">
                        {item.body}
                      </p>
                    ) : null}
                  </div>
                  {/* Grey paper pocket with crimson heart */}
                  <div className="relative z-10 h-[52px] w-full rounded-[4px] bg-[#9FA4A8] border border-[#7E8387] shadow-[0_4px_10px_rgba(44,26,14,0.25)] flex items-center justify-center">
                    <HeartIcon className="w-5 h-5 text-[#D82334]" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-[#7B4F2C]/25 text-[12px] font-medium text-[#4D301A]">
          <span>Chapter {year}</span>
          <span>Pg. 7</span>
        </div>
      </div>
    );
  };

  /**
   * RIGHT PAGE OF EACH KRAFT-PAPER SPREAD (0..3)
   */
  const renderRightPage = (pageIdx: number, isLeafClone = false) => {
    const p1Photo = memories[4]; // memory-5.jpg
    const p2Photo = memories[5]; // memory-6.jpg
    const p2CamPhoto = memories[6]; // memory-7.jpg
    const p3PhotoA = memories[7]; // memory-8.jpg
    const p3PhotoB = memories[8]; // memory-9.jpg

    // PAGE 1 RIGHT: Hot-pink "I love you" cutout spread + memory-5 + January 2027 circled date (Ref 00:04 & 00:06)
    if (pageIdx === 0) {
      return (
        <div className="kraft-paper h-full px-6 sm:px-8 md:pl-12 py-6 flex flex-col justify-between gap-3">
          {/* Glued Hot-Pink Scrapbook Sheet with "I love you" magazine cutouts */}
          <div className="rounded-[10px] bg-[#EC4D91] px-4 py-3.5 shadow-[0_8px_18px_rgba(68,26,38,0.24)] border border-[#D43A7C]">
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {CUTOUT_I_LOVE_YOU.map((item, i) => (
                <CutoutLetter
                  key={`ily-${i}`}
                  {...item}
                  sizeClass="h-8 w-7 sm:h-9 sm:w-8 text-[1.2rem] sm:text-[1.35rem]"
                />
              ))}
            </div>
          </div>

          {/* First featured couple photo taped onto kraft page */}
          {p1Photo ? (
            <button
              type="button"
              disabled={isLeafClone}
              onClick={() => setSelectedPhoto(p1Photo)}
              aria-label="Enlarge couple photograph"
              className="group relative w-full max-w-[360px] mx-auto rounded-[5px] bg-[#FFFDF8] p-2.5 shadow-[0_10px_22px_rgba(58,32,16,0.24)] border border-[#E8DEC8] rotate-1 transition-transform duration-300 hover:rotate-0 text-left cursor-pointer"
            >
              <span
                aria-hidden="true"
                className="washi-tape absolute -top-2.5 left-1/2 -translate-x-1/2 h-4 w-16 rounded-[1px]"
              />
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F2ECE1]">
                <Image
                  src={p1Photo.src}
                  alt="Helena and Papoi memory"
                  fill
                  loading="eager"
                  sizes="360px"
                  className="object-cover object-[50%_22%] transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
            </button>
          ) : null}

          {/* Mini handmade "January 2027" calendar strip with circled 1 (Ref 00:06) */}
          <div className="rounded-[8px] bg-[#FFFDF8] p-3 border-2 border-[#F59DB9] shadow-[0_6px_14px_rgba(64,34,20,0.18)]">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="rounded bg-[#D8344B] px-2 py-0.5 font-script text-[1rem] leading-none text-white">
                New chapter starts
              </span>
              <span className="font-script text-[1.15rem] leading-none text-[#8F2A44]">
                January {year}
              </span>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center font-script text-[1.05rem] text-[#2B241E]">
              {["F", "S", "S", "M", "T", "W", "T"].map((d, idx) => (
                <span key={`d-${idx}`} className="text-[10px] font-sans font-semibold text-[#7A6154]">
                  {d}
                </span>
              ))}
              {[1, 2, 3, 4, 5, 6, 7].map((day) => (
                <span
                  key={day}
                  className={`inline-flex h-6 w-6 mx-auto items-center justify-center rounded-full ${
                    day === 1
                      ? "border-2 border-[#C82233] font-bold text-[#C82233]"
                      : ""
                  }`}
                >
                  {day}
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#7B4F2C]/25 text-[12px] font-medium text-[#4D301A]">
            <span>{recipientName} · {year}</span>
            <span>Pg. 2</span>
          </div>
        </div>
      );
    }

    // PAGE 2 RIGHT: "my love for you grows everyday" + 3 Pink Paper Heart Flowers + Photos (Ref 00:12)
    if (pageIdx === 1) {
      return (
        <div className="kraft-paper h-full px-6 sm:px-8 md:pl-12 pt-6 pb-4 flex flex-col justify-between gap-2 overflow-hidden">
          <p className="font-script text-[1.72rem] leading-tight text-[#2B1A12] text-center">
            my love for you grows everyday
          </p>

          {/* Featured photo memory-6 + compact digicam memory-7 side by side */}
          <div className="grid grid-cols-1 sm:grid-cols-[1.05fr_0.95fr] gap-3 items-center my-auto">
            {p2Photo ? (
              <button
                type="button"
                disabled={isLeafClone}
                onClick={() => setSelectedPhoto(p2Photo)}
                aria-label="Enlarge couple photograph"
                className="group relative rounded-[5px] bg-[#FFFDF8] p-2 shadow-[0_8px_18px_rgba(58,32,16,0.22)] border border-[#EAE0CF] -rotate-2 transition-transform duration-300 hover:rotate-0 text-left cursor-pointer"
              >
                <span
                  aria-hidden="true"
                  className="washi-tape absolute -top-2 left-1/2 -translate-x-1/2 h-3.5 w-12 rounded-[1px]"
                />
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F2ECE1]">
                  <Image
                    src={p2Photo.src}
                    alt="Helena and Papoi memory"
                    fill
                    loading="eager"
                    sizes="240px"
                    className="object-cover object-[50%_22%] transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                </div>
              </button>
            ) : null}

            {/* Compact silver digicam showing memory-7 */}
            {p2CamPhoto ? (
              <button
                type="button"
                disabled={isLeafClone}
                onClick={triggerDigicamShutter}
                aria-label="Click digital camera shutter for snapshot flash"
                className="rounded-[14px] bg-gradient-to-b from-[#E0DBD1] via-[#CCC6BA] to-[#B5AEA1] p-2.5 text-left shadow-[0_10px_20px_rgba(48,30,18,0.28)] border border-white/70 active:scale-[0.98] cursor-pointer"
              >
                <div className="flex items-center justify-between px-0.5 pb-1.5 text-[9px] font-semibold tracking-[0.12em] text-[#453F38]">
                  <span>HELENA CAM</span>
                  <span className="h-2 w-2 rounded-full bg-[#C94F5E]" />
                </div>
                <div className="relative aspect-[4/3] overflow-hidden rounded-[5px] bg-[#1D1B1A] ring-2 ring-[#3B3632]">
                  <Image
                    src={p2CamPhoto.src}
                    alt="Helena and Papoi snapshot"
                    fill
                    loading="eager"
                    sizes="200px"
                    className={`object-cover object-[50%_25%] transition-opacity duration-200 ${
                      digicamFlash ? "opacity-35" : "opacity-95"
                    }`}
                  />
                  <span className="absolute bottom-1 right-1.5 rounded bg-black/55 px-1 py-0.5 text-[8.5px] font-mono text-[#FCE9C5]">
                    01.01.{year}
                  </span>
                </div>
              </button>
            ) : null}
          </div>

          {/* 3 Growing Layered Pink Heart-Flowers rising up the bottom of the kraft page */}
          <div className="flex items-end justify-around pt-1 -mb-4">
            <PaperHeartFlower stemHeight={58} leafSide="left" />
            <PaperHeartFlower stemHeight={92} leafSide="both" />
            <PaperHeartFlower stemHeight={122} leafSide="right" />
          </div>

          <div className="relative z-10 flex items-center justify-between pt-2 border-t border-[#7B4F2C]/25 text-[12px] font-medium text-[#4D301A] bg-[#D3A67F]/85">
            <span>{recipientName} · {year}</span>
            <span>Pg. 4</span>
          </div>
        </div>
      );
    }

    // PAGE 3 RIGHT: Pair of tilted polaroids (memory-8 & memory-9 Pingu plushie!) + "The Little Things" red-bordered slips (Ref 00:56)
    if (pageIdx === 2) {
      return (
        <div className="kraft-paper h-full px-6 sm:px-8 md:pl-12 py-6 flex flex-col justify-between gap-3">
          {/* Dual real polaroids with pink washi tape (clean, no captions underneath) */}
          <div className="grid grid-cols-2 gap-3.5 pt-1">
            {[p3PhotoA, p3PhotoB].filter(Boolean).map((photo, idx) => (
              <button
                key={photo.id}
                type="button"
                disabled={isLeafClone}
                onClick={() => setSelectedPhoto(photo)}
                aria-label="Enlarge couple photograph"
                className={`group relative rounded-[4px] bg-[#FFFDF8] p-2 shadow-[0_8px_18px_rgba(58,32,16,0.24)] border border-[#EAE2D3] transition-transform duration-300 hover:rotate-0 text-left cursor-pointer ${
                  idx === 0 ? "-rotate-2" : "rotate-2"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="washi-tape absolute -top-2 left-1/2 -translate-x-1/2 h-3.5 w-11 rounded-[1px]"
                />
                <div className="relative aspect-square w-full overflow-hidden bg-[#F2ECE1]">
                  <Image
                    src={photo.src}
                    alt="Helena and Papoi memory"
                    fill
                    loading="eager"
                    sizes="200px"
                    className="object-cover object-[50%_20%] transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                </div>
              </button>
            ))}
          </div>

          {/* "The Little Things" red-bordered handmade paper slips (Ref 00:56) */}
          <div className="space-y-2">
            <p className="font-script text-[1.45rem] leading-none text-[#7E1725] text-center">
              The Little Things
            </p>
            <div className="space-y-2">
              {LITTLE_THINGS_NOTES.map((text, idx) => (
                <div
                  key={idx}
                  className="rounded-[4px] bg-[#FFFDF8] px-3 py-2 border-[3px] border-[#C92334] shadow-[0_4px_10px_rgba(62,28,16,0.18)]"
                >
                  <p className="font-script text-[1.06rem] leading-snug text-[#352218]">
                    {text}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#7B4F2C]/25 text-[12px] font-medium text-[#4D301A]">
            <span>{recipientName} · {year}</span>
            <span>Pg. 6</span>
          </div>
        </div>
      );
    }

    // PAGE 4 RIGHT: Iconic White "L-O-V-E" Acrostic Sheet on Kraft Paper (Ref 01:00)
    return (
      <div className="kraft-paper h-full px-6 sm:px-8 md:pl-12 py-6 flex flex-col justify-between gap-4">
        {/* Glued crisp white paper sheet with pink vertical L-O-V-E strip */}
        <div className="relative flex-1 rounded-[6px] bg-[#FFFDF9] px-6 py-6 shadow-[0_10px_24px_rgba(58,32,16,0.24)] border border-[#E5D7C2] flex flex-col justify-between">
          <div className="flex items-center justify-between text-[#C92334]">
            <HeartIcon className="w-3.5 h-3.5" />
            <span className="font-script text-[1.15rem] text-[#8E2A3B]">
              For my dearest {GIFT_CONFIG.nickname}
            </span>
            <HeartIcon className="w-3.5 h-3.5" />
          </div>

          {/* Vertical L-O-V-E acrostic block */}
          <div className="my-auto py-3 space-y-2.5">
            {[
              { letter: "L", rest: "ove you" },
              { letter: "O", rest: "nly you" },
              { letter: "V", rest: "ery much" },
              { letter: "E", rest: "very day more and more" },
            ].map((row, idx) => (
              <div key={idx} className="flex items-center gap-2.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[3px] bg-[#F59DB9] font-serif text-[1.7rem] font-bold text-[#2B181E] shadow-xs border border-[#E480A1]">
                  {row.letter}
                </span>
                <span className="font-script text-[1.6rem] sm:text-[1.75rem] leading-none text-[#2B201A]">
                  {row.rest}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-[#EFE4D4] flex items-center justify-between gap-3">
            <span className="font-script text-[1.35rem] text-[#24422C]">
              {senderShortName} ♥
            </span>
            <button
              type="button"
              disabled={isLeafClone}
              onClick={() => turnToPage(0)}
              className="text-[12.5px] font-medium text-[#A4243B] underline underline-offset-4 hover:text-[#24422C] transition-colors cursor-pointer"
            >
              Back to page 1
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-[#7B4F2C]/25 text-[12px] font-medium text-[#4D301A]">
          <span>{recipientName} · {year}</span>
          <span>Pg. 8</span>
        </div>
      </div>
    );
  };

  // Underlying pages during 3D desktop flip
  const baseLeftIdx =
    flipState && flipState.direction === "prev" ? flipState.to : currentPage;
  const baseRightIdx =
    flipState && flipState.direction === "next" ? flipState.to : currentPage;

  // Front & back faces of the physically turning 3D leaf
  const leafFrontIdx = flipState
    ? flipState.direction === "next"
      ? flipState.from
      : flipState.to
    : currentPage;
  const leafBackIdx = flipState
    ? flipState.direction === "next"
      ? flipState.to
      : flipState.from
    : currentPage;

  const activePageMeta = pages[flipState ? flipState.to : currentPage];
  const displayPageNum = (flipState ? flipState.to : currentPage) + 1;
  const leftStackThickness = Math.max(2, currentPage * 4);
  const rightStackThickness = Math.max(2, (totalPages - 1 - currentPage) * 4);

  return (
    <div
      id="scrapbook-section"
      className={
        fullViewport
          ? "relative w-full min-h-[100svh] md:h-[100svh] flex flex-col justify-between bg-[#2B060D] px-2.5 sm:px-4 md:px-5 pt-14 sm:pt-16 pb-16 sm:pb-4 overflow-hidden"
          : "animate-gentle-reveal w-full"
      }
    >
      {/* Top Bar */}
      {fullViewport ? (
        <div className="flex items-center justify-between gap-4 px-2 pb-2 text-[#FFF4F6] shrink-0">
          <h2 className="font-script text-[1.75rem] sm:text-[2.05rem] leading-none">
            2027 Handmade Scrapbook
          </h2>
          <span className="font-script text-[1.25rem] text-[#F9CFD8]">
            Page {displayPageNum} of {totalPages}
          </span>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between gap-4 mb-7">
            {onBack ? (
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-2 rounded-full border border-[#E5C7CE] bg-[#FFF9F6] px-4 py-2 text-[13px] font-medium text-[#5A2D39] transition-colors hover:bg-[#F8E4E9] cursor-pointer"
              >
                <ArrowLeftIcon className="w-3.5 h-3.5" />
                <span>Back to gifts</span>
              </button>
            ) : (
              <span />
            )}
            <span className="font-script text-[1.25rem] text-[#8F4356]">
              Handmade Scrapbook {year} · {displayPageNum} / {totalPages}
            </span>
          </div>

          <header className="text-center max-w-[540px] mx-auto mb-7">
            <p className="font-script text-[1.5rem] leading-none text-[#9B4257]">
              Every page cut &amp; taped for you
            </p>
            <h1 className="mt-2 font-serif text-[clamp(2.35rem,5vw,3.4rem)] font-normal leading-[1.06] tracking-[-0.02em] text-[#351F26]">
              2027 Scrapbook
            </h1>
            <p className="mt-2 text-[15px] leading-relaxed text-[#6B5058]">
              {scrapbook.intro}
            </p>
          </header>
        </>
      )}

      {/* =====================================================================
          KRAFT-PAPER GOLD-SPIRAL 4-PAGE 3D ANIMATED SCRAPBOOK (100% BROWSER WIDTH & HEIGHT)
         ===================================================================== */}
      <div
        onTouchStart={handleBookTouchStart}
        onTouchEnd={handleBookTouchEnd}
        className={
          fullViewport
            ? "relative w-full flex-1 min-h-0 flex flex-col justify-between"
            : "relative mx-auto w-full max-w-[1020px]"
        }
      >
        {/* Warm thick kraft-board outer book shell */}
        <div
          id="scrapbook-hardcover-shell"
          className={`relative rounded-[18px] bg-[#9E6E47] p-2.5 sm:p-3.5 md:px-5 md:py-3.5 shadow-[0_28px_68px_rgba(18,2,6,0.5)] border border-[#7E5433] ${
            fullViewport ? "flex-1 min-h-0 flex flex-col" : ""
          }`}
        >
          {/* Dynamic physical kraft paper stack edges on left & right (desktop) */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-4 bottom-4 left-2 rounded-l-[5px] bg-[repeating-linear-gradient(90deg,#DFB892_0px,#DFB892_2px,#A97950_2px,#A97950_3px)] transition-all duration-500"
            style={{ width: `${leftStackThickness + 6}px` }}
          />
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-4 bottom-4 right-2 rounded-r-[5px] bg-[repeating-linear-gradient(90deg,#DFB892_0px,#DFB892_2px,#A97950_2px,#A97950_3px)] transition-all duration-500"
            style={{ width: `${rightStackThickness + 6}px` }}
          />

          {/* DESKTOP 2-PAGE OPEN SPIRAL BOOK WITH REAL 3D PAGE-TURN LEAF */}
          <div
            className={`hidden md:block relative rounded-[12px] bg-[#D3A67F] border border-[#8E5F3B] shadow-[inset_0_0_0_1px_rgba(255,244,230,0.3)] ${
              fullViewport ? "flex-1 min-h-0 h-full" : ""
            }`}
            style={{ perspective: "2200px" }}
          >
            <div
              className={`grid grid-cols-2 relative ${
                fullViewport ? "h-full min-h-[540px]" : "h-[620px]"
              }`}
            >
              {/* Underlying Left Kraft Page */}
              <div className="relative h-full border-r border-[#8E5F3B]/55 rounded-l-[11px] overflow-hidden">
                {renderLeftPage(baseLeftIdx)}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-black/[0.14] via-black/[0.04] to-transparent"
                />
              </div>

              {/* Underlying Right Kraft Page */}
              <div className="relative h-full rounded-r-[11px] overflow-hidden">
                {renderRightPage(baseRightIdx)}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-black/[0.14] via-black/[0.04] to-transparent"
                />
              </div>

              {/* 11 Metallic Gold Twin-Wire Spiral Binder Coils (Signature Ref Detail!) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-4 left-1/2 -translate-x-1/2 z-25 flex flex-col justify-between items-center"
              >
                {Array.from({ length: 11 }).map((_, ringIdx) => (
                  <div key={ringIdx} className="flex items-center">
                    <span className="h-3.5 w-3.5 rounded-full bg-[#3A2414] shadow-[inset_0_2px_3px_rgba(0,0,0,0.7)] ring-1 ring-[#F4D9B8]/30" />
                    <div className="flex flex-col gap-[3px] -mx-1.5 z-10">
                      <span className="block h-[4.5px] w-11 rounded-full bg-gradient-to-r from-[#8D621B] via-[#F2D37D] to-[#7A5114] shadow-[0_2px_4px_rgba(32,18,6,0.5)]" />
                      <span className="block h-[4.5px] w-11 rounded-full bg-gradient-to-r from-[#8D621B] via-[#E9C567] to-[#7A5114] shadow-[0_2px_4px_rgba(32,18,6,0.5)]" />
                    </div>
                    <span className="h-3.5 w-3.5 rounded-full bg-[#3A2414] shadow-[inset_0_2px_3px_rgba(0,0,0,0.7)] ring-1 ring-[#F4D9B8]/30" />
                  </div>
                ))}
              </div>

              {/* Sweeping shadow during 3D page flip */}
              {flipState ? (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-20 rounded-[11px] bg-[radial-gradient(ellipse_at_50%_50%,rgba(44,24,12,0.3),transparent_70%)] animate-book-shade"
                />
              ) : null}

              {/* REAL 3D TURNING KRAFT LEAF OVERLAY */}
              {flipState ? (
                <div
                  key={`${flipState.from}-${flipState.to}-${flipState.direction}`}
                  aria-hidden="true"
                  className={`pointer-events-none absolute top-0 bottom-0 left-1/2 w-1/2 z-30 origin-left ${
                    flipState.direction === "next"
                      ? "animate-book-next"
                      : "animate-book-prev"
                  }`}
                  style={{ transformStyle: "preserve-3d" }}
                >
                  <div
                    className="absolute inset-0 rounded-r-[11px] bg-[#D3A67F] border-l border-[#8E5F3B] shadow-[-12px_6px_30px_rgba(44,24,12,0.28)] overflow-hidden"
                    style={{ backfaceVisibility: "hidden" }}
                  >
                    {renderRightPage(leafFrontIdx, true)}
                    <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-black/[0.14] to-transparent" />
                  </div>

                  <div
                    className="absolute inset-0 rounded-l-[11px] bg-[#D3A67F] border-r border-[#8E5F3B] shadow-[12px_6px_30px_rgba(44,24,12,0.28)] overflow-hidden"
                    style={{
                      transform: "rotateY(180deg)",
                      backfaceVisibility: "hidden",
                    }}
                  >
                    {renderLeftPage(leafBackIdx, true)}
                    <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-black/[0.14] to-transparent" />
                  </div>
                </div>
              ) : null}

              {/* Clickable kraft page corner curls */}
              {currentPage > 0 && !flipState ? (
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Turn to previous page"
                  title="Previous page"
                  className="group absolute left-0 bottom-0 z-20 h-14 w-14 flex items-end justify-start p-2.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFFDF8]"
                >
                  <span className="block h-5 w-5 rounded-tr-[6px] border-t border-r border-[#8E5F3B] bg-gradient-to-tr from-[#B78459] to-[#E6BE98] shadow-xs transition-transform duration-300 group-hover:scale-125" />
                </button>
              ) : null}

              {currentPage < totalPages - 1 && !flipState ? (
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Turn to next page"
                  title="Next page"
                  className="group absolute right-0 bottom-0 z-20 h-14 w-14 flex items-end justify-end p-2.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFFDF8]"
                >
                  <span className="block h-5 w-5 rounded-tl-[6px] border-t border-l border-[#8E5F3B] bg-gradient-to-tl from-[#B78459] to-[#E6BE98] shadow-xs transition-transform duration-300 group-hover:scale-125" />
                </button>
              ) : null}
            </div>
          </div>

          {/* MOBILE SINGLE-SHEET FLIPPING BOOK VIEW (< 768px) */}
          <div
            key={`mobile-page-${currentPage}`}
            className={`md:hidden rounded-[12px] bg-[#D3A67F] border border-[#8E5F3B] overflow-hidden divide-y divide-[#8E5F3B]/45 ${
              mobileAnimDir === "next"
                ? "animate-book-mobile-next"
                : mobileAnimDir === "prev"
                  ? "animate-book-mobile-prev"
                  : ""
            }`}
          >
            {renderLeftPage(currentPage)}
            {renderRightPage(currentPage)}
          </div>
        </div>

        {/* ===================================================================
            BOOK NAVIGATION BAR DIRECTLY BELOW THE BOOK
           =================================================================== */}
        <div
          className={`flex flex-wrap items-center gap-3 px-2 shrink-0 ${
            fullViewport
              ? "mt-3 justify-center"
              : "mt-7 flex-col sm:flex-row justify-between"
          }`}
        >
          <button
            type="button"
            onClick={handlePrev}
            disabled={currentPage === 0 || flipState !== null}
            className={`${
              fullViewport ? "w-auto" : "w-full sm:w-auto"
            } inline-flex items-center justify-center gap-2 rounded-full border px-5 py-2 text-[13.5px] font-medium shadow-xs transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${
              fullViewport
                ? "border-white/25 bg-white/12 text-[#FFF8F6] hover:bg-white/22"
                : "border-[#E4C5CC] bg-[#FFF9F6] text-[#542834] hover:bg-[#F8E4E9]"
            }`}
          >
            <ArrowLeftIcon className="w-3.5 h-3.5" />
            <span>Previous page</span>
          </button>

          <div
            role="tablist"
            aria-label="Select memory book page"
            className="flex items-center gap-2"
          >
            {pages.map((p, idx) => {
              const isActive =
                (flipState ? flipState.to : currentPage) === idx;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Open page ${idx + 1}: ${p.title}`}
                  disabled={flipState !== null}
                  onClick={() => turnToPage(idx)}
                  className={`h-9 min-w-[38px] rounded-full px-3 text-[13px] font-medium transition-all cursor-pointer ${
                    isActive
                      ? fullViewport
                        ? "bg-[#FFFDF9] text-[#7A0B1C] shadow-md"
                        : "bg-[#6B2737] text-[#FFF9F6] shadow-[0_6px_16px_rgba(107,39,55,0.28)]"
                      : fullViewport
                        ? "bg-white/12 text-[#FFEFF2] border border-white/20 hover:bg-white/22"
                        : "bg-[#FFF9F6] text-[#6A4A53] border border-[#E6C9D0] hover:bg-[#F8E4E9]"
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleNext}
            disabled={currentPage === totalPages - 1 || flipState !== null}
            className={`${
              fullViewport ? "w-auto" : "w-full sm:w-auto"
            } inline-flex items-center justify-center gap-2 rounded-full px-5 py-2 text-[13.5px] font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${
              fullViewport
                ? "bg-[#FFFDF9] text-[#7A0B1C] shadow-md hover:bg-[#FDECEF]"
                : "bg-[#6B2737] text-[#FFF9F6] shadow-[0_10px_24px_rgba(107,39,55,0.24)] hover:bg-[#4E1A27]"
            }`}
          >
            <span>Next page</span>
            <ArrowLeftIcon className="w-3.5 h-3.5 rotate-180" />
          </button>
        </div>

        {!fullViewport ? (
          <p
            aria-live="polite"
            className="mt-3 text-center text-[13px] text-[#6E6153]"
          >
            {activePageMeta.pageLabel} · {activePageMeta.title}
          </p>
        ) : null}
      </div>

      {/* Bottom Back CTA (standalone mode only) */}
      {!fullViewport && onBack ? (
        <div className="mt-10 flex justify-center">
          <InteractiveButton variant="outline" onClick={onBack}>
            <ArrowLeftIcon className="w-3.5 h-3.5" />
            <span>Back to Other Gifts</span>
          </InteractiveButton>
        </div>
      ) : null}

      {/* Clean Captionless Photo Lightbox Modal */}
      {selectedPhoto ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Memory photograph preview"
          onClick={() => setSelectedPhoto(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-5"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[540px] rounded-[8px] bg-[#FFFDF8] p-3 shadow-2xl border border-[#E6DAC6]"
          >
            <button
              type="button"
              onClick={() => setSelectedPhoto(null)}
              aria-label="Close photo"
              className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-[#2B241E]/85 text-white hover:bg-[#2B241E] transition-colors cursor-pointer"
            >
              <CloseIcon className="w-4 h-4" />
            </button>
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[4px] bg-[#F2ECE1]">
              <Image
                src={selectedPhoto.src}
                alt="Helena and Papoi memory"
                fill
                sizes="540px"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
