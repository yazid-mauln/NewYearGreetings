"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { GIFT_CONFIG } from "../data/gift-config";
import {
  BOOK_PAGE_PHOTOS,
  SCRAPBOOK_PHOTOS,
  type ArchivePhoto,
} from "../data/memories-v2";
import { assetPath } from "../lib/asset-path";
import { startSmoothScroll, stopSmoothScroll } from "../lib/motion-engine";
import { playCameraShutter, playCassetteClick } from "../lib/sound-engine";
import { CloseIcon, HeartIcon } from "./icons";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const CUTOUT_MADE = [
  { ch: "M", bg: "#8F1D34", fg: "#FFFDF9", rot: "-5deg", font: "font-serif font-bold" },
  { ch: "a", bg: "#FFF8F2", fg: "#8F1D34", rot: "4deg", font: "font-serif italic font-bold" },
  { ch: "d", bg: "#2E171E", fg: "#FFF8F2", rot: "-3deg", font: "font-serif font-semibold" },
  { ch: "e", bg: "#D46A80", fg: "#FFFDF9", rot: "5deg", font: "font-serif italic font-bold" },
];

const CUTOUT_WITH = [
  { ch: "w", bg: "#6E4A3A", fg: "#FFF8F2", rot: "-4deg", font: "font-serif font-bold" },
  { ch: "i", bg: "#E9C582", fg: "#2E171E", rot: "4deg", font: "font-serif font-bold" },
  { ch: "t", bg: "#C24662", fg: "#FFFDF9", rot: "-3deg", font: "font-serif italic font-bold" },
  { ch: "h", bg: "#425E54", fg: "#FFFDF9", rot: "4deg", font: "font-serif font-bold" },
];

const CUTOUT_LOVE = [
  { ch: "L", bg: "#8F1D34", fg: "#FFFDF9", rot: "-4deg", font: "font-serif font-bold" },
  { ch: "O", bg: "#F4CED6", fg: "#6A1628", rot: "3deg", font: "font-serif font-bold" },
  { ch: "V", bg: "#4A2330", fg: "#FFFDF9", rot: "-4deg", font: "font-serif font-bold" },
  { ch: "E", bg: "#B83A52", fg: "#FFFDF9", rot: "4deg", font: "font-serif font-bold" },
];

const MINI_ENVELOPE_NOTES = [
  "The way your eyes crinkle right before you laugh",
  "How gentle and steady your heart always is",
  "Our midnight talks when neither of us wants to hang up",
  "Every silly face you make when the camera flashes",
  "How safe and quiet my chest feels next to you",
  "That I get to walk into 2027 still holding your hand",
];

const LITTLE_THINGS_NOTES = [
  "how you reach for my hand without even thinking about it",
  "how comfortable a quiet room feels as long as you are in it",
  "how stepping into 2027 feels easy because I have you",
];

const SECRET_POCKET_NOTES = [
  { title: "Noot noot", body: "Our tiny Pingu world, just the two of us" },
  { title: "Lucky me", body: "Out of everyone, I got to find you" },
  { title: "My 2027", body: "More slow mornings and long hugs with you" },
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
}: {
  ch: string;
  bg: string;
  fg: string;
  rot: string;
  font: string;
}) {
  return (
    <span
      style={{ backgroundColor: bg, color: fg, transform: `rotate(${rot})` }}
      className={`inline-flex h-10 w-9 sm:h-11 sm:w-10 items-center justify-center rounded-[3px] text-[1.45rem] sm:text-[1.65rem] shadow-[0_4px_10px_rgba(52,18,26,0.22)] border border-black/10 leading-none select-none ${font}`}
    >
      {ch}
    </span>
  );
}

function WaxSealBadge({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`flex h-13 w-13 items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#D43548_0%,#9E162A_58%,#640A18_100%)] shadow-[0_8px_18px_rgba(44,8,14,0.38),inset_0_2px_4px_rgba(255,205,210,0.4)] ring-4 ring-[#8E1627]/75 ${className}`}
    >
      <HeartIcon className="w-4 h-4 text-[#FBE0E4]" />
    </div>
  );
}

/**
 * Uncropped physical archival polaroid print whose container aspect ratio
 * matches the photo's EXACT natural dimensions (width / height) so ZERO
 * faces, heads, or edges are ever cut off!
 */
function NaturalPolaroid({
  photo,
  onOpen,
  heightClass = "h-[168px] sm:h-[198px] lg:h-[225px]",
  tiltClass = "",
  withTape = false,
  eager = false,
  threadOrder,
}: {
  photo: ArchivePhoto;
  onOpen: (p: ArchivePhoto) => void;
  heightClass?: string;
  tiltClass?: string;
  withTape?: boolean;
  eager?: boolean;
  threadOrder?: number;
}) {
  return (
    <button
      type="button"
      data-thread-photo={threadOrder !== undefined ? "1" : undefined}
      data-photo-order={threadOrder}
      onClick={() => onOpen(photo)}
      aria-label={
        threadOrder !== undefined
          ? `Enlarge photograph ${threadOrder}`
          : "Enlarge couple photograph"
      }
      className={`archival-polaroid group relative shrink-0 rounded-[4px] p-2 pb-5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8F1D34] ${tiltClass}`}
    >
      {withTape ? (
        <span
          aria-hidden="true"
          className="washi-tape pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 h-4 w-14 rounded-[1px] z-10"
        />
      ) : null}
      <div
        className={`relative overflow-hidden bg-[#EFE6DC] ${heightClass}`}
        style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
      >
        <Image
          src={photo.src}
          alt=""
          fill
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          sizes="(max-width: 640px) 48vw, 320px"
          className="object-contain transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </div>
    </button>
  );
}

interface ThreadAnchor {
  x: number;
  y: number;
  isTopRow: boolean;
}

interface ThreadOrnament {
  x: number;
  y: number;
  size: number;
  kind: "heart" | "infinity" | "swirl";
}

interface ThreadGeometry {
  width: number;
  height: number;
  d: string;
  anchors: ThreadAnchor[];
  ornaments: ThreadOrnament[];
  endX: number;
  endY: number;
}

/**
 * Generates an organic, C1-smooth crimson silk "Red Thread of Fate" SVG path
 * starting from the "To my dearest Jinji" wax seal and weaving directly from
 * one photograph's polaroid border to the next across all 100 photos,
 * curling into single-stroke calligraphic hearts, infinity loops, and ribbon swirls.
 */
function buildPhotoToPhotoThreadPath(
  startPt: ThreadAnchor,
  anchors: ThreadAnchor[],
  compact = false
): { d: string; ornaments: ThreadOrnament[] } {
  if (anchors.length === 0) return { d: "", ornaments: [] };
  const pts = [startPt, ...anchors];
  const fmt = (n: number) => n.toFixed(1);

  const clampVec = (vx: number, vy: number, maxLen: number): [number, number] => {
    const len = Math.hypot(vx, vy);
    if (len <= maxLen || len === 0) return [vx, vy];
    const s = maxLen / len;
    return [vx * s, vy * s];
  };

  const motifCycle: ThreadOrnament["kind"][] = [
    "heart",
    "swirl",
    "heart",
    "infinity",
  ];
  let motifCursor = 0;
  const ornaments: ThreadOrnament[] = [];

  let d = `M ${fmt(pts[0].x)} ${fmt(pts[0].y)}`;

  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];

    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const dist = Math.hypot(dx, dy);

    // Inject calligraphic heart / infinity / swirl flourishes in the open paper corridor
    // between alternating photos (and wide board transitions) so faces stay 100% unobstructed.
    const isWideBoardGap = i > 0 && dx > (compact ? 170 : 280);
    const shouldFlourish =
      i > 0 &&
      dist >= (compact ? 112 : 138) &&
      (isWideBoardGap || i % 2 === 1);

    if (shouldFlourish) {
      const kind = isWideBoardGap
        ? motifCursor % 2 === 0
          ? "heart"
          : "infinity"
        : motifCycle[motifCursor % motifCycle.length];
      motifCursor += 1;

      const mx = p1.x + dx * 0.5;
      const my = p1.y + dy * 0.5;
      const baseSize = compact
        ? Math.min(18, Math.max(13, dist * 0.1))
        : Math.min(31, Math.max(19, dist * 0.105));
      const s = isWideBoardGap ? baseSize * 1.18 : baseSize;

      ornaments.push({ x: mx, y: my, size: s, kind });

      if (kind === "heart") {
        // Continuous single-stroke symmetrical calligraphy heart (♥) centered at (mx, my)
        const dipX = mx;
        const dipY = my - s * 0.36;
        d += ` C ${fmt(p1.x + dx * 0.26)} ${fmt(p1.y + dy * 0.18)}, ${fmt(mx - s * 0.52)} ${fmt(my - s * 0.02)}, ${fmt(dipX)} ${fmt(dipY)}`;
        // Right lobe crest -> right cheek
        d += ` C ${fmt(mx + s * 0.28)} ${fmt(my - s * 1.12)}, ${fmt(mx + s * 1.18)} ${fmt(my - s * 0.96)}, ${fmt(mx + s * 0.96)} ${fmt(my - s * 0.2)}`;
        // Right cheek -> crisp heart tip
        d += ` C ${fmt(mx + s * 0.8)} ${fmt(my + s * 0.34)}, ${fmt(mx + s * 0.3)} ${fmt(my + s * 0.7)}, ${fmt(mx)} ${fmt(my + s * 0.98)}`;
        // Heart tip -> left cheek
        d += ` C ${fmt(mx - s * 0.3)} ${fmt(my + s * 0.7)}, ${fmt(mx - s * 0.8)} ${fmt(my + s * 0.34)}, ${fmt(mx - s * 0.96)} ${fmt(my - s * 0.2)}`;
        // Left cheek -> left lobe crest -> back to dip
        d += ` C ${fmt(mx - s * 1.18)} ${fmt(my - s * 0.96)}, ${fmt(mx - s * 0.28)} ${fmt(my - s * 1.12)}, ${fmt(dipX)} ${fmt(dipY)}`;
        // Glide cleanly out of the dip toward next photo
        d += ` C ${fmt(mx + s * 0.52)} ${fmt(my + s * 0.06)}, ${fmt(p2.x - dx * 0.26)} ${fmt(p2.y - dy * 0.18)}, ${fmt(p2.x)} ${fmt(p2.y)}`;
        continue;
      }

      if (kind === "infinity") {
        // Continuous single-stroke forever infinity ribbon (∞) entering & exiting smoothly at center
        d += ` C ${fmt(p1.x + dx * 0.26)} ${fmt(p1.y + dy * 0.22)}, ${fmt(mx - s * 0.45)} ${fmt(my + s * 0.45)}, ${fmt(mx)} ${fmt(my)}`;
        // Full right lobe clockwise (top-right -> right -> bottom-right -> center)
        d += ` C ${fmt(mx + s * 0.42)} ${fmt(my - s * 0.78)}, ${fmt(mx + s * 1.18)} ${fmt(my - s * 0.74)}, ${fmt(mx + s * 1.16)} ${fmt(my)}`;
        d += ` C ${fmt(mx + s * 1.18)} ${fmt(my + s * 0.74)}, ${fmt(mx + s * 0.42)} ${fmt(my + s * 0.78)}, ${fmt(mx)} ${fmt(my)}`;
        // Full left lobe counter-clockwise (top-left -> left -> bottom-left -> center)
        d += ` C ${fmt(mx - s * 0.42)} ${fmt(my - s * 0.78)}, ${fmt(mx - s * 1.18)} ${fmt(my - s * 0.74)}, ${fmt(mx - s * 1.16)} ${fmt(my)}`;
        d += ` C ${fmt(mx - s * 1.18)} ${fmt(my + s * 0.74)}, ${fmt(mx - s * 0.42)} ${fmt(my + s * 0.78)}, ${fmt(mx)} ${fmt(my)}`;
        // Smooth exit toward next photo
        d += ` C ${fmt(mx + s * 0.45)} ${fmt(my - s * 0.45)}, ${fmt(p2.x - dx * 0.26)} ${fmt(p2.y - dy * 0.22)}, ${fmt(p2.x)} ${fmt(p2.y)}`;
        continue;
      }

      // Motif "swirl": airy single-stroke calligraphic ribbon loop-de-loop
      const loopSign = p1.isTopRow ? 1 : -1;
      const topY = my - loopSign * s * 0.88;
      d += ` C ${fmt(p1.x + dx * 0.26)} ${fmt(p1.y + dy * 0.2)}, ${fmt(mx + s * 0.85)} ${fmt(my + loopSign * s * 0.2)}, ${fmt(mx + s * 0.56)} ${fmt(topY)}`;
      d += ` C ${fmt(mx + s * 0.25)} ${fmt(topY - loopSign * s * 0.52)}, ${fmt(mx - s * 0.25)} ${fmt(topY - loopSign * s * 0.52)}, ${fmt(mx - s * 0.56)} ${fmt(topY)}`;
      d += ` C ${fmt(mx - s * 0.85)} ${fmt(my + loopSign * s * 0.2)}, ${fmt(p2.x - dx * 0.26)} ${fmt(p2.y - dy * 0.2)}, ${fmt(p2.x)} ${fmt(p2.y)}`;
      continue;
    }

    const maxT = Math.min(dist * 0.42, 125);

    let [t1x, t1y] = clampVec((p2.x - p0.x) * 0.24, (p2.y - p0.y) * 0.24, maxT);
    const [t2x, t2y] = clampVec((p3.x - p1.x) * 0.24, (p3.y - p1.y) * 0.24, maxT);

    // Graceful outward drape as the thread leaves the "To my dearest Jinji" wax seal
    if (i === 0) {
      t1x = (p2.x - p1.x) * 0.34;
      t1y = Math.max(38, (p2.y - p1.y) * 0.28);
    }

    const cp1x = p1.x + t1x;
    let cp1y = p1.y + t1y;
    const cp2x = p2.x - t2x;
    let cp2y = p2.y - t2y;

    // Gentle draped silk bow when hopping horizontally between two adjacent same-row photos
    if (i > 0 && Math.abs(p2.y - p1.y) < 34 && dist > 68) {
      const sag = p1.isTopRow ? 26 : -24;
      cp1y += sag;
      cp2y += sag;
    }

    d += ` C ${fmt(cp1x)} ${fmt(cp1y)}, ${fmt(cp2x)} ${fmt(cp2y)}, ${fmt(p2.x)} ${fmt(p2.y)}`;
  }

  return { d, ornaments };
}

function measurePhotoToPhotoGeometry(
  track: HTMLElement,
  startEl: HTMLElement,
  compact = false
): ThreadGeometry | null {
  const trackRect = track.getBoundingClientRect();
  if (trackRect.width < 120 || trackRect.height < 120) return null;

  const startRect = startEl.getBoundingClientRect();
  const startPt: ThreadAnchor = {
    x: startRect.left - trackRect.left + startRect.width * 0.5,
    y: startRect.top - trackRect.top + startRect.height * 0.5,
    isTopRow: true,
  };

  const photoEls = Array.from(
    track.querySelectorAll<HTMLElement>('[data-thread-photo="1"]')
  );
  if (photoEls.length === 0) return null;

  const anchorsWithOrder = photoEls.map((el) => {
    const r = el.getBoundingClientRect();
    const cx = r.left - trackRect.left + r.width * 0.5;
    const cy = r.top - trackRect.top + r.height * 0.5;
    const isTopRow = cy < trackRect.height * 0.5;
    // Anchor on the white polaroid chin (top row) or top white frame/tape (bottom row) so faces stay 100% clear
    const y = isTopRow
      ? r.bottom - trackRect.top - 10
      : r.top - trackRect.top + 8;
    const order = Number(el.dataset.photoOrder || "0");
    return { x: cx, y, isTopRow, order };
  });

  // Follow strict numerical photo order (1 -> 2 -> 3 -> ... -> 100)
  anchorsWithOrder.sort((a, b) => {
    if (a.order > 0 && b.order > 0 && a.order !== b.order) {
      return a.order - b.order;
    }
    if (Math.abs(a.x - b.x) < 24) return a.y - b.y;
    return a.x - b.x;
  });

  const anchors: ThreadAnchor[] = anchorsWithOrder.map(({ x, y, isTopRow }) => ({
    x,
    y,
    isTopRow,
  }));

  const { d, ornaments } = buildPhotoToPhotoThreadPath(startPt, anchors, compact);
  const last = anchors[anchors.length - 1];

  return {
    width: Math.round(trackRect.width),
    height: Math.round(trackRect.height),
    d,
    anchors,
    ornaments,
    endX: last.x,
    endY: last.y,
  };
}

/**
 * Samples the SVG path ONCE into a compact Float32Array [x0, y0, x1, y1, ...]
 * so both trigger indexing and 60fps scroll tip placement run in O(1) without getPointAtLength().
 */
function samplePathPoints(
  mainEl: SVGPathElement,
  totalLen: number,
  samples = 640
): Float32Array {
  const table = new Float32Array((samples + 1) * 2);
  if (totalLen <= 0) return table;
  const step = totalLen / samples;
  for (let i = 0; i <= samples; i++) {
    const p = mainEl.getPointAtLength(Math.min(totalLen, i * step));
    table[i * 2] = p.x;
    table[i * 2 + 1] = p.y;
  }
  return table;
}

function computeOrderedPointProgresses(
  table: Float32Array,
  targets: Array<{ x: number; y: number }>,
  pinLast = false
): number[] {
  const samples = Math.floor(table.length / 2) - 1;
  if (samples <= 0 || targets.length === 0) return [];

  let cursor = 0;
  return targets.map((target, idx) => {
    const isLast = pinLast && idx === targets.length - 1;
    if (isLast) return 0.992;
    const searchEnd = Math.min(
      samples,
      cursor + Math.ceil((samples / targets.length) * 3.2)
    );
    let bestIdx = cursor;
    let bestDist = Infinity;
    for (let j = cursor; j <= searchEnd; j++) {
      const dx = table[j * 2] - target.x;
      const dy = table[j * 2 + 1] - target.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < bestDist) {
        bestDist = d2;
        bestIdx = j;
      }
    }
    cursor = Math.max(cursor, bestIdx);
    return bestIdx / samples;
  });
}

function applyRedThreadProgress(
  shadowEl: SVGPathElement | null,
  mainEl: SVGPathElement | null,
  sheenEl: SVGPathElement | null,
  tipEl: SVGGElement | null,
  endKnotEl: SVGGElement | null,
  pinsGroupEl: SVGGElement | null,
  pinTriggers: number[],
  ornamentsGroupEl: SVGGElement | null,
  ornamentTriggers: number[],
  pathTable: Float32Array | null,
  totalLen: number,
  progress: number
) {
  if (!mainEl || totalLen <= 0) return;
  const t = Math.max(0, Math.min(1, progress));
  const drawn = totalLen * t;
  const offset = (totalLen - drawn).toFixed(1);

  if (shadowEl) shadowEl.style.strokeDashoffset = offset;
  mainEl.style.strokeDashoffset = offset;
  if (sheenEl) sheenEl.style.strokeDashoffset = offset;

  if (tipEl && pathTable && pathTable.length >= 4) {
    if (t > 0.004 && t < 0.996) {
      const samples = pathTable.length / 2 - 1;
      const fIdx = t * samples;
      const i0 = Math.min(samples - 1, Math.floor(fIdx));
      const frac = fIdx - i0;
      const x =
        pathTable[i0 * 2] + (pathTable[(i0 + 1) * 2] - pathTable[i0 * 2]) * frac;
      const y =
        pathTable[i0 * 2 + 1] +
        (pathTable[(i0 + 1) * 2 + 1] - pathTable[i0 * 2 + 1]) * frac;
      tipEl.setAttribute("transform", `translate(${x.toFixed(1)}, ${y.toFixed(1)})`);
      tipEl.style.opacity = "1";
    } else {
      tipEl.style.opacity = "0";
    }
  }

  if (pinsGroupEl && pinTriggers.length > 0) {
    const children = pinsGroupEl.children;
    const count = Math.min(children.length, pinTriggers.length);
    for (let i = 0; i < count; i++) {
      const el = children[i] as SVGGraphicsElement;
      el.style.opacity = t >= pinTriggers[i] ? "1" : "0";
    }
  }

  if (ornamentsGroupEl && ornamentTriggers.length > 0) {
    const children = ornamentsGroupEl.children;
    const count = Math.min(children.length, ornamentTriggers.length);
    for (let i = 0; i < count; i++) {
      const el = children[i] as SVGGraphicsElement;
      const reached = t >= ornamentTriggers[i];
      el.style.opacity = reached ? "1" : "0";
    }
  }

  if (endKnotEl) {
    const knotT = Math.max(0, Math.min(1, (t - 0.965) / 0.035));
    endKnotEl.style.opacity = knotT.toFixed(3);
  }
}

export function FullScreenScrollScrapbook() {
  const sectionRef = useRef<HTMLElement | null>(null);

  const leaf1Ref = useRef<HTMLDivElement | null>(null);
  const leaf2Ref = useRef<HTMLDivElement | null>(null);
  const leaf3Ref = useRef<HTMLDivElement | null>(null);
  const leaf4Ref = useRef<HTMLDivElement | null>(null);
  const wrapStageRef = useRef<HTMLDivElement | null>(null);
  const wrapTrackRef = useRef<HTMLDivElement | null>(null);

  // Desktop red thread refs (runs from "To my dearest Helena" wax seal -> photo 1 -> ... -> photo 60)
  const redThreadStartRef = useRef<HTMLDivElement | null>(null);
  const redThreadShadowRef = useRef<SVGPathElement | null>(null);
  const redThreadMainRef = useRef<SVGPathElement | null>(null);
  const redThreadSheenRef = useRef<SVGPathElement | null>(null);
  const redThreadTipRef = useRef<SVGGElement | null>(null);
  const redThreadEndKnotRef = useRef<SVGGElement | null>(null);
  const redThreadPinsRef = useRef<SVGGElement | null>(null);
  const redThreadPinTriggersRef = useRef<number[]>([]);
  const redThreadOrnamentsRef = useRef<SVGGElement | null>(null);
  const redThreadOrnamentTriggersRef = useRef<number[]>([]);
  const redThreadTableRef = useRef<Float32Array | null>(null);
  const redThreadLenRef = useRef<number>(0);
  const lastProgressRef = useRef<number>(0);
  const [desktopThreadGeom, setDesktopThreadGeom] =
    useState<ThreadGeometry | null>(null);

  // Mobile horizontal gallery red thread refs
  const mobileScrollerRef = useRef<HTMLDivElement | null>(null);
  const mobileTrackRef = useRef<HTMLDivElement | null>(null);
  const mobileStartRef = useRef<HTMLDivElement | null>(null);
  const mobileShadowRef = useRef<SVGPathElement | null>(null);
  const mobileMainRef = useRef<SVGPathElement | null>(null);
  const mobileSheenRef = useRef<SVGPathElement | null>(null);
  const mobileTipRef = useRef<SVGGElement | null>(null);
  const mobileEndKnotRef = useRef<SVGGElement | null>(null);
  const mobilePinsRef = useRef<SVGGElement | null>(null);
  const mobilePinTriggersRef = useRef<number[]>([]);
  const mobileOrnamentsRef = useRef<SVGGElement | null>(null);
  const mobileOrnamentTriggersRef = useRef<number[]>([]);
  const mobileTableRef = useRef<Float32Array | null>(null);
  const mobileThreadLenRef = useRef<number>(0);
  const [mobileThreadGeom, setMobileThreadGeom] =
    useState<ThreadGeometry | null>(null);

  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(min-width: 768px)").matches
      : true
  );
  const [activeSpread, setActiveSpread] = useState(0);
  const [selectedPhoto, setSelectedPhoto] = useState<ArchivePhoto | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Interactive handmade craft states
  const [openEnvelopeIdx, setOpenEnvelopeIdx] = useState<number | null>(0);
  const [heartPopped, setHeartPopped] = useState(false);
  const [openPocketIdx, setOpenPocketIdx] = useState<number | null>(0);
  const [cameraPhotoIdx, setCameraPhotoIdx] = useState(0);
  const [digicamFlash, setDigicamFlash] = useState(false);

  const {
    recipientName,
    nickname,
    affectionateName,
    senderName,
    senderRealName,
    senderShortName,
    year,
  } = GIFT_CONFIG;
  const photos = SCRAPBOOK_PHOTOS; // All 100 chronological scrapbook photos (1.jpeg .. 100.jpeg)
  const bookPhotos = BOOK_PAGE_PHOTOS;

  // Cleanly split all 100 unique photos in exact order (1..100) across 6 spacious horizontal boards
  const board1 = photos.slice(0, 16); // 1..16   (16 photos)
  const board2 = photos.slice(16, 32); // 17..32  (16 photos)
  const board3 = photos.slice(32, 50); // 33..50  (18 photos)
  const board4 = photos.slice(50, 66); // 51..66  (16 photos)
  const board5 = photos.slice(66, 84); // 67..84  (18 photos)
  const board6 = photos.slice(84, 100); // 85..100 (16 photos)

  const selectedIdx = selectedPhoto
    ? photos.findIndex((p) => p.id === selectedPhoto.id)
    : -1;

  const openPhoto = useCallback((photo: ArchivePhoto) => {
    setSelectedPhoto(photo);
  }, []);

  const triggerShutter = () => {
    playCameraShutter();
    setDigicamFlash(true);
    setCameraPhotoIdx((prev) => (prev + 1) % photos.length);
    window.setTimeout(() => setDigicamFlash(false), 180);
  };

  useEffect(() => {
    if (!selectedPhoto) return;
    stopSmoothScroll();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedPhoto(null);
      } else if (e.key === "ArrowRight" && selectedIdx >= 0) {
        setSelectedPhoto(photos[(selectedIdx + 1) % photos.length]);
      } else if (e.key === "ArrowLeft" && selectedIdx >= 0) {
        setSelectedPhoto(
          photos[(selectedIdx - 1 + photos.length) % photos.length]
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      startSmoothScroll();
    };
  }, [photos, selectedIdx, selectedPhoto]);

  // Measure desktop horizontal wrap-up track so the Red Thread weaves from photo #1 to #100
  useEffect(() => {
    if (!isDesktop) return;
    const track = wrapTrackRef.current;
    const startEl = redThreadStartRef.current;
    if (!track || !startEl) return;

    const measure = () => {
      const next = measurePhotoToPhotoGeometry(track, startEl);
      if (!next) return;

      setDesktopThreadGeom((prev) =>
        prev &&
        Math.abs(prev.width - next.width) < 2 &&
        Math.abs(prev.height - next.height) < 2 &&
        prev.d === next.d
          ? prev
          : next
      );
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    const timer = window.setTimeout(measure, 320);

    return () => {
      ro.disconnect();
      window.clearTimeout(timer);
    };
  }, [isDesktop]);

  // Initialize desktop SVG dasharray + O(1) lookup table & re-sync to current scroll progress
  useEffect(() => {
    const mainEl = redThreadMainRef.current;
    const shadowEl = redThreadShadowRef.current;
    const sheenEl = redThreadSheenRef.current;
    if (!desktopThreadGeom || !mainEl) return;

    const totalLen = mainEl.getTotalLength();
    redThreadLenRef.current = totalLen;
    const table = samplePathPoints(mainEl, totalLen, 640);
    redThreadTableRef.current = table;
    redThreadPinTriggersRef.current = computeOrderedPointProgresses(
      table,
      desktopThreadGeom.anchors,
      true
    );
    redThreadOrnamentTriggersRef.current = computeOrderedPointProgresses(
      table,
      desktopThreadGeom.ornaments
    );
    const dashStr = `${totalLen.toFixed(1)} ${totalLen.toFixed(1)}`;
    if (shadowEl) shadowEl.style.strokeDasharray = dashStr;
    mainEl.style.strokeDasharray = dashStr;
    if (sheenEl) sheenEl.style.strokeDasharray = dashStr;

    const clamped = lastProgressRef.current;
    const horizT = Math.max(0, Math.min(1, (clamped - 0.65) / 0.35));
    const threadT = clamped >= 0.618 ? Math.min(1, 0.015 + horizT * 0.985) : 0;
    applyRedThreadProgress(
      shadowEl,
      mainEl,
      sheenEl,
      redThreadTipRef.current,
      redThreadEndKnotRef.current,
      redThreadPinsRef.current,
      redThreadPinTriggersRef.current,
      redThreadOrnamentsRef.current,
      redThreadOrnamentTriggersRef.current,
      table,
      totalLen,
      threadT
    );
  }, [desktopThreadGeom]);

  // Measure & sync mobile horizontal gallery red thread
  const syncMobileRedThread = useCallback(() => {
    const scroller = mobileScrollerRef.current;
    if (!scroller || mobileThreadLenRef.current <= 0) return;
    const maxScroll = Math.max(1, scroller.scrollWidth - scroller.clientWidth);
    const ratio = Math.max(0, Math.min(1, scroller.scrollLeft / maxScroll));
    const threadT = 0.04 + ratio * 0.96;
    applyRedThreadProgress(
      mobileShadowRef.current,
      mobileMainRef.current,
      mobileSheenRef.current,
      mobileTipRef.current,
      mobileEndKnotRef.current,
      mobilePinsRef.current,
      mobilePinTriggersRef.current,
      mobileOrnamentsRef.current,
      mobileOrnamentTriggersRef.current,
      mobileTableRef.current,
      mobileThreadLenRef.current,
      threadT
    );
  }, []);

  useEffect(() => {
    if (isDesktop) return;
    const track = mobileTrackRef.current;
    const startEl = mobileStartRef.current;
    if (!track || !startEl) return;

    const measure = () => {
      const next = measurePhotoToPhotoGeometry(track, startEl, true);
      if (!next) return;
      setMobileThreadGeom(next);
    };

    const raf = window.requestAnimationFrame(measure);
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    return () => {
      window.cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [isDesktop]);

  useEffect(() => {
    const mainEl = mobileMainRef.current;
    const shadowEl = mobileShadowRef.current;
    const sheenEl = mobileSheenRef.current;
    if (!mobileThreadGeom || !mainEl) return;

    const totalLen = mainEl.getTotalLength();
    mobileThreadLenRef.current = totalLen;
    const table = samplePathPoints(mainEl, totalLen, 500);
    mobileTableRef.current = table;
    mobilePinTriggersRef.current = computeOrderedPointProgresses(
      table,
      mobileThreadGeom.anchors,
      true
    );
    mobileOrnamentTriggersRef.current = computeOrderedPointProgresses(
      table,
      mobileThreadGeom.ornaments
    );
    const dashStr = `${totalLen.toFixed(1)} ${totalLen.toFixed(1)}`;
    if (shadowEl) shadowEl.style.strokeDasharray = dashStr;
    mainEl.style.strokeDasharray = dashStr;
    if (sheenEl) sheenEl.style.strokeDasharray = dashStr;

    syncMobileRedThread();
  }, [mobileThreadGeom, syncMobileRedThread]);

  /**
   * DESKTOP GSAP ScrollTrigger:
   * - Pins 100vw x 100svh Scrapbook section
   * - Scroll 0.00 -> 0.60: Physically flips 4 real 3D book leaves around the gold spiral spine
   * - Scroll 0.60 -> 0.63: Clean crossfade to 100% solid opaque Wrap-Up stage at translateX(0)
   * - Scroll 0.64 -> 1.00: Smooth horizontal scroll gliding across all 6 boards (ALL 60 uncropped photos!)
   *   with a crimson silk "Red Thread of Fate" weaving progressively from "To my dearest Helena" to the final photo.
   */
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !isDesktop) return;

    const mm = gsap.matchMedia();

    mm.add(
      "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
      () => {
        const leaves = [
          leaf1Ref.current,
          leaf2Ref.current,
          leaf3Ref.current,
          leaf4Ref.current,
        ];
        const wrapStage = wrapStageRef.current;
        const wrapTrack = wrapTrackRef.current;

        const applyProgress = (p: number) => {
          const clamped = Math.max(0, Math.min(1, p));
          lastProgressRef.current = clamped;

          const spreadIdx =
            clamped < 0.085
              ? 0
              : clamped < 0.245
                ? 1
                : clamped < 0.405
                  ? 2
                  : clamped < 0.56
                    ? 3
                    : 4;
          setActiveSpread((prev) => (prev === spreadIdx ? prev : spreadIdx));

          // Gentle breathing plateaus at each open spread so pages settle calmly flat before turning
          const flipRanges: [number, number][] = [
            [0.025, 0.145],
            [0.185, 0.305],
            [0.345, 0.465],
            [0.505, 0.61],
          ];

          leaves.forEach((leaf, idx) => {
            if (!leaf) return;
            const [start, end] = flipRanges[idx];
            const raw = (clamped - start) / (end - start);
            const t = Math.max(0, Math.min(1, raw));
            // Silky sine-in-out curve for natural paper momentum
            const eased = 0.5 - 0.5 * Math.cos(Math.PI * t);
            leaf.style.transform = `rotateY(${(-180 * eased).toFixed(2)}deg)`;
            leaf.style.zIndex = String(t < 0.5 ? 40 - idx * 5 : 10 + idx * 5);
          });

          if (wrapStage && wrapTrack) {
            const fadeT = Math.max(0, Math.min(1, (clamped - 0.605) / 0.04));
            const smoothFade = fadeT * fadeT * (3 - 2 * fadeT);
            wrapStage.style.opacity = smoothFade.toFixed(3);
            wrapStage.style.pointerEvents = smoothFade > 0.7 ? "auto" : "none";

            const horizT = Math.max(0, Math.min(1, (clamped - 0.65) / 0.35));
            const maxShift = Math.max(
              0,
              wrapTrack.scrollWidth - wrapStage.clientWidth
            );
            wrapTrack.style.transform = `translate3d(${(-maxShift * horizT).toFixed(1)}px, 0, 0)`;

            // Progressively draw the crimson Red Thread in lockstep with horizT so the growing tip stays inside the viewport from Photo #1 to Photo #109
            const threadT =
              clamped >= 0.618 ? Math.min(1, 0.015 + horizT * 0.985) : 0;
            applyRedThreadProgress(
              redThreadShadowRef.current,
              redThreadMainRef.current,
              redThreadSheenRef.current,
              redThreadTipRef.current,
              redThreadEndKnotRef.current,
              redThreadPinsRef.current,
              redThreadPinTriggersRef.current,
              redThreadOrnamentsRef.current,
              redThreadOrnamentTriggersRef.current,
              redThreadTableRef.current,
              redThreadLenRef.current,
              threadT
            );
          }
        };

        applyProgress(0);

        const st = ScrollTrigger.create({
          trigger: section,
          start: "top top",
          end: () => `+=${Math.max(8200, window.innerHeight * 10.6)}`,
          pin: true,
          scrub: 0.15,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => applyProgress(self.progress),
        });

        return () => {
          st.kill();
        };
      },
      section
    );

    return () => mm.revert();
  }, [isDesktop]);

  /**
   * LUXURY EDITORIAL LEFT PAGES (0..4)
   */
  const renderLeftPage = (pageIdx: number) => {
    // PAGE 1 LEFT: "Made with LOVE" + pressed rose + uncropped portrait wa-52 (amber kiss)
    if (pageIdx === 0) {
      return (
        <div className="archival-paper archival-folio-border relative h-full px-8 lg:px-14 md:pr-16 pt-16 pb-16 flex flex-col justify-between gap-4 overflow-hidden">
          <div className="pointer-events-none absolute -left-6 bottom-12 h-32 w-32 opacity-80">
            <Image
              src={assetPath("/images/flowers/flower-1.png")}
              alt=""
              fill
              sizes="128px"
              className="object-contain"
            />
          </div>

          <div className="relative z-10 flex flex-col items-center gap-2">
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

          <div className="relative z-10 flex justify-center my-auto">
            <NaturalPolaroid
              photo={bookPhotos.page1Left}
              onOpen={openPhoto}
              heightClass="h-[240px] sm:h-[290px] lg:h-[330px]"
              tiltClass="-rotate-2"
              withTape
              eager
            />
          </div>

          <div className="relative z-10 flex items-center justify-between pt-2 border-t border-[#8F1D34]/15 text-[12px] font-medium text-[#6A4A52]">
            <span className="font-serif italic">For {affectionateName}</span>
            <span>01</span>
          </div>
        </div>
      );
    }

    // PAGE 2 LEFT: "things I ♥ about you" 6 tactile crimson wax-sealed mini-envelopes
    if (pageIdx === 1) {
      return (
        <div className="archival-paper-blush archival-folio-border relative h-full px-8 lg:px-14 md:pr-16 pt-16 pb-16 flex flex-col justify-between gap-4 overflow-hidden">
          <div className="flex items-center justify-center gap-2.5">
            <span className="rounded-full bg-[#F5D0DA] px-4 py-1 font-script text-[1.5rem] leading-none text-[#591527] -rotate-2 border border-[#E2A8B8]">
              things
            </span>
            <span className="rounded-full bg-[#F5D0DA] px-3.5 py-1 font-script text-[1.5rem] leading-none text-[#591527] rotate-2 border border-[#E2A8B8]">
              I
            </span>
            <HeartIcon className="w-5 h-5 text-[#A41A32]" />
            <span className="rounded-full bg-[#F5D0DA] px-4 py-1 font-script text-[1.5rem] leading-none text-[#591527] -rotate-1 border border-[#E2A8B8]">
              about you
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3.5 my-auto">
            {MINI_ENVELOPE_NOTES.map((note, idx) => {
              const isOpen = openEnvelopeIdx === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    playCassetteClick();
                    setOpenEnvelopeIdx((prev) => (prev === idx ? null : idx));
                  }}
                  aria-expanded={isOpen}
                  aria-label={`Open red envelope ${idx + 1}`}
                  className="group relative h-[108px] rounded-[8px] bg-gradient-to-b from-[#A81D34] to-[#841226] text-left shadow-[0_10px_22px_rgba(74,16,28,0.22)] border border-[#6E0E1F]/60 overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 top-0 h-11 bg-[#C2263F] transition-opacity duration-200 ${
                      isOpen ? "opacity-15" : "opacity-95"
                    }`}
                    style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)" }}
                  />
                  {isOpen ? (
                    <div className="relative z-10 h-full w-full bg-[#FFFBF6] p-3 flex items-center justify-center text-center border-2 border-[#A81D34] rounded-[7px]">
                      <p className="font-serif italic text-[1rem] leading-snug text-[#3D1D25]">
                        {note}
                      </p>
                    </div>
                  ) : (
                    <div className="relative z-10 h-full w-full flex flex-col items-center justify-center gap-1 text-[#FFE4E9]">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#680B1A] shadow-inner">
                        <HeartIcon className="w-3.5 h-3.5 text-[#F9C6D0]" />
                      </span>
                      <span className="text-[10.5px] font-medium opacity-90">
                        Open note
                      </span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#8F1D34]/15 text-[12px] font-medium text-[#6A4A52]">
            <span className="font-serif italic">Six notes for you</span>
            <span>03</span>
          </div>
        </div>
      );
    }

    // PAGE 3 LEFT: Vintage Gold-Rimmed "Miss You" Clock + Stitched "What I Love" Card
    if (pageIdx === 2) {
      return (
        <div className="archival-paper archival-folio-border relative h-full px-8 lg:px-14 md:pr-16 pt-16 pb-16 flex flex-col justify-between gap-4 overflow-hidden">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-script text-[2.2rem] leading-none text-[#8F1D34]">
                Miss You ♥
              </p>
              <p className="mt-2 font-serif italic text-[1.1rem] leading-snug text-[#5A3E44]">
                Every hour until I hold
                <br />
                you again in {year}.
              </p>
            </div>

            <div className="relative h-[178px] w-[178px] shrink-0 rounded-full bg-[#FFFDF9] border-[4px] border-[#8F1D34] shadow-[0_12px_28px_rgba(62,18,28,0.18)] ring-4 ring-[#EAD6CC]">
              {CLOCK_POSITIONS.map((pos, idx) => (
                <span
                  key={idx}
                  style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 text-[7px] font-medium leading-none text-[#7A3A4A] whitespace-nowrap select-none"
                >
                  I miss you
                </span>
              ))}
              <span
                aria-hidden="true"
                className="absolute left-1/2 bottom-1/2 w-[3.5px] h-[42px] -translate-x-1/2 origin-bottom rounded-full bg-[#3A1922]"
              />
              <span
                aria-hidden="true"
                className="absolute left-1/2 top-1/2 h-[3px] w-[48px] -translate-y-1/2 origin-left rounded-full bg-[#3A1922]"
              />
              <span
                aria-hidden="true"
                className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#B5213B]"
              />
            </div>
          </div>

          <div className="rounded-[16px] bg-[#FFFBF6] border border-[#E7CFCB] px-6 py-5 shadow-[0_12px_28px_rgba(62,20,30,0.1)] my-auto">
            <p className="font-script text-[1.75rem] leading-none text-[#6E1A2C] mb-3">
              What I Love:
            </p>
            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => {
                  playCassetteClick();
                  setHeartPopped(true);
                  window.setTimeout(() => setHeartPopped(false), 360);
                }}
                aria-label="Tap heart keepsake"
                className={`relative flex h-24 w-24 items-center justify-center rounded-full bg-[#FBE5EA] border border-[#EAB8C4] transition-transform duration-300 cursor-pointer ${
                  heartPopped ? "scale-110" : "scale-100"
                }`}
              >
                <HeartIcon className="w-12 h-12 text-[#B4233C]" />
              </button>

              <div className="grid grid-cols-2 gap-x-5 gap-y-2.5 flex-1">
                {[
                  { color: "#B4233C", label: "You" },
                  { color: "#E2627C", label: "You" },
                  { color: "#7E2036", label: "You" },
                  { color: "#C94862", label: "You" },
                ].map((swatch, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span
                      style={{ backgroundColor: swatch.color }}
                      className="h-3.5 w-3.5 rounded-full shrink-0"
                    />
                    <span className="font-serif italic text-[1.2rem] leading-none text-[#3C1E26]">
                      {swatch.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#8F1D34]/15 text-[12px] font-medium text-[#6A4A52]">
            <span className="font-serif italic">Always on my mind</span>
            <span>05</span>
          </div>
        </div>
      );
    }

    // PAGE 4 LEFT: Unique polka-dot booth portrait + 3 Linen Pull-Up Secret Pockets
    if (pageIdx === 3) {
      return (
        <div className="archival-paper-blush archival-folio-border relative h-full px-8 lg:px-14 md:pr-16 pt-16 pb-16 flex flex-col justify-between gap-4 overflow-hidden">
          <div className="flex justify-center">
            <NaturalPolaroid
              photo={bookPhotos.page4Left}
              onOpen={openPhoto}
              heightClass="h-[185px] sm:h-[225px] lg:h-[255px]"
              tiltClass="-rotate-1"
              withTape
            />
          </div>

          <div className="my-auto">
            <p className="font-script text-[1.45rem] leading-none text-[#6E1A2C] mb-2 text-center">
              Only We Know
            </p>
            <div className="grid grid-cols-3 gap-3">
              {SECRET_POCKET_NOTES.map((item, idx) => {
                const isPulled = openPocketIdx === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      playCassetteClick();
                      setOpenPocketIdx((prev) => (prev === idx ? null : idx));
                    }}
                    aria-expanded={isPulled}
                    aria-label={`Pull out note ${item.title}`}
                    className="relative h-[126px] flex flex-col justify-end cursor-pointer rounded-[6px]"
                  >
                    <div
                      className={`absolute inset-x-1.5 rounded-t-[6px] bg-[#FFF7DF] border border-[#E4D19F] px-2 py-1.5 text-center shadow-sm transition-all duration-300 ${
                        isPulled
                          ? "bottom-[54px] h-[70px] z-20 shadow-md"
                          : "bottom-[46px] h-[36px] z-0"
                      }`}
                    >
                      <p className="font-script text-[1.02rem] font-semibold leading-none text-[#5E3A18]">
                        {item.title}
                      </p>
                      {isPulled ? (
                        <p className="mt-1 text-[10px] leading-tight text-[#5E4326]">
                          {item.body}
                        </p>
                      ) : null}
                    </div>
                    <div className="relative z-10 h-[56px] w-full rounded-[6px] bg-gradient-to-b from-[#6B2233] to-[#4F1624] border border-[#8D394C]/40 shadow-md flex items-center justify-center">
                      <HeartIcon className="w-5 h-5 text-[#F6BFC9]" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#8F1D34]/15 text-[12px] font-medium text-[#6A4A52]">
            <span className="font-serif italic">Our {year}</span>
            <span>07</span>
          </div>
        </div>
      );
    }

    // PAGE 5 LEFT (Back of Leaf 4)
    return (
      <div className="archival-paper archival-folio-border h-full px-10 py-16 flex flex-col justify-center items-center text-center gap-4">
        <WaxSealBadge />
        <h3 className="font-serif italic text-[2.4rem] leading-tight text-[#3E1B24]">
          All {photos.length} Memories
        </h3>
      </div>
    );
  };

  /**
   * LUXURY EDITORIAL RIGHT PAGES (0..4)
   */
  const renderRightPage = (pageIdx: number) => {
    // PAGE 1 RIGHT: Uncropped Landscape Vinyl Hug (wa-31) + Minimalist January 2027 Calendar
    if (pageIdx === 0) {
      return (
        <div className="archival-paper archival-folio-border relative h-full px-8 lg:px-14 md:pl-16 pt-16 pb-16 flex flex-col justify-between gap-4 overflow-hidden">
          <div className="pointer-events-none absolute -right-6 top-12 h-28 w-28 opacity-75">
            <Image
              src={assetPath("/images/flowers/flower-2.png")}
              alt=""
              fill
              sizes="112px"
              className="object-contain"
            />
          </div>

          <div className="relative z-10 text-center">
            <p className="font-serif italic text-[1.95rem] sm:text-[2.25rem] leading-tight text-[#7A1B30]">
              I love you, {affectionateName}
            </p>
          </div>

          <div className="relative z-10 flex justify-center my-auto">
            <NaturalPolaroid
              photo={bookPhotos.page1Right}
              onOpen={openPhoto}
              heightClass="h-[195px] sm:h-[235px] lg:h-[265px]"
              tiltClass="rotate-1"
              withTape
              eager
            />
          </div>

          <div className="relative z-10 rounded-[12px] bg-[#FFFDF9] p-4 border border-[#E6CCD2] shadow-[0_8px_20px_rgba(62,18,28,0.08)]">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="rounded-full bg-[#8F1D34] px-3 py-0.5 text-[11px] font-medium text-[#FFF9F6]">
                Our first day of {year}
              </span>
              <span className="font-serif italic text-[1.15rem] text-[#6E1A2C]">
                January {year}
              </span>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center font-serif text-[1rem] text-[#351D24]">
              {["F", "S", "S", "M", "T", "W", "T"].map((d, idx) => (
                <span
                  key={`d-${idx}`}
                  className="text-[10px] font-sans font-semibold text-[#8C6E75]"
                >
                  {d}
                </span>
              ))}
              {[1, 2, 3, 4, 5, 6, 7].map((day) => (
                <span
                  key={day}
                  className={`inline-flex h-7 w-7 mx-auto items-center justify-center rounded-full ${
                    day === 1
                      ? "border-2 border-[#A41A32] font-bold text-[#A41A32] bg-[#FBE7EC]"
                      : ""
                  }`}
                >
                  {day}
                </span>
              ))}
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between pt-2 border-t border-[#8F1D34]/15 text-[12px] font-medium text-[#6A4A52]">
            <span className="font-serif italic">Turn the page</span>
            <span>02</span>
          </div>
        </div>
      );
    }

    // PAGE 2 RIGHT: "my love for you grows everyday" + Uncropped Photo + Vintage Digicam + Real Watercolor Flowers
    if (pageIdx === 1) {
      return (
        <div className="archival-paper-blush archival-folio-border relative h-full px-8 lg:px-14 md:pl-16 pt-16 pb-16 flex flex-col justify-between gap-3 overflow-hidden">
          <p className="font-serif italic text-[1.75rem] leading-tight text-[#5E1A2A] text-center">
            I fall for you a little more every day
          </p>

          <div className="flex flex-wrap items-center justify-center gap-5 my-auto">
            <NaturalPolaroid
              photo={bookPhotos.page2Right}
              onOpen={openPhoto}
              heightClass="h-[150px] sm:h-[180px] lg:h-[200px]"
              tiltClass="-rotate-2"
              withTape
            />

            <button
              type="button"
              onClick={triggerShutter}
              aria-label={`Click digital camera shutter to cycle through ${photos.length} memories`}
              className="w-[215px] rounded-[16px] bg-gradient-to-b from-[#EAE5DF] via-[#D6CFC6] to-[#BEB6AC] p-3 text-left shadow-[0_14px_28px_rgba(48,22,28,0.22)] border border-white/80 rotate-2 active:scale-[0.98] cursor-pointer"
            >
              <div className="flex items-center justify-between px-0.5 pb-1.5 text-[9px] font-semibold tracking-[0.14em] text-[#4A3F3B]">
                <span>JINJI CAM</span>
                <span className="font-mono text-[9px]">
                  {cameraPhotoIdx + 1}/{photos.length}
                </span>
              </div>
              <div className="relative aspect-[4/3] overflow-hidden rounded-[6px] bg-[#1A1416] ring-2 ring-[#3F3639]">
                <Image
                  src={photos[cameraPhotoIdx].src}
                  alt=""
                  fill
                  loading="lazy"
                  sizes="200px"
                  className={`object-contain transition-opacity duration-200 ${
                    digicamFlash ? "opacity-35" : "opacity-100"
                  }`}
                />
              </div>
            </button>
          </div>

          {/* Lush real watercolor blossoms along bottom edge */}
          <div className="pointer-events-none flex items-end justify-center gap-6 h-24">
            <div className="relative h-20 w-20">
              <Image
                src={assetPath("/images/flowers/flower-2.png")}
                alt=""
                fill
                sizes="80px"
                className="object-contain"
              />
            </div>
            <div className="relative h-24 w-24">
              <Image
                src={assetPath("/images/flowers/flower-1.png")}
                alt=""
                fill
                sizes="96px"
                className="object-contain"
              />
            </div>
            <div className="relative h-20 w-20">
              <Image
                src={assetPath("/images/flowers/flower-3.png")}
                alt=""
                fill
                sizes="80px"
                className="object-contain"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#8F1D34]/15 text-[12px] font-medium text-[#6A4A52]">
            <span className="font-serif italic">Press shutter</span>
            <span>04</span>
          </div>
        </div>
      );
    }

    // PAGE 3 RIGHT: Two Orientation-True Portrait Polaroids + "The Little Things" Love Slips
    if (pageIdx === 2) {
      return (
        <div className="archival-paper archival-folio-border relative h-full px-8 lg:px-14 md:pl-16 pt-16 pb-16 flex flex-col justify-between gap-4 overflow-hidden">
          <div className="flex items-center justify-center gap-5">
            <NaturalPolaroid
              photo={bookPhotos.page3RightA}
              onOpen={openPhoto}
              heightClass="h-[165px] sm:h-[205px] lg:h-[225px]"
              tiltClass="-rotate-3"
              withTape
            />
            <NaturalPolaroid
              photo={bookPhotos.page3RightB}
              onOpen={openPhoto}
              heightClass="h-[165px] sm:h-[205px] lg:h-[225px]"
              tiltClass="rotate-2"
              withTape
            />
          </div>

          <div className="space-y-2.5 my-auto">
            <p className="font-script text-[1.6rem] leading-none text-[#7E172A] text-center">
              The Little Things
            </p>
            <div className="space-y-2">
              {LITTLE_THINGS_NOTES.map((text, idx) => (
                <div
                  key={idx}
                  className="rounded-[6px] bg-[#FFFDF9] px-4 py-2.5 border-l-4 border-[#A41A32] shadow-[0_6px_16px_rgba(62,20,30,0.08)]"
                >
                  <p className="font-serif italic text-[1.02rem] leading-snug text-[#3D1E26]">
                    &ldquo;{text}&rdquo;
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#8F1D34]/15 text-[12px] font-medium text-[#6A4A52]">
            <span className="font-serif italic">The moments I keep</span>
            <span>06</span>
          </div>
        </div>
      );
    }

    // PAGE 4 RIGHT: Parisian Cream "L-O-V-E" Acrostic Sheet + Wax Seal
    if (pageIdx === 3) {
      return (
        <div className="archival-paper-blush archival-folio-border relative h-full px-8 lg:px-14 md:pl-16 pt-16 pb-16 flex flex-col justify-between gap-4 overflow-hidden">
          <div className="relative flex-1 rounded-[12px] bg-[#FFFDF9] px-7 py-7 shadow-[0_14px_34px_rgba(62,18,28,0.12)] border border-[#E7CED3] flex flex-col justify-between">
            <div className="flex items-center justify-between text-[#A41A32]">
              <HeartIcon className="w-3.5 h-3.5" />
              <span className="font-serif italic text-[1.15rem] text-[#7D2234]">
                For my dearest {nickname}
              </span>
              <HeartIcon className="w-3.5 h-3.5" />
            </div>

            <div className="my-auto py-3 space-y-3">
              {[
                { letter: "L", rest: "ove you more than words hold" },
                { letter: "O", rest: "nly you, every single day" },
                { letter: "V", rest: "ery proud to call you mine" },
                { letter: "E", rest: "very year ahead, hand in hand" },
              ].map((row, idx) => (
                <div key={idx} className="flex items-center gap-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[6px] bg-[#F5CED8] font-serif text-[1.7rem] font-bold text-[#5E1425] border border-[#E2A9B8]">
                    {row.letter}
                  </span>
                  <span className="font-serif italic text-[1.32rem] lg:text-[1.45rem] leading-snug text-[#351C24]">
                    {row.rest}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#F0DFE3] flex items-center justify-between">
              <span className="font-script text-[1.55rem] text-[#7A1B30]">
                {senderShortName} ♥
              </span>
              <WaxSealBadge className="!h-10 !w-10 !ring-2" />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#8F1D34]/15 text-[12px] font-medium text-[#6A4A52]">
            <span className="font-serif italic">Next: our {photos.length} photos</span>
            <span>08</span>
          </div>
        </div>
      );
    }

    // Underlying base for Spread 5
    return <div className="archival-paper h-full w-full" />;
  };

  const renderOrderedPhotoStrip = (
    slice: ArchivePhoto[],
    startNum: number,
    startLane: "top" | "bottom"
  ) => (
    <div className="relative z-[10] flex items-stretch h-full">
      {slice.map((photo, idx) => {
        const num = startNum + idx;
        const isTop = startLane === "top" ? idx % 2 === 0 : idx % 2 === 1;
        return (
          <div
            key={photo.id}
            className={`shrink-0 ${
              isTop ? "self-start pt-1" : "self-end pb-1"
            } ${idx === 0 ? "" : "-ml-11 lg:-ml-14"}`}
          >
            <NaturalPolaroid
              photo={photo}
              onOpen={openPhoto}
              threadOrder={num}
              heightClass="h-[25vh] min-h-[156px] max-h-[242px]"
              tiltClass={
                idx % 3 === 0
                  ? "-rotate-2"
                  : idx % 3 === 1
                    ? "rotate-2"
                    : "-rotate-1"
              }
              withTape={idx % 2 === 0}
            />
          </div>
        );
      })}
    </div>
  );

  /**
   * 6 AIRY, ROMANTIC HORIZONTAL EDITORIAL BOARDS HOLDING ALL 65 UNCROPPED PHOTOS
   * IN STRICT NUMERICAL ORDER (1 -> 2 -> 3 -> ... -> 65) LEFT-TO-RIGHT!
   */
  const renderHorizontal60WrapUpTrack = () => (
    <div
      ref={wrapTrackRef}
      className="relative flex items-stretch h-full w-max will-change-transform"
    >
      {/* BOARD 1 (Photos 1..18): Wax-Sealed "To my dearest Helena" Card -> Photos 1..18 */}
      <div className="archival-paper relative shrink-0 w-max min-w-[96vw] lg:min-w-[94vw] h-full border-r border-[#9E6B73]/25 px-8 sm:px-14 pt-16 pb-20 flex items-stretch gap-8">
        <div className="pointer-events-none absolute right-10 top-14 z-[1] h-28 w-28 opacity-70">
          <Image
            src={assetPath("/images/flowers/flower-1.png")}
            alt=""
            fill
            sizes="112px"
            className="object-contain"
          />
        </div>

        <div className="relative z-[18] shrink-0 self-center rounded-[10px] bg-[#FFFDF9] px-7 py-6 text-[#381C24] shadow-[0_14px_34px_rgba(52,16,24,0.14)] border border-[#E7CDD2] -rotate-1 max-w-[330px]">
          <h3 className="font-serif italic text-[2.05rem] leading-[1.08] text-[#7A1B30]">
            To my dearest {nickname}
          </h3>
          <p className="mt-2 font-serif italic text-[1rem] leading-relaxed text-[#63454E]">
            All {photos.length} photos from our favorite year, linked by one red
            thread into {year}.
          </p>
          <div
            ref={redThreadStartRef}
            className="absolute -right-4 -bottom-4 z-[20]"
          >
            <WaxSealBadge />
          </div>
        </div>

        {renderOrderedPhotoStrip(board1, 1, "top")}
      </div>

      {/* BOARD 2 (Photos 17..32): Yellow Sticky Note + Photos 17..32 */}
      <div className="archival-paper-blush relative shrink-0 w-max min-w-[96vw] lg:min-w-[94vw] h-full border-r border-[#9E6B73]/25 px-8 sm:px-14 pt-16 pb-20 flex items-stretch gap-7">
        <div className="relative z-[18] shrink-0 self-center rounded-[8px] bg-[#FFF7DF] px-5 py-4 border border-[#E5D39E] shadow-md -rotate-2 max-w-[210px]">
          <p className="font-script text-[1.45rem] leading-tight text-[#52391C]">
            Happy New Year {year} to my favorite smile.
          </p>
        </div>

        {renderOrderedPhotoStrip(board2, 17, "top")}
      </div>

      {/* BOARD 3 (Photos 33..50): Vintage Postcard + Photos 33..50 */}
      <div className="archival-paper relative shrink-0 w-max min-w-[96vw] lg:min-w-[94vw] h-full border-r border-[#9E6B73]/25 px-8 sm:px-14 pt-16 pb-20 flex items-stretch gap-7">
        <div className="relative z-[18] shrink-0 self-center rounded-[8px] bg-[#FAF1DE] px-6 py-5 text-[#453127] shadow-[0_14px_30px_rgba(52,24,18,0.14)] border border-[#DFCEB2] -rotate-1 max-w-[310px]">
          <p className="font-script text-[1.45rem] leading-[1.24] text-[#4D3428]">
            It feels like yesterday we started 2026, and now I get to love you
            into {year} too, {nickname}.
          </p>
          <p className="mt-2 font-serif italic text-[0.9rem] text-[#7A5E4F]">
            Always yours · {senderName}
          </p>
        </div>

        {renderOrderedPhotoStrip(board3, 33, "top")}
      </div>

      {/* BOARD 4 (Photos 51..66): Admit Two Ticket + Crimson Hearts + Photos 51..66 */}
      <div className="archival-paper-blush relative shrink-0 w-max min-w-[96vw] lg:min-w-[94vw] h-full border-r border-[#9E6B73]/25 px-8 sm:px-14 pt-16 pb-20 flex items-stretch gap-7">
        <div className="relative z-[18] shrink-0 self-center space-y-2.5 max-w-[235px]">
          <div className="rounded-[8px] border-2 border-dashed border-[#B28E74] bg-[#F6EAD4] px-4 py-3 text-[#3E2A20] shadow-sm -rotate-2">
            <p className="text-[9px] font-semibold tracking-[0.2em] uppercase text-[#7A5D4B]">
              ADMIT TWO · NEW YEAR {year}
            </p>
            <p className="font-serif text-[1.1rem] font-semibold">
              {recipientName} &amp; {senderRealName}
            </p>
          </div>
          <div className="rounded-[18px] bg-[#9E1930] px-4 py-2 text-center shadow-md rotate-2">
            <p className="font-script text-[1.15rem] leading-tight text-[#FFF7F8]">
              My favorite home ♥
            </p>
          </div>
        </div>

        {renderOrderedPhotoStrip(board4, 51, "top")}
      </div>

      {/* BOARD 5 (Photos 67..84): Botanical Spread + Photos 67..84 */}
      <div className="archival-paper relative shrink-0 w-max min-w-[96vw] lg:min-w-[94vw] h-full border-r border-[#9E6B73]/25 px-8 sm:px-14 pt-16 pb-20 flex items-stretch gap-7">
        <div className="pointer-events-none absolute left-10 top-14 z-[1] h-24 w-24 opacity-75">
          <Image
            src={assetPath("/images/flowers/flower-3.png")}
            alt=""
            fill
            sizes="96px"
            className="object-contain"
          />
        </div>

        {renderOrderedPhotoStrip(board5, 67, "top")}
      </div>

      {/* BOARD 6 (Photos 85..100): Grand Finale Calligraphy + Crimson Peony + Photos 85..100 */}
      <div className="archival-paper-blush relative shrink-0 w-max min-w-[100vw] lg:min-w-[98vw] h-full px-8 sm:px-14 pt-16 pb-20 flex items-stretch gap-8">
        <div className="relative z-[18] shrink-0 self-center max-w-[330px] w-full">
          <div className="rounded-[12px] bg-[#FFFDF9] px-7 py-8 text-[#381C24] shadow-[0_18px_42px_rgba(52,16,24,0.16)] border border-[#E6CCD2] -rotate-1">
            <h3 className="font-serif italic text-[2.1rem] leading-[1.12] text-center text-[#7A1B30]">
              Happy New Year {year},
              <br />
              {affectionateName}
            </h3>
            <p className="mt-4 text-center font-serif italic text-[1rem] leading-relaxed text-[#5E424B]">
              Thank you for making my days feel warm and steady. I cannot wait
              to take a hundred more photos with you in {year}.
            </p>
          </div>
          <div className="relative -mt-9 -ml-3 flex items-end gap-2.5">
            <div className="relative h-24 w-24 shrink-0 drop-shadow-md">
              <Image
                src={assetPath("/images/flowers/flower-4.png")}
                alt="Pressed crimson peony blossom"
                fill
                loading="lazy"
                sizes="96px"
                className="object-contain"
              />
            </div>
            <span className="mb-3 inline-block bg-[#FFF7EC] px-3 py-1 font-serif italic text-[0.88rem] text-[#3B2028] shadow-sm border border-[#E7D4C5] rotate-1">
              I am so glad I found you.
            </span>
          </div>
        </div>

        {renderOrderedPhotoStrip(board6, 85, "top")}
      </div>

      {/* SCROLL-DRAWN CRIMSON SILK "RED THREAD OF FATE"
          Weaves organically from "To my dearest Helena" directly from photo #1 to photo #60 */}
      {desktopThreadGeom ? (
        <svg
          aria-hidden="true"
          data-testid="scrapbook-red-thread"
          width={desktopThreadGeom.width}
          height={desktopThreadGeom.height}
          viewBox={`0 0 ${desktopThreadGeom.width} ${desktopThreadGeom.height}`}
          className="pointer-events-none absolute inset-0 z-[14] overflow-visible"
        >
          <defs>
            <linearGradient
              id="red-thread-silk-desktop"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#860D21" />
              <stop offset="25%" stopColor="#C91C38" />
              <stop offset="50%" stopColor="#9E122A" />
              <stop offset="75%" stopColor="#D1213E" />
              <stop offset="100%" stopColor="#8A0E23" />
            </linearGradient>
          </defs>

          {/* Soft elevated drop shadow on archival paper */}
          <path
            ref={redThreadShadowRef}
            d={desktopThreadGeom.d}
            transform="translate(0, 4)"
            fill="none"
            stroke="rgba(54, 8, 18, 0.22)"
            strokeWidth={4.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Main crimson silk thread */}
          <path
            ref={redThreadMainRef}
            d={desktopThreadGeom.d}
            fill="none"
            stroke="url(#red-thread-silk-desktop)"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Delicate satin silk highlight sheen */}
          <path
            ref={redThreadSheenRef}
            d={desktopThreadGeom.d}
            transform="translate(0, -0.6)"
            fill="none"
            stroke="rgba(255, 214, 220, 0.45)"
            strokeWidth={0.95}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Subtle crimson stitch-pins illuminating on each Polaroid border as the thread reaches it */}
          <g ref={redThreadPinsRef}>
            {desktopThreadGeom.anchors.slice(0, -1).map((pt, idx) => (
              <circle
                key={`pin-d-${idx}`}
                cx={pt.x.toFixed(1)}
                cy={pt.y.toFixed(1)}
                r={3.2}
                fill="#A8142E"
                stroke="#FFF7F8"
                strokeWidth={1.15}
                style={{ opacity: 0, transition: "opacity 180ms ease-out" }}
              />
            ))}
          </g>

          {/* Static-composited heart glows & stars (opacity pop-in only, no 84x 60fps SVG repaints) */}
          <g ref={redThreadOrnamentsRef}>
            {desktopThreadGeom.ornaments.map((orn, idx) => (
              <g
                key={`orn-d-${idx}`}
                transform={`translate(${orn.x.toFixed(1)}, ${orn.y.toFixed(1)})`}
                style={{ opacity: 0, transition: "opacity 280ms ease-out" }}
              >
                {orn.kind === "heart" ? (
                  <g>
                    <path
                      d={`M0 ${(orn.size * 0.72).toFixed(1)} C${(-orn.size * 0.74).toFixed(1)} ${(orn.size * 0.2).toFixed(1)} ${(-orn.size * 0.82).toFixed(1)} ${(-orn.size * 0.62).toFixed(1)} 0 ${(-orn.size * 0.24).toFixed(1)} C${(orn.size * 0.82).toFixed(1)} ${(-orn.size * 0.62).toFixed(1)} ${(orn.size * 0.74).toFixed(1)} ${(orn.size * 0.2).toFixed(1)} 0 ${(orn.size * 0.72).toFixed(1)} Z`}
                      fill="rgba(214, 42, 74, 0.14)"
                    />
                    <path
                      d="M0 3.2 C-3 1 -4.8 -0.8 -4.8 -2.6 C-4.8 -4.1 -3.6 -5.2 -2.1 -5.2 C-1.1 -5.2 -0.3 -4.6 0 -3.9 C0.3 -4.6 1.1 -5.2 2.1 -5.2 C3.6 -5.2 4.8 -4.1 4.8 -2.6 C4.8 -0.8 3 1 0 3.2 Z"
                      transform={`translate(${(orn.size * 0.88).toFixed(1)}, ${(-orn.size * 0.86).toFixed(1)}) rotate(14)`}
                      fill="#C92240"
                      opacity="0.82"
                    />
                    <path
                      d="M0 -6 L1.4 -1.4 L6 0 L1.4 1.4 L0 6 L-1.4 1.4 L-6 0 L-1.4 -1.4 Z"
                      transform={`translate(${(-orn.size * 0.9).toFixed(1)}, ${(orn.size * 0.72).toFixed(1)})`}
                      fill="#D99452"
                    />
                  </g>
                ) : orn.kind === "infinity" ? (
                  <g>
                    <path
                      d="M0 -5.5 L1.3 -1.3 L5.5 0 L1.3 1.3 L0 5.5 L-1.3 1.3 L-5.5 0 L-1.3 -1.3 Z"
                      transform={`translate(${(-orn.size * 0.6).toFixed(1)}, 0)`}
                      fill="#C92240"
                      opacity="0.72"
                    />
                    <path
                      d="M0 -5.5 L1.3 -1.3 L5.5 0 L1.3 1.3 L0 5.5 L-1.3 1.3 L-5.5 0 L-1.3 -1.3 Z"
                      transform={`translate(${(orn.size * 0.6).toFixed(1)}, 0)`}
                      fill="#D99452"
                      opacity="0.85"
                    />
                  </g>
                ) : (
                  <path
                    d="M0 -5 L1.2 -1.2 L5 0 L1.2 1.2 L0 5 L-1.2 1.2 L-5 0 L-1.2 -1.2 Z"
                    transform={`translate(0, ${(-orn.size * 0.35).toFixed(1)})`}
                    fill="#C92240"
                    opacity="0.78"
                  />
                )}
              </g>
            ))}
          </g>

          {/* Animated glowing crimson heart nib leading the silk thread as you scroll */}
          <g ref={redThreadTipRef} style={{ opacity: 0 }}>
            <circle
              r={12}
              fill="rgba(201, 28, 56, 0.28)"
              className="thread-nib-halo"
            />
            <path
              d="M0 5.2 C-4.8 1.6 -7.6 -1.2 -7.6 -4.1 C-7.6 -6.5 -5.7 -8.2 -3.4 -8.2 C-1.8 -8.2 -0.6 -7.4 0 -6.2 C0.6 -7.4 1.8 -8.2 3.4 -8.2 C5.7 -8.2 7.6 -6.5 7.6 -4.1 C7.6 -1.2 4.8 1.6 0 5.2 Z"
              fill="#C41634"
              stroke="#FFF6F7"
              strokeWidth={1.3}
            />
          </g>

          {/* Grand finale double-bloom crimson heart-knot at photo #100 */}
          <g
            ref={redThreadEndKnotRef}
            transform={`translate(${desktopThreadGeom.endX.toFixed(1)}, ${desktopThreadGeom.endY.toFixed(1)})`}
            style={{ opacity: 0 }}
          >
            <circle
              r={18}
              fill="rgba(201, 28, 56, 0.22)"
              className="thread-nib-halo"
            />
            <g>
              <path
                d="M0 7.5 C-6.8 2.4 -10.8 -1.6 -10.8 -5.8 C-10.8 -9.2 -8.1 -11.6 -4.8 -11.6 C-2.5 -11.6 -0.8 -10.4 0 -8.8 C0.8 -10.4 2.5 -11.6 4.8 -11.6 C8.1 -11.6 10.8 -9.2 10.8 -5.8 C10.8 -1.6 6.8 2.4 0 7.5 Z"
                fill="#A6142C"
                stroke="#FFF6F7"
                strokeWidth={1.35}
              />
              <path
                d="M0 -5.5 L1.3 -1.3 L5.5 0 L1.3 1.3 L0 5.5 L-1.3 1.3 L-5.5 0 L-1.3 -1.3 Z"
                transform="translate(13, -12)"
                fill="#D99452"
              />
              <path
                d="M0 -4.5 L1 -1 L4.5 0 L1 1 L0 4.5 L-1 1 L-4.5 0 L-1 -1 Z"
                transform="translate(-14, -9)"
                fill="#C92240"
              />
            </g>
          </g>
        </svg>
      ) : null}
    </div>
  );

  const activePhoto = selectedPhoto;

  return (
    <section
      ref={sectionRef}
      id="scrapbook-section"
      aria-label="Full-screen interactive 3D Scrapbook and 60-photo horizontal wrap-up"
      className="relative w-full min-h-[100svh] md:h-[100svh] bg-[#5E0A18] md:py-[6px] overflow-hidden select-none"
    >
      {/* Mount only desktop OR mobile branch to halve DOM images & SVG work */}
      {isDesktop ? (
      <div
        className="relative w-full h-full shadow-[inset_0_0_24px_rgba(48,12,20,0.22)]"
        style={{ perspective: "2600px" }}
      >
        <div className="grid grid-cols-2 w-full h-full relative">
          <div
            className={`relative h-full border-r border-[#9E6B73]/30 overflow-hidden ${
              activeSpread === 0 ? "pointer-events-auto" : "pointer-events-none"
            }`}
          >
            {renderLeftPage(0)}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-14 bg-gradient-to-l from-[#3D141C]/[0.14] via-[#3D141C]/[0.04] to-transparent"
            />
          </div>

          <div className="relative h-full overflow-hidden pointer-events-none">
            {renderRightPage(4)}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-14 bg-gradient-to-r from-[#3D141C]/[0.14] via-[#3D141C]/[0.04] to-transparent"
            />
          </div>

          {/* 4 PHYSICAL 3D TURNING ARCHIVAL LEAVES DRIVEN BY SCROLL (strict pointer-events per active face!) */}
          {[
            { ref: leaf1Ref, frontIdx: 0, backIdx: 1, zInit: 40 },
            { ref: leaf2Ref, frontIdx: 1, backIdx: 2, zInit: 35 },
            { ref: leaf3Ref, frontIdx: 2, backIdx: 3, zInit: 30 },
            { ref: leaf4Ref, frontIdx: 3, backIdx: 4, zInit: 25 },
          ].map((leaf, idx) => {
            const frontInteractive = activeSpread === leaf.frontIdx;
            const backInteractive = activeSpread === leaf.backIdx;
            return (
              <div
                key={idx}
                ref={leaf.ref}
                style={{
                  transformStyle: "preserve-3d",
                  zIndex: leaf.zInit,
                }}
                className="pointer-events-none absolute top-0 bottom-0 left-1/2 w-1/2 origin-left will-change-transform"
              >
                <div
                  style={{ backfaceVisibility: "hidden" }}
                  className={`absolute inset-0 bg-[#F6EDE4] border-l border-[#9E6B73]/30 shadow-[-14px_0_32px_rgba(44,12,20,0.18)] overflow-hidden ${
                    frontInteractive
                      ? "pointer-events-auto"
                      : "pointer-events-none"
                  }`}
                >
                  {renderRightPage(leaf.frontIdx)}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 w-14 bg-gradient-to-r from-[#3D141C]/[0.14] to-transparent"
                  />
                </div>

                <div
                  style={{
                    transform: "rotateY(180deg)",
                    backfaceVisibility: "hidden",
                  }}
                  className={`absolute inset-0 bg-[#F6EDE4] border-r border-[#9E6B73]/30 shadow-[14px_0_32px_rgba(44,12,20,0.18)] overflow-hidden ${
                    backInteractive
                      ? "pointer-events-auto"
                      : "pointer-events-none"
                  }`}
                >
                  {renderLeftPage(leaf.backIdx)}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 right-0 w-14 bg-gradient-to-l from-[#3D141C]/[0.14] to-transparent"
                  />
                </div>
              </div>
            );
          })}

          {/* Crimson Silk Bookmark Ribbon Hanging Softly Down the Spine */}
          <div
            aria-hidden="true"
            className="crimson-silk-ribbon pointer-events-none absolute top-0 left-[calc(50%+16px)] z-[44] h-28 w-5 opacity-90"
          />

          {/* 13 Champagne-Gold Twin-Wire Spiral Binder Coils Along Center Spine */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-5 left-1/2 -translate-x-1/2 z-[45] flex flex-col justify-between items-center"
          >
            {Array.from({ length: 13 }).map((_, ringIdx) => (
              <div key={ringIdx} className="flex items-center">
                <span className="h-3 w-3 rounded-full bg-[#4B1A26]/75 shadow-[inset_0_2px_3px_rgba(0,0,0,0.5)] ring-1 ring-[#F5DFD6]" />
                <div className="flex flex-col gap-[3px] -mx-1.5 z-10">
                  <span className="block h-[4px] w-11 rounded-full bg-gradient-to-r from-[#A87D43] via-[#F7E0A3] to-[#8C622B] shadow-[0_2px_4px_rgba(44,18,12,0.35)]" />
                  <span className="block h-[4px] w-11 rounded-full bg-gradient-to-r from-[#A87D43] via-[#EED28E] to-[#8C622B] shadow-[0_2px_4px_rgba(44,18,12,0.35)]" />
                </div>
                <span className="h-3 w-3 rounded-full bg-[#4B1A26]/75 shadow-[inset_0_2px_3px_rgba(0,0,0,0.5)] ring-1 ring-[#F5DFD6]" />
              </div>
            ))}
          </div>
        </div>

        {/* PHASE 5 OVERLAY: 100% SOLID HORIZONTAL-SCROLL 100-PHOTO WRAP-UP */}
        <div
          ref={wrapStageRef}
          style={{ opacity: 0, pointerEvents: "none" }}
          className="absolute inset-0 z-[50] overflow-hidden bg-[#F6EDE4]"
        >
          {renderHorizontal60WrapUpTrack()}
        </div>
      </div>
      ) : (
      <div className="w-full archival-paper">
        {[0, 1, 2, 3].map((spreadIdx) => (
          <div
            key={`mobile-spread-${spreadIdx}`}
            className="divide-y divide-[#9E6B73]/25 border-b border-[#9E6B73]/30"
          >
            {renderLeftPage(spreadIdx)}
            {renderRightPage(spreadIdx)}
          </div>
        ))}

        <div className="flex flex-col justify-center py-8 pb-20">
          <p className="px-4 pb-2 text-[13px] font-serif italic text-[#6A414B]">
            Swipe to follow the red thread across all {photos.length} photos
          </p>
          <div
            ref={mobileScrollerRef}
            onScroll={syncMobileRedThread}
            className="w-full overflow-x-auto px-4 pb-4"
          >
            <div
              ref={mobileTrackRef}
              className="relative flex items-center gap-4 w-max py-2"
            >
              <div className="relative z-[18] shrink-0 rounded-[10px] bg-[#FFFDF9] px-5 py-5 text-[#381C24] shadow-[0_12px_26px_rgba(52,16,24,0.14)] border border-[#E7CDD2] -rotate-1 w-[225px]">
                <h3 className="font-serif italic text-[1.6rem] leading-[1.1] text-[#7A1B30]">
                  To my dearest {nickname}
                </h3>
                <p className="mt-2 font-serif italic text-[0.9rem] leading-relaxed text-[#63454E]">
                  All {photos.length} memories of us, linked by one red thread
                  into {year}.
                </p>
                <div
                  ref={mobileStartRef}
                  className="absolute -right-3 -bottom-3 z-[20]"
                >
                  <WaxSealBadge className="!h-10 !w-10 !ring-2" />
                </div>
              </div>

              <div className="relative z-[10] grid grid-rows-2 grid-flow-col gap-3.5 w-max items-center">
                {photos.map((photo, idx) => (
                  <NaturalPolaroid
                    key={photo.id}
                    photo={photo}
                    onOpen={openPhoto}
                    threadOrder={idx + 1}
                    heightClass="h-[195px]"
                    tiltClass={idx % 2 === 0 ? "-rotate-1" : "rotate-1"}
                  />
                ))}
              </div>

              {mobileThreadGeom ? (
                <svg
                  aria-hidden="true"
                  width={mobileThreadGeom.width}
                  height={mobileThreadGeom.height}
                  viewBox={`0 0 ${mobileThreadGeom.width} ${mobileThreadGeom.height}`}
                  className="pointer-events-none absolute inset-0 z-[14] overflow-visible"
                >
                  <defs>
                    <linearGradient
                      id="red-thread-silk-mobile"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="0%"
                    >
                      <stop offset="0%" stopColor="#860D21" />
                      <stop offset="50%" stopColor="#C91C38" />
                      <stop offset="100%" stopColor="#8A0E23" />
                    </linearGradient>
                  </defs>
                  <path
                    ref={mobileShadowRef}
                    d={mobileThreadGeom.d}
                    transform="translate(0, 3.5)"
                    fill="none"
                    stroke="rgba(54, 8, 18, 0.22)"
                    strokeWidth={3.6}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    ref={mobileMainRef}
                    d={mobileThreadGeom.d}
                    fill="none"
                    stroke="url(#red-thread-silk-mobile)"
                    strokeWidth={2.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    ref={mobileSheenRef}
                    d={mobileThreadGeom.d}
                    transform="translate(0, -0.5)"
                    fill="none"
                    stroke="rgba(255, 214, 220, 0.42)"
                    strokeWidth={0.85}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <g ref={mobilePinsRef}>
                    {mobileThreadGeom.anchors.slice(0, -1).map((pt, idx) => (
                      <circle
                        key={`pin-m-${idx}`}
                        cx={pt.x.toFixed(1)}
                        cy={pt.y.toFixed(1)}
                        r={2.8}
                        fill="#A8142E"
                        stroke="#FFF7F8"
                        strokeWidth={1}
                        style={{ opacity: 0, transition: "opacity 180ms ease-out" }}
                      />
                    ))}
                  </g>
                  <g ref={mobileOrnamentsRef}>
                    {mobileThreadGeom.ornaments.map((orn, idx) => (
                      <g
                        key={`orn-m-${idx}`}
                        transform={`translate(${orn.x.toFixed(1)}, ${orn.y.toFixed(1)})`}
                        style={{ opacity: 0, transition: "opacity 320ms ease-out" }}
                      >
                        {orn.kind === "heart" ? (
                          <path
                            d={`M0 ${(orn.size * 0.72).toFixed(1)} C${(-orn.size * 0.74).toFixed(1)} ${(orn.size * 0.2).toFixed(1)} ${(-orn.size * 0.82).toFixed(1)} ${(-orn.size * 0.62).toFixed(1)} 0 ${(-orn.size * 0.24).toFixed(1)} C${(orn.size * 0.82).toFixed(1)} ${(-orn.size * 0.62).toFixed(1)} ${(orn.size * 0.74).toFixed(1)} ${(orn.size * 0.2).toFixed(1)} 0 ${(orn.size * 0.72).toFixed(1)} Z`}
                            fill="rgba(214, 42, 74, 0.16)"
                          />
                        ) : (
                          <path
                            d="M0 -4.5 L1 -1 L4.5 0 L1 1 L0 4.5 L-1 1 L-4.5 0 L-1 -1 Z"
                            fill="#D99452"
                          />
                        )}
                      </g>
                    ))}
                  </g>
                  <g ref={mobileTipRef} style={{ opacity: 0 }}>
                    <circle
                      r={9}
                      fill="rgba(201, 28, 56, 0.26)"
                      className="thread-nib-halo"
                    />
                    <path
                      d="M0 4.2 C-3.8 1.3 -6.2 -1 -6.2 -3.4 C-6.2 -5.4 -4.6 -6.8 -2.8 -6.8 C-1.5 -6.8 -0.5 -6.1 0 -5.1 C0.5 -6.1 1.5 -6.8 2.8 -6.8 C4.6 -6.8 6.2 -5.4 6.2 -3.4 C6.2 -1 3.8 1.3 0 4.2 Z"
                      fill="#C41634"
                      stroke="#FFF6F7"
                      strokeWidth={1.1}
                    />
                  </g>
                  <g
                    ref={mobileEndKnotRef}
                    transform={`translate(${mobileThreadGeom.endX.toFixed(1)}, ${mobileThreadGeom.endY.toFixed(1)})`}
                    style={{ opacity: 0 }}
                  >
                    <circle r={10} fill="rgba(184, 22, 50, 0.18)" />
                    <path
                      d="M0 4.5 C-4.2 1.4 -6.8 -1 -6.8 -3.6 C-6.8 -5.8 -5 -7.3 -3 -7.3 C-1.6 -7.3 -0.5 -6.5 0 -5.5 C0.5 -6.5 1.6 -7.3 3 -7.3 C5 -7.3 6.8 -5.8 6.8 -3.6 C6.8 -1 4.2 1.4 0 4.5 Z"
                      fill="#A6142C"
                      stroke="#FFF6F7"
                      strokeWidth={1}
                    />
                  </g>
                </svg>
              ) : null}
            </div>
          </div>
        </div>
      </div>
      )}

      {/* Clean Captionless Uncropped Lightbox Modal */}
      {activePhoto ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={
            selectedIdx >= 0
              ? `Memory photograph ${selectedIdx + 1} of ${photos.length}`
              : "Memory photograph"
          }
          data-lenis-prevent
          onClick={() => setSelectedPhoto(null)}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/84 backdrop-blur-sm p-4 sm:p-8 overscroll-contain"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-gentle-reveal relative w-full max-w-[780px] rounded-[8px] bg-[#FFFDF9] p-3 pb-4 text-[#2B241E] shadow-[0_32px_90px_rgba(0,0,0,0.7)]"
          >
            <button
              type="button"
              onClick={() => setSelectedPhoto(null)}
              aria-label="Close photo preview"
              className="absolute -right-3 -top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-[#3A141E] text-[#FBF6EE] shadow-md hover:bg-[#5A1B2C] cursor-pointer"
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

            {selectedIdx >= 0 ? (
              <div className="mt-3 flex items-center justify-between gap-3 px-1">
                <span className="font-mono text-[12px] text-[#6A5A50] tabular-nums">
                  {selectedIdx + 1} / {photos.length}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedPhoto(
                        photos[(selectedIdx - 1 + photos.length) % photos.length]
                      )
                    }
                    className="rounded-full border border-[#DFD2C3] px-4 py-1.5 text-[13px] font-medium text-[#3C2F27] hover:bg-[#F5ECE2] cursor-pointer"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedPhoto(photos[(selectedIdx + 1) % photos.length])
                    }
                    className="rounded-full bg-[#7A1B30] px-4 py-1.5 text-[13px] font-medium text-white hover:bg-[#5E1424] cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}
