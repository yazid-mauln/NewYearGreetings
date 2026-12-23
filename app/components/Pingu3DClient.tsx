"use client";

import dynamic from "next/dynamic";
import type { FloatingDraggablePinguProps } from "./FloatingDraggablePingu";
import type { Pingu3DViewerProps } from "./Pingu3DViewer";

export const LazyPingu3DViewer = dynamic<Pingu3DViewerProps>(
  () => import("./Pingu3DViewer").then((mod) => mod.Pingu3DViewer),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[215px] w-full max-w-[260px] flex-col items-center justify-center gap-2 text-[#746758]">
        <span className="h-7 w-7 rounded-full border-2 border-[#D7C9B4] border-t-[#B86A75] animate-spin" />
        <span className="text-[11px] tracking-[0.14em] uppercase">
          Memanggil Pingu...
        </span>
      </div>
    ),
  }
);

export const LazyFloatingDraggablePingu = dynamic<FloatingDraggablePinguProps>(
  () =>
    import("./FloatingDraggablePingu").then(
      (mod) => mod.FloatingDraggablePingu
    ),
  {
    ssr: false,
  }
);
