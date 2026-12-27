"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { GIFT_CONFIG, type MixtapeTrack } from "../data/gift-config";
import { assetPath } from "../lib/asset-path";
import {
  bootMotionEngine,
  idleState,
  onScrollChange,
  prefersReducedMotion,
  resetScrollImmediate,
} from "../lib/motion-engine";
import {
  GentleMelodyPlayer,
  playCassetteClick,
  playEnvelopeChime,
} from "../lib/sound-engine";
import {
  ChapterCurtain,
  type ChapterCurtainHandle,
} from "./ChapterCurtain";
import { ClosingWishView } from "./ClosingWishView";
import { EnvelopeStage } from "./EnvelopeStage";
import { FallingPetalsCanvas } from "./FallingPetalsCanvas";
import { FloralBloomOverlay } from "./FloralBloomOverlay";
import { FlowersChapter } from "./FlowersChapter";
import { type GiftChapterId, GiftHubView } from "./GiftHubView";
import { KeepsakeDrawer } from "./KeepsakeDrawer";
import { LetterChapter } from "./LetterChapter";
import { MixtapeChapter } from "./MixtapeChapter";
import { LazyFloatingDraggablePingu } from "./Pingu3DClient";
import { ScrapbookChapter } from "./ScrapbookChapter";
import { ScrollableMemoryGallery } from "./ScrollableMemoryGallery";

type NavStage =
  | "hub"
  | "letter"
  | "flowers"
  | "mixtape"
  | "scrapbook"
  | "closing";

type ViewStage = "envelope" | NavStage;

const CHAPTER_CURTAIN_LABELS: Record<NavStage, string> = {
  hub: "For you, Helena",
  letter: "New Year Letter",
  flowers: "Flowers for You",
  mixtape: "A Song For You",
  scrapbook: "2027 Scrapbook",
  closing: "Happy New Year 2027",
};

export function NewYearGiftExperience() {
  const [stage, setStage] = useState<ViewStage>("envelope");
  const [envelopePhase, setEnvelopePhase] = useState<
    "idle" | "flap-open" | "fading"
  >("idle");
  const [bloomActive, setBloomActive] = useState(false);
  const [isDarkScrollZone, setIsDarkScrollZone] = useState(false);

  const bloomSourceRef = useRef<"envelope" | "bouquet">("envelope");
  const curtainRef = useRef<ChapterCurtainHandle | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);

  const [visitedChapters, setVisitedChapters] = useState<
    Record<GiftChapterId, boolean>
  >({
    letter: false,
    flowers: false,
    mixtape: false,
    scrapbook: false,
  });

  // Track & YouTube playback state — auto-starts "Lucky" by Crying City immediately on site open
  const [activeTrackIndex, setActiveTrackIndex] = useState(0);
  const [isTrackPlaying, setIsTrackPlaying] = useState(true);
  const [hasStartedTrack, setHasStartedTrack] = useState(true);
  const [iframeKey, setIframeKey] = useState(0);
  const youtubeIframeRef = useRef<HTMLIFrameElement | null>(null);
  const unlockedAudioRef = useRef(false);

  // Keepsake drawer state
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Voice note / melody state
  const [isVoiceNotePlaying, setIsVoiceNotePlaying] = useState(false);
  const [voiceNoteProgress, setVoiceNoteProgress] = useState(0);
  const [voiceNoteElapsed, setVoiceNoteElapsed] = useState(0);
  const melodyPlayerRef = useRef<GentleMelodyPlayer | null>(null);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);

  const activeTrack = GIFT_CONFIG.tracks[activeTrackIndex];

  // Boot unified GSAP + Lenis single clock once on mount
  useEffect(() => {
    const teardownEngine = bootMotionEngine();

    // Subtle ambient idle sunlight parallax on parlor backdrop (driven by GSAP ticker)
    const onIdleTick = () => {
      if (prefersReducedMotion() || !backdropRef.current) return;
      const dx = Math.sin(idleState.t * 0.28) * 6 + idleState.x * 16;
      const dy = Math.cos(idleState.t * 0.22) * 5 + idleState.y * 12;
      backdropRef.current.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(1.05)`;
    };
    gsap.ticker.add(onIdleTick);

    return () => {
      gsap.ticker.remove(onIdleTick);
      teardownEngine();
    };
  }, []);

  // Show floating draggable pingu2.glb once Helena scrolls past the giant Hero into Section 2 onward
  useEffect(() => {
    if (stage !== "hub") {
      queueMicrotask(() => setIsDarkScrollZone(false));
      return;
    }

    const checkZone = () => {
      const sec2 =
        document.getElementById("gift-chapters-section") ||
        document.getElementById("memory-gallery-root");
      if (!sec2) {
        setIsDarkScrollZone(false);
        return;
      }
      const rect = sec2.getBoundingClientRect();
      setIsDarkScrollZone(rect.top <= window.innerHeight * 0.55);
    };

    checkZone();
    return onScrollChange(checkZone);
  }, [stage]);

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

  // Guarantee unmuted playback of "Lucky" on the very first tap/click if browser paused autoplay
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

  // Interactive pointer-origin deep-plum iris transition between chapters
  const navigateWithCurtain = useCallback(
    (nextStage: NavStage, customLabel?: string) => {
      if (nextStage === stage) {
        resetScrollImmediate();
        return;
      }
      playCassetteClick();
      if (
        nextStage === "letter" ||
        nextStage === "flowers" ||
        nextStage === "mixtape" ||
        nextStage === "scrapbook"
      ) {
        setVisitedChapters((prev) => ({ ...prev, [nextStage]: true }));
      }

      const label = customLabel || CHAPTER_CURTAIN_LABELS[nextStage];
      if (curtainRef.current) {
        curtainRef.current.transitionTo(label, () => {
          setIsDrawerOpen(false);
          setStage(nextStage);
          resetScrollImmediate();
          window.requestAnimationFrame(() => {
            document.getElementById("main")?.focus({ preventScroll: true });
          });
        });
      } else {
        setIsDrawerOpen(false);
        setStage(nextStage);
        resetScrollImmediate();
        window.requestAnimationFrame(() => {
          document.getElementById("main")?.focus({ preventScroll: true });
        });
      }
    },
    [stage]
  );

  // Envelope click -> ensure "Lucky" plays unmuted -> flap opens -> 60fps 3D canvas flower burst -> Hub
  const handleOpenEnvelope = useCallback(() => {
    if (envelopePhase !== "idle") return;
    playEnvelopeChime();
    setHasStartedTrack(true);
    setIsTrackPlaying(true);
    sendYouTubeCommand("unMute");
    sendYouTubeCommand("playVideo");
    setEnvelopePhase("flap-open");

    window.setTimeout(() => {
      bloomSourceRef.current = "envelope";
      setBloomActive(true);
    }, 460);

    window.setTimeout(() => {
      setEnvelopePhase("fading");
    }, 760);
  }, [envelopePhase, sendYouTubeCommand]);

  // Keepsake bouquet click -> trigger full-screen 3D watercolor flower burst right over current view
  const handleTriggerBouquetBloom = useCallback(() => {
    playEnvelopeChime();
    setIsDrawerOpen(false);
    bloomSourceRef.current = "bouquet";
    setBloomActive(true);
  }, []);

  const handleCanopyPeak = useCallback(() => {
    if (bloomSourceRef.current !== "envelope") return;
    setStage("hub");
    resetScrollImmediate();
    window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      document.getElementById("main")?.focus({ preventScroll: true });
    });
  }, []);

  const handleBloomComplete = useCallback(() => {
    setBloomActive(false);
  }, []);

  const handleReplayEnvelope = useCallback(() => {
    stopVoiceNote();
    sendYouTubeCommand("pauseVideo");
    setIsTrackPlaying(false);
    setIsDrawerOpen(false);
    setBloomActive(false);
    setEnvelopePhase("idle");
    setStage("envelope");
    resetScrollImmediate();
  }, [sendYouTubeCommand, stopVoiceNote]);

  const handleToggleTrack = useCallback(
    (track: MixtapeTrack) => {
      playCassetteClick();
      const targetIndex = GIFT_CONFIG.tracks.findIndex(
        (t) => t.id === track.id
      );
      if (targetIndex === -1) return;

      if (isVoiceNotePlaying) {
        stopVoiceNote();
      }

      const isSameTrack = targetIndex === activeTrackIndex;

      if (isSameTrack && hasStartedTrack) {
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
  }, [
    isTrackPlaying,
    isVoiceNotePlaying,
    sendYouTubeCommand,
    stopVoiceNote,
  ]);

  const showMainExperience = stage !== "envelope";

  return (
    <div className="relative min-h-screen w-full bg-[#FAF1EC] text-[#2F1F24]">
      {/* Persistent Pointer-Origin Botanical Iris Curtain */}
      <ChapterCurtain ref={curtainRef} />

      {/* Stage 1: Animated Opening Envelope */}
      {stage === "envelope" ? (
        <main id="main" tabIndex={-1}>
          <EnvelopeStage phase={envelopePhase} onOpen={handleOpenEnvelope} />
        </main>
      ) : null}

      {/* Stage 2: 60fps 3D Watercolor Canvas Floral Burst */}
      <FloralBloomOverlay
        active={bloomActive}
        onCanopyPeak={handleCanopyPeak}
        onComplete={handleBloomComplete}
      />

      {/* Stage 3+: Full-Screen Editorial Experience */}
      <div
        className={`relative min-h-screen w-full transition-opacity duration-700 ${
          showMainExperience
            ? "opacity-100"
            : "opacity-0 pointer-events-none h-screen overflow-hidden"
        }`}
      >
        {/* Full-screen sunlit candlelit rosewater floral parlor ambiance with ambient GSAP idle parallax */}
        <div
          aria-hidden="true"
          className="fixed inset-0 z-0 overflow-hidden bg-[#FAF1EC]"
        >
          <div ref={backdropRef} className="absolute inset-0 scale-105">
            <Image
              src={assetPath("/images/parlor-bg.jpg")}
              alt=""
              fill
              sizes="100vw"
              className="object-cover blur-[2px] opacity-32"
            />
          </div>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_16%_14%,rgba(247,204,214,0.44),transparent_44%),radial-gradient(circle_at_84%_18%,rgba(250,224,205,0.42),transparent_46%),radial-gradient(circle_at_50%_88%,rgba(242,198,210,0.28),transparent_52%)]" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#FCF5F1]/82 via-[#FAF0EB]/72 to-[#F7E8E6]/88 paper-grain" />
        </div>

        {/* Gentle falling rose petals & botanical leaves drifting down the main page */}
        <FallingPetalsCanvas active={stage === "hub"} />

        {/* Main Content Landmark (pure full-screen, no top navbar) */}
        {showMainExperience ? (
          <main id="main" tabIndex={-1} className="relative z-10 min-h-screen w-full">
            {stage === "hub" ? (
              <>
                <GiftHubView
                  visitedChapters={visitedChapters}
                  onSelectChapter={(ch) => navigateWithCurtain(ch)}
                  onOpenClosing={() => navigateWithCurtain("closing")}
                />

                <ScrollableMemoryGallery
                  onOpenClosing={() => navigateWithCurtain("closing")}
                  onReplayEnvelope={handleReplayEnvelope}
                />
              </>
            ) : null}

            {stage === "letter" ? (
              <div className="min-h-screen w-full max-w-[1100px] mx-auto px-5 sm:px-10 lg:px-14 pt-10 sm:pt-14 pb-28">
                <LetterChapter onBack={() => navigateWithCurtain("hub")} />
              </div>
            ) : null}

            {stage === "flowers" ? (
              <div className="min-h-screen w-full max-w-[1140px] mx-auto px-5 sm:px-10 lg:px-14 pt-10 sm:pt-14 pb-28">
                <FlowersChapter onBack={() => navigateWithCurtain("hub")} />
              </div>
            ) : null}

            {stage === "mixtape" ? (
              <div className="min-h-screen w-full max-w-[1100px] mx-auto px-6 sm:px-10 lg:px-14 pt-10 sm:pt-14 pb-28">
                <MixtapeChapter
                  onBack={() => navigateWithCurtain("hub")}
                  onFinish={() => navigateWithCurtain("closing")}
                />
              </div>
            ) : null}

            {stage === "scrapbook" ? (
              <div className="min-h-screen w-full max-w-[1140px] mx-auto px-5 sm:px-10 lg:px-14 pt-10 sm:pt-14 pb-28">
                <ScrapbookChapter onBack={() => navigateWithCurtain("hub")} />
              </div>
            ) : null}

            {stage === "closing" ? (
              <div className="min-h-screen w-full max-w-[960px] mx-auto px-5 sm:px-10 lg:px-14 pt-10 sm:pt-14 pb-28">
                <ClosingWishView
                  onBackToHub={() => navigateWithCurtain("hub")}
                  onReplayEnvelope={handleReplayEnvelope}
                />
              </div>
            ) : null}
          </main>
        ) : null}

        {/* Floating & Draggable 3D pingu2.glb appearing from Section 2 onward */}
        {stage === "hub" ? (
          <LazyFloatingDraggablePingu visible={isDarkScrollZone} />
        ) : null}
      </div>

      {/* Persistent KeepsakeDrawer + YouTube player mounted from first paint so "Lucky" plays immediately on site open */}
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
      {/* Discreet Design 2 Switcher Pill (bottom-right) */}
      <Link
        href="/v2"
        className="fixed right-4 sm:right-6 bottom-5 z-30 inline-flex items-center gap-2 rounded-full bg-[#3B1926]/92 px-4 py-2.5 text-[13px] font-medium text-[#FFF7F4] shadow-[0_10px_28px_rgba(32,16,24,0.28)] ring-1 ring-[#F2B5C0]/40 backdrop-blur-sm transition-all duration-200 hover:bg-[#522134] hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B5C0] focus-visible:ring-offset-2"
      >
        <span>Design 2 · 60 Photos</span>
      </Link>
    </div>
  );
}
