"use client";

import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { BotanicalCassette } from "../components/BotanicalCassette";
import { FullScreenScrollScrapbook } from "../components/FullScreenScrollScrapbook";
import { CloseIcon, HeartIcon, PauseIcon, PlayIcon } from "../components/icons";
import { KeepsakeDrawer } from "../components/KeepsakeDrawer";
import { LazyFloatingDraggablePingu } from "../components/Pingu3DClient";
import { GIFT_CONFIG, type MixtapeTrack } from "../data/gift-config";
import {
  ARCHIVE_PHOTOS_V2,
  PHOTO_BY_ID,
} from "../data/memories-v2";
import { assetPath } from "../lib/asset-path";
import {
  bootMotionEngine,
  resetScrollImmediate,
  startSmoothScroll,
  stopSmoothScroll,
} from "../lib/motion-engine";
import {
  GentleMelodyPlayer,
  playCameraShutter,
  playCassetteClick,
  playEnvelopeChime,
  playNootNoot,
} from "../lib/sound-engine";
import { CrimsonFloralBurst } from "./components/CrimsonFloralBurst";
import { GiftBoxIntro } from "./components/GiftBoxIntro";
import {
  CrimsonWaxSealH,
  LeopardEnvelopeSticker,
  LeopardStar,
  MiniCrimsonStar,
} from "./components/LeopardStickers";

const HERO_POLAROID_IDS = ["wa-52", "wa-15", "wa-60", "wa-49", "wa-5", "wa-10"];
const WISHES_KEY = "helena-v2-custom-wishes";

const DICE_SWEET_REASONS = [
  "You turn the quietest evening into the best part of my week.",
  "Your laugh inside a tiny photobooth is still my favorite sound.",
  "Even a short ride next to you always ends too soon.",
  "One look at you softens the hardest day I can have.",
  "I still love how we can talk about nothing at midnight and forget the clock.",
  "If I had to choose all over again in 2027, I would still walk straight to you.",
];

const SPOTIFY_EMBED_URL =
  "https://open.spotify.com/embed/playlist/1Y4AD5ExdOg3Stq7IS4ys0?utm_source=generator&si=ae1ad61af3e04505";

export function XoxoScrapbookV2() {
  // Stage 1: Gift-box opening -> Stage 2: Lush floral explosion -> Stage 3: Unified experience
  const [phase, setPhase] = useState<"intro" | "opening" | "revealed">("intro");
  const [burstActive, setBurstActive] = useState(false);
  const burstSourceRef = useRef<"giftbox" | "bouquet">("giftbox");

  // Interactive XOXO collage states
  const [heroPhotoIdx, setHeroPhotoIdx] = useState(0);
  const [lighterLit, setLighterLit] = useState(true);
  const [diceNoteIdx, setDiceNoteIdx] = useState<number | null>(null);
  const [bearPopKey, setBearPopKey] = useState(0);
  const [catsPopKey, setCatsPopKey] = useState(0);

  // Click-to-zoom modals (charcoal letter, bouquet, leopard envelope mixtape)
  const [zoomedItem, setZoomedItem] = useState<
    null | "letter" | "bouquet" | "mixtape"
  >(null);

  // Bouquet wishes & mixtape
  const [bouquetNoteIdx, setBouquetNoteIdx] = useState(0);
  const [customWishes, setCustomWishes] = useState<string[]>([]);
  const [wishDraft, setWishDraft] = useState("");
  const [reelsSpinning, setReelsSpinning] = useState(true);
  const [activeSongPick, setActiveSongPick] = useState<{
    id: string;
    number: string;
    sideLabel: string;
  }>({
    id: GIFT_CONFIG.helenaTopSongs[0].id,
    number: GIFT_CONFIG.helenaTopSongs[0].number,
    sideLabel: "SIDE A · JINJI'S TOP 3",
  });

  // Design 1 KeepsakeDrawer + YouTube + Voice Note state
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [activeTrackIndex, setActiveTrackIndex] = useState(0);
  const [isTrackPlaying, setIsTrackPlaying] = useState(true);
  const [hasStartedTrack, setHasStartedTrack] = useState(true);
  const [iframeKey, setIframeKey] = useState(0);
  const youtubeIframeRef = useRef<HTMLIFrameElement | null>(null);
  const unlockedAudioRef = useRef(false);

  const [isVoiceNotePlaying, setIsVoiceNotePlaying] = useState(false);
  const [voiceNoteProgress, setVoiceNoteProgress] = useState(0);
  const [voiceNoteElapsed, setVoiceNoteElapsed] = useState(0);
  const melodyPlayerRef = useRef<GentleMelodyPlayer | null>(null);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);

  const activeTrack = GIFT_CONFIG.tracks[activeTrackIndex];

  // Boot unified GSAP + Lenis clock once (powers floating pingu2 + ScrollTrigger pinned Scrapbook)
  useEffect(() => {
    return bootMotionEngine();
  }, []);

  // Recalculate GSAP ScrollTrigger pin positions once the gift box opens and full flow expands
  useEffect(() => {
    if (phase !== "revealed") return;
    const raf = window.requestAnimationFrame(() => ScrollTrigger.refresh());
    const timer = window.setTimeout(() => ScrollTrigger.refresh(), 220);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [phase]);

  // Hydrate persisted custom wishes & optional ?open=1 shortcut
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("open") === "1") {
        queueMicrotask(() => setPhase("revealed"));
      }
      const savedWishes = window.localStorage.getItem(WISHES_KEY);
      if (savedWishes) {
        const parsed = JSON.parse(savedWishes);
        if (Array.isArray(parsed)) {
          queueMicrotask(() => setCustomWishes(parsed.slice(0, 8)));
        }
      }
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  const sendYouTubeCommand = useCallback(
    (func: "playVideo" | "pauseVideo" | "unMute") => {
      const win = youtubeIframeRef.current?.contentWindow;
      if (!win) return;
      win.postMessage(
        JSON.stringify({ event: "command", func, args: [] }),
        "*"
      );
    },
    []
  );

  useEffect(() => {
    const unlockSong = () => {
      if (unlockedAudioRef.current) return;
      unlockedAudioRef.current = true;
      sendYouTubeCommand("unMute");
      sendYouTubeCommand("playVideo");
    };
    window.addEventListener("pointerdown", unlockSong, { once: true });
    window.addEventListener("keydown", unlockSong, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlockSong);
      window.removeEventListener("keydown", unlockSong);
    };
  }, [sendYouTubeCommand]);

  const stopVoiceNote = useCallback(() => {
    melodyPlayerRef.current?.stop();
    if (audioElementRef.current) {
      audioElementRef.current.pause();
      audioElementRef.current.currentTime = 0;
    }
    setIsVoiceNotePlaying(false);
  }, []);

  useEffect(() => {
    return () => {
      melodyPlayerRef.current?.stop();
      if (audioElementRef.current) {
        audioElementRef.current.pause();
      }
    };
  }, []);

  // Pause Lenis & lock background scroll while a modal is open so the modal itself scrolls smoothly
  useEffect(() => {
    if (!zoomedItem) return;
    stopSmoothScroll();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setZoomedItem(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      startSmoothScroll();
    };
  }, [zoomedItem]);

  const handleOpenGiftBox = useCallback(() => {
    if (phase !== "intro") return;
    playEnvelopeChime();
    setHasStartedTrack(true);
    setIsTrackPlaying(true);
    sendYouTubeCommand("unMute");
    sendYouTubeCommand("playVideo");
    setPhase("opening");
    burstSourceRef.current = "giftbox";
    window.setTimeout(() => setBurstActive(true), 220);
  }, [phase, sendYouTubeCommand]);

  const handleSkipIntro = useCallback(() => {
    playCassetteClick();
    setBurstActive(false);
    setPhase("revealed");
    resetScrollImmediate();
    window.requestAnimationFrame(() => ScrollTrigger.refresh());
  }, []);

  const handleCanopyPeak = useCallback(() => {
    if (burstSourceRef.current !== "giftbox") return;
    setPhase("revealed");
    resetScrollImmediate();
    window.requestAnimationFrame(() => ScrollTrigger.refresh());
  }, []);

  const handleBurstComplete = useCallback(() => {
    setBurstActive(false);
  }, []);

  const handleTriggerBouquetBloom = useCallback(() => {
    playEnvelopeChime();
    setIsDrawerOpen(false);
    burstSourceRef.current = "bouquet";
    setBurstActive(true);
  }, []);

  const handleReplayGiftBox = useCallback(() => {
    playCassetteClick();
    stopVoiceNote();
    setZoomedItem(null);
    setIsDrawerOpen(false);
    setBurstActive(false);
    setPhase("intro");
    resetScrollImmediate();
  }, [stopVoiceNote]);

  const handleToggleTrack = useCallback(
    (track: MixtapeTrack) => {
      playCassetteClick();
      const targetIndex = GIFT_CONFIG.tracks.findIndex((t) => t.id === track.id);
      if (targetIndex === -1) return;
      if (isVoiceNotePlaying) stopVoiceNote();

      const isSame = targetIndex === activeTrackIndex;
      if (isSame && hasStartedTrack) {
        if (isTrackPlaying) {
          sendYouTubeCommand("pauseVideo");
          setIsTrackPlaying(false);
        } else {
          sendYouTubeCommand("playVideo");
          setIsTrackPlaying(true);
        }
        return;
      }

      setActiveTrackIndex(targetIndex);
      setHasStartedTrack(true);
      setIsTrackPlaying(true);
      setIframeKey((prev) => prev + 1);
    },
    [
      activeTrackIndex,
      hasStartedTrack,
      isTrackPlaying,
      isVoiceNotePlaying,
      sendYouTubeCommand,
      stopVoiceNote,
    ]
  );

  const handleToggleVoiceNote = useCallback(() => {
    playCassetteClick();
    if (isVoiceNotePlaying) {
      stopVoiceNote();
      return;
    }
    if (isTrackPlaying) {
      sendYouTubeCommand("pauseVideo");
      setIsTrackPlaying(false);
    }

    const customSrc = GIFT_CONFIG.keepsake.voiceNoteAudioSrc;
    if (customSrc) {
      if (!audioElementRef.current) {
        audioElementRef.current = new Audio(assetPath(customSrc));
      }
      const audio = audioElementRef.current;
      audio.ontimeupdate = () => {
        if (audio.duration > 0) {
          setVoiceNoteProgress(audio.currentTime / audio.duration);
          setVoiceNoteElapsed(audio.currentTime);
        }
      };
      audio.onended = () => {
        setIsVoiceNotePlaying(false);
        setVoiceNoteProgress(0);
        setVoiceNoteElapsed(0);
      };
      audio.play().catch(() => {});
      setIsVoiceNotePlaying(true);
      return;
    }

    const player = new GentleMelodyPlayer(
      GIFT_CONFIG.keepsake.voiceNoteDurationSec,
      (progress, elapsed) => {
        setVoiceNoteProgress(progress);
        setVoiceNoteElapsed(elapsed);
      },
      () => {
        setIsVoiceNotePlaying(false);
        setVoiceNoteProgress(0);
        setVoiceNoteElapsed(0);
      }
    );
    melodyPlayerRef.current = player;
    setIsVoiceNotePlaying(true);
    player.start();
  }, [isTrackPlaying, isVoiceNotePlaying, sendYouTubeCommand, stopVoiceNote]);

  const handleAddWish = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = wishDraft.trim();
    if (!trimmed) return;
    playEnvelopeChime();
    const next = [...customWishes, trimmed].slice(-8);
    setCustomWishes(next);
    setBouquetNoteIdx(GIFT_CONFIG.flowers.notes.length + next.length - 1);
    setWishDraft("");
    try {
      window.localStorage.setItem(WISHES_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const heroPhoto =
    PHOTO_BY_ID[HERO_POLAROID_IDS[heroPhotoIdx]] ?? ARCHIVE_PHOTOS_V2[0];
  const allWishes = [...GIFT_CONFIG.flowers.notes, ...customWishes];
  const { letter } = GIFT_CONFIG;

  return (
    <div className="xoxo-root">
      {/* STAGE 1: Crimson Velvet Gift Box Opening */}
      {phase !== "revealed" ? (
        <GiftBoxIntro
          opening={phase === "opening"}
          onOpen={handleOpenGiftBox}
          onSkip={handleSkipIntro}
        />
      ) : null}

      {/* STAGE 2: Lush 60fps Crimson & Rose Floral Explosion Curtain */}
      <CrimsonFloralBurst
        active={burstActive}
        onCanopyPeak={handleCanopyPeak}
        onComplete={handleBurstComplete}
      />

      {/* STAGE 3: Unified Experience (XOXO Scrapbook + 100% Full-Browser 3D Scrapbook + Our Memories 60 Photos + XOXO Finale) */}
      <div
        className={`relative min-h-screen w-full transition-opacity duration-700 ${
          phase === "revealed"
            ? "opacity-100"
            : "opacity-0 pointer-events-none h-screen overflow-hidden"
        }`}
      >
        {/* Minimal Floating Top Pill Navigation */}
        <header className="fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-2 px-4 sm:px-7 py-3 pointer-events-none">
          <a
            href="#xoxo-top"
            className="pointer-events-auto xoxo-glass-pill rounded-full px-4 py-1.5 font-script text-[1.2rem] leading-none"
          >
            For {GIFT_CONFIG.affectionateName}
          </a>

          <nav
            aria-label="Keepsake sections"
            className="pointer-events-auto flex items-center gap-1.5 sm:gap-2"
          >
            <a
              href="#xoxo-letter-band"
              className="hidden sm:inline-flex xoxo-glass-pill rounded-full px-3.5 py-1.5 text-[13px] font-medium"
            >
              Letter
            </a>
            <a
              href="#scrapbook-section"
              className="xoxo-glass-pill rounded-full px-3 sm:px-3.5 py-1.5 text-[12.5px] sm:text-[13px] font-medium"
            >
              Scrapbook · 109 Photos
            </a>
            <button
              type="button"
              onClick={() => {
                playCassetteClick();
                setZoomedItem("mixtape");
              }}
              className="xoxo-glass-pill rounded-full px-3 sm:px-3.5 py-1.5 text-[12.5px] sm:text-[13px] font-medium cursor-pointer"
            >
              Songs
            </button>
          </nav>
        </header>

        <main id="main" tabIndex={-1} className="relative z-10">
          {/* =================================================================
              PART A: XOXO CRIMSON PAPER COLLAGE (Bands 1 & 2)
             ================================================================= */}
          <div
            className="xoxo-paper-bg relative w-full pt-14 overflow-x-clip"
            style={{
              backgroundImage: `linear-gradient(180deg, rgba(64,4,13,0.28) 0%, rgba(44,2,9,0.22) 55%, rgba(43,6,13,0.75) 100%), url("${assetPath("/images/v2-stickers/crumpled-crimson.jpg")}")`,
            }}
          >
            {/* BAND 1: "Favorite person" + Leopard Stars + Bear & Bunny + Captionless Hero Polaroid + Lighter + XOXO + Dice + Disco Ball */}
            <section
              id="xoxo-top"
              aria-label="Favorite person collage for Helena"
              className="relative mx-auto w-full max-w-[1160px] px-4 sm:px-8 pt-4 sm:pt-8 pb-12"
            >
              <LeopardStar
                rotate={-14}
                className="absolute -left-16 sm:-left-10 top-6 w-[210px] sm:w-[310px] md:w-[360px]"
              />
              <LeopardStar
                rotate={11}
                className="absolute left-[18%] sm:left-[26%] top-[290px] sm:top-[220px] w-[280px] sm:w-[410px] md:w-[470px]"
              />

              <div className="relative z-10 grid grid-cols-1 md:grid-cols-[1.08fr_0.92fr] gap-6 md:gap-8 items-center">
                {/* Left: Die-Cut Pingu & Pinga Holding Hands Sticker */}
                <div className="relative flex flex-col items-center md:items-start md:pl-6 pt-6 md:pt-14 order-2 md:order-1">
                  <button
                    type="button"
                    onClick={() => {
                      playNootNoot(bearPopKey % 2 === 0 ? "pingu" : "pinga");
                      setBearPopKey((k) => k + 1);
                    }}
                    aria-label="Tap Pingu and Pinga for a sweet noot noot"
                    className="group relative w-[270px] sm:w-[350px] md:w-[400px] aspect-[5/4] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-3xl"
                  >
                    <Image
                      src={assetPath("/images/v2-stickers/pingu.png")}
                      alt="Pingu and Pinga holding hands"
                      fill
                      priority
                      sizes="(max-width: 640px) 270px, 400px"
                      className="object-contain xoxo-sticker xoxo-sticker-interactive -rotate-2"
                    />
                    {bearPopKey > 0 ? (
                      <span
                        key={bearPopKey}
                        aria-hidden="true"
                        className="animate-xoxo-heart-pop pointer-events-none absolute left-1/2 top-4 flex items-center gap-1 rounded-full bg-[#FFFDF9] px-3.5 py-1 text-[13px] font-medium text-[#9A0F24] shadow-lg whitespace-nowrap"
                      >
                        <HeartIcon className="w-3.5 h-3.5" />
                        <span>Noot noot, {GIFT_CONFIG.affectionateName}</span>
                      </span>
                    ) : null}
                  </button>
                </div>

                {/* Right: Die-Cut "Favorite person" Title + Captionless Stacked Couple Polaroid */}
                <div className="relative flex flex-col items-center md:items-end order-1 md:order-2">
                  <h1 className="font-script text-[clamp(3.3rem,7.2vw,5.4rem)] font-bold leading-[0.88] text-center md:text-right xoxo-cutout-title -rotate-3 mb-5 sm:mb-7 select-none">
                    Favorite
                    <br />
                    person
                  </h1>

                  <div className="relative w-full max-w-[310px] sm:max-w-[345px]">
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-[#F7EEE6] shadow-xl rotate-6 translate-x-2 translate-y-2"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        playCameraShutter();
                        setHeroPhotoIdx(
                          (prev) => (prev + 1) % HERO_POLAROID_IDS.length
                        );
                      }}
                      aria-label={`Show next hero photograph (${heroPhotoIdx + 1} of ${HERO_POLAROID_IDS.length})`}
                      className="xoxo-polaroid group relative block w-full -rotate-2 !pb-9 text-left transition-transform duration-200 hover:-rotate-1 active:scale-[0.985] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <span className="relative block aspect-[4/4.3] w-full overflow-hidden bg-[#22070C]">
                        <Image
                          key={heroPhoto.id}
                          src={heroPhoto.src}
                          alt="Helena and Papoi"
                          fill
                          loading="eager"
                          fetchPriority="high"
                          sizes="(max-width: 640px) 310px, 345px"
                          className="object-cover object-[50%_20%] transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      </span>
                      <span className="absolute right-3 bottom-2 rounded-full bg-[#8F0F21] px-3 py-1 text-[11px] font-medium text-white group-hover:bg-[#6E0A18] transition-colors">
                        {heroPhotoIdx + 1}/{HERO_POLAROID_IDS.length} · Next photo
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Row 2: Heart Lighter + Giant "XOXO" + Heart Dice + Silver Disco Ball */}
              <div className="relative z-10 mt-6 sm:mt-2 grid grid-cols-2 md:grid-cols-[0.85fr_1.15fr_0.9fr] gap-4 sm:gap-6 items-center">
                <div className="flex flex-col items-center sm:items-start gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playCassetteClick();
                      setLighterLit((v) => !v);
                    }}
                    aria-pressed={lighterLit}
                    aria-label={
                      lighterLit
                        ? "Heart lighter is lit, tap to flicker"
                        : "Light the heart lighter flame"
                    }
                    className="relative w-[135px] sm:w-[175px] aspect-[3/4] -rotate-6 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-2xl"
                  >
                    {lighterLit ? (
                      <span
                        aria-hidden="true"
                        className="animate-xoxo-flame pointer-events-none absolute left-[46%] top-[4%] h-20 w-20 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,214,112,0.72)_0%,rgba(255,112,48,0.28)_48%,transparent_72%)]"
                      />
                    ) : null}
                    <Image
                      src={assetPath("/images/v2-stickers/heart-lighter.png")}
                      alt="Vintage cream heart lighter with glowing flame"
                      fill
                      sizes="175px"
                      className={`object-contain xoxo-sticker xoxo-sticker-interactive transition-opacity ${
                        lighterLit ? "opacity-100" : "opacity-75"
                      }`}
                    />
                  </button>

                  <div className="relative flex items-center gap-3 -mt-3 sm:ml-6">
                    <button
                      type="button"
                      onClick={() => {
                        playCameraShutter();
                        setDiceNoteIdx((prev) =>
                          prev === null
                            ? 0
                            : (prev + 1) % DICE_SWEET_REASONS.length
                        );
                      }}
                      aria-label="Roll the crimson heart die for a sweet message"
                      className="relative h-[108px] w-[108px] sm:h-[135px] sm:w-[135px] rotate-6 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-2xl"
                    >
                      <Image
                        src={assetPath("/images/v2-stickers/heart-dice.png")}
                        alt="Crimson watercolor die with cream heart pips"
                        fill
                        sizes="135px"
                        className="object-contain xoxo-sticker xoxo-sticker-interactive"
                      />
                    </button>
                    {diceNoteIdx !== null ? (
                      <p
                        role="status"
                        className="max-w-[210px] rounded-2xl bg-[#FFFDF9] px-3.5 py-2.5 font-serif italic text-[13.5px] leading-snug text-[#460712] shadow-xl -rotate-2"
                      >
                        &ldquo;{DICE_SWEET_REASONS[diceNoteIdx]}&rdquo;
                      </p>
                    ) : (
                      <span className="hidden sm:inline-block rounded-full bg-[#3A040C]/70 px-3 py-1 text-[12px] text-[#FAD7DE] border border-white/15">
                        Roll a note
                      </span>
                    )}
                  </div>
                </div>

                <div className="relative flex flex-col items-center justify-center py-4 col-span-2 md:col-span-1 order-first md:order-none">
                  <div className="relative inline-flex items-center justify-center">
                    <MiniCrimsonStar className="absolute -left-7 top-1 w-7 h-7 -rotate-12" />
                    <p className="font-script text-[clamp(4.4rem,10vw,7.4rem)] font-bold leading-none tracking-wider xoxo-cutout-xoxo rotate-6 select-none">
                      XOXO
                    </p>
                    <MiniCrimsonStar className="absolute -right-6 -bottom-3 w-8 h-8 rotate-12" />
                  </div>
                </div>

                <div className="flex justify-end items-center">
                  <button
                    type="button"
                    onClick={() => {
                      playEnvelopeChime();
                      setZoomedItem("mixtape");
                    }}
                    aria-label="Tap silver disco ball to open our 2027 playlist"
                    className="relative h-[165px] w-[165px] sm:h-[220px] sm:w-[220px] md:h-[250px] md:w-[250px] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-full"
                  >
                    <Image
                      src={assetPath("/images/v2-stickers/disco-ball.png")}
                      alt="Shimmering silver mirror disco ball"
                      fill
                      sizes="250px"
                      className="object-contain xoxo-sticker animate-xoxo-disco"
                    />
                  </button>
                </div>
              </div>
            </section>

            {/* BAND 2: Creased Charcoal Love Letter (Click to Zoom) + Watercolor Bouquet + Leopard Envelope */}
            <section
              id="xoxo-letter-band"
              aria-label="Wax-sealed love letter and flower bouquet for Helena"
              className="relative mx-auto w-full max-w-[1160px] px-4 sm:px-8 pt-6 pb-20"
            >
              <LeopardStar
                rotate={8}
                className="absolute right-[-40px] sm:right-2 top-2 w-[260px] sm:w-[370px] md:w-[420px]"
              />
              <LeopardStar
                rotate={-18}
                className="absolute left-6 -bottom-10 w-[210px] sm:w-[290px]"
              />

              <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[1.12fr_0.88fr] gap-10 lg:gap-8 items-start">
                <div className="relative pt-10">
                  <CrimsonWaxSealH className="absolute left-1/2 -translate-x-1/2 top-0 z-20" />

                  <button
                    type="button"
                    onClick={() => {
                      playEnvelopeChime();
                      setZoomedItem("letter");
                    }}
                    aria-label="Zoom in to read Papoi's love letter to Helena"
                    className="xoxo-charcoal-paper group block w-full px-7 sm:px-11 pt-14 sm:pt-16 pb-10 sm:pb-12 text-left text-[#F4F1EE] transition-transform duration-300 hover:scale-[1.015] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <div className="text-center font-script text-[1.85rem] sm:text-[2.1rem] leading-[1.2] text-[#FFFFFF]">
                      <p>From : {GIFT_CONFIG.senderName}</p>
                      <p>
                        For : {GIFT_CONFIG.recipientName} (
                        {GIFT_CONFIG.affectionateName})
                      </p>
                    </div>

                    <div className="mt-8 space-y-4 font-serif italic text-[1.06rem] sm:text-[1.15rem] leading-[1.72] text-[#F1EEEB]/95">
                      <p className="text-[1.22rem] text-white">
                        {letter.greeting}
                      </p>
                      {letter.paragraphs.map((p, idx) => (
                        <p key={idx}>{p}</p>
                      ))}
                    </div>

                    <div className="mt-7 flex items-end justify-between gap-4 pt-4 border-t border-white/15">
                      <div className="font-serif italic text-[1.05rem] text-[#EFEAE6]">
                        <p>{letter.closing}</p>
                        <p className="font-script text-[1.7rem] not-italic text-white">
                          {letter.signature}
                        </p>
                      </div>
                      <span className="rounded-full bg-white/12 px-3.5 py-1.5 text-[12px] font-sans not-italic text-white/90 group-hover:bg-white/22">
                        Read full letter
                      </span>
                    </div>
                  </button>
                </div>

                <div className="relative flex flex-col items-center lg:items-end gap-4 lg:pt-14">
                  <button
                    type="button"
                    onClick={() => {
                      playEnvelopeChime();
                      setZoomedItem("bouquet");
                    }}
                    aria-label="Zoom in on Helena's flower bouquet and read six wishes"
                    className="group relative w-[275px] sm:w-[340px] md:w-[375px] aspect-[3/4] rotate-3 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-3xl"
                  >
                    <Image
                      src={assetPath("/images/v2-stickers/bouquet-xoxo.png")}
                      alt="Hand-painted crimson, coral, and orange bouquet tied with a mint ribbon"
                      fill
                      loading="lazy"
                      sizes="(max-width: 640px) 275px, 375px"
                      className="object-contain xoxo-sticker xoxo-sticker-interactive"
                    />
                    <span className="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#3A040C]/80 px-4 py-1.5 text-[12.5px] font-medium text-[#FFF7F5] border border-white/20 backdrop-blur-xs opacity-95 group-hover:bg-[#FFFDF9] group-hover:text-[#7D0C1D] transition-colors">
                      Read 6 wishes
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playCassetteClick();
                      setZoomedItem("mixtape");
                    }}
                    aria-label="Open leopard heart envelope to play Helena's 2027 songs"
                    className="group relative -mt-4 sm:mr-4 w-[195px] sm:w-[235px] -rotate-6 transition-transform duration-300 hover:scale-105 hover:-rotate-2 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-2xl"
                  >
                    <LeopardEnvelopeSticker className="w-full h-auto" />
                    <span className="mt-1 inline-block rounded-full bg-[#3A040C]/75 px-3.5 py-1 text-[12px] font-medium text-[#FFEFF2] border border-white/15">
                      Play our songs
                    </span>
                  </button>
                </div>
              </div>
            </section>
          </div>

          {/* =================================================================
              PART B: 100% FULL-SCREEN PINNED 3D BOOK-TURN SCRAPBOOK
              + HORIZONTAL-SCROLL WRAP-UP OF ALL 60 CAPTIONLESS PHOTOS!
             ================================================================= */}
          <FullScreenScrollScrapbook />

          {/* =================================================================
              PART C: XOXO CRIMSON FINALE (Black & White Cats + "i love u")
             ================================================================= */}
          <div
            className="xoxo-paper-bg relative w-full overflow-x-clip"
            style={{
              backgroundImage: `linear-gradient(180deg, rgba(26,15,20,0.85) 0%, rgba(54,4,12,0.35) 28%, rgba(36,2,8,0.5) 100%), url("${assetPath("/images/v2-stickers/crumpled-crimson.jpg")}")`,
            }}
          >
            <section
              aria-label="Closing love note and cats sticker"
              className="relative mx-auto w-full max-w-[1160px] px-4 sm:px-8 pt-16 pb-24"
            >
              <div className="relative grid grid-cols-1 md:grid-cols-[0.95fr_0.85fr_1fr] gap-6 items-center">
                <div className="flex justify-center md:justify-start">
                  <button
                    type="button"
                    onClick={() => {
                      playEnvelopeChime();
                      setCatsPopKey((k) => k + 1);
                    }}
                    aria-label="Tap black and white cats for a sweet purr"
                    className="relative w-[240px] sm:w-[290px] aspect-square cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-3xl"
                  >
                    <Image
                      src={assetPath("/images/v2-stickers/cats-duo.png")}
                      alt="Watercolor black cat and white cat sitting closely together"
                      fill
                      loading="lazy"
                      sizes="290px"
                      className="object-contain xoxo-sticker xoxo-sticker-interactive"
                    />
                    {catsPopKey > 0 ? (
                      <span
                        key={catsPopKey}
                        aria-hidden="true"
                        className="animate-xoxo-heart-pop pointer-events-none absolute left-1/2 top-4 flex items-center gap-1 rounded-full bg-[#FFFDF9] px-3 py-1 text-[13px] font-medium text-[#8F0F21] shadow-lg"
                      >
                        <HeartIcon className="w-3.5 h-3.5" />
                        <span>Right beside you, always</span>
                      </span>
                    ) : null}
                  </button>
                </div>

                <div className="flex justify-center">
                  <LeopardStar
                    rotate={-14}
                    className="w-[210px] sm:w-[260px]"
                  />
                </div>

                <div className="flex justify-center md:justify-end">
                  <p
                    aria-label="i love u"
                    className="font-script text-[clamp(3.8rem,8.5vw,6.8rem)] font-bold leading-[0.88] text-center xoxo-iloveu -rotate-12 select-none"
                  >
                    <span className="whitespace-nowrap">i love</span>
                    <br />
                    <span className="inline-block translate-x-6">u</span>
                  </p>
                </div>
              </div>

              <footer className="mt-14 flex flex-col items-center text-center gap-4">
                <button
                  type="button"
                  onClick={handleReplayGiftBox}
                  className="xoxo-glass-pill rounded-full px-8 py-3.5 font-serif text-[1.18rem] tracking-wide cursor-pointer"
                >
                  Open gift again
                </button>
                <p className="font-serif text-[14px] tracking-wide text-[#F9DCE2]/90">
                  Written for {GIFT_CONFIG.recipientName} (
                  {GIFT_CONFIG.affectionateName}) · Happy New Year{" "}
                  {GIFT_CONFIG.year}
                </p>
              </footer>
            </section>
          </div>
        </main>

        {/* ONLY Floating & Draggable 3D Pingu 2 (pingu2.glb) */}
        <LazyFloatingDraggablePingu visible={phase === "revealed"} />
      </div>

      {/* Persistent Design 1 KeepsakeDrawer (Mini letter, Voice note, Bouquet bloom, YouTube "Lucky") */}
      <KeepsakeDrawer
        isOpen={isDrawerOpen}
        onToggle={() => setIsDrawerOpen((prev) => !prev)}
        activeTrack={activeTrack}
        isTrackPlaying={isTrackPlaying}
        hasStartedTrack={hasStartedTrack}
        iframeKey={iframeKey}
        youtubeIframeRef={youtubeIframeRef}
        onToggleTrack={handleToggleTrack}
        isVoiceNotePlaying={isVoiceNotePlaying}
        voiceNoteProgress={voiceNoteProgress}
        voiceNoteElapsed={voiceNoteElapsed}
        onToggleVoiceNote={handleToggleVoiceNote}
        onTriggerBouquetBloom={handleTriggerBouquetBloom}
      />

      {/* CLICK-TO-ZOOM OVERLAYS (Charcoal Letter / Bouquet / Mixtape) */}
      {zoomedItem === "letter" ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed love letter from Papoi to Helena"
          data-lenis-prevent
          onClick={() => setZoomedItem(null)}
          className="fixed inset-0 z-50 flex items-start justify-center bg-[#1A0206]/86 px-4 sm:px-8 py-6 sm:py-10 backdrop-blur-sm overflow-y-auto overscroll-contain touch-pan-y"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-xoxo-zoom relative my-auto w-full max-w-[700px] pt-10 pb-6"
          >
            <CrimsonWaxSealH className="absolute left-1/2 -translate-x-1/2 top-0 z-20" />
            <button
              type="button"
              onClick={() => setZoomedItem(null)}
              aria-label="Close zoomed letter"
              className="absolute right-3 top-14 z-30 flex h-10 w-10 items-center justify-center rounded-full bg-black/35 text-white hover:bg-black/60 cursor-pointer"
            >
              <CloseIcon className="w-5 h-5" />
            </button>

            <article className="xoxo-charcoal-paper px-8 sm:px-14 pt-16 pb-12 text-[#F5F2EF]">
              <div className="text-center font-script text-[2.2rem] sm:text-[2.5rem] leading-[1.18] text-white">
                <p>From : {GIFT_CONFIG.senderName}</p>
                <p>
                  For : {GIFT_CONFIG.recipientName} (
                  {GIFT_CONFIG.affectionateName})
                </p>
              </div>

              <div className="mt-8 space-y-5 font-serif italic text-[1.18rem] sm:text-[1.28rem] leading-[1.82] text-[#F5F2EF]">
                <p className="text-[1.35rem] text-white">{letter.greeting}</p>
                {letter.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>

              <div className="mt-9 pt-5 border-t border-white/15 flex items-end justify-between gap-4">
                <div className="font-serif italic text-[1.15rem]">
                  <p>{letter.closing}</p>
                  <p className="font-script text-[2rem] not-italic text-white">
                    {letter.signature}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setZoomedItem(null)}
                  className="rounded-full bg-white/15 px-4 py-2 text-[13px] font-sans text-white hover:bg-white/25 cursor-pointer"
                >
                  Close letter
                </button>
              </div>
            </article>
          </div>
        </div>
      ) : null}

      {zoomedItem === "bouquet" ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed flower bouquet and wishes for Helena"
          data-lenis-prevent
          onClick={() => setZoomedItem(null)}
          className="fixed inset-0 z-50 flex items-start justify-center bg-[#1A0206]/86 px-4 sm:px-8 py-6 sm:py-10 backdrop-blur-sm overflow-y-auto overscroll-contain touch-pan-y"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-xoxo-zoom relative my-auto w-full max-w-[780px] rounded-[26px] bg-[#2C050C] border border-white/18 p-6 sm:p-9 text-[#FFF8F6] shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setZoomedItem(null)}
              aria-label="Close bouquet view"
              className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
            >
              <CloseIcon className="w-5 h-5" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-7 items-center">
              <div className="relative mx-auto w-[230px] sm:w-[260px] aspect-[3/4]">
                <Image
                  src={assetPath("/images/v2-stickers/bouquet-xoxo.png")}
                  alt="Watercolor flower bouquet for Helena"
                  fill
                  sizes="260px"
                  className="object-contain xoxo-sticker"
                />
              </div>

              <div className="space-y-4">
                <h2 className="font-script text-[2.4rem] leading-none text-[#FFF6F2]">
                  Flowers for {GIFT_CONFIG.affectionateName}
                </h2>
                <p className="text-[14.5px] text-[#F5D3DA]">
                  {GIFT_CONFIG.flowers.subtitle}
                </p>

                <blockquote className="rounded-2xl bg-[#1A0206]/75 border border-white/15 p-5">
                  <p className="font-serif italic text-[1.22rem] leading-relaxed text-white">
                    &ldquo;{allWishes[bouquetNoteIdx] ?? allWishes[0]}&rdquo;
                  </p>
                  <footer className="mt-2 text-[12px] text-[#E4BCC5]">
                    Wish {bouquetNoteIdx + 1} of {allWishes.length}
                  </footer>
                </blockquote>

                <div className="flex flex-wrap gap-2">
                  {allWishes.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      aria-pressed={idx === bouquetNoteIdx}
                      onClick={() => {
                        playEnvelopeChime();
                        setBouquetNoteIdx(idx);
                      }}
                      className={`h-9 min-w-9 rounded-full px-3 text-[13px] font-medium cursor-pointer ${
                        idx === bouquetNoteIdx
                          ? "bg-[#FFFDF9] text-[#7D0C1D]"
                          : "bg-white/10 text-white hover:bg-white/20"
                      }`}
                    >
                      {idx + 1}
                    </button>
                  ))}
                </div>

                <form
                  onSubmit={handleAddWish}
                  className="pt-3 border-t border-white/15 flex gap-2"
                >
                  <input
                    type="text"
                    maxLength={140}
                    value={wishDraft}
                    onChange={(e) => setWishDraft(e.target.value)}
                    placeholder="Add a wish for 2027..."
                    aria-label="Write a new 2027 wish"
                    className="min-w-0 flex-1 rounded-full bg-[#1A0206]/80 border border-white/25 px-4 py-2 text-[14px] text-white placeholder:text-[#D5AAB3] focus:border-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-[#FFFDF9] px-4 py-2 text-[13.5px] font-semibold text-[#7D0C1D] cursor-pointer"
                  >
                    Save wish
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {zoomedItem === "mixtape" ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Songs for My Jinji 2027"
          data-lenis-prevent
          onClick={() => setZoomedItem(null)}
          className="fixed inset-0 z-50 flex items-start justify-center bg-[#1A0206]/86 px-4 sm:px-8 py-6 sm:py-10 backdrop-blur-sm overflow-y-auto overscroll-contain touch-pan-y"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-xoxo-zoom relative my-auto w-full max-w-[960px] rounded-[28px] bg-[#FAF0E8] border border-[#E5C6CB] px-5 sm:px-10 py-7 sm:py-9 text-[#2B1218] shadow-2xl"
          >
            {/* Top Bar matching previous MixtapeChapter layout */}
            <div className="flex items-center justify-between gap-4 mb-5">
              <span className="font-script text-[1.35rem] text-[#8F4356]">
                Mixtape · {GIFT_CONFIG.year}
              </span>
              <button
                type="button"
                onClick={() => setZoomedItem(null)}
                aria-label="Close songs dialog"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#8F0F21]/10 text-[#6F0B19] hover:bg-[#8F0F21]/20 cursor-pointer"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>

            {/* Centered Romantic Header */}
            <header className="text-center max-w-[540px] mx-auto mb-6">
              <p className="font-script text-[1.5rem] leading-none text-[#9B4257]">
                Every song reminds me of you
              </p>
              <h2 className="mt-2 font-serif text-[clamp(2.2rem,4.6vw,3.2rem)] font-normal leading-[1.06] tracking-[-0.02em] text-[#351F26]">
                {GIFT_CONFIG.mixtape.title}
              </h2>
              <p className="mt-2 text-[14.5px] leading-relaxed text-[#6B5058]">
                Our shared playlist plus your top three songs for us and my top
                three songs for you, {GIFT_CONFIG.nickname}.
              </p>
            </header>

            {/* Centerpiece Illustrated Vintage Botanical Cassette + Spin Toggle */}
            <div className="flex flex-col items-center mb-8">
              <BotanicalCassette
                labelTitle={GIFT_CONFIG.mixtape.cassetteLabel}
                sideLabel={activeSongPick.sideLabel}
                isPlaying={reelsSpinning}
                activeTrackNumber={activeSongPick.number}
              />
            </div>

            {/* 2-Column Editorial Split: Spotify Playlist Embed (Left) + Romantic Liner Note (Right) */}
            <div className="grid grid-cols-1 lg:grid-cols-[1.08fr_0.92fr] gap-6 lg:gap-7 items-stretch">
              <div className="rounded-[22px] bg-[#FFF9F6] px-5 sm:px-6 py-5 sm:py-6 border border-[#EDD1D7] shadow-[0_14px_34px_rgba(116,52,68,0.08)] flex flex-col justify-between gap-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[13.5px] font-medium text-[#6B4A53]">
                    Spotify Playlist for {GIFT_CONFIG.affectionateName}
                  </p>
                  <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#7D2B3F]">
                    <HeartIcon className="w-3 h-3 text-[#C85A73]" />
                    <span>Side A &amp; B</span>
                  </span>
                </div>

                <iframe
                  data-testid="embed-iframe"
                  title="Spotify Playlist for Helena"
                  style={{ borderRadius: "12px" }}
                  src={SPOTIFY_EMBED_URL}
                  width="100%"
                  height="352"
                  frameBorder={0}
                  allowFullScreen
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  loading="lazy"
                />
              </div>

              <article className="flex flex-col justify-between rounded-[22px] bg-gradient-to-b from-[#FDF1F0] to-[#FAF0E6] px-6 sm:px-8 py-6 shadow-[0_14px_34px_rgba(126,52,70,0.08)] border border-[#EED2D7]">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-script text-[1.3rem] text-[#9A475C]">
                      {GIFT_CONFIG.mixtape.linerNoteLabel}
                    </p>
                    <HeartIcon className="w-3.5 h-3.5 text-[#C85A73]" />
                  </div>

                  <div className="mt-4 space-y-4 font-serif text-[1.14rem] leading-[1.68] text-[#3F262E]">
                    <p className="font-medium text-[#351F26]">
                      {GIFT_CONFIG.mixtape.linerNoteGreeting}
                    </p>
                    {GIFT_CONFIG.mixtape.linerNoteParagraphs.map(
                      (paragraph, idx) => (
                        <p key={idx}>{paragraph}</p>
                      )
                    )}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-[#ECD2D6] font-serif text-[1.05rem] leading-snug text-[#3F262E]">
                  <p className="italic text-[#754E59]">
                    {GIFT_CONFIG.mixtape.linerNoteClosing}
                  </p>
                  <p className="mt-1 font-script text-[1.6rem] leading-none text-[#6B2737]">
                    {GIFT_CONFIG.senderShortName}
                  </p>
                </div>
              </article>
            </div>

            {/* Two Matching Top 3 Song Lists: Helena's Top 3 for Us + Papoi's Top 3 for Helena */}
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              {/* Side A: Top 3 Songs from Helena (My Jinji) for Our Relationship */}
              <section
                aria-label="Helena's top 3 songs for us"
                className="rounded-[22px] bg-[#FFF9F6] px-5 sm:px-6 py-5 border border-[#EDD1D7] shadow-[0_14px_34px_rgba(116,52,68,0.07)] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#F1DCE1]">
                    <div>
                      <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#9B4257]">
                        Side A · For Us
                      </p>
                      <h3 className="mt-0.5 font-serif text-[1.35rem] leading-tight text-[#351F26]">
                        {GIFT_CONFIG.nickname}&apos;s Top 3 for Us
                      </h3>
                    </div>
                    <HeartIcon className="w-4 h-4 text-[#C85A73] shrink-0" />
                  </div>

                  <ol className="mt-3 space-y-2">
                    {GIFT_CONFIG.helenaTopSongs.map((song) => {
                      const isActive = activeSongPick.id === song.id;
                      return (
                        <li key={song.id}>
                          <button
                            type="button"
                            onClick={() => {
                              playCassetteClick();
                              setReelsSpinning(true);
                              setActiveSongPick({
                                id: song.id,
                                number: song.number,
                                sideLabel: "SIDE A · JINJI'S TOP 3",
                              });
                            }}
                            aria-pressed={isActive}
                            className={`w-full rounded-[14px] px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                              isActive
                                ? "bg-[#FBE7EC] ring-1 ring-[#D99AA9]"
                                : "hover:bg-[#FDF2F5]"
                            }`}
                          >
                            <div className="flex items-baseline justify-between gap-2">
                              <p className="text-[14.5px] font-semibold text-[#2E151C]">
                                <span className="mr-2 font-mono text-[12px] text-[#9B4257]">
                                  {song.number}
                                </span>
                                {song.title}
                              </p>
                              <span className="text-[12px] font-medium text-[#7D4B57] shrink-0">
                                {song.artist}
                              </span>
                            </div>
                            <p className="mt-1 pl-6 font-serif italic text-[0.94rem] leading-snug text-[#6A4A53]">
                              {song.note}
                            </p>
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </section>

              {/* Side B: Top 3 Songs from Papoi for Helena (My Jinji) */}
              <section
                aria-label="Papoi's top 3 songs for Helena"
                className="rounded-[22px] bg-[#FFF9F6] px-5 sm:px-6 py-5 border border-[#EDD1D7] shadow-[0_14px_34px_rgba(116,52,68,0.07)] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#F1DCE1]">
                    <div>
                      <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#9B4257]">
                        Side B · From {GIFT_CONFIG.senderName}
                      </p>
                      <h3 className="mt-0.5 font-serif text-[1.35rem] leading-tight text-[#351F26]">
                        My Top 3 for {GIFT_CONFIG.affectionateName}
                      </h3>
                    </div>
                    <HeartIcon className="w-4 h-4 text-[#A41A32] shrink-0" />
                  </div>

                  <ol className="mt-3 space-y-2">
                    {GIFT_CONFIG.papoiTopSongs.map((song) => {
                      const isActive = activeSongPick.id === song.id;
                      return (
                        <li key={song.id}>
                          <button
                            type="button"
                            onClick={() => {
                              playCassetteClick();
                              setReelsSpinning(true);
                              setActiveSongPick({
                                id: song.id,
                                number: song.number,
                                sideLabel: "SIDE B · FOR MY JINJI",
                              });
                            }}
                            aria-pressed={isActive}
                            className={`w-full rounded-[14px] px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                              isActive
                                ? "bg-[#FBE7EC] ring-1 ring-[#D99AA9]"
                                : "hover:bg-[#FDF2F5]"
                            }`}
                          >
                            <div className="flex items-baseline justify-between gap-2">
                              <p className="text-[14.5px] font-semibold text-[#2E151C]">
                                <span className="mr-2 font-mono text-[12px] text-[#9B4257]">
                                  {song.number}
                                </span>
                                {song.title}
                              </p>
                              <span className="text-[12px] font-medium text-[#7D4B57] shrink-0">
                                {song.artist}
                              </span>
                            </div>
                            <p className="mt-1 pl-6 font-serif italic text-[0.94rem] leading-snug text-[#6A4A53]">
                              {song.note}
                            </p>
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </section>
            </div>

            <div className="mt-7 flex justify-center">
              <button
                type="button"
                onClick={() => setZoomedItem(null)}
                className="rounded-full border border-[#DFC0C7] bg-[#FFF9F6] px-6 py-2.5 text-[13.5px] font-medium text-[#5A2D39] hover:bg-[#F8E4E9] cursor-pointer"
              >
                Close songs
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
