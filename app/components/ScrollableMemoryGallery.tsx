"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { GIFT_CONFIG } from "../data/gift-config";
import {
  ARCHIVE_PHOTOS_V2,
  type ArchivePhoto,
} from "../data/memories-v2";
import { assetPath } from "../lib/asset-path";
import { playCameraShutter } from "../lib/sound-engine";
import { CloseIcon, HeartIcon, ReplayIcon, SparkleFloralIcon } from "./icons";
import { InteractiveButton } from "./InteractiveButton";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface ScrollableMemoryGalleryProps {
  onOpenClosing?: () => void;
  onReplayEnvelope: () => void;
}

function CrimsonWaxSeal({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`relative flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#C9424D_0%,#9E222B_58%,#6E141B_100%)] shadow-[0_8px_20px_rgba(0,0,0,0.45),inset_0_2px_4px_rgba(255,190,190,0.35)] ring-4 ring-[#8E1C25]/80 ${className}`}
    >
      <div className="flex h-11 w-11 sm:h-14 sm:w-14 items-center justify-center rounded-full border border-[#E58A92]/40">
        <HeartIcon className="w-5 h-5 sm:w-6 sm:h-6 text-[#F7C6CA]/85" />
      </div>
    </div>
  );
}

function PaperclipSvg({
  color = "#C9433B",
  className = "",
}: {
  color?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 44 100"
      fill="none"
      stroke={color}
      strokeWidth={4.2}
      strokeLinecap="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M14 28v44a10 10 0 0 0 20 0V20a14 14 0 0 0-28 0v54a18 18 0 0 0 36 0V36" />
    </svg>
  );
}

export function ScrollableMemoryGallery({
  onOpenClosing,
  onReplayEnvelope,
}: ScrollableMemoryGalleryProps) {
  const galleryRef = useRef<HTMLDivElement | null>(null);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [cameraPhotoIdx, setCameraPhotoIdx] = useState(3);
  const [shutterFlash, setShutterFlash] = useState(false);

  const { recipientName, year } = GIFT_CONFIG;
  const photos = ARCHIVE_PHOTOS_V2; // All 60 unique photos, zero duplicates!

  // Partition ALL 60 unique photos cleanly across the 5 Our Memories spreads (10 + 12 + 12 + 14 + 12 = 60)
  const s1Hero = photos[3]; // Candlelit lantern dinner
  const s1SidePolaroids = [photos[0], photos[1], photos[2]];
  const s1Medallions = photos.slice(4, 10); // 6 round medallions

  const s2LeftPhotos = photos.slice(10, 16); // 6 prints on left album page
  const s2RightPhotos = photos.slice(16, 22); // 6 prints on right album page

  const s3Instax1 = photos[22];
  const s3Instax2 = photos[23];
  const s3InstaxFan = photos.slice(24, 34); // 10 instax prints below postcard

  const s4LeftHero = photos[34];
  const s4RightHero = photos[35];
  const s4ScatterPhotos = photos.slice(36, 48); // 12 tilted polaroids

  // 3 vertical 4-frame photobooth strips on Spread 5 (12 photos: indices 48..59)
  const stripA = photos.slice(48, 52);
  const stripB = photos.slice(52, 56);
  const stripC = photos.slice(56, 60);

  const openPhoto = (photo: ArchivePhoto) => {
    const idx = photos.findIndex((p) => p.id === photo.id);
    if (idx >= 0) setSelectedIdx(idx);
  };

  const handleShutterClick = () => {
    playCameraShutter();
    setShutterFlash(true);
    setCameraPhotoIdx((prev) => (prev + 1) % photos.length);
    window.setTimeout(() => setShutterFlash(false), 180);
  };

  useEffect(() => {
    if (selectedIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedIdx(null);
      } else if (e.key === "ArrowRight") {
        setSelectedIdx((prev) =>
          prev === null ? null : (prev + 1) % photos.length
        );
      } else if (e.key === "ArrowLeft") {
        setSelectedIdx((prev) =>
          prev === null ? null : (prev - 1 + photos.length) % photos.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [photos.length, selectedIdx]);

  // GSAP ScrollTrigger subtle multi-layer scrubbed parallax (zero scroll traps!)
  useEffect(() => {
    const root = galleryRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.to(".gallery-ambient-glow", {
        yPercent: 16,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });

      const s3 = root.querySelector<HTMLElement>("#memory-spread-3");
      if (s3) {
        gsap.fromTo(
          s3.querySelector(".s3-print-left"),
          { y: 64, rotate: 0 },
          {
            y: -8,
            rotate: -7,
            ease: "none",
            scrollTrigger: {
              trigger: s3,
              start: "top 85%",
              end: "center center",
              scrub: 0.7,
            },
          }
        );
        gsap.fromTo(
          s3.querySelector(".s3-print-right"),
          { y: 78, rotate: 0 },
          {
            y: -12,
            rotate: 7,
            ease: "none",
            scrollTrigger: {
              trigger: s3,
              start: "top 85%",
              end: "center center",
              scrub: 0.7,
            },
          }
        );
      }

      gsap.utils.toArray<HTMLElement>("[data-spread]").forEach((spread) => {
        const items = spread.querySelectorAll<HTMLElement>("[data-m-reveal]");
        if (!items.length) return;
        gsap.from(items, {
          autoAlpha: 0,
          y: 26,
          duration: 0.7,
          stagger: 0.06,
          ease: "power3.out",
          clearProps: "opacity,visibility,transform",
          scrollTrigger: {
            trigger: spread,
            start: "top 84%",
            once: true,
          },
        });
      });
    }, root);

    return () => mm.revert();
  }, []);

  const activePhoto = selectedIdx !== null ? photos[selectedIdx] : null;

  return (
    <div
      ref={galleryRef}
      id="memory-gallery-root"
      aria-label="Helena's 60-photo keepsake memory gallery"
      className="relative w-full bg-[#1A0F14] text-[#FFF7F4] overflow-x-clip"
    >
      {/* Warm candlelit rose-plum ambient parallax glow */}
      <div
        aria-hidden="true"
        className="gallery-ambient-glow pointer-events-none absolute -top-24 inset-x-0 h-[120vh] bg-[radial-gradient(circle_at_50%_18%,rgba(196,86,114,0.28),transparent_56%)]"
      />

      {/* =====================================================================
          SPREAD 1: "To my dearest Helena" Keepsake Desk (10 unique photos)
         ===================================================================== */}
      <section
        id="memory-spread-1"
        data-spread
        className="relative min-h-[100svh] w-full flex items-center justify-center px-5 sm:px-10 md:px-14 py-20 border-t border-white/10 overflow-hidden"
      >
        <div className="relative mx-auto w-full max-w-[1140px]">
          <p
            data-m-reveal
            className="mb-9 text-center text-[11px] tracking-[0.26em] uppercase text-[#E8DBD4]"
          >
            OUR MEMORIES · CHAPTER 01 OF 05
          </p>

          <div className="relative mx-auto max-w-[920px] flex flex-col md:flex-row items-center justify-center gap-6">
            {/* Open Cream Envelope Sheet */}
            <div
              data-m-reveal
              className="relative w-full max-w-[460px] rounded-[6px] bg-[#F5EDD6] px-8 sm:px-10 py-12 sm:py-14 text-[#433629] shadow-[0_26px_64px_rgba(0,0,0,0.58)] -rotate-1"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-20 border-b border-[#DFD2B0]/70 bg-gradient-to-b from-[#EDE2C5]/60 to-transparent"
                style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)" }}
              />
              <h2 className="relative z-10 font-script text-[2.45rem] sm:text-[3rem] leading-[1.08] text-[#4C3D2E]">
                To my dearest
                <br />
                {GIFT_CONFIG.nickname}
              </h2>
              <p className="relative z-10 mt-3 text-[11px] tracking-[0.22em] uppercase text-[#7A6B57]">
                NEW YEAR KEEPSAKE · {year}
              </p>

              <CrimsonWaxSeal className="absolute -left-5 -bottom-7 sm:-left-7 sm:-bottom-8" />
            </div>

            {/* Right Stack: Captionless Polaroid + Interactive Silver Digicam */}
            <div className="relative flex flex-col items-center md:-ml-10 z-20 gap-4">
              <button
                data-m-reveal
                type="button"
                onClick={() => openPhoto(s1Hero)}
                aria-label="Enlarge memory photograph"
                className="group relative w-[230px] sm:w-[265px] rounded-[4px] bg-white p-2.5 pb-6 shadow-[0_18px_42px_rgba(0,0,0,0.55)] rotate-2 transition-transform duration-300 hover:rotate-0 hover:scale-[1.03] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B5C0]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#ECE5D8]">
                  <Image
                    src={s1Hero.src}
                    alt=""
                    fill
                    loading="lazy"
                    sizes="265px"
                    className="object-cover object-[50%_22%] transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
              </button>

              <button
                data-m-reveal
                type="button"
                onClick={handleShutterClick}
                aria-label="Click digital camera shutter to cycle through 60 memory photos"
                className="group relative w-[275px] sm:w-[310px] rounded-[18px] bg-gradient-to-b from-[#ECE9E3] via-[#D4CFC7] to-[#B7B1A7] p-4 text-left shadow-[0_22px_50px_rgba(0,0,0,0.6)] border border-white/75 -rotate-2 active:scale-[0.98] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B5C0]"
              >
                <div className="flex items-center justify-between text-[9.5px] font-semibold tracking-[0.22em] uppercase text-[#4B453F]">
                  <span>HELENA DIGICAM</span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="text-[8.5px] opacity-75">TAP SHUTTER</span>
                    <span className="h-2.5 w-7 rounded-full bg-[#3A3632]/80 group-hover:bg-[#9E222B] transition-colors" />
                  </span>
                </div>

                <div className="mt-2.5 flex items-center justify-between gap-4">
                  <div className="space-y-2">
                    <div
                      className={`h-5 w-11 rounded-[4px] border border-white/60 transition-colors ${
                        shutterFlash
                          ? "bg-white shadow-[0_0_24px_#fff]"
                          : "bg-gradient-to-r from-[#56514B] via-[#8E877E] to-[#56514B]"
                      }`}
                    />
                    <p className="font-serif italic text-[0.78rem] text-[#4E463E]">
                      60 frames · {year}
                    </p>
                  </div>

                  <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-[#F7F4EE] via-[#B8B2A7] to-[#6E685F] p-2 shadow-[inset_0_2px_6px_rgba(255,255,255,0.8),0_6px_16px_rgba(0,0,0,0.35)]">
                    <div className="flex h-full w-full items-center justify-center rounded-full bg-[#242120] ring-2 ring-[#8E877D]">
                      <div className="h-11 w-11 rounded-full bg-[radial-gradient(circle_at_35%_35%,#4F6B7A_0%,#181A1E_58%,#090A0B_100%)] ring-1 ring-white/20 transition-transform duration-300 group-hover:scale-110" />
                    </div>
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* 3 Tucked Captionless Polaroids + 6 Round Medallions */}
          <div className="mt-12 flex flex-col items-center gap-8">
            <div className="grid grid-cols-3 gap-4 sm:gap-6 max-w-[780px] w-full">
              {s1SidePolaroids.map((photo, idx) => {
                const tilts = ["-rotate-3", "rotate-1", "rotate-3"];
                return (
                  <button
                    key={photo.id}
                    data-m-reveal
                    type="button"
                    onClick={() => openPhoto(photo)}
                    aria-label="Enlarge memory photograph"
                    className={`group relative rounded-[4px] bg-white p-2 pb-5 shadow-[0_16px_38px_rgba(0,0,0,0.52)] transition-transform duration-300 hover:rotate-0 hover:scale-[1.04] cursor-pointer ${tilts[idx % tilts.length]}`}
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#ECE5D8]">
                      <Image
                        src={photo.src}
                        alt=""
                        fill
                        loading="lazy"
                        sizes="(max-width: 640px) 30vw, 240px"
                        className="object-cover object-[50%_22%]"
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3.5 sm:gap-5">
              {s1Medallions.map((item) => (
                <button
                  key={item.id}
                  data-m-reveal
                  type="button"
                  onClick={() => openPhoto(item)}
                  aria-label="Enlarge memory medallion"
                  className="relative h-20 w-20 sm:h-24 sm:w-24 overflow-hidden rounded-full border-4 border-white shadow-[0_12px_28px_rgba(0,0,0,0.5)] transition-transform duration-300 hover:scale-110 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B5C0]"
                >
                  <Image
                    src={item.src}
                    alt=""
                    fill
                    loading="lazy"
                    sizes="96px"
                    className="object-cover object-[50%_22%]"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SPREAD 2: Open Scrapbook Album + Canon LCD (12 unique photos)
         ===================================================================== */}
      <section
        id="memory-spread-2"
        data-spread
        className="relative min-h-[95svh] w-full flex items-center justify-center px-5 sm:px-10 md:px-14 py-20 overflow-hidden"
      >
        <div className="mx-auto w-full max-w-[1140px]">
          <p
            data-m-reveal
            className="mb-9 text-center text-[11px] tracking-[0.26em] uppercase text-[#E8DBD4]"
          >
            SCRAPBOOK ALBUM · 02 OF 05
          </p>

          <div
            data-m-reveal
            className="relative mx-auto max-w-[1060px] rounded-[24px] bg-[#FAF8F2] text-[#2D2620] shadow-[0_30px_80px_rgba(0,0,0,0.6)] overflow-hidden"
          >
            <div
              aria-hidden="true"
              className="hidden md:block pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-10 bg-gradient-to-r from-transparent via-black/[0.08] to-transparent z-10"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#E6DED0]">
              {/* Left Album Page: 6 Captionless Candid Prints */}
              <div className="relative p-6 sm:p-9 flex flex-col justify-center gap-4">
                <PaperclipSvg
                  color="#C9433B"
                  className="absolute left-5 top-5 w-8 h-16 z-20 drop-shadow -rotate-12"
                />

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 pt-3">
                  {s2LeftPhotos.map((photo, idx) => {
                    const tilts = [
                      "-rotate-2",
                      "rotate-1",
                      "-rotate-1",
                      "rotate-2",
                      "-rotate-2",
                      "rotate-1",
                    ];
                    return (
                      <button
                        key={photo.id}
                        type="button"
                        onClick={() => openPhoto(photo)}
                        aria-label="Enlarge album photograph"
                        className={`group relative aspect-[3/4] overflow-hidden rounded-[4px] bg-white p-1.5 pb-3.5 shadow-md border border-[#EAE2D4] transition-transform duration-300 hover:rotate-0 hover:scale-[1.04] cursor-pointer ${tilts[idx % tilts.length]}`}
                      >
                        <div className="relative h-full w-full overflow-hidden bg-[#EAE3D6]">
                          <Image
                            src={photo.src}
                            alt=""
                            fill
                            loading="lazy"
                            sizes="(max-width: 640px) 44vw, 180px"
                            className="object-cover object-[50%_22%] transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Album Page: Sticky Note + 6 Candid Prints + Canon LCD Playback (cycles all 60) */}
              <div className="relative p-6 sm:p-9 flex flex-col justify-between gap-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="rounded-[3px] bg-[#FAF0A8] px-4 py-3.5 shadow-[0_10px_22px_rgba(84,72,26,0.16)] border border-[#ECE08E] rotate-1 max-w-[215px]">
                    <p className="font-script text-[1.45rem] leading-[1.15] text-[#4C4123]">
                      Happy New Year {year}, my dear {recipientName}!
                    </p>
                  </div>

                  {/* Interactive Canon LCD cycling all 60 photos */}
                  <button
                    type="button"
                    onClick={handleShutterClick}
                    aria-label="Switch photo preview on camera screen"
                    className="group flex-1 min-w-[230px] rounded-[16px] bg-gradient-to-b from-[#DFD9CE] via-[#C8C2B6] to-[#B0A99C] p-3 text-left shadow-[0_14px_30px_rgba(40,32,24,0.25)] border border-white/70 active:scale-[0.985] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#24422C]"
                  >
                    <div className="flex items-center justify-between px-1 pb-1.5 text-[8.5px] font-semibold tracking-[0.18em] uppercase text-[#4B443D]">
                      <span>Canon · {year}</span>
                      <span>
                        {cameraPhotoIdx + 1}/{photos.length}
                      </span>
                    </div>
                    <div className="grid grid-cols-[1.55fr_0.45fr] gap-2.5 items-center">
                      <div className="relative aspect-[4/3] overflow-hidden rounded-[5px] bg-black ring-2 ring-[#3A3530]">
                        <Image
                          src={photos[cameraPhotoIdx].src}
                          alt=""
                          fill
                          loading="lazy"
                          sizes="180px"
                          className={`object-cover object-[50%_22%] transition-opacity duration-200 ${
                            shutterFlash ? "opacity-45" : "opacity-100"
                          }`}
                        />
                      </div>
                      <div className="flex flex-col items-center gap-1.5">
                        <div className="h-9 w-9 rounded-full bg-[#ECE7DD] border border-[#968E82] flex items-center justify-center shadow-inner group-hover:bg-white transition-colors">
                          <div className="h-4 w-4 rounded-full bg-[#C7C0B3]" />
                        </div>
                        <span className="text-[8px] font-semibold tracking-[0.14em] uppercase text-[#4F4840]">
                          NEXT
                        </span>
                      </div>
                    </div>
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                  {s2RightPhotos.map((photo, idx) => {
                    const tilts = [
                      "rotate-2",
                      "-rotate-1",
                      "rotate-1",
                      "-rotate-2",
                      "rotate-2",
                      "-rotate-1",
                    ];
                    return (
                      <button
                        key={photo.id}
                        type="button"
                        onClick={() => openPhoto(photo)}
                        aria-label="Enlarge album photograph"
                        className={`group relative aspect-[3/4] overflow-hidden rounded-[4px] bg-white p-1.5 pb-3.5 shadow-md border border-[#EAE2D4] transition-transform duration-300 hover:rotate-0 hover:scale-[1.04] cursor-pointer ${tilts[idx % tilts.length]}`}
                      >
                        <div className="relative h-full w-full overflow-hidden bg-[#EAE3D6]">
                          <Image
                            src={photo.src}
                            alt=""
                            fill
                            loading="lazy"
                            sizes="(max-width: 640px) 44vw, 180px"
                            className="object-cover object-[50%_22%] transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SPREAD 3: Vintage Postcard + Ejecting Instax + 10 Instax Prints (12 unique photos)
         ===================================================================== */}
      <section
        id="memory-spread-3"
        data-spread
        className="relative min-h-[95svh] w-full flex items-center justify-center px-5 sm:px-10 md:px-14 py-20 overflow-hidden"
      >
        <div className="mx-auto w-full max-w-[1140px]">
          <p
            data-m-reveal
            className="mb-9 text-center text-[11px] tracking-[0.26em] uppercase text-[#E8DBD4]"
          >
            POSTCARD &amp; INSTAX · 03 OF 05
          </p>

          <div className="relative mx-auto max-w-[860px] flex flex-col md:flex-row items-center justify-center gap-8">
            <div
              data-m-reveal
              className="relative w-full max-w-[565px] rounded-[6px] bg-[#F5ECCF] px-7 sm:px-9 py-10 text-[#423528] shadow-[0_26px_64px_rgba(0,0,0,0.58)]"
            >
              <CrimsonWaxSeal className="absolute left-1/2 -translate-x-1/2 -top-9" />

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-[1.15fr_0.85fr] gap-6">
                <div className="sm:border-r sm:border-[#D7C9A5] sm:pr-6">
                  <p className="text-[9.5px] tracking-[0.22em] uppercase text-[#7B6D55]">
                    THIS SPACE FOR WRITING MESSAGES
                  </p>
                  <p className="mt-4 font-script text-[1.62rem] leading-[1.32] text-[#4C3E2F]">
                    It feels like only yesterday we began 2026, and now we are
                    stepping into {year} hand in hand. I cannot imagine my days
                    without you, {recipientName}.
                  </p>
                </div>

                <div className="flex flex-col justify-between">
                  <div className="flex items-start justify-between">
                    <span className="font-serif italic text-[1.45rem] tracking-wide text-[#6E5F4B]">
                      Postcard
                    </span>
                    <span className="inline-flex h-12 w-10 items-center justify-center border border-dashed border-[#B2A184] text-[9px] uppercase tracking-widest text-[#7E6E58]">
                      {year}
                    </span>
                  </div>

                  <div className="mt-6 space-y-4">
                    <div className="border-b border-[#CDBFA0] pb-1 font-serif italic text-[0.95rem] text-[#5B4D3E]">
                      To: {recipientName}
                    </div>
                    <div className="border-b border-[#CDBFA0] pb-1 font-serif italic text-[0.95rem] text-[#5B4D3E]">
                      From: {GIFT_CONFIG.senderName}
                    </div>
                    <div className="border-b border-[#CDBFA0] pb-1 font-serif italic text-[0.9rem] text-[#6F6150]">
                      Forever &amp; Always · {year}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* White Instax Camera with 2 Prints Ejecting Upward on Scroll */}
            <div
              data-m-reveal
              className="relative md:-ml-14 z-20 flex flex-col items-center"
            >
              <div className="relative flex items-end -mb-5 z-10">
                <button
                  type="button"
                  onClick={() => openPhoto(s3Instax1)}
                  aria-label="Enlarge Instax photograph"
                  className="s3-print-left relative w-[110px] rounded-[3px] bg-white p-1.5 pb-4 shadow-lg cursor-pointer hover:z-30 will-change-transform"
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#ECE5D9]">
                    <Image
                      src={s3Instax1.src}
                      alt=""
                      fill
                      loading="lazy"
                      sizes="110px"
                      className="object-cover object-[50%_25%]"
                    />
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => openPhoto(s3Instax2)}
                  aria-label="Enlarge Instax photograph"
                  className="s3-print-right relative w-[114px] -ml-5 rounded-[3px] bg-white p-1.5 pb-4 shadow-xl cursor-pointer hover:z-30 will-change-transform"
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#ECE5D9]">
                    <Image
                      src={s3Instax2.src}
                      alt=""
                      fill
                      loading="lazy"
                      sizes="114px"
                      className="object-cover object-[50%_25%]"
                    />
                  </div>
                </button>
              </div>

              <button
                type="button"
                onClick={handleShutterClick}
                aria-label="Click Instax camera for shutter flash"
                className="group relative z-20 w-[208px] rounded-[28px] bg-gradient-to-b from-[#F9F6F0] to-[#E6DFD3] p-5 shadow-[0_24px_50px_rgba(0,0,0,0.65)] border border-white transition-transform duration-300 hover:scale-[1.03] active:scale-[0.97] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B5C0]"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="h-5 w-5 rounded-full bg-[#242120] ring-2 ring-[#C5BEB2]" />
                  <span className="text-[9px] font-semibold tracking-[0.2em] uppercase text-[#5C5349]">
                    INSTAX · 27
                  </span>
                  <span
                    className={`h-6 w-3.5 rounded-[3px] transition-colors ${
                      shutterFlash
                        ? "bg-white shadow-[0_0_24px_#fff]"
                        : "bg-[#3A3531]"
                    }`}
                  />
                </div>

                <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-[#23201F] p-2.5 shadow-[0_10px_22px_rgba(0,0,0,0.4)] ring-4 ring-[#D7D0C4]">
                  <div className="flex h-full w-full items-center justify-center rounded-full border-2 border-[#59524C] bg-[#161515]">
                    <div className="h-12 w-12 rounded-full bg-[radial-gradient(circle_at_35%_30%,#5C7787_0%,#15171A_65%,#070809_100%)] ring-1 ring-white/20 transition-transform duration-300 group-hover:scale-110" />
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* 10 Captionless Instax Prints Fanned Across the Darkroom Table */}
          <div className="mt-14 grid grid-cols-2 sm:grid-cols-5 gap-4 sm:gap-5">
            {s3InstaxFan.map((photo, idx) => {
              const tilts = [
                "-rotate-3",
                "rotate-2",
                "-rotate-1",
                "rotate-3",
                "-rotate-2",
              ];
              return (
                <button
                  key={photo.id}
                  data-m-reveal
                  type="button"
                  onClick={() => openPhoto(photo)}
                  aria-label="Enlarge Instax photograph"
                  className={`group relative rounded-[3px] bg-white p-2 pb-6 shadow-[0_16px_38px_rgba(0,0,0,0.55)] transition-transform duration-300 hover:rotate-0 hover:scale-105 cursor-pointer ${tilts[idx % tilts.length]}`}
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#ECE5D9]">
                    <Image
                      src={photo.src}
                      alt=""
                      fill
                      loading="lazy"
                      sizes="(max-width: 640px) 44vw, 200px"
                      className="object-cover object-[50%_22%] transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SPREAD 4: Sweet Notes, Ticket & 14-Photo Polaroid Cluster (14 unique photos)
         ===================================================================== */}
      <section
        id="memory-spread-4"
        data-spread
        className="relative min-h-[95svh] w-full flex items-center justify-center px-5 sm:px-10 md:px-14 py-20 overflow-hidden"
      >
        <div className="mx-auto w-full max-w-[1140px]">
          <p
            data-m-reveal
            className="mb-9 text-center text-[11px] tracking-[0.26em] uppercase text-[#E8DBD4]"
          >
            SWEET NOTES &amp; TICKET · 04 OF 05
          </p>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-5 flex flex-col items-center gap-5">
              <button
                data-m-reveal
                type="button"
                onClick={() => openPhoto(s4LeftHero)}
                aria-label="Enlarge memory photograph"
                className="group relative w-full max-w-[290px] rounded-[4px] bg-white p-2.5 pb-6 shadow-[0_20px_48px_rgba(0,0,0,0.55)] -rotate-2 transition-transform duration-300 hover:rotate-0 hover:scale-[1.03] cursor-pointer"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFE7D9]">
                  <Image
                    src={s4LeftHero.src}
                    alt=""
                    fill
                    loading="lazy"
                    sizes="290px"
                    className="object-cover object-[50%_20%] transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
              </button>

              <div
                data-m-reveal
                className="flex flex-wrap items-center justify-center gap-4"
              >
                <div className="w-[154px] rounded-[24px] bg-[#C93B32] px-4 py-4 text-center shadow-[0_14px_30px_rgba(0,0,0,0.45)] -rotate-6 transition-transform duration-300 hover:rotate-0">
                  <HeartIcon className="mx-auto mb-1.5 w-4 h-4 text-[#FFDAD7]" />
                  <p className="font-script text-[1.15rem] leading-tight text-[#FFF7F5]">
                    You will always be my favorite home
                  </p>
                </div>
                <div className="w-[154px] rounded-[24px] bg-[#B33029] px-4 py-4 text-center shadow-[0_14px_30px_rgba(0,0,0,0.45)] rotate-6 transition-transform duration-300 hover:rotate-0">
                  <HeartIcon className="mx-auto mb-1.5 w-4 h-4 text-[#FFDAD7]" />
                  <p className="font-script text-[1.15rem] leading-tight text-[#FFF7F5]">
                    More than everything I ever wished for
                  </p>
                </div>
              </div>
            </div>

            <div className="md:col-span-7 flex flex-col items-center gap-6">
              <div
                data-m-reveal
                className="relative w-full max-w-[445px] rounded-[6px] bg-[#FAF4E3] px-7 py-8 text-[#3F342A] shadow-[0_22px_54px_rgba(0,0,0,0.55)] rotate-1"
              >
                <div
                  aria-hidden="true"
                  className="flex justify-between px-2 -mt-11 mb-5"
                >
                  {Array.from({ length: 10 }).map((_, idx) => (
                    <span
                      key={idx}
                      className="h-5 w-2 rounded-full bg-[#D8D0C5] ring-2 ring-[#131011]"
                    />
                  ))}
                </div>
                <p className="font-script text-[2rem] sm:text-[2.25rem] leading-[1.2] text-center text-[#5A4834]">
                  Cheers to creating more sweet memories together in {year}!
                </p>
              </div>

              <div className="flex flex-wrap sm:flex-nowrap items-center justify-center gap-5 w-full max-w-[485px]">
                <div
                  data-m-reveal
                  className="w-full sm:w-[240px] rounded-[6px] border-2 border-dashed border-[#B6A587] bg-[#EFE4C7] px-5 py-4 text-[#3F3327] shadow-[0_16px_38px_rgba(0,0,0,0.45)] -rotate-2"
                >
                  <div className="flex items-center justify-between border-b border-[#CBB999] pb-1.5 text-[9.5px] font-semibold tracking-[0.2em] uppercase text-[#6D5B45]">
                    <span>THE NEW YEAR</span>
                    <span>ADMIT TWO</span>
                  </div>
                  <p className="mt-2.5 font-serif text-[1.25rem] font-semibold leading-tight">
                    Helena &amp; Me
                  </p>
                  <p className="mt-1 font-mono text-[10.5px] text-[#5E4E3B]">
                    DEC 31, 2026 · JAN 01, {year}
                  </p>
                  <p className="mt-2 text-[10px] tracking-[0.18em] uppercase text-[#75634C]">
                    ROW A · SEAT FOREVER
                  </p>
                </div>

                <button
                  data-m-reveal
                  type="button"
                  onClick={() => openPhoto(s4RightHero)}
                  aria-label="Enlarge memory photograph"
                  className="group relative w-[195px] shrink-0 rounded-[4px] bg-white p-2 pb-6 shadow-[0_18px_40px_rgba(0,0,0,0.55)] rotate-3 transition-transform duration-300 hover:rotate-0 hover:scale-[1.04] cursor-pointer"
                >
                  <div className="relative aspect-square w-full overflow-hidden bg-[#EFE7D9]">
                    <Image
                      src={s4RightHero.src}
                      alt=""
                      fill
                      loading="lazy"
                      sizes="195px"
                      className="object-cover object-[50%_22%] transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* 12 Captionless Polaroids Scattered Below */}
          <div className="mt-14 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {s4ScatterPhotos.map((photo, idx) => {
              const tilts = [
                "-rotate-3",
                "rotate-2",
                "-rotate-2",
                "rotate-3",
                "-rotate-1",
                "rotate-2",
              ];
              return (
                <button
                  key={photo.id}
                  data-m-reveal
                  type="button"
                  onClick={() => openPhoto(photo)}
                  aria-label="Enlarge memory photograph"
                  className={`group relative rounded-[4px] bg-white p-2 pb-5 shadow-[0_16px_38px_rgba(0,0,0,0.52)] transition-transform duration-300 hover:rotate-0 hover:scale-105 cursor-pointer ${tilts[idx % tilts.length]}`}
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#EFE7D9]">
                    <Image
                      src={photo.src}
                      alt=""
                      fill
                      loading="lazy"
                      sizes="(max-width: 640px) 44vw, 190px"
                      className="object-cover object-[50%_22%] transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SPREAD 5: Grand Calligraphy Finale + Peony + 3 Vertical Photostrips (12 unique photos)
         ===================================================================== */}
      <section
        id="memory-spread-5"
        data-spread
        className="relative min-h-[100svh] w-full flex items-center justify-center px-5 sm:px-10 md:px-14 py-20 overflow-hidden"
      >
        <div className="mx-auto w-full max-w-[1160px]">
          <p
            data-m-reveal
            className="mb-9 text-center text-[11px] tracking-[0.26em] uppercase text-[#E8DBD4]"
          >
            FINALE · 05 OF 05
          </p>

          <div className="relative flex flex-col lg:flex-row items-center justify-center gap-10 lg:gap-8">
            <div className="relative w-full max-w-[540px]">
              <PaperclipSvg
                color="#D5CFC7"
                className="absolute left-8 -top-9 w-9 h-20 -rotate-12 z-20 drop-shadow-md"
              />

              <div
                data-m-reveal
                className="relative rounded-[6px] bg-[#F7F1E2] px-8 sm:px-12 py-12 sm:py-16 text-[#382D24] shadow-[0_28px_72px_rgba(0,0,0,0.65)]"
              >
                <h2 className="font-serif italic text-[clamp(2rem,4.6vw,3.1rem)] leading-[1.15] text-center text-[#453629]">
                  Happy New Year {year},
                  <br />
                  My Dearest {GIFT_CONFIG.nickname}
                </h2>

                <div className="mx-auto mt-6 h-[1px] w-24 bg-[#CDBFA5]" />

                <p className="mt-6 text-center font-serif italic text-[1.08rem] leading-relaxed text-[#52453A] max-w-[38ch] mx-auto">
                  Thank you for being the warmest part of my life. Let us keep
                  holding on to this story all through {year}.
                </p>
              </div>

              {/* Pressed Crimson Peony + Taped Quote Strips */}
              <div className="relative -mt-12 sm:-mt-16 ml-2 sm:-ml-8 z-20 flex items-end gap-3">
                <div
                  data-m-reveal
                  className="relative h-28 w-28 sm:h-36 sm:w-36 shrink-0 drop-shadow-[0_14px_24px_rgba(0,0,0,0.55)]"
                >
                  <Image
                    src={assetPath("/images/flowers/flower-4.png")}
                    alt="Pressed crimson peony blossom"
                    fill
                    loading="lazy"
                    sizes="144px"
                    className="object-contain"
                  />
                </div>
                <div className="mb-3 space-y-1.5">
                  <span
                    data-m-reveal
                    className="inline-block bg-[#EFE6D3] px-3 py-1 font-serif text-[0.86rem] sm:text-[0.95rem] text-[#2F251E] shadow-md -rotate-1"
                  >
                    Two souls don&apos;t find each
                  </span>
                  <br />
                  <span
                    data-m-reveal
                    className="inline-block bg-[#EFE6D3] px-3 py-1 font-serif text-[0.86rem] sm:text-[0.95rem] text-[#2F251E] shadow-md rotate-1"
                  >
                    other by simple accident.
                  </span>
                </div>
              </div>
            </div>

            {/* Three Tilted 4-Frame Vertical Photostrips (12 Captionless Photos) */}
            <div className="grid grid-cols-3 gap-3 sm:gap-4 items-start">
              {[stripA, stripB, stripC].map((strip, stripIdx) => {
                const stripTilts = [
                  "-rotate-3 mt-4",
                  "rotate-1",
                  "rotate-3 mt-6",
                ];
                return (
                  <div
                    key={stripIdx}
                    data-m-reveal
                    className={`w-[110px] sm:w-[155px] md:w-[175px] rounded-[4px] bg-white p-2 pb-5 shadow-[0_24px_56px_rgba(0,0,0,0.68)] ${stripTilts[stripIdx]}`}
                  >
                    <div className="space-y-2">
                      {strip.map((photo) => (
                        <button
                          key={photo.id}
                          type="button"
                          onClick={() => openPhoto(photo)}
                          aria-label="Enlarge photostrip frame"
                          className="group relative block aspect-[4/3] w-full overflow-hidden bg-[#ECE4D7] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7A2B3D]"
                        >
                          <Image
                            src={photo.src}
                            alt=""
                            fill
                            loading="lazy"
                            sizes="175px"
                            className="object-cover object-[50%_22%] transition-transform duration-500 group-hover:scale-105"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div
            data-m-reveal
            className="mt-14 flex flex-wrap items-center justify-center gap-4"
          >
            {onOpenClosing ? (
              <InteractiveButton variant="blush" onClick={onOpenClosing}>
                <SparkleFloralIcon className="w-4 h-4" />
                <span>Open {year} Closing Wishes</span>
              </InteractiveButton>
            ) : null}

            <button
              type="button"
              onClick={onReplayEnvelope}
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/6 px-5 py-2.5 text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#F2E9DF] transition-all duration-200 hover:bg-white/15 hover:-translate-y-0.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B5C0]"
            >
              <ReplayIcon className="w-3.5 h-3.5" />
              <span>Open Gift Box Again</span>
            </button>
          </div>
        </div>
      </section>

      {/* Clean Captionless Lightbox Modal (Navigate all 60 photos with ← / → / Esc) */}
      {activePhoto && selectedIdx !== null ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Memory photograph ${selectedIdx + 1} of ${photos.length}`}
          onClick={() => setSelectedIdx(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/84 backdrop-blur-sm p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-gentle-reveal relative w-full max-w-[780px] rounded-[8px] bg-[#FFFDF9] p-3 pb-4 text-[#2B241E] shadow-[0_32px_90px_rgba(0,0,0,0.7)]"
          >
            <button
              type="button"
              onClick={() => setSelectedIdx(null)}
              aria-label="Close photo preview"
              className="absolute -right-3 -top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-[#2E1C28] text-[#FBF6EE] shadow-md hover:bg-[#46293C] cursor-pointer"
            >
              <CloseIcon className="w-4 h-4" />
            </button>

            <div className="relative h-[min(70svh,580px)] w-full overflow-hidden bg-[#190F14]">
              <Image
                key={activePhoto.id}
                src={activePhoto.src}
                alt=""
                fill
                sizes="(max-width: 780px) 92vw, 760px"
                className="object-contain p-1"
              />
            </div>

            <div className="mt-3 flex items-center justify-between gap-3 px-1">
              <span className="font-mono text-[12px] text-[#6A5A50] tabular-nums">
                {selectedIdx + 1} / {photos.length}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setSelectedIdx(
                      (selectedIdx - 1 + photos.length) % photos.length
                    )
                  }
                  className="rounded-full border border-[#DFD2C3] px-4 py-1.5 text-[13px] font-medium text-[#3C2F27] hover:bg-[#F5ECE2] cursor-pointer"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedIdx((selectedIdx + 1) % photos.length)
                  }
                  className="rounded-full bg-[#6B2737] px-4 py-1.5 text-[13px] font-medium text-white hover:bg-[#4E1A27] cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
