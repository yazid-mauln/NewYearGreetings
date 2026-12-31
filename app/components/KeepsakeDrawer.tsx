"use client";

import Image from "next/image";
import { GIFT_CONFIG, type MixtapeTrack } from "../data/gift-config";
import { assetPath } from "../lib/asset-path";
import {
  CloseIcon,
  ExternalPlayIcon,
  HeartIcon,
  PauseIcon,
  PlayIcon,
  VolumeIcon,
} from "./icons";

interface KeepsakeDrawerProps {
  isOpen: boolean;
  onToggle: () => void;
  activeTrack: MixtapeTrack;
  isTrackPlaying: boolean;
  youtubeIframeRef: React.RefObject<HTMLIFrameElement | null>;
  onYoutubeIframeLoad: () => void;
  onToggleTrack: (track: MixtapeTrack) => void;
  isVoiceNotePlaying: boolean;
  voiceNoteProgress: number;
  voiceNoteElapsed: number;
  onToggleVoiceNote: () => void;
  onTriggerBouquetBloom: () => void;
}

const WAVEFORM_BARS = [
  32, 58, 42, 78, 92, 64, 48, 86, 70, 52, 95, 74, 45, 82, 60, 38, 68, 84, 54,
  40, 62, 46, 30,
];

function formatSeconds(sec: number): string {
  const whole = Math.max(0, Math.floor(sec));
  const mins = Math.floor(whole / 60);
  const rem = whole % 60;
  return `${mins}:${rem.toString().padStart(2, "0")}`;
}

export function KeepsakeDrawer({
  isOpen,
  onToggle,
  activeTrack,
  isTrackPlaying,
  youtubeIframeRef,
  onYoutubeIframeLoad,
  onToggleTrack,
  isVoiceNotePlaying,
  voiceNoteProgress,
  voiceNoteElapsed,
  onToggleVoiceNote,
  onTriggerBouquetBloom,
}: KeepsakeDrawerProps) {
  const { keepsake } = GIFT_CONFIG;
  const initialTrack = GIFT_CONFIG.tracks[0];

  // Keep a single persistent YouTube player mounted; track switches use loadVideoById
  // over postMessage so audio switches immediately without losing browser autoplay unlock.
  const youtubeSrc = `https://www.youtube.com/embed/${initialTrack.youtubeId}?enablejsapi=1&rel=0&modestbranding=1&playsinline=1&loop=1&playlist=${initialTrack.youtubeId}&autoplay=1`;

  return (
    <>
      {/* Always-mounted floating keepsake panel (visibility toggled so YouTube playback stays uninterrupted) */}
      <aside
        aria-label="Extra keepsakes for Helena"
        aria-hidden={!isOpen}
        className={`fixed left-4 sm:left-6 bottom-20 z-30 w-[min(320px,calc(100vw-2rem))] rounded-[26px] bg-[#1E1A1C] p-2.5 shadow-[0_24px_60px_rgba(32,20,24,0.38)] ring-1 ring-white/10 transition-all duration-300 ease-out origin-bottom-left ${
          isOpen
            ? "opacity-100 translate-y-0 scale-100 pointer-events-auto"
            : "opacity-0 translate-y-4 scale-95 pointer-events-none"
        }`}
      >
        {/* Drawer top handle / header */}
        <div className="flex items-center justify-between px-2 pb-2 pt-0.5 text-white/90">
          <div className="flex items-center gap-1.5 text-[12px] font-medium">
            <HeartIcon className="w-3.5 h-3.5 text-[#F2B5C0]" />
            <span>For {GIFT_CONFIG.affectionateName} · {GIFT_CONFIG.year}</span>
          </div>
          <button
            type="button"
            onClick={onToggle}
            tabIndex={isOpen ? 0 : -1}
            aria-label="Close keepsake drawer"
            className="flex h-6 w-6 items-center justify-center rounded-full text-white/70 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            <CloseIcon className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Scrollable keepsake card stack matching the TikTok video */}
        <div className="max-h-[min(66vh,520px)] overflow-y-auto space-y-2.5 pr-0.5 rounded-[18px]">
          {/* 1. Mini Letter Card */}
          <div className="rounded-[18px] bg-[#FBF6EE] px-4 py-4 text-center shadow-sm">
            <h3 className="font-serif text-[1.25rem] font-medium text-[#2D2620] leading-tight">
              {keepsake.miniLetterTitle}
            </h3>
            <p className="mt-1.5 font-serif italic text-[0.94rem] leading-relaxed text-[#5E5347]">
              {keepsake.miniLetterBody}
            </p>
            <p className="mt-2.5 text-[11px] font-medium tracking-[0.08em] text-[#8A7D6E]">
              {keepsake.miniLetterFrom}
            </p>
          </div>

          {/* 2. Voice Note / Music-Box Audio Note Card */}
          <div className="rounded-[18px] bg-[#FBF6EE] px-3.5 py-3 shadow-sm">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onToggleVoiceNote}
                tabIndex={isOpen ? 0 : -1}
                aria-label={
                  isVoiceNotePlaying
                    ? "Pause voice note"
                    : "Play voice note"
                }
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#6B2737] text-[#FFF9F6] shadow-sm transition-transform duration-200 hover:bg-[#4E1A27] active:scale-95 cursor-pointer"
              >
                {isVoiceNotePlaying ? (
                  <PauseIcon className="w-4 h-4" />
                ) : (
                  <PlayIcon className="w-4 h-4 translate-x-[1px]" />
                )}
              </button>

              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-serif text-[1rem] font-medium text-[#2D2620] truncate">
                    {keepsake.voiceNoteTitle}
                  </p>
                  <span className="text-[11px] tabular-nums text-[#7C7163]">
                    {isVoiceNotePlaying
                      ? formatSeconds(voiceNoteElapsed)
                      : formatSeconds(keepsake.voiceNoteDurationSec)}
                  </span>
                </div>
                <p className="text-[11px] text-[#7A6F62]">
                  {isVoiceNotePlaying
                    ? "Playing a soft melody for you..."
                    : keepsake.voiceNoteSubtitle}
                </p>

                {/* Waveform visualization */}
                <div
                  className="mt-2 flex items-end gap-[3px] h-5"
                  aria-hidden="true"
                >
                  {WAVEFORM_BARS.map((heightPct, idx) => {
                    const barRatio = idx / WAVEFORM_BARS.length;
                    const isFilled = barRatio <= voiceNoteProgress;
                    return (
                      <span
                        key={idx}
                        className="flex-1 rounded-full transition-colors duration-150"
                        style={{
                          height: `${heightPct}%`,
                          backgroundColor: isFilled
                            ? "#7D2B3F"
                            : "rgba(125, 43, 63, 0.22)",
                          animation: isVoiceNotePlaying
                            ? `wave-pulse ${0.75 + (idx % 4) * 0.16}s ease-in-out infinite`
                            : "none",
                          animationDelay: `${idx * 45}ms`,
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* 3. Digital Flower Bouquet Keepsake Card (click to burst flowers across the screen) */}
          <button
            type="button"
            onClick={onTriggerBouquetBloom}
            tabIndex={isOpen ? 0 : -1}
            aria-label="Tap bouquet to release floating watercolor flowers across the screen"
            className="group w-full overflow-hidden rounded-[18px] bg-[#311D28] pt-4 pb-4 px-3 text-center text-[#FBF6EE] shadow-sm transition-all duration-300 hover:bg-[#3A2230] hover:shadow-[0_12px_28px_rgba(49,29,40,0.42)] active:scale-[0.985] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B5C0] cursor-pointer"
          >
            <p className="font-serif text-[1.15rem] leading-tight">
              {keepsake.bouquetTitle}
            </p>
            <p className="mt-0.5 text-[9.5px] tracking-[0.22em] uppercase text-[#D8B9C4]/85">
              {keepsake.bouquetSubtitle}
            </p>

            <div className="relative mx-auto mt-2 w-[210px] aspect-[3/4] transition-transform duration-500 group-hover:scale-[1.06]">
              <Image
                src={assetPath("/images/bouquet.jpg")}
                alt="Watercolor flower bouquet for Helena"
                fill
                loading="lazy"
                decoding="async"
                sizes="210px"
                className="object-contain select-none"
              />
            </div>

            <p className="mt-1 px-2 font-serif italic text-[0.88rem] leading-snug text-[#EDD8DF]/95">
              {keepsake.bouquetCaption}
            </p>
            <span className="mt-2 inline-block rounded-full bg-white/10 px-3 py-0.5 text-[11px] font-medium text-[#F5CCD5] transition-colors group-hover:bg-white/18">
              Send flowers
            </span>
          </button>

          {/* 4. Compact Now-Playing Bar (Spotify-inspired card from video) */}
          <div className="rounded-[16px] bg-[#1D4E56] px-3.5 py-2.5 text-[#F5F9F9] shadow-sm">
            <div className="flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/12 text-[#BCE3E6]">
                  <VolumeIcon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[13px] font-medium leading-tight truncate">
                    {activeTrack.title}
                  </p>
                  <p className="text-[11px] text-[#C8E4E7]/85 truncate">
                    {activeTrack.artist} · {activeTrack.duration}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onToggleTrack(activeTrack)}
                tabIndex={isOpen ? 0 : -1}
                aria-label={
                  isTrackPlaying
                    ? `Pause ${activeTrack.title}`
                    : `Play ${activeTrack.title}`
                }
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#1D4E56] transition-transform hover:scale-105 active:scale-95 cursor-pointer"
              >
                {isTrackPlaying ? (
                  <PauseIcon className="w-3.5 h-3.5" />
                ) : (
                  <PlayIcon className="w-3.5 h-3.5 translate-x-[0.5px]" />
                )}
              </button>
            </div>
          </div>

          {/* 5. Embedded YouTube Video Player Card (supports fullscreen just like the video) */}
          <div className="overflow-hidden rounded-[16px] bg-black shadow-sm">
            <div className="relative aspect-video w-full">
              <iframe
                ref={youtubeIframeRef}
                src={youtubeSrc}
                onLoad={onYoutubeIframeLoad}
                title={`${activeTrack.title} - ${activeTrack.artist}`}
                referrerPolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>
            <div className="flex items-center justify-between bg-[#151314] px-3 py-2 text-[11px] text-white/75">
              <span className="truncate pr-2">
                {activeTrack.number} · {activeTrack.title}
              </span>
              <a
                href={`https://www.youtube.com/watch?v=${activeTrack.youtubeId}`}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={isOpen ? 0 : -1}
                className="inline-flex shrink-0 items-center gap-1 text-[#F2B5C0] hover:text-white transition-colors"
              >
                <span>YouTube</span>
                <ExternalPlayIcon className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      </aside>

      {/* Bottom-left soft blush pill trigger matching frame 00:01-00:26 */}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="fixed left-4 sm:left-6 bottom-5 z-30 inline-flex items-center gap-2.5 rounded-full bg-[#F7D7DC] px-4 py-2.5 text-[13px] font-medium text-[#5A2F39] shadow-[0_10px_28px_rgba(90,47,57,0.18)] ring-1 ring-[#E4B4BD]/70 transition-all duration-200 hover:bg-[#F3C8CF] hover:-translate-y-0.5 active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B86A75] focus-visible:ring-offset-2 cursor-pointer"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#E597A5]/35 text-[#A54A5C]">
          <HeartIcon className="w-3.5 h-3.5" />
        </span>
        <span>{isOpen ? "Close keepsakes" : keepsake.pillLabel}</span>
      </button>
    </>
  );
}
