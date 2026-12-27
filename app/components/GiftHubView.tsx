"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { GIFT_CONFIG } from "../data/gift-config";
import { assetPath } from "../lib/asset-path";
import {
  EASE,
  isTouchDevice,
  prefersReducedMotion,
  smoothScrollTo,
} from "../lib/motion-engine";
import { CheckIcon, HeartIcon, SparkleFloralIcon } from "./icons";
import { InteractiveButton } from "./InteractiveButton";
import { LazyPingu3DViewer } from "./Pingu3DClient";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export type GiftChapterId = "letter" | "flowers" | "mixtape" | "scrapbook";

interface GiftHubViewProps {
  visitedChapters: Record<GiftChapterId, boolean>;
  onSelectChapter: (chapter: GiftChapterId) => void;
  onOpenClosing: () => void;
}

const GIFT_ITEMS: {
  id: GiftChapterId;
  title: string;
  subtitle: string;
  imageSrc: string;
  frameClass: string;
  imgClass: string;
  maskFeather?: boolean;
}[] = [
  {
    id: "letter",
    title: "Letter",
    subtitle: "New Year 2027 letter",
    imageSrc: "/images/envelope.jpg",
    frameClass: "bg-[#F3EFE2]",
    imgClass: "object-contain p-5",
    maskFeather: true,
  },
  {
    id: "flowers",
    title: "Flowers",
    subtitle: "A bouquet & six sweet notes",
    imageSrc: "/images/flowers/flower-1.png",
    frameClass: "bg-[#F7ECEA]",
    imgClass: "object-contain p-5",
  },
  {
    id: "mixtape",
    title: "A Song For You",
    subtitle: "Spotify playlist & liner note",
    imageSrc: "/images/cassette.jpg",
    frameClass: "bg-[#FAF5EB]",
    imgClass: "object-contain p-3",
    maskFeather: true,
  },
  {
    id: "scrapbook",
    title: "2027 Scrapbook",
    subtitle: "4-page memory book & Pingu",
    imageSrc: "/images/memories/memory-1.jpg",
    frameClass: "bg-[#F3ECE0]",
    imgClass: "object-cover object-[50%_22%]",
  },
];

function EditorialGiftCard({
  item,
  isVisited,
  onSelect,
}: {
  item: (typeof GIFT_ITEMS)[number];
  isVisited: boolean;
  onSelect: () => void;
}) {
  const cardRef = useRef<HTMLButtonElement | null>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (isTouchDevice() || prefersReducedMotion() || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    gsap.to(cardRef.current, {
      rotateY: nx * 6,
      rotateX: -ny * 6,
      y: -7,
      duration: 0.4,
      ease: EASE.soft,
      overwrite: "auto",
    });
  };

  const handlePointerLeave = () => {
    if (!cardRef.current || prefersReducedMotion()) return;
    gsap.to(cardRef.current, {
      rotateY: 0,
      rotateX: 0,
      y: 0,
      duration: 0.55,
      ease: EASE.out,
      overwrite: "auto",
    });
  };

  return (
    <div style={{ perspective: "1000px" }} className="hub-card-reveal h-full">
      <button
        ref={cardRef}
        type="button"
        onClick={onSelect}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{ transformStyle: "preserve-3d" }}
        className="group relative flex h-full w-full flex-col overflow-hidden rounded-[24px] bg-[#FFF9F6]/95 text-left border border-[#EED3D8] shadow-[0_14px_38px_rgba(116,52,68,0.08)] transition-[border-color,box-shadow] duration-300 hover:border-[#D48D9E] hover:shadow-[0_26px_54px_rgba(134,54,74,0.16)] active:scale-[0.985] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8F354B] focus-visible:ring-offset-2 cursor-pointer"
      >
        {/* Seamless full-bleed artwork upper pane */}
        <div
          className={`relative w-full aspect-[4/3] overflow-hidden border-b border-[#F3DFE3] ${item.frameClass}`}
        >
          {isVisited ? (
            <span
              title="Opened"
              className="absolute right-3.5 top-3.5 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-[#6B2737] text-[#FFF9F6] shadow-sm"
            >
              <CheckIcon className="w-3.5 h-3.5" />
            </span>
          ) : null}

          <div
            className="relative h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.06]"
            style={
              item.maskFeather
                ? {
                    WebkitMaskImage:
                      "radial-gradient(ellipse 47% 47% at 50% 50%, black 66%, transparent 98%)",
                    maskImage:
                      "radial-gradient(ellipse 47% 47% at 50% 50%, black 66%, transparent 98%)",
                  }
                : undefined
            }
          >
            <Image
              src={assetPath(item.imageSrc)}
              alt={item.title}
              fill
              sizes="(max-width: 640px) 88vw, (max-width: 1024px) 44vw, 280px"
              className={item.imgClass}
            />
          </div>
        </div>

        {/* Clean romantic folio footer */}
        <div className="flex flex-1 flex-col justify-between px-5 py-5">
          <div>
            <h3 className="font-serif text-[1.55rem] font-medium leading-tight tracking-[-0.01em] text-[#351F26] transition-colors group-hover:text-[#7D2B3F]">
              {item.title}
            </h3>
            <p className="mt-1.5 text-[14px] leading-relaxed text-[#6E535A]">
              {item.subtitle}
            </p>
          </div>

          <div className="mt-5 pt-3.5 border-t border-[#F4E3E6] flex items-center justify-between text-[13px] font-medium text-[#7D2B3F]">
            <span className="nav-draw">
              {isVisited ? "Open again" : "Open gift"}
            </span>
            <HeartIcon className="w-3.5 h-3.5 text-[#D27B8E] transition-transform duration-300 group-hover:scale-125" />
          </div>
        </div>
      </button>
    </div>
  );
}

export function GiftHubView({
  visitedChapters,
  onSelectChapter,
  onOpenClosing,
}: GiftHubViewProps) {
  const scopeRef = useRef<HTMLDivElement | null>(null);
  const openedCount = Object.values(visitedChapters).filter(Boolean).length;

  useEffect(() => {
    if (prefersReducedMotion() || !scopeRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".hub-intro-item", {
        autoAlpha: 0,
        y: 22,
        duration: 0.9,
        stagger: 0.09,
        ease: EASE.out,
        clearProps: "transform,opacity,visibility",
      });

      gsap.from(".hub-card-reveal", {
        autoAlpha: 0,
        y: 34,
        duration: 0.85,
        stagger: 0.08,
        ease: EASE.out,
        clearProps: "transform,opacity,visibility",
        scrollTrigger: {
          trigger: "#gift-chapters-section",
          start: "top 78%",
          once: true,
        },
      });
    }, scopeRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={scopeRef} className="w-full">
      {/* =====================================================================
          SECTION 1: Pure Full-Screen Extra-Large Centered 3D Pingu Hero
         ===================================================================== */}
      <section
        aria-label="New Year gift welcome for Helena"
        className="min-h-[100svh] w-full flex flex-col items-center justify-center py-4 sm:py-6 px-2 text-center"
      >
        <h1 className="sr-only">
          Happy New Year {GIFT_CONFIG.year}, {GIFT_CONFIG.recipientName}
        </h1>

        <div className="hub-intro-item w-full flex items-center justify-center">
          <LazyPingu3DViewer
            modelPath="/models/pingu.glb"
            speechQuotes={GIFT_CONFIG.hub.pinguQuotes}
            voiceVariant="pingu"
            showBubbleOnlyOnTap
            maxWidthClassName="max-w-[98vw] sm:max-w-[920px]"
            heightClassName="h-[78svh] sm:h-[82svh] min-h-[460px] max-h-[800px]"
            cameraZ={3.72}
          />
        </div>
      </section>

      {/* =====================================================================
          SECTION 2: Refined "For you, Helena" 4 Editorial Gift Folios
         ===================================================================== */}
      <section
        id="gift-chapters-section"
        aria-label="Four special gifts for Helena"
        className="min-h-[100svh] w-full flex flex-col items-center justify-center px-6 sm:px-10 lg:px-16 py-24 sm:py-28 border-t border-[#C68997]/20"
      >
        <div className="w-full max-w-[1180px] mx-auto flex flex-col items-center">
          <header className="text-center max-w-[560px]">
            <p className="font-script text-[1.55rem] leading-none text-[#9B4257]">
              Made with all my heart · {GIFT_CONFIG.year}
            </p>
            <h2 className="mt-2 font-serif text-[clamp(2.6rem,5.5vw,3.85rem)] font-normal leading-[1.05] tracking-[-0.02em] text-[#351F26]">
              {GIFT_CONFIG.hub.title}
            </h2>
            <p className="mt-3 text-[15.5px] leading-relaxed text-[#6B5058]">
              {GIFT_CONFIG.hub.subtitle}
            </p>
          </header>

          <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7 mt-12 sm:mt-14 items-stretch">
            {GIFT_ITEMS.map((item) => (
              <EditorialGiftCard
                key={item.id}
                item={item}
                isVisited={visitedChapters[item.id]}
                onSelect={() => onSelectChapter(item.id)}
              />
            ))}
          </div>

          <div className="mt-12 sm:mt-14 flex flex-col items-center gap-5 text-center">
            <p className="text-[14px] text-[#5F5347]">
              {openedCount === 4
                ? "All four gifts opened. Scroll down to explore our memory gallery."
                : `${openedCount} of 4 gifts opened`}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3.5">
              <InteractiveButton variant="forest" onClick={onOpenClosing}>
                <SparkleFloralIcon className="w-3.5 h-3.5" />
                <span>2027 New Year Wishes</span>
              </InteractiveButton>

              <InteractiveButton
                variant="outline"
                onClick={() => smoothScrollTo("#memory-spread-1")}
              >
                <span>View Memory Gallery</span>
              </InteractiveButton>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
