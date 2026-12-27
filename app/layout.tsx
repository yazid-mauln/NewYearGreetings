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
  title: "Happy New Year 2027 · My Jinji",
  description:
    "A New Year 2027 letter, six wishes, our songs, and 109 of our favorite photos—made for you, Helena (My Jinji).",
  alternates: { canonical: "./" },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "For My Jinji · 2027",
    title: "Happy New Year 2027 · My Jinji",
    description:
      "Open your 2027 gift, My Jinji—a letter from Papoi, six wishes, our songs, and 109 photos of us.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Happy New Year 2027 · My Jinji",
    description:
      "A New Year 2027 letter from Papoi, six wishes, our songs, and 109 photos of us for Helena (My Jinji).",
  },
};

const PREPAINT_FLAGS = `document.documentElement.classList.add('js');if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('motion')`;

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "CreativeWork",
  name: "Happy New Year 2027 · My Jinji",
  description:
    "A New Year 2027 letter, six wishes, our songs, and 109 photos made for Helena (My Jinji).",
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
      <body className="min-h-full bg-[#FAF1EC] text-[#2F1F24] font-sans overflow-x-hidden">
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
