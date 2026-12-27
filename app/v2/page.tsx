import type { Metadata } from "next";
import "./xoxo.css";
import { XoxoScrapbookV2 } from "./XoxoScrapbookV2";

export const metadata: Metadata = {
  title: "For Helena · XOXO New Year 2027 Scrapbook",
  description:
    "Open the crimson ribbon gift box for Helena: a floral explosion, crumpled crimson scrapbook with watercolor stickers, zoomable wax-sealed letter, and 60 couple memories.",
};

export default function DesignTwoPage() {
  return <XoxoScrapbookV2 />;
}
