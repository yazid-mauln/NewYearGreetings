"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { GIFT_CONFIG, type MemoryPhoto } from "../data/gift-config";
import { assetPath } from "../lib/asset-path";
import { prefersReducedMotion } from "../lib/motion-engine";
import { playCameraShutter, playPageFlip } from "../lib/sound-engine";
import { ArrowLeftIcon, CloseIcon, HeartIcon } from "./icons";
import { InteractiveButton } from "./InteractiveButton";
import { LazyPingu3DViewer } from "./Pingu3DClient";

interface ScrapbookChapterProps {
  onBack: () => void;
}

interface FlipState {
  from: number;
  to: number;
  direction: "next" | "prev";
}

const FLIP_DURATION_MS = 820;

export function ScrapbookChapter({ onBack }: ScrapbookChapterProps) {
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

  const flipTimerRef = useRef<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  // Preload all 4 book spread photos and botanical illustrations on mount for instant zero-flash page turns
  useEffect(() => {
    const preloadUrls = [
      ...memories.map((m) => m.src),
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

  // Keyboard navigation: ArrowRight / ArrowLeft flip pages; Escape closes photo lightbox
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
    if (delta < 0) {
      handleNext();
    } else {
      handlePrev();
    }
  };

  const triggerDigicamShutter = () => {
    playCameraShutter();
    setDigicamFlash(true);
    window.setTimeout(() => setDigicamFlash(false), 180);
  };

  /**
   * Renders the LEFT page of any spread (0..3).
   * When rendered inside a 3D flipping leaf clone (`isLeafClone === true`),
   * Page 0 uses a lightweight illustrated card so Three.js WebGL does not mount twice.
   */
  const renderLeftPage = (pageIdx: number, isLeafClone = false) => {
    const page = pages[pageIdx];
    const primaryPhoto = memories[page.primaryPhotoIndex] ?? memories[0];

    if (pageIdx === 0) {
      return (
        <div className="h-full p-7 sm:p-9 md:pr-11 flex flex-col justify-between gap-5 bg-[#FFFDF8]">
          <div>
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="font-serif text-[3.2rem] sm:text-[3.8rem] font-semibold leading-none tracking-[-0.03em] text-[#7D2F3B]">
                {scrapbook.yearTitle}
              </h2>
              <span className="text-[12px] font-medium text-[#75685A]">
                {page.dateLabel}
              </span>
            </div>

            <p className="mt-3 text-[15px] leading-relaxed text-[#4F443A]">
              {page.story}
            </p>
          </div>

          <div className="my-1">
            {isLeafClone ? (
              <div className="h-[205px] sm:h-[225px] w-full flex flex-col items-center justify-center rounded-[14px] bg-[#FAF4E8] border border-[#EAE0CE] px-6 text-center">
                <div className="relative h-24 w-24">
                  <Image
                    src={assetPath("/images/flowers/flower-1.png")}
                    alt=""
                    fill
                    sizes="96px"
                    className="object-contain"
                  />
                </div>
                <p className="mt-2 font-serif text-[1.15rem] text-[#5B4C3E]">
                  Pingu &amp; {recipientName} · {year}
                </p>
              </div>
            ) : (
              <LazyPingu3DViewer
                modelPath="/models/pingu3.fbx"
                fbxTextures={{
                  map: "/textures/pingu_col.png",
                  normalMap: "/textures/Clay_001_normal.jpg",
                  roughnessMap: "/textures/Clay_001_roughness.jpg",
                }}
                voiceVariant="pinga"
                showBubbleOnlyOnTap
                speechQuotes={[
                  "Noot noot! This is the first page of our 2027 memory book!",
                  "Click Next page to flip through our photos.",
                  "Happy New Year 2027, Helena!",
                ]}
                heightClassName="h-[225px] sm:h-[250px]"
                maxWidthClassName="max-w-[300px]"
              />
            )}
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-[#EFE6D6] text-[12px] text-[#7A6C5D]">
            <span>{page.locationLabel}</span>
            <span>Pg. 1</span>
          </div>
        </div>
      );
    }

    if (pageIdx === 1) {
      return (
        <div className="h-full p-7 sm:p-9 md:pr-11 flex flex-col justify-between gap-5 bg-[#FFFDF8]">
          <div>
            <p className="text-[12px] font-medium text-[#75685A]">
              {page.dateLabel}
            </p>
            <h2 className="mt-1.5 font-serif text-[2rem] sm:text-[2.3rem] font-normal leading-[1.12] tracking-[-0.015em] text-[#2B241E]">
              {page.title}
            </h2>
          </div>

          <button
            type="button"
            disabled={isLeafClone}
            onClick={() => setSelectedPhoto(primaryPhoto)}
            aria-label={`Enlarge photo ${primaryPhoto.caption}`}
            className="group relative w-full max-w-[355px] mx-auto rounded-[6px] bg-white p-2.5 pb-5 shadow-[0_12px_28px_rgba(70,52,38,0.12)] border border-[#EAE2D3] -rotate-1 transition-transform duration-300 hover:rotate-0 text-left cursor-pointer"
          >
            <span
              aria-hidden="true"
              className="washi-tape absolute -top-2.5 left-1/2 -translate-x-1/2 h-4 w-16 rounded-[1px]"
            />
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F2ECE1]">
              <Image
                src={primaryPhoto.src}
                alt={primaryPhoto.caption}
                fill
                loading="eager"
                sizes="(max-width: 768px) 84vw, 420px"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-2 px-1">
              <span className="font-serif text-[1rem] text-[#3F352B]">
                {primaryPhoto.caption}
              </span>
              <span className="text-[11px] text-[#7E7061]">
                {primaryPhoto.dateLabel}
              </span>
            </div>
          </button>

          <div className="flex items-center justify-between pt-3 border-t border-[#EFE6D6] text-[12px] text-[#7A6C5D]">
            <span>{page.locationLabel}</span>
            <span>Pg. 3</span>
          </div>
        </div>
      );
    }

    if (pageIdx === 2) {
      return (
        <div className="h-full p-7 sm:p-9 md:pr-11 flex flex-col justify-between gap-5 bg-[#FFFDF8]">
          <div>
            <p className="text-[12px] font-medium text-[#75685A]">
              {page.dateLabel}
            </p>
            <h2 className="mt-1.5 font-serif text-[2rem] sm:text-[2.3rem] font-normal leading-[1.12] tracking-[-0.015em] text-[#2B241E]">
              {page.title}
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#4F443A]">
              {page.story}
            </p>
          </div>

          {/* Vintage 2027 Keepsake Ticket Stub */}
          <div className="rounded-[10px] border border-dashed border-[#BDAF95] bg-[#F8F0DE] px-5 py-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-[12px] font-semibold tracking-[0.06em] text-[#5F4E3B]">
                {scrapbook.ticketTitle}
              </p>
              <p className="mt-1 font-serif text-[1rem] text-[#3F3428]">
                {scrapbook.ticketMeta}
              </p>
            </div>
            <HeartIcon className="w-5 h-5 shrink-0 text-[#B86A75]" />
          </div>

          <div className="rounded-[6px] bg-[#FAF0BC] px-4 py-3.5 shadow-[0_6px_16px_rgba(95,78,36,0.1)] border border-[#EAD992] -rotate-1">
            <p className="font-script text-[1.28rem] leading-snug text-[#463B25]">
              {page.handwrittenNote}
            </p>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-[#EFE6D6] text-[12px] text-[#7A6C5D]">
            <span>{page.locationLabel}</span>
            <span>Pg. 5</span>
          </div>
        </div>
      );
    }

    // Page 4 Left (Index 3): Finale featured photo + 4-frame contact strip
    return (
      <div className="h-full p-7 sm:p-9 md:pr-11 flex flex-col justify-between gap-5 bg-[#FFFDF8]">
        <div>
          <p className="text-[12px] font-medium text-[#75685A]">
            {page.dateLabel}
          </p>
          <h2 className="mt-1.5 font-serif text-[2rem] sm:text-[2.3rem] font-normal leading-[1.12] tracking-[-0.015em] text-[#2B241E]">
            {page.title}
          </h2>
        </div>

        <button
          type="button"
          disabled={isLeafClone}
          onClick={() => setSelectedPhoto(primaryPhoto)}
          aria-label={`Enlarge photo ${primaryPhoto.caption}`}
          className="group relative w-full max-w-[310px] mx-auto rounded-[6px] bg-white p-2 pb-4 shadow-[0_12px_28px_rgba(70,52,38,0.12)] border border-[#EAE2D3] rotate-1 transition-transform duration-300 hover:rotate-0 text-left cursor-pointer"
        >
          <span
            aria-hidden="true"
            className="washi-tape absolute -top-2.5 left-1/2 -translate-x-1/2 h-4 w-16 rounded-[1px]"
          />
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F2ECE1]">
            <Image
              src={primaryPhoto.src}
              alt={primaryPhoto.caption}
              fill
              loading="eager"
              sizes="(max-width: 768px) 84vw, 320px"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </div>
          <p className="mt-2 text-center font-serif text-[0.94rem] text-[#453A30]">
            {primaryPhoto.caption}
          </p>
        </button>

        {/* Mini 4-memory film strip preview */}
        <div className="grid grid-cols-4 gap-2 w-full max-w-[310px] mx-auto">
          {[memories[0], memories[4], memories[6], memories[9]]
            .filter(Boolean)
            .map((photo) => (
              <button
                key={photo.id}
                type="button"
                disabled={isLeafClone}
                onClick={() => setSelectedPhoto(photo)}
                aria-label={`View photo ${photo.caption}`}
                className="relative aspect-square overflow-hidden rounded-[4px] border border-[#E4D9C7] bg-[#F2ECE1] transition-transform duration-200 hover:scale-105 cursor-pointer"
              >
                <Image
                  src={photo.src}
                  alt={photo.caption}
                  fill
                  loading="eager"
                  sizes="90px"
                  className="object-cover object-[50%_22%]"
                />
              </button>
            ))}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-[#EFE6D6] text-[12px] text-[#7A6C5D]">
          <span>{page.locationLabel}</span>
          <span>Pg. 7</span>
        </div>
      </div>
    );
  };

  /**
   * Renders the RIGHT page of any spread (0..3).
   */
  const renderRightPage = (pageIdx: number, isLeafClone = false) => {
    const page = pages[pageIdx];
    const primaryPhoto = memories[page.primaryPhotoIndex] ?? memories[0];
    const secondaryPhoto = memories[page.secondaryPhotoIndex] ?? memories[1];

    if (pageIdx === 0) {
      return (
        <div className="h-full p-7 sm:p-9 md:pl-11 flex flex-col justify-between gap-5 bg-[#FCF8EF]">
          <div>
            <p className="text-[12px] font-medium text-[#75685A]">
              First keepsake photo
            </p>
            <h3 className="mt-1 font-serif text-[1.75rem] font-normal leading-tight text-[#2B241E]">
              {page.title}
            </h3>
          </div>

          <button
            type="button"
            disabled={isLeafClone}
            onClick={() => setSelectedPhoto(primaryPhoto)}
            aria-label={`Enlarge photo ${primaryPhoto.caption}`}
            className="group relative w-full max-w-[335px] mx-auto rounded-[5px] bg-white p-2 pb-4 shadow-[0_12px_26px_rgba(70,52,38,0.12)] border border-[#EAE2D3] rotate-1 transition-transform duration-300 hover:rotate-0 text-left cursor-pointer"
          >
            <span
              aria-hidden="true"
              className="washi-tape absolute -top-2.5 left-1/2 -translate-x-1/2 h-4 w-16 rounded-[1px]"
            />
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F2ECE1]">
              <Image
                src={primaryPhoto.src}
                alt={primaryPhoto.caption}
                fill
                loading="eager"
                sizes="(max-width: 768px) 84vw, 420px"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>
            <p className="mt-2.5 text-center font-serif text-[0.98rem] text-[#453A30]">
              {primaryPhoto.caption}
            </p>
          </button>

          <div className="rounded-[5px] bg-[#FAF0BC] px-4 py-3.5 shadow-[0_6px_16px_rgba(95,78,36,0.1)] border border-[#EAD992] -rotate-1">
            <p className="font-script text-[1.26rem] leading-snug text-[#463B25]">
              {page.handwrittenNote}
            </p>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-[#EAE0CE] text-[12px] text-[#7A6C5D]">
            <span>{recipientName} · {year}</span>
            <span>Pg. 2</span>
          </div>
        </div>
      );
    }

    if (pageIdx === 1) {
      return (
        <div className="h-full p-7 sm:p-9 md:pl-11 flex flex-col justify-between gap-5 bg-[#FCF8EF]">
          <div>
            <p className="text-[15px] leading-[1.7] text-[#463C32]">
              {page.story}
            </p>
            <div className="mt-4 rounded-[6px] bg-[#FAF0BC] px-4 py-3.5 shadow-[0_6px_16px_rgba(95,78,36,0.1)] border border-[#EAD992] rotate-1">
              <p className="font-script text-[1.26rem] leading-snug text-[#463B25]">
                {page.handwrittenNote}
              </p>
            </div>
          </div>

          {/* Interactive Compact Silver Digital Camera Preview */}
          <button
            type="button"
            disabled={isLeafClone}
            onClick={triggerDigicamShutter}
            aria-label="Click digital camera shutter for snapshot flash"
            className="w-full rounded-[16px] bg-gradient-to-b from-[#DDD8CE] via-[#CCC6BA] to-[#B7B0A3] p-3.5 text-left shadow-[0_12px_26px_rgba(52,43,34,0.18)] border border-white/65 active:scale-[0.99] cursor-pointer"
          >
            <div className="flex items-center justify-between px-1 pb-2 text-[10px] font-medium tracking-[0.14em] text-[#453F38]">
              <span>Helena Cam 27</span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#C94F5E]" />
                <span>{secondaryPhoto.dateLabel}</span>
              </span>
            </div>

            <div className="grid grid-cols-[1.48fr_0.52fr] gap-3 items-center">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[6px] bg-[#1D1B1A] ring-2 ring-[#3B3632]">
                <Image
                  src={secondaryPhoto.src}
                  alt={secondaryPhoto.caption}
                  fill
                  loading="eager"
                  sizes="220px"
                  className={`object-cover transition-opacity duration-200 ${
                    digicamFlash ? "opacity-40" : "opacity-95"
                  }`}
                />
                <span className="absolute bottom-1.5 right-2 rounded bg-black/55 px-1.5 py-0.5 text-[10px] font-mono text-[#FCE9C5]">
                  01.01.{year}
                </span>
              </div>

              <div className="flex flex-col items-center justify-center gap-2">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E8E3D9] shadow-inner border border-[#9E968A]">
                  <div className="h-5 w-5 rounded-full bg-[#C8C1B4] border border-[#8E867A]" />
                </div>
                <span className="text-[10px] font-medium text-[#4B443C]">
                  Snap
                </span>
              </div>
            </div>
          </button>

          <div className="flex items-center justify-between pt-3 border-t border-[#EAE0CE] text-[12px] text-[#7A6C5D]">
            <span>{recipientName} · {year}</span>
            <span>Pg. 4</span>
          </div>
        </div>
      );
    }

    if (pageIdx === 2) {
      return (
        <div className="h-full p-7 sm:p-9 md:pl-11 flex flex-col justify-between gap-5 bg-[#FCF8EF]">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            {[primaryPhoto, secondaryPhoto].map((photo, idx) => (
              <button
                key={photo.id}
                type="button"
                disabled={isLeafClone}
                onClick={() => setSelectedPhoto(photo)}
                aria-label={`Enlarge photo ${photo.caption}`}
                className={`group relative rounded-[4px] bg-white p-2 pb-5 shadow-[0_10px_22px_rgba(70,52,38,0.12)] border border-[#EAE2D3] transition-transform duration-300 hover:rotate-0 text-left cursor-pointer ${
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
                    alt={photo.caption}
                    fill
                    loading="eager"
                    sizes="180px"
                    className="object-cover object-[50%_20%] transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                </div>
                <p className="mt-2.5 text-center font-serif text-[0.86rem] leading-tight text-[#4C4136]">
                  {photo.caption}
                </p>
              </button>
            ))}
          </div>

          {/* Pressed flower botanical keepsake corner */}
          <div className="rounded-[14px] bg-[#FFFDF8] px-5 py-4 border border-[#E8DEC9] flex items-center gap-4">
            <div className="relative h-16 w-16 shrink-0">
              <Image
                src={assetPath("/images/flowers/flower-2.png")}
                alt="Pressed rose keepsake for Helena"
                fill
                loading="eager"
                sizes="64px"
                className="object-contain"
              />
            </div>
            <div>
              <p className="font-serif text-[1.12rem] text-[#2B241E]">
                Flowers that never fade
              </p>
              <p className="mt-0.5 text-[13px] leading-relaxed text-[#5F5347]">
                Pressed right into this page as a warm reminder whenever you
                miss me.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-[#EAE0CE] text-[12px] text-[#7A6C5D]">
            <span>{recipientName} · {year}</span>
            <span>Pg. 6</span>
          </div>
        </div>
      );
    }

    // Page 4 Right (Index 3): Closing Promise & Restart Book
    return (
      <div className="h-full p-7 sm:p-9 md:pl-11 flex flex-col justify-between gap-6 bg-[#FCF8EF]">
        <div>
          <p className="text-[12px] font-medium text-[#75685A]">
            Closing note
          </p>
          <h3 className="mt-1.5 font-serif text-[1.95rem] font-normal leading-tight text-[#2B241E]">
            For the pages still to come
          </h3>
          <p className="mt-4 text-[15px] leading-[1.75] text-[#463C32]">
            {page.story}
          </p>
        </div>

        <div className="rounded-[14px] bg-[#FAF2D6] px-6 py-5 border border-[#E8DCBA] shadow-[0_8px_20px_rgba(92,77,50,0.08)]">
          <p className="font-script text-[1.4rem] leading-snug text-[#463B25]">
            {page.handwrittenNote}
          </p>
          <div className="mt-4 pt-3 border-t border-[#E5D7AE] flex items-center justify-between">
            <span className="font-serif text-[1.08rem] font-medium text-[#24422C]">
              {senderShortName}
            </span>
            <button
              type="button"
              disabled={isLeafClone}
              onClick={() => turnToPage(0)}
              className="text-[12.5px] font-medium text-[#7D2F3B] underline underline-offset-4 hover:text-[#24422C] transition-colors cursor-pointer"
            >
              Back to page 1
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-[#EAE0CE] text-[12px] text-[#7A6C5D]">
          <span>{recipientName} · {year}</span>
          <span>Pg. 8</span>
        </div>
      </div>
    );
  };

  // Determine what sits underneath during a 3D desktop page flip
  const baseLeftIdx =
    flipState && flipState.direction === "prev" ? flipState.to : currentPage;
  const baseRightIdx =
    flipState && flipState.direction === "next" ? flipState.to : currentPage;

  // Determine front & back faces of the physically turning 3D leaf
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
    <div className="animate-gentle-reveal w-full">
      {/* Clean Top Bar */}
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
          Memory Book {year} · {displayPageNum} / {totalPages}
        </span>
      </div>

      {/* Intro Heading */}
      <header className="text-center max-w-[540px] mx-auto mb-8">
        <h1 className="font-serif text-[clamp(2.3rem,5vw,3.3rem)] font-normal leading-[1.06] tracking-[-0.02em] text-[#2B241E]">
          2027 Scrapbook
        </h1>
        <p className="mt-2.5 text-[15px] leading-relaxed text-[#5C5044]">
          {scrapbook.intro}
        </p>
      </header>

      {/* =====================================================================
          HARDCOVER 4-PAGE 3D ANIMATED BOOK
         ===================================================================== */}
      <div
        onTouchStart={handleBookTouchStart}
        onTouchEnd={handleBookTouchEnd}
        className="relative mx-auto w-full max-w-[1020px]"
      >
        {/* Hardcover wine-linen book binding shell (rigid, unchanging physical proportions) */}
        <div
          id="scrapbook-hardcover-shell"
          className="relative rounded-[22px] bg-[#4C2B35] p-2.5 sm:p-3.5 md:px-5 md:py-3.5 shadow-[0_28px_68px_rgba(52,32,38,0.28)] border border-[#6E4450]/60"
        >
          {/* Dynamic physical paper stack edges on left & right (desktop) */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-4 bottom-4 left-2 rounded-l-[6px] bg-[repeating-linear-gradient(90deg,#EFE7D7_0px,#EFE7D7_2px,#D5C8B2_2px,#D5C8B2_3px)] transition-all duration-500"
            style={{ width: `${leftStackThickness + 6}px` }}
          />
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-4 bottom-4 right-2 rounded-r-[6px] bg-[repeating-linear-gradient(90deg,#EFE7D7_0px,#EFE7D7_2px,#D5C8B2_2px,#D5C8B2_3px)] transition-all duration-500"
            style={{ width: `${rightStackThickness + 6}px` }}
          />

          {/* DESKTOP 2-PAGE OPEN BOOK SPREAD WITH REAL 3D PAGE-TURN LEAF (STRICT FIXED HEIGHT) */}
          <div
            className="hidden md:block relative rounded-[14px] bg-[#FFFDF8] border border-[#DDD0BC] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.6)]"
            style={{ perspective: "2200px" }}
          >
            {/* Base open spread (Left & Right pages locked to exact 610px height across all 4 spreads) */}
            <div className="grid grid-cols-2 h-[610px] relative">
              {/* Underlying Left Page */}
              <div className="relative h-full border-r border-[#E6DAC7] rounded-l-[13px] overflow-hidden">
                {renderLeftPage(baseLeftIdx)}
                {/* Subtle left spine gutter shadow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-black/[0.08] via-black/[0.025] to-transparent"
                />
              </div>

              {/* Underlying Right Page */}
              <div className="relative h-full rounded-r-[13px] overflow-hidden">
                {renderRightPage(baseRightIdx)}
                {/* Subtle right spine gutter shadow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-black/[0.07] via-black/[0.02] to-transparent"
                />
              </div>

              {/* Center stitched book spine line */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[3px] bg-gradient-to-r from-[#C8B9A3]/55 via-[#8B7862]/45 to-[#C8B9A3]/55 z-10"
              />

              {/* Subtle sweeping shadow cast across the open spread while a leaf turns */}
              {flipState ? (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-20 rounded-[13px] bg-[radial-gradient(ellipse_at_50%_50%,rgba(44,30,22,0.28),transparent_70%)] animate-book-shade"
                />
              ) : null}

              {/* REAL 3D TURNING LEAF OVERLAY */}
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
                  {/* Front of turning leaf (Right page) */}
                  <div
                    className="absolute inset-0 rounded-r-[13px] bg-[#FCF8EF] border-l border-[#DFD2BC] shadow-[-12px_6px_30px_rgba(44,30,22,0.22)] overflow-hidden"
                    style={{ backfaceVisibility: "hidden" }}
                  >
                    {renderRightPage(leafFrontIdx, true)}
                    <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-black/[0.11] to-transparent" />
                  </div>

                  {/* Back of turning leaf (Left page revealed as leaf folds over spine) */}
                  <div
                    className="absolute inset-0 rounded-l-[13px] bg-[#FFFDF8] border-r border-[#DFD2BC] shadow-[12px_6px_30px_rgba(44,30,22,0.22)] overflow-hidden"
                    style={{
                      transform: "rotateY(180deg)",
                      backfaceVisibility: "hidden",
                    }}
                  >
                    {renderLeftPage(leafBackIdx, true)}
                    <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-black/[0.11] to-transparent" />
                  </div>
                </div>
              ) : null}

              {/* Interactive tactile page corner curls for direct mouse click */}
              {currentPage > 0 && !flipState ? (
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Turn to previous page"
                  title="Previous page"
                  className="group absolute left-0 bottom-0 z-20 h-14 w-14 flex items-end justify-start p-2.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#24422C]"
                >
                  <span className="block h-5 w-5 rounded-tr-[6px] border-t border-r border-[#CBBBA3] bg-gradient-to-tr from-[#E8DCC7] to-[#FFFDF8] shadow-xs transition-transform duration-300 group-hover:scale-125" />
                </button>
              ) : null}

              {currentPage < totalPages - 1 && !flipState ? (
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Turn to next page"
                  title="Next page"
                  className="group absolute right-0 bottom-0 z-20 h-14 w-14 flex items-end justify-end p-2.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#24422C]"
                >
                  <span className="block h-5 w-5 rounded-tl-[6px] border-t border-l border-[#CBBBA3] bg-gradient-to-tl from-[#E8DCC7] to-[#FFFDF8] shadow-xs transition-transform duration-300 group-hover:scale-125" />
                </button>
              ) : null}
            </div>
          </div>

          {/* MOBILE SINGLE-SHEET FLIPPING BOOK VIEW (< 768px) */}
          <div
            key={`mobile-page-${currentPage}`}
            className={`md:hidden rounded-[14px] bg-[#FFFDF8] border border-[#DDD0BC] overflow-hidden divide-y divide-[#EAE0CE] ${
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
        <div className="mt-7 flex flex-col sm:flex-row items-center justify-between gap-4 px-1">
          {/* Prev Page Button */}
          <button
            type="button"
            onClick={handlePrev}
            disabled={currentPage === 0 || flipState !== null}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-[#D8CBB7] bg-[#FFFDF8] px-5 py-2.5 text-[14px] font-medium text-[#3C332B] shadow-xs transition-all hover:bg-[#F2E9DA] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ArrowLeftIcon className="w-3.5 h-3.5" />
            <span>Previous page</span>
          </button>

          {/* Direct 1..4 Page Selector Pills */}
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
                      ? "bg-[#24422C] text-[#FBF6EE] shadow-sm"
                      : "bg-[#FFFDF8] text-[#5B5044] border border-[#DFD3BF] hover:bg-[#F2E9DA]"
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          {/* Next Page Button */}
          <button
            type="button"
            onClick={handleNext}
            disabled={currentPage === totalPages - 1 || flipState !== null}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#24422C] px-5 py-2.5 text-[14px] font-medium text-[#FBF6EE] shadow-sm transition-all hover:bg-[#193120] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <span>Next page</span>
            <ArrowLeftIcon className="w-3.5 h-3.5 rotate-180" />
          </button>
        </div>

        <p
          aria-live="polite"
          className="mt-3 text-center text-[13px] text-[#6E6153]"
        >
          {activePageMeta.pageLabel} · {activePageMeta.title}
        </p>
      </div>

      {/* Bottom Back CTA */}
      <div className="mt-10 flex justify-center">
        <InteractiveButton variant="outline" onClick={onBack}>
          <ArrowLeftIcon className="w-3.5 h-3.5" />
          <span>Back to Other Gifts</span>
        </InteractiveButton>
      </div>

      {/* Photo Lightbox Modal for inspecting any Scrapbook photo up close */}
      {selectedPhoto ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Memory photo: ${selectedPhoto.caption}`}
          onClick={() => setSelectedPhoto(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-5"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[520px] rounded-[10px] bg-[#FFFDF8] p-3.5 pb-6 shadow-2xl border border-[#E6DAC6]"
          >
            <button
              type="button"
              onClick={() => setSelectedPhoto(null)}
              aria-label="Close photo"
              className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-[#2B241E]/80 text-white hover:bg-[#2B241E] transition-colors cursor-pointer"
            >
              <CloseIcon className="w-4 h-4" />
            </button>
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[6px] bg-[#F2ECE1]">
              <Image
                src={selectedPhoto.src}
                alt={selectedPhoto.caption}
                fill
                sizes="520px"
                className="object-cover"
              />
            </div>
            <div className="mt-3.5 flex items-baseline justify-between gap-3 px-1">
              <p className="font-serif text-[1.2rem] text-[#2B241E]">
                {selectedPhoto.caption}
              </p>
              <span className="text-[12px] text-[#6F6254]">
                {selectedPhoto.dateLabel}
              </span>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
