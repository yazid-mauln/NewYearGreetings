"use client";

import dynamic from "next/dynamic";
import type { FloatingDraggablePinguProps } from "./FloatingDraggablePingu";

export const LazyFloatingDraggablePingu = dynamic<FloatingDraggablePinguProps>(
  () =>
    import("./FloatingDraggablePingu").then(
      (mod) => mod.FloatingDraggablePingu
    ),
  {
    ssr: false,
  }
);
