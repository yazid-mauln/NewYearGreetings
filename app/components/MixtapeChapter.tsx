"use client";

import { useState } from "react";
import { GIFT_CONFIG } from "../data/gift-config";
import { BotanicalCassette } from "./BotanicalCassette";
import { ArrowLeftIcon, HeartIcon, PauseIcon, PlayIcon } from "./icons";
import { InteractiveButton } from "./InteractiveButton";

interface MixtapeChapterProps {
  onBack: () => void;
  onFinish: () => void;
}

const SPOTIFY_PLAYLIST_EMBED_URL =
  "https://open.spotify.com/embed/playlist/1Y4AD5ExdOg3Stq7IS4ys0?utm_source=generator&si=ae1ad61af3e04505";

export function MixtapeChapter({ onBack, onFinish }: MixtapeChapterProps) {
  const [reelsSpinning, setReelsSpinning] = useState(true);

  return (
    <div className="animate-gentle-reveal w-full">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-4 mb-8">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-full border border-[#E5C7CE] bg-[#FFF9F6] px-4 py-2 text-[13px] font-medium text-[#5A2D39] transition-colors hover:bg-[#F8E4E9] cursor-pointer"
        >
          <ArrowLeftIcon className="w-3.5 h-3.5" />
          <span>Back to gifts</span>
        </button>
        <span className="font-script text-[1.25rem] text-[#8F4356]">
          Mixtape · {GIFT_CONFIG.year}
        </span>
      </div>

      {/* Centered Header */}
      <header className="text-center max-w-[560px] mx-auto mb-6">
        <p className="font-script text-[1.5rem] leading-none text-[#9B4257]">
          Every song reminds me of you
        </p>
        <h1 className="mt-2 font-serif text-[clamp(2.55rem,5.4vw,3.65rem)] font-normal leading-[1.04] tracking-[-0.02em] text-[#351F26]">
          {GIFT_CONFIG.mixtape.title}
        </h1>
        <p className="mt-2.5 text-[15px] leading-relaxed text-[#6B5058]">
          A handpicked playlist to carry us through {GIFT_CONFIG.year}.
        </p>
      </header>

      {/* Centerpiece Illustrated Vintage Botanical Cassette + Clean Spin Toggle */}
      <section
        aria-label="Interactive mixtape cassette"
        className="flex flex-col items-center mb-10"
      >
        <BotanicalCassette
          labelTitle={GIFT_CONFIG.mixtape.cassetteLabel}
          sideLabel={GIFT_CONFIG.mixtape.sideLabel}
          isPlaying={reelsSpinning}
          activeTrackNumber="01"
        />

        <button
          type="button"
          onClick={() => setReelsSpinning((prev) => !prev)}
          className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#E5C7CE] bg-[#FFF9F6] px-4 py-2 text-[13px] font-medium text-[#5A2D39] shadow-xs transition-colors hover:bg-[#F8E4E9] cursor-pointer"
        >
          {reelsSpinning ? (
            <>
              <PauseIcon className="w-3.5 h-3.5 text-[#7D2B3F]" />
              <span>Pause cassette reels</span>
            </>
          ) : (
            <>
              <PlayIcon className="w-3.5 h-3.5 text-[#7D2B3F]" />
              <span>Spin cassette reels</span>
            </>
          )}
        </button>
      </section>

      {/* Balanced 2-Column Editorial Split: Spotify Playlist Embed (Left) + Romantic Liner Note (Right) */}
      <section
        aria-label="Spotify playlist and liner note for Helena"
        className="grid grid-cols-1 lg:grid-cols-[1.08fr_0.92fr] gap-8 lg:gap-10 items-stretch"
      >
        {/* Left Column: User's Exact Spotify Playlist Embed */}
        <div className="rounded-[22px] bg-[#FFF9F6] px-5 sm:px-6 py-6 sm:py-7 border border-[#EDD1D7] shadow-[0_16px_40px_rgba(116,52,68,0.09)] flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[13.5px] font-medium text-[#6B4A53]">
              Spotify Playlist for {GIFT_CONFIG.recipientName}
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
            src={SPOTIFY_PLAYLIST_EMBED_URL}
            width="100%"
            height="352"
            frameBorder={0}
            allowFullScreen
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
          />
        </div>

        {/* Right Column: Matching-Height Blush-Cream Romantic Liner Note Card */}
        <article className="flex flex-col justify-between rounded-[22px] bg-gradient-to-b from-[#FDF1F0] to-[#FAF0E6] px-7 sm:px-9 py-6 sm:py-7 shadow-[0_16px_40px_rgba(126,52,70,0.09)] border border-[#EED2D7]">
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="font-script text-[1.28rem] text-[#9A475C]">
                {GIFT_CONFIG.mixtape.linerNoteLabel}
              </p>
              <HeartIcon className="w-3.5 h-3.5 text-[#C85A73]" />
            </div>

            <div className="mt-4 space-y-4 font-serif text-[1.16rem] leading-[1.68] text-[#3F262E]">
              <p className="font-medium text-[#351F26]">
                {GIFT_CONFIG.mixtape.linerNoteGreeting}
              </p>
              {GIFT_CONFIG.mixtape.linerNoteParagraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-[#ECD2D6] font-serif text-[1.06rem] leading-snug text-[#3F262E]">
            <p className="italic text-[#754E59]">
              {GIFT_CONFIG.mixtape.linerNoteClosing}
            </p>
            <p className="mt-1 font-script text-[1.6rem] leading-none text-[#6B2737]">
              {GIFT_CONFIG.senderShortName}
            </p>
          </div>
        </article>
      </section>

      {/* Bottom Centered Action */}
      <div className="mt-10 flex flex-wrap items-center justify-center gap-3.5">
        <InteractiveButton variant="forest" onClick={onFinish}>
          {GIFT_CONFIG.mixtape.finishButtonLabel}
        </InteractiveButton>
        <InteractiveButton variant="outline" onClick={onBack}>
          <ArrowLeftIcon className="w-3.5 h-3.5" />
          <span>Back to Other Gifts</span>
        </InteractiveButton>
      </div>
    </div>
  );
}
