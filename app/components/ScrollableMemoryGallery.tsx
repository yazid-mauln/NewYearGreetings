"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { GIFT_CONFIG, type MemoryPhoto } from "../data/gift-config";
import { assetPath } from "../lib/asset-path";
import { playCameraShutter } from "../lib/sound-engine";
import { CloseIcon, HeartIcon, ReplayIcon, SparkleFloralIcon } from "./icons";
import { InteractiveButton } from "./InteractiveButton";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface ScrollableMemoryGalleryProps {
  onOpenClosing: () => void;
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
  const [selectedPhoto, setSelectedPhoto] = useState<MemoryPhoto | null>(null);
  const [cameraPhotoIdx, setCameraPhotoIdx] = useState(21);
  const [shutterFlash, setShutterFlash] = useState(false);

  const { memories, recipientName, year } = GIFT_CONFIG;
  // 16 completely unique photos dedicated to the 5 darkroom spreads (zero duplicates across entire site)
  const s1Hero = memories[14];
  const s1Med1 = memories[15];
  const s1Med2 = memories[16];
  const s2Top = memories[17];
  const s2Port1 = memories[18];
  const s2Port2 = memories[19];
  const s2Mini = memories[20];
  const s3Instax1 = memories[22];
  const s3Instax2 = memories[23];
  const s4Left = memories[24];
  const s4Right = memories[25];
  // Final Spread 5 4-frame photostrip: user's exact 4 chosen photos (memory-27 .. memory-30)
  const photostripPhotos = [
    memories[26],
    memories[27],
    memories[28],
    memories[29],
  ].filter(Boolean);

  const handleShutterClick = () => {
    playCameraShutter();
    setShutterFlash(true);
    setCameraPhotoIdx((prev) => (prev + 1) % memories.length);
    window.setTimeout(() => setShutterFlash(false), 180);
  };

  useEffect(() => {
    if (!selectedPhoto) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedPhoto(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedPhoto]);

  /**
   * GSAP ScrollTrigger Pinned Sections + Multi-Layer Scrubbed Parallax
   * Built with gsap.matchMedia():
   * - Desktop (>= 768px, motion allowed): 2 pinned scrubbed showcase chapters (Spread 1 & Spread 5)
   *   plus scrubbed multi-layer parallax & live Instax film ejection across Spreads 2, 3, and 4.
   * - Mobile (< 768px, motion allowed): smooth scrubbed parallax without tall pin traps.
   * - Reduced motion: zero scroll hijacking, everything immediately visible in its final state.
   */
  useEffect(() => {
    const root = galleryRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();

    // DESKTOP: Pinned scrubbed timelines + multi-layer parallax
    mm.add(
      "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
      () => {
        // Ambient background subtle parallax drift
        gsap.to(".gallery-ambient-glow", {
          yPercent: 18,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });

        // -------------------------------------------------------------------
        // PINNED SECTION 1: Wax-Sealed Keepsake Desk (Spread 1)
        // -------------------------------------------------------------------
        const s1 = root.querySelector<HTMLElement>("#memory-spread-1");
        if (s1) {
          const tl1 = gsap.timeline({
            scrollTrigger: {
              trigger: s1,
              start: "top top",
              end: "+=145%",
              pin: true,
              scrub: 0.9,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });

          tl1
            .fromTo(
              s1.querySelector(".s1-progress-fill"),
              { scaleY: 0 },
              { scaleY: 1, ease: "none", duration: 1 },
              0
            )
            .fromTo(
              s1.querySelector(".s1-envelope"),
              { x: 90, y: 24, rotate: -4, scale: 0.94 },
              { x: -16, y: -6, rotate: -1.5, scale: 1, ease: "none", duration: 0.45 },
              0
            )
            .fromTo(
              s1.querySelector(".s1-wax"),
              { scale: 0.65, rotate: -38, autoAlpha: 0.4 },
              { scale: 1, rotate: -10, autoAlpha: 1, ease: "none", duration: 0.35 },
              0.08
            )
            .fromTo(
              s1.querySelector(".s1-polaroid"),
              { x: -110, y: 95, rotate: -11, autoAlpha: 0 },
              { x: 0, y: 0, rotate: 3, autoAlpha: 1, ease: "none", duration: 0.42 },
              0.22
            )
            .fromTo(
              s1.querySelector(".s1-digicam"),
              { x: 130, y: 40, rotate: 9, autoAlpha: 0 },
              { x: 0, y: 0, rotate: -2, autoAlpha: 1, ease: "none", duration: 0.42 },
              0.42
            )
            .fromTo(
              s1.querySelectorAll(".s1-medallion"),
              { y: 65, scale: 0.55, autoAlpha: 0 },
              {
                y: 0,
                scale: 1,
                autoAlpha: 1,
                stagger: 0.09,
                ease: "none",
                duration: 0.3,
              },
              0.66
            );
        }

        // -------------------------------------------------------------------
        // SPREAD 2: Unfolding Scrapbook Album + Scrubbed Parallax Layers
        // -------------------------------------------------------------------
        const s2 = root.querySelector<HTMLElement>("#memory-spread-2");
        if (s2) {
          const tl2 = gsap.timeline({
            scrollTrigger: {
              trigger: s2,
              start: "top 85%",
              end: "bottom 25%",
              scrub: 0.75,
              invalidateOnRefresh: true,
            },
          });

          tl2
            .fromTo(
              s2.querySelector(".s2-album"),
              { y: 64, scale: 0.94, rotateX: 8 },
              { y: -16, scale: 1, rotateX: 0, ease: "none", duration: 0.65 },
              0
            )
            .fromTo(
              s2.querySelector(".s2-paperclip"),
              { y: -42, rotate: -26 },
              { y: 0, rotate: -12, ease: "none", duration: 0.55 },
              0.1
            )
            .fromTo(
              s2.querySelector(".s2-sticky"),
              { y: 38, rotate: 8 },
              { y: -8, rotate: 2, ease: "none", duration: 0.6 },
              0.18
            )
            .fromTo(
              s2.querySelector(".s2-lcd"),
              { y: 52 },
              { y: -12, ease: "none", duration: 0.7 },
              0.2
            );
        }

        // -------------------------------------------------------------------
        // SPREAD 3: Vintage Postcard + Live Scrubbed Instax Film Ejection!
        // -------------------------------------------------------------------
        const s3 = root.querySelector<HTMLElement>("#memory-spread-3");
        if (s3) {
          const tl3 = gsap.timeline({
            scrollTrigger: {
              trigger: s3,
              start: "top 82%",
              end: "bottom 22%",
              scrub: 0.8,
              invalidateOnRefresh: true,
            },
          });

          tl3
            .fromTo(
              s3.querySelector(".s3-postcard"),
              { y: 50, x: -32, rotate: -2.5 },
              { y: -28, x: 0, rotate: 0, ease: "none", duration: 1 },
              0
            )
            .fromTo(
              s3.querySelector(".s3-instax-wrap"),
              { y: 78, x: 24 },
              { y: -32, x: 0, ease: "none", duration: 1 },
              0
            )
            // Instant photos literally eject upward out of the Instax top slot as you scroll!
            .fromTo(
              s3.querySelector(".s3-print-left"),
              { y: 95, rotate: 0 },
              { y: -8, rotate: -7, ease: "none", duration: 0.65 },
              0.2
            )
            .fromTo(
              s3.querySelector(".s3-print-right"),
              { y: 110, rotate: 0 },
              { y: -12, rotate: 7, ease: "none", duration: 0.65 },
              0.28
            );
        }

        // -------------------------------------------------------------------
        // SPREAD 4: Multi-Layer Opposing Parallax Collage (Hearts, Spiral, Ticket)
        // -------------------------------------------------------------------
        const s4 = root.querySelector<HTMLElement>("#memory-spread-4");
        if (s4) {
          const tl4 = gsap.timeline({
            scrollTrigger: {
              trigger: s4,
              start: "top 85%",
              end: "bottom 20%",
              scrub: 0.75,
              invalidateOnRefresh: true,
            },
          });

          tl4
            .fromTo(
              s4.querySelector(".s4-photo-left"),
              { y: 55, rotate: -6 },
              { y: -26, rotate: -2, ease: "none", duration: 1 },
              0
            )
            .fromTo(
              s4.querySelector(".s4-hearts"),
              { y: 75, scale: 0.92 },
              { y: -18, scale: 1, ease: "none", duration: 1 },
              0.08
            )
            .fromTo(
              s4.querySelector(".s4-notepad"),
              { y: 36, rotate: 4 },
              { y: -34, rotate: 1, ease: "none", duration: 1 },
              0
            )
            .fromTo(
              s4.querySelector(".s4-ticket"),
              { y: 68, x: -18, rotate: -6 },
              { y: -14, x: 0, rotate: -2, ease: "none", duration: 1 },
              0.12
            )
            .fromTo(
              s4.querySelector(".s4-photo-right"),
              { y: 88, rotate: 8 },
              { y: -22, rotate: 3, ease: "none", duration: 1 },
              0.15
            );
        }

        // -------------------------------------------------------------------
        // PINNED SECTION 2: Grand Finale Calligraphy + Blooming Peony + 4-Frame Photostrip
        // -------------------------------------------------------------------
        const s5 = root.querySelector<HTMLElement>("#memory-spread-5");
        if (s5) {
          const tl5 = gsap.timeline({
            scrollTrigger: {
              trigger: s5,
              start: "top top",
              end: "+=140%",
              pin: true,
              scrub: 0.9,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });

          tl5
            .fromTo(
              s5.querySelector(".s5-progress-fill"),
              { scaleY: 0 },
              { scaleY: 1, ease: "none", duration: 1 },
              0
            )
            .fromTo(
              s5.querySelector(".s5-card"),
              { y: 42, scale: 0.93, autoAlpha: 0.65 },
              { y: 0, scale: 1, autoAlpha: 1, ease: "none", duration: 0.38 },
              0
            )
            .fromTo(
              s5.querySelector(".s5-peony"),
              { scale: 0.45, rotate: -28, autoAlpha: 0 },
              { scale: 1, rotate: 0, autoAlpha: 1, ease: "none", duration: 0.36 },
              0.2
            )
            .fromTo(
              s5.querySelectorAll(".s5-quote-strip"),
              { x: -32, autoAlpha: 0 },
              { x: 0, autoAlpha: 1, stagger: 0.1, ease: "none", duration: 0.3 },
              0.34
            )
            .fromTo(
              s5.querySelector(".s5-photostrip"),
              { y: -135, rotate: 8, autoAlpha: 0 },
              { y: 0, rotate: 3, autoAlpha: 1, ease: "none", duration: 0.48 },
              0.36
            )
            .fromTo(
              s5.querySelector(".s5-actions"),
              { y: 28, autoAlpha: 0 },
              { y: 0, autoAlpha: 1, ease: "none", duration: 0.25 },
              0.72
            );
        }
      },
      root
    );

    // MOBILE (< 768px): Smooth scrubbed parallax & film ejection without tall pin traps
    mm.add(
      "(max-width: 767px) and (prefers-reduced-motion: no-preference)",
      () => {
        gsap.utils.toArray<HTMLElement>("[data-spread]").forEach((spread) => {
          const items = spread.querySelectorAll<HTMLElement>("[data-m-reveal]");
          if (items.length) {
            gsap.from(items, {
              autoAlpha: 0,
              y: 26,
              duration: 0.75,
              stagger: 0.08,
              ease: "power3.out",
              clearProps: "opacity,visibility,transform",
              scrollTrigger: {
                trigger: spread,
                start: "top 82%",
                once: true,
              },
            });
          }
        });

        const s3 = root.querySelector<HTMLElement>("#memory-spread-3");
        if (s3) {
          gsap.fromTo(
            s3.querySelectorAll(".s3-print-left, .s3-print-right"),
            { y: 56 },
            {
              y: -6,
              ease: "none",
              scrollTrigger: {
                trigger: s3,
                start: "top 85%",
                end: "center center",
                scrub: 0.6,
              },
            }
          );
        }
      },
      root
    );

    return () => mm.revert();
  }, []);

  return (
    <div
      ref={galleryRef}
      id="memory-gallery-root"
      aria-label="Helena's keepsake memory gallery"
      className="relative w-full bg-[#1A0F14] text-[#FFF7F4] overflow-x-clip"
    >
      {/* Warm candlelit rose-plum ambient parallax glow */}
      <div
        aria-hidden="true"
        className="gallery-ambient-glow pointer-events-none absolute -top-24 inset-x-0 h-[120vh] bg-[radial-gradient(circle_at_50%_18%,rgba(196,86,114,0.28),transparent_56%)]"
      />

      {/* =====================================================================
          SPREAD 1 (PINNED ON DESKTOP): "To my dearest Helena" Keepsake Desk
         ===================================================================== */}
      <section
        id="memory-spread-1"
        data-spread
        className="relative min-h-[100svh] w-full flex items-center justify-center px-5 sm:px-10 md:px-16 py-20 border-t border-white/10 overflow-hidden"
      >
        {/* Subtle vertical scrubbed chapter progress bar (desktop) */}
        <div
          aria-hidden="true"
          className="hidden md:flex flex-col items-center gap-3 absolute left-8 top-1/2 -translate-y-1/2 z-20"
        >
          <span className="text-[10px] font-mono tracking-[0.2em] text-[#D8C5BC]/70">
            01
          </span>
          <div className="h-28 w-[2px] rounded-full bg-white/15 overflow-hidden">
            <div className="s1-progress-fill h-full w-full origin-top bg-[#F2B5C0]" />
          </div>
          <span className="text-[10px] font-mono tracking-[0.2em] text-[#D8C5BC]/50">
            05
          </span>
        </div>

        <div className="relative mx-auto w-full max-w-[1060px]">
          <p
            data-m-reveal
            className="mb-8 sm:mb-10 text-center text-[11px] tracking-[0.26em] uppercase text-[#E8DBD4]"
          >
            OUR MEMORIES · CHAPTER 01 OF 05
          </p>

          <div className="relative mx-auto max-w-[850px] min-h-[430px] sm:min-h-[490px] flex flex-col md:flex-row items-center justify-center gap-6">
            {/* Open Cream Envelope Sheet */}
            <div
              data-m-reveal
              className="s1-envelope relative w-full max-w-[465px] rounded-[6px] bg-[#F5EDD6] px-8 sm:px-10 py-12 sm:py-14 text-[#433629] shadow-[0_26px_64px_rgba(0,0,0,0.58)] will-change-transform"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-20 border-b border-[#DFD2B0]/70 bg-gradient-to-b from-[#EDE2C5]/60 to-transparent"
                style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)" }}
              />
              <h2 className="relative z-10 font-script text-[2.45rem] sm:text-[3rem] leading-[1.08] text-[#4C3D2E]">
                To my dearest
                <br />
                {recipientName}
              </h2>
              <p className="relative z-10 mt-3 text-[11px] tracking-[0.22em] uppercase text-[#7A6B57]">
                NEW YEAR KEEPSAKE · {year}
              </p>

              <CrimsonWaxSeal className="s1-wax absolute -left-5 -bottom-7 sm:-left-7 sm:-bottom-8" />
            </div>

            {/* Right Stack: Scrubbed Polaroid + Interactive Silver Digicam + Medallions */}
            <div className="relative flex flex-col items-center md:-ml-14 z-20 gap-4">
              <button
                data-m-reveal
                type="button"
                onClick={() => setSelectedPhoto(s1Hero)}
                aria-label={`Enlarge photo ${s1Hero.caption}`}
                className="s1-polaroid group relative w-[225px] sm:w-[258px] rounded-[4px] bg-white p-2 pb-4 shadow-[0_18px_42px_rgba(0,0,0,0.55)] transition-shadow duration-300 hover:shadow-[0_24px_54px_rgba(0,0,0,0.7)] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B5C0] will-change-transform"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#ECE5D8]">
                  <Image
                    src={s1Hero.src}
                    alt={s1Hero.caption}
                    fill
                    sizes="258px"
                    className="object-cover object-[50%_22%] transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <span className="mt-2 block text-center font-serif italic text-[0.86rem] text-[#54483D]">
                  {s1Hero.caption}
                </span>
              </button>

              <button
                data-m-reveal
                type="button"
                onClick={handleShutterClick}
                aria-label="Click digital camera shutter to switch memory photo"
                className="s1-digicam group relative w-[275px] sm:w-[310px] rounded-[18px] bg-gradient-to-b from-[#ECE9E3] via-[#D4CFC7] to-[#B7B1A7] p-4 text-left shadow-[0_22px_50px_rgba(0,0,0,0.6)] border border-white/75 active:scale-[0.98] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B5C0] will-change-transform"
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
                      35mm · {year}
                    </p>
                  </div>

                  <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-[#F7F4EE] via-[#B8B2A7] to-[#6E685F] p-2 shadow-[inset_0_2px_6px_rgba(255,255,255,0.8),0_6px_16px_rgba(0,0,0,0.35)]">
                    <div className="flex h-full w-full items-center justify-center rounded-full bg-[#242120] ring-2 ring-[#8E877D]">
                      <div className="h-11 w-11 rounded-full bg-[radial-gradient(circle_at_35%_35%,#4F6B7A_0%,#181A1E_58%,#090A0B_100%)] ring-1 ring-white/20 transition-transform duration-300 group-hover:scale-110" />
                    </div>
                  </div>
                </div>
              </button>

              <div className="flex items-center gap-3 -mt-2">
                {[s1Med1, s1Med2].map((item) => (
                  <button
                    key={item.id}
                    data-m-reveal
                    type="button"
                    onClick={() => setSelectedPhoto(item)}
                    aria-label={`View photo ${item.caption}`}
                    className="s1-medallion relative h-20 w-20 overflow-hidden rounded-full border-4 border-white shadow-[0_12px_28px_rgba(0,0,0,0.5)] transition-transform duration-300 hover:scale-110 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B5C0]"
                  >
                    <Image
                      src={item.src}
                      alt={item.caption}
                      fill
                      sizes="80px"
                      className="object-cover object-[50%_22%]"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SPREAD 2: Unfolding Scrapbook Album + Scrubbed Parallax Layers
         ===================================================================== */}
      <section
        id="memory-spread-2"
        data-spread
        className="relative min-h-[95svh] w-full flex items-center justify-center px-5 sm:px-10 md:px-16 py-24 overflow-hidden"
        style={{ perspective: "1200px" }}
      >
        <div className="mx-auto w-full max-w-[1060px]">
          <p
            data-m-reveal
            className="mb-10 text-center text-[11px] tracking-[0.26em] uppercase text-[#E8DBD4]"
          >
            SCRAPBOOK ALBUM · 02 OF 05
          </p>

          <div
            data-m-reveal
            className="s2-album relative mx-auto max-w-[920px] rounded-[24px] bg-[#FAF8F2] text-[#2D2620] shadow-[0_30px_80px_rgba(0,0,0,0.6)] overflow-hidden will-change-transform"
          >
            <div
              aria-hidden="true"
              className="hidden md:block pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-10 bg-gradient-to-r from-transparent via-black/[0.08] to-transparent z-10"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#E6DED0]">
              <div className="relative p-7 sm:p-10 flex flex-col items-center justify-center gap-5">
                <PaperclipSvg
                  color="#C9433B"
                  className="s2-paperclip absolute left-6 top-6 w-8 h-16 z-20 drop-shadow"
                />

                <button
                  type="button"
                  onClick={() => setSelectedPhoto(s2Top)}
                  aria-label={`Enlarge photo ${s2Top.caption}`}
                  className="group relative w-full max-w-[295px] aspect-[4/3] overflow-hidden rounded-[4px] bg-[#EAE3D6] shadow-md -rotate-1 transition-transform duration-300 hover:rotate-0 hover:scale-[1.02] cursor-pointer"
                >
                  <Image
                    src={s2Top.src}
                    alt={s2Top.caption}
                    fill
                    sizes="295px"
                    className="object-cover object-[50%_22%] transition-transform duration-500 group-hover:scale-105"
                  />
                </button>

                <div className="grid grid-cols-2 gap-4 w-full max-w-[300px]">
                  {[s2Port1, s2Port2].map((photo, idx) => (
                    <button
                      key={photo.id}
                      type="button"
                      onClick={() => setSelectedPhoto(photo)}
                      aria-label={`Enlarge photo ${photo.caption}`}
                      className={`group relative aspect-[3/4] overflow-hidden rounded-[4px] bg-[#EAE3D6] shadow-md transition-transform duration-300 hover:rotate-0 hover:scale-[1.03] cursor-pointer ${
                        idx === 0 ? "-rotate-3" : "rotate-2"
                      }`}
                    >
                      <Image
                        src={photo.src}
                        alt={photo.caption}
                        fill
                        sizes="150px"
                        className="object-cover object-[50%_25%] transition-transform duration-500 group-hover:scale-105"
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative p-7 sm:p-10 flex flex-col justify-between gap-6">
                <div className="flex flex-wrap sm:flex-nowrap items-start justify-center gap-4">
                  <button
                    type="button"
                    onClick={() => setSelectedPhoto(s2Mini)}
                    aria-label={`Enlarge photo ${s2Mini.caption}`}
                    className="relative w-[138px] shrink-0 rounded-[3px] bg-white p-2 pb-5 shadow-[0_10px_24px_rgba(40,30,22,0.16)] border border-[#EAE2D4] -rotate-3 transition-transform duration-300 hover:rotate-0 hover:scale-105 cursor-pointer"
                  >
                    <div className="relative aspect-square w-full overflow-hidden bg-[#EFE8DC]">
                      <Image
                        src={s2Mini.src}
                        alt={s2Mini.caption}
                        fill
                        sizes="130px"
                        className="object-cover object-[50%_35%]"
                      />
                    </div>
                  </button>

                  <div className="s2-sticky w-full max-w-[198px] rounded-[3px] bg-[#FAF0A8] px-4 py-5 shadow-[0_10px_22px_rgba(84,72,26,0.16)] border border-[#ECE08E]">
                    <p className="font-script text-[1.6rem] leading-[1.15] text-[#4C4123]">
                      Happy New Year {year}, my dear {recipientName}!
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleShutterClick}
                  aria-label="Switch photo preview on camera screen"
                  className="s2-lcd group mx-auto w-full max-w-[335px] rounded-[18px] bg-gradient-to-b from-[#DFD9CE] via-[#C8C2B6] to-[#B0A99C] p-3.5 text-left shadow-[0_14px_30px_rgba(40,32,24,0.25)] border border-white/70 active:scale-[0.985] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#24422C]"
                >
                  <div className="flex items-center justify-between px-1 pb-2 text-[9px] font-semibold tracking-[0.2em] uppercase text-[#4B443D]">
                    <span>Canon · HELENA {year}</span>
                    <span>
                      PLAYBACK {cameraPhotoIdx + 1}/{memories.length}
                    </span>
                  </div>
                  <div className="grid grid-cols-[1.55fr_0.45fr] gap-3 items-center">
                    <div className="relative aspect-[4/3] overflow-hidden rounded-[6px] bg-black ring-2 ring-[#3A3530]">
                      <Image
                        src={memories[cameraPhotoIdx].src}
                        alt={memories[cameraPhotoIdx].caption}
                        fill
                        sizes="210px"
                        className={`object-cover transition-opacity duration-200 ${
                          shutterFlash ? "opacity-45" : "opacity-100"
                        }`}
                      />
                      <span className="absolute bottom-1.5 right-2 rounded bg-black/60 px-1.5 py-0.5 font-mono text-[9px] text-[#FFE8BD]">
                        {memories[cameraPhotoIdx].dateLabel}
                      </span>
                    </div>
                    <div className="flex flex-col items-center gap-2.5">
                      <div className="h-11 w-11 rounded-full bg-[#ECE7DD] border border-[#968E82] flex items-center justify-center shadow-inner group-hover:bg-white transition-colors">
                        <div className="h-5 w-5 rounded-full bg-[#C7C0B3]" />
                      </div>
                      <span className="text-[8px] font-semibold tracking-[0.14em] uppercase text-[#4F4840]">
                        NEXT
                      </span>
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SPREAD 3: Vintage Postcard + Live Scrubbed Instax Film Ejection!
         ===================================================================== */}
      <section
        id="memory-spread-3"
        data-spread
        className="relative min-h-[95svh] w-full flex items-center justify-center px-5 sm:px-10 md:px-16 py-24 overflow-hidden"
      >
        <div className="mx-auto w-full max-w-[1060px]">
          <p
            data-m-reveal
            className="mb-10 text-center text-[11px] tracking-[0.26em] uppercase text-[#E8DBD4]"
          >
            POSTCARD &amp; INSTAX · 03 OF 05
          </p>

          <div className="relative mx-auto max-w-[840px] flex flex-col md:flex-row items-center justify-center gap-8">
            <div
              data-m-reveal
              className="s3-postcard relative w-full max-w-[565px] rounded-[6px] bg-[#F5ECCF] px-7 sm:px-9 py-10 text-[#423528] shadow-[0_26px_64px_rgba(0,0,0,0.58)] will-change-transform"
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

            {/* White Instax Camera with Prints Ejecting Upward on Scroll */}
            <div
              data-m-reveal
              className="s3-instax-wrap relative md:-ml-16 z-20 flex flex-col items-center will-change-transform"
            >
              <div className="relative flex items-end -mb-5 z-10">
                <button
                  type="button"
                  onClick={() => setSelectedPhoto(s3Instax1)}
                  aria-label={`Enlarge photo ${s3Instax1.caption}`}
                  className="s3-print-left relative w-[108px] rounded-[3px] bg-white p-1.5 pb-4 shadow-lg cursor-pointer hover:z-30 will-change-transform"
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#ECE5D9]">
                    <Image
                      src={s3Instax1.src}
                      alt={s3Instax1.caption}
                      fill
                      sizes="108px"
                      className="object-cover object-[50%_25%]"
                    />
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedPhoto(s3Instax2)}
                  aria-label={`Enlarge photo ${s3Instax2.caption}`}
                  className="s3-print-right relative w-[114px] -ml-5 rounded-[3px] bg-white p-1.5 pb-4 shadow-xl cursor-pointer hover:z-30 will-change-transform"
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#ECE5D9]">
                    <Image
                      src={s3Instax2.src}
                      alt={s3Instax2.caption}
                      fill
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
        </div>
      </section>

      {/* =====================================================================
          SPREAD 4: Multi-Layer Parallax Collage (Hearts, Spiral Notepad, Ticket)
         ===================================================================== */}
      <section
        id="memory-spread-4"
        data-spread
        className="relative min-h-[95svh] w-full flex items-center justify-center px-5 sm:px-10 md:px-16 py-24 overflow-hidden"
      >
        <div className="mx-auto w-full max-w-[1060px]">
          <p
            data-m-reveal
            className="mb-10 text-center text-[11px] tracking-[0.26em] uppercase text-[#E8DBD4]"
          >
            SWEET NOTES &amp; TICKET · 04 OF 05
          </p>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-5 flex flex-col items-center gap-5">
              <button
                data-m-reveal
                type="button"
                onClick={() => setSelectedPhoto(s4Left)}
                aria-label={`Enlarge photo ${s4Left.caption}`}
                className="s4-photo-left group relative w-full max-w-[290px] rounded-[4px] bg-white p-2.5 pb-6 shadow-[0_20px_48px_rgba(0,0,0,0.55)] cursor-pointer will-change-transform"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFE7D9]">
                  <Image
                    src={s4Left.src}
                    alt={s4Left.caption}
                    fill
                    sizes="290px"
                    className="object-cover object-[50%_20%] transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <span className="mt-2.5 block text-center font-serif italic text-[0.9rem] text-[#5B4F43]">
                  {s4Left.caption}
                </span>
              </button>

              <div
                data-m-reveal
                className="s4-hearts flex flex-wrap items-center justify-center gap-4 will-change-transform"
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
                className="s4-notepad relative w-full max-w-[445px] rounded-[6px] bg-[#FAF4E3] px-7 py-8 text-[#3F342A] shadow-[0_22px_54px_rgba(0,0,0,0.55)] will-change-transform"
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
                  className="s4-ticket w-full sm:w-[240px] rounded-[6px] border-2 border-dashed border-[#B6A587] bg-[#EFE4C7] px-5 py-4 text-[#3F3327] shadow-[0_16px_38px_rgba(0,0,0,0.45)] will-change-transform"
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
                  onClick={() => setSelectedPhoto(s4Right)}
                  aria-label={`Enlarge photo ${s4Right.caption}`}
                  className="s4-photo-right group relative w-[195px] shrink-0 rounded-[4px] bg-white p-2 pb-5 shadow-[0_18px_40px_rgba(0,0,0,0.55)] cursor-pointer will-change-transform"
                >
                  <div className="relative aspect-square w-full overflow-hidden bg-[#EFE7D9]">
                    <Image
                      src={s4Right.src}
                      alt={s4Right.caption}
                      fill
                      sizes="195px"
                      className="object-cover object-[50%_22%] transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <span className="mt-2 block text-center font-serif italic text-[0.84rem] text-[#5D5144]">
                    {s4Right.caption}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SPREAD 5 (PINNED ON DESKTOP): Grand Calligraphy Finale + Blooming Peony + Photostrip
         ===================================================================== */}
      <section
        id="memory-spread-5"
        data-spread
        className="relative min-h-[100svh] w-full flex items-center justify-center px-5 sm:px-10 md:px-16 py-24 overflow-hidden"
      >
        {/* Subtle vertical scrubbed finale progress bar (desktop) */}
        <div
          aria-hidden="true"
          className="hidden md:flex flex-col items-center gap-3 absolute left-8 top-1/2 -translate-y-1/2 z-20"
        >
          <span className="text-[10px] font-mono tracking-[0.2em] text-[#D8C5BC]/70">
            05
          </span>
          <div className="h-28 w-[2px] rounded-full bg-white/15 overflow-hidden">
            <div className="s5-progress-fill h-full w-full origin-top bg-[#F2B5C0]" />
          </div>
        </div>

        <div className="mx-auto w-full max-w-[1060px]">
          <p
            data-m-reveal
            className="mb-8 sm:mb-10 text-center text-[11px] tracking-[0.26em] uppercase text-[#E8DBD4]"
          >
            FINALE · 05 OF 05
          </p>

          <div className="relative flex flex-col lg:flex-row items-center justify-center gap-10 lg:gap-6">
            <div className="relative w-full max-w-[565px]">
              <PaperclipSvg
                color="#D5CFC7"
                className="absolute left-8 -top-9 w-9 h-20 -rotate-12 z-20 drop-shadow-md"
              />

              <div
                data-m-reveal
                className="s5-card relative rounded-[6px] bg-[#F7F1E2] px-8 sm:px-12 py-12 sm:py-16 text-[#382D24] shadow-[0_28px_72px_rgba(0,0,0,0.65)] will-change-transform"
              >
                <h2 className="font-serif italic text-[clamp(2rem,4.6vw,3.1rem)] leading-[1.15] text-center text-[#453629]">
                  Happy New Year {year},
                  <br />
                  My Dearest {recipientName}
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
                  className="s5-peony relative h-28 w-28 sm:h-36 sm:w-36 shrink-0 drop-shadow-[0_14px_24px_rgba(0,0,0,0.55)] will-change-transform"
                >
                  <Image
                    src={assetPath("/images/flowers/flower-4.png")}
                    alt="Pressed crimson peony blossom"
                    fill
                    sizes="144px"
                    className="object-contain"
                  />
                </div>
                <div className="mb-3 space-y-1.5">
                  <span
                    data-m-reveal
                    className="s5-quote-strip inline-block bg-[#EFE6D3] px-3 py-1 font-serif text-[0.86rem] sm:text-[0.95rem] text-[#2F251E] shadow-md -rotate-1"
                  >
                    Two souls don&apos;t find each
                  </span>
                  <br />
                  <span
                    data-m-reveal
                    className="s5-quote-strip inline-block bg-[#EFE6D3] px-3 py-1 font-serif text-[0.86rem] sm:text-[0.95rem] text-[#2F251E] shadow-md rotate-1"
                  >
                    other by simple accident.
                  </span>
                </div>
              </div>
            </div>

            {/* Tall Tilted 4-Frame Vertical Photostrip gliding down into frame */}
            <div
              data-m-reveal
              className="s5-photostrip relative lg:-ml-8 z-20 w-[205px] sm:w-[225px] rounded-[4px] bg-white p-3 pb-7 shadow-[0_26px_64px_rgba(0,0,0,0.68)] will-change-transform"
            >
              <div className="space-y-2.5">
                {photostripPhotos.map((photo) => (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setSelectedPhoto(photo)}
                    aria-label={`Enlarge photo ${photo.caption}`}
                    className="group relative block aspect-[4/3] w-full overflow-hidden bg-[#ECE4D7] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#24422C]"
                  >
                    <Image
                      src={photo.src}
                      alt={photo.caption}
                      fill
                      sizes="205px"
                      className={`object-cover transition-transform duration-500 group-hover:scale-105 ${
                        photo.id === "mem-28"
                          ? "object-[50%_72%]"
                          : "object-[50%_25%]"
                      }`}
                    />
                  </button>
                ))}
              </div>
              <p className="mt-4 text-center font-serif italic text-[0.86rem] text-[#5B4F43]">
                {recipientName} · {year}
              </p>
            </div>
          </div>

          <div
            data-m-reveal
            className="s5-actions mt-12 sm:mt-14 flex flex-wrap items-center justify-center gap-4"
          >
            <InteractiveButton variant="blush" onClick={onOpenClosing}>
              <SparkleFloralIcon className="w-4 h-4" />
              <span>Open {year} Closing Wishes</span>
            </InteractiveButton>

            <button
              type="button"
              onClick={onReplayEnvelope}
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/6 px-5 py-2.5 text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#F2E9DF] transition-all duration-200 hover:bg-white/15 hover:-translate-y-0.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B5C0]"
            >
              <ReplayIcon className="w-3.5 h-3.5" />
              <span>Open Envelope Again</span>
            </button>
          </div>
        </div>
      </section>

      {/* Interactive Polaroid Lightbox Modal */}
      {selectedPhoto ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Photo preview: ${selectedPhoto.caption}`}
          onClick={() => setSelectedPhoto(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 backdrop-blur-sm p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-gentle-reveal relative w-full max-w-[420px] rounded-[6px] bg-white p-4 pb-8 text-[#2B241E] shadow-[0_32px_90px_rgba(0,0,0,0.65)]"
          >
            <button
              type="button"
              onClick={() => setSelectedPhoto(null)}
              aria-label="Close photo preview"
              className="absolute -right-3 -top-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#2E1C28] text-[#FBF6EE] shadow-md hover:bg-[#46293C] cursor-pointer"
            >
              <CloseIcon className="w-4 h-4" />
            </button>

            <div className="relative aspect-square w-full overflow-hidden bg-[#EFE7D9]">
              <Image
                src={selectedPhoto.src}
                alt={selectedPhoto.caption}
                fill
                sizes="400px"
                className="object-cover"
              />
            </div>

            <div className="mt-4 flex items-baseline justify-between gap-3 px-1">
              <p className="font-serif italic text-[1.2rem] text-[#352C24]">
                {selectedPhoto.caption}
              </p>
              <span className="font-mono text-[11px] text-[#7A6D5F]">
                {selectedPhoto.dateLabel}
              </span>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
