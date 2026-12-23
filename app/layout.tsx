import type { Metadata } from "next";
import { Caveat, Cormorant_Garamond, DM_Sans } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-dm-sans",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-caveat",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://yazid-mauln.github.io/NewYearGreetings/"),
  title: "Happy New Year 2027 · For Helena",
  description:
    "A New Year 2027 digital keepsake filled with watercolor blooms, interactive 3D Pingu, a So High School mixtape, and a memory book for Helena.",
  alternates: { canonical: "./" },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Helena New Year 2027",
    title: "Happy New Year 2027 · For Helena",
    description:
      "Open the floral envelope, listen to our playlist, and flip through our 2027 memory book for Helena.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Happy New Year 2027 · For Helena",
    description:
      "A New Year 2027 digital keepsake with watercolor blooms, interactive 3D Pingu, a Spotify playlist, and a 4-page memory book.",
  },
};

const PREPAINT_FLAGS = `document.documentElement.classList.add('js');if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('motion')`;

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "CreativeWork",
  name: "Happy New Year 2027 · For Helena",
  description:
    "A New Year 2027 digital keepsake with watercolor blooms, interactive 3D Pingu, a mixtape, and a memory gallery for Helena.",
  inLanguage: "en",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${cormorant.variable} ${dmSans.variable} ${caveat.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREPAINT_FLAGS }} />
      </head>
      <body className="min-h-full bg-[#F2EFE3] text-[#2D2620] font-sans overflow-x-hidden">
        <a className="skip-link" href="#main">
          Skip to main content
        </a>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(JSON_LD).replace(/</g, "\\u003c"),
          }}
        />
      </body>
    </html>
  );
}
