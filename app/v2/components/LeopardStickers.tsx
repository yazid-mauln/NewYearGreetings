"use client";

import { useId } from "react";

/**
 * Iconic white-outlined Leopard-Print Star scrapbook sticker from the reference video.
 */
export function LeopardStar({
  className = "",
  rotate = 0,
}: {
  className?: string;
  rotate?: number;
}) {
  const uid = useId().replace(/:/g, "");
  const patId = `leopard-star-${uid}`;

  return (
    <svg
      viewBox="0 0 240 240"
      aria-hidden="true"
      className={`pointer-events-none select-none drop-shadow-[0_12px_22px_rgba(20,2,5,0.48)] ${className}`}
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      <defs>
        <pattern
          id={patId}
          width="48"
          height="48"
          patternUnits="userSpaceOnUse"
        >
          <rect width="48" height="48" fill="#E6B67A" />
          {/* Warm caramel centers */}
          <ellipse cx="12" cy="11" rx="6" ry="4.5" fill="#B56E32" transform="rotate(-18 12 11)" />
          <ellipse cx="35" cy="16" rx="5.5" ry="4" fill="#B97336" transform="rotate(24 35 16)" />
          <ellipse cx="22" cy="34" rx="6.5" ry="4.5" fill="#B0682D" transform="rotate(-12 22 34)" />
          <ellipse cx="42" cy="39" rx="4.5" ry="3.5" fill="#B56E32" transform="rotate(15 42 39)" />
          {/* Dark espresso leopard rosette rings */}
          <path d="M5 10c1-5 9-6 13-2 2 2 1 6-2 7-3 1-5 0-6-2" fill="none" stroke="#18100C" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M30 13c3-4 10-3 11 2 1 4-3 7-7 6" fill="none" stroke="#18100C" strokeWidth="3" strokeLinecap="round" />
          <path d="M16 32c2-4 10-5 13 0 2 3-1 8-6 7-3 0-6-2-7-4" fill="none" stroke="#18100C" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M37 36c3-3 8-2 9 2 1 3-2 6-5 5" fill="none" stroke="#18100C" strokeWidth="2.8" strokeLinecap="round" />
          {/* Small dark spots */}
          <circle cx="24" cy="6" r="2.2" fill="#1A110D" />
          <circle cx="6" cy="28" r="2.5" fill="#1A110D" />
          <circle cx="44" cy="27" r="2" fill="#1A110D" />
          <circle cx="9" cy="43" r="2.3" fill="#1A110D" />
        </pattern>
      </defs>

      {/* Thick white die-cut sticker outline */}
      <path
        d="M120 14 L149 82 L224 89 L167 137 L184 211 L120 172 L56 211 L73 137 L16 89 L91 82 Z"
        fill={`url(#${patId})`}
        stroke="#FFFDF9"
        strokeWidth="12"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Leopard-print open envelope with a crimson heart peeking out (seen at 00:15.5).
 */
export function LeopardEnvelopeSticker({ className = "" }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const patId = `leopard-env-${uid}`;

  return (
    <svg
      viewBox="0 0 220 170"
      aria-hidden="true"
      className={`drop-shadow-[0_14px_24px_rgba(18,1,5,0.52)] ${className}`}
    >
      <defs>
        <pattern
          id={patId}
          width="40"
          height="40"
          patternUnits="userSpaceOnUse"
        >
          <rect width="40" height="40" fill="#E6B67A" />
          <ellipse cx="10" cy="10" rx="5" ry="3.5" fill="#B56E32" />
          <ellipse cx="29" cy="15" rx="4.5" ry="3.5" fill="#B0682D" />
          <ellipse cx="18" cy="30" rx="5" ry="3.5" fill="#B56E32" />
          <path d="M5 9c1-4 8-4 10-1 1 2 0 5-3 5" fill="none" stroke="#18100C" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M25 12c2-3 8-2 9 2 1 3-3 5-6 4" fill="none" stroke="#18100C" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M13 28c2-3 8-4 10 0 1 3-2 6-6 5" fill="none" stroke="#18100C" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="34" cy="33" r="2" fill="#18100C" />
          <circle cx="6" cy="27" r="1.8" fill="#18100C" />
        </pattern>
      </defs>

      {/* White sticker backing */}
      <g stroke="#FFFDF9" strokeWidth="10" strokeLinejoin="round">
        <polygon points="18,62 110,12 202,62 202,154 18,154" fill={`url(#${patId})`} />
      </g>

      {/* Open back inner cream pocket */}
      <polygon points="22,62 110,18 198,62 198,150 22,150" fill="#FAF0E4" />

      {/* Crimson heart card peeking out */}
      <path
        d="M110 128 C78 104 62 84 62 66 C62 50 75 40 90 40 C100 40 106 46 110 53 C114 46 120 40 130 40 C145 40 158 50 158 66 C158 84 142 104 110 128 Z"
        fill="#BD1527"
      />

      {/* Leopard front envelope folds */}
      <polygon points="20,62 110,118 20,152" fill={`url(#${patId})`} stroke="#24130D" strokeWidth="1.5" />
      <polygon points="200,62 110,118 200,152" fill={`url(#${patId})`} stroke="#24130D" strokeWidth="1.5" />
      <polygon points="20,152 110,98 200,152" fill={`url(#${patId})`} stroke="#24130D" strokeWidth="1.5" />
    </svg>
  );
}

/**
 * Glossy 3D Crimson Wax Seal stamped with cursive "H" (seen atop charcoal letter at 00:09.5).
 */
export function CrimsonWaxSealH({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`relative flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-full bg-[radial-gradient(circle_at_32%_28%,#D92638_0%,#A41022_52%,#6B0714_100%)] shadow-[0_10px_24px_rgba(14,1,4,0.62),inset_0_3px_6px_rgba(255,192,198,0.42),inset_0_-6px_12px_rgba(52,2,10,0.65)] ring-4 ring-[#8E0E1E]/85 ${className}`}
    >
      <div className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full border-2 border-[#E36874]/45 shadow-[inset_0_2px_6px_rgba(40,2,8,0.45)]">
        <span className="font-serif italic text-[2rem] sm:text-[2.35rem] leading-none text-[#F7BFC5] drop-shadow-[0_1px_2px_rgba(40,2,8,0.7)]">
          H
        </span>
      </div>
    </div>
  );
}

/**
 * Tiny painted crimson 5-point sparkle star accent.
 */
export function MiniCrimsonStar({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      aria-hidden="true"
      className={`pointer-events-none select-none drop-shadow-[0_4px_8px_rgba(18,1,5,0.45)] ${className}`}
    >
      <path
        d="M20 3 L24.5 14.5 L37 15.5 L27.5 23.5 L30.5 36 L20 29 L9.5 36 L12.5 23.5 L3 15.5 L15.5 14.5 Z"
        fill="#D72235"
        stroke="#FF9EA8"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}
