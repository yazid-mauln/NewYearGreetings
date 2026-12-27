import { assetPath } from "../lib/asset-path";

export interface MixtapeTrack {
  id: string;
  number: string;
  title: string;
  artist: string;
  duration: string;
  youtubeId: string;
  accentNote: string;
}

export interface MemoryPhoto {
  id: string;
  /** Replace dummy images inside /public/images/memories/ with your real photos anytime */
  src: string;
  caption: string;
  dateLabel: string;
  placeholder: boolean;
}

export interface ScrapbookBookPage {
  id: string;
  pageLabel: string;
  title: string;
  dateLabel: string;
  story: string;
  handwrittenNote: string;
  primaryPhotoIndex: number;
  secondaryPhotoIndex: number;
  locationLabel: string;
}

export interface GiftConfig {
  recipientName: string;
  senderName: string;
  senderShortName: string;
  year: string;
  envelope: {
    heading: string;
    prompt: string;
    whisper: string;
  };
  hub: {
    dedication: string;
    title: string;
    subtitle: string;
    pinguGreeting: string;
    pinguQuotes: string[];
  };
  letter: {
    greeting: string;
    paragraphs: string[];
    closing: string;
    signature: string;
  };
  flowers: {
    title: string;
    subtitle: string;
    notes: string[];
  };
  mixtape: {
    dedication: string;
    title: string;
    cassetteLabel: string;
    sideLabel: string;
    linerNoteLabel: string;
    linerNoteGreeting: string;
    linerNoteParagraphs: string[];
    linerNoteClosing: string;
    finishButtonLabel: string;
  };
  scrapbook: {
    yearTitle: string;
    intro: string;
    stickyNote: string;
    cameraCaption: string;
    ticketTitle: string;
    ticketMeta: string;
    pinguCaption: string;
    pages: ScrapbookBookPage[];
  };
  memories: MemoryPhoto[];
  tracks: MixtapeTrack[];
  keepsake: {
    pillLabel: string;
    miniLetterTitle: string;
    miniLetterBody: string;
    miniLetterFrom: string;
    voiceNoteTitle: string;
    voiceNoteSubtitle: string;
    /** Optional: drop an MP3/M4A in /public/audio/voice-note.mp3 and set "/audio/voice-note.mp3" */
    voiceNoteAudioSrc: string | null;
    voiceNoteDurationSec: number;
    bouquetTitle: string;
    bouquetSubtitle: string;
    bouquetCaption: string;
  };
  closing: {
    yearBadge: string;
    headline: string;
    message: string;
    wishes: string[];
    backToHubLabel: string;
    replayEnvelopeLabel: string;
  };
}

/**
 * Single configuration file for personalizing names, letters, songs, voice note,
 * and swapping dummy polaroid photos (/public/images/memories/memory-1.jpg .. memory-4.jpg).
 */
export const GIFT_CONFIG: GiftConfig = {
  recipientName: "Helena",
  senderName: "Papoi",
  senderShortName: "Forever yours",
  year: "2027",
  envelope: {
    heading: "For Helena, Happy New Year 2027",
    prompt: "Tap to open",
    whisper: "",
  },
  hub: {
    dedication: "Happy New Year 2027",
    title: "For you, Helena",
    subtitle:
      "Four small keepsakes I made to close 2026 and welcome 2027 with you. Open them one by one.",
    pinguGreeting: "Noot noot! Happy New Year 2027, Helena!",
    pinguQuotes: [
      "Noot noot! Happy New Year 2027, Helena!",
      "Pingu is here guarding your flowers today.",
      "Wishing you a 2027 full of laughter and warm hugs, Helena.",
    ],
  },
  letter: {
    greeting: "My dearest Jinji,",
    paragraphs: [
      "I want you to know how much you mean to me. Not just because you are my partner, but because you are the person who turns ordinary days into somewhere warm and safe to come home to.",
      "Thank you for walking with me through 2026, for every quiet laugh, every late-night talk, your patience, and the simple way you make my heart feel at ease just by being near.",
      "I know not every day in 2027 will be easy. Still, I want you to remember one thing: on the brightest mornings and on the heaviest days, I am still the same person choosing you every time.",
      "Happy New Year 2027, my love. May this year be gentle with your heart, and may we gather even more memories worth keeping together.",
    ],
    closing: "With all my love,",
    signature: "Papoi 💝",
  },
  flowers: {
    title: "Flowers for you",
    subtitle: "A bouquet that will never fade all through 2027.",
    notes: [
      "No matter how heavy my day gets, you always find a way to make me smile again.",
      "Every small moment we shared in 2026 is still my favorite memory.",
      "Just having you beside me makes everything feel quieter and lighter.",
      "You make me feel like the luckiest person in the world every time I look at you.",
      "Thank you for staying, understanding, and always choosing us.",
      "May all your quiet wishes in 2027 bloom as brightly as these flowers.",
    ],
  },
  mixtape: {
    dedication: "Our New Year 2027 Mixtape",
    title: "Songs for you",
    cassetteLabel: "Songs for 2027",
    sideLabel: "SIDE A · 2027",
    linerNoteLabel: "Liner note",
    linerNoteGreeting: "Hi Helena,",
    linerNoteParagraphs: [
      "Every time Lucky by Crying City comes on, it reminds me of how lucky I am to walk into another year with you by my side.",
      "Side A holds all our laughter from 2026. Side B is for every plan, quiet drive, and new song waiting for us across 2027. Press play whenever you miss me.",
    ],
    linerNoteClosing: "Happy New Year 2027,",
    finishButtonLabel: "Open 2027 Wishes",
  },
  scrapbook: {
    yearTitle: "2027",
    intro:
      "Four pages of keepsake memories bound into a little photo book. Turn the pages one by one.",
    stickyNote:
      "Cheers to creating more sweet memories together in 2027! Noot noot!",
    cameraCaption: "Memory snapshot from 2026 to 2027",
    ticketTitle: "Admit Two · New Year 2027",
    ticketMeta: "Helena & Me · Row A · Forever",
    pinguCaption: "Tap 3D Pingu",
    pages: [
      {
        id: "book-page-1",
        pageLabel: "Page 1 of 4",
        title: "Our favorite vinyl booth hug",
        dateLabel: "2026",
        story:
          "The opening spread of our 2027 journal. Pingu is keeping watch over our first page, right beside one of my favorite smiles we ever captured together.",
        handwrittenNote:
          "Cheers to creating more sweet memories together in 2027! Noot noot!",
        primaryPhotoIndex: 4,
        secondaryPhotoIndex: 5,
        locationLabel: "Retro booth memory",
      },
      {
        id: "book-page-2",
        pageLabel: "Page 2 of 4",
        title: "Late night talks & laughter",
        dateLabel: "2026",
        story:
          "We never needed crowded places or grand plans. Sitting close together, talking about the smallest things, and losing track of time has always been the best part of every week.",
        handwrittenNote:
          "Next to you, even the most ordinary evening feels like home.",
        primaryPhotoIndex: 5,
        secondaryPhotoIndex: 6,
        locationLabel: "Night strolls & movie dates",
      },
      {
        id: "book-page-3",
        pageLabel: "Page 3 of 4",
        title: "Always making me smile",
        dateLabel: "2026",
        story:
          "From goofy photobooth poses to cuddling our little Pingu plushies, you turn every ordinary hangout into a memory I want to keep forever.",
        handwrittenNote:
          "A little ticket for every new journey waiting for us in 2027.",
        primaryPhotoIndex: 7,
        secondaryPhotoIndex: 8,
        locationLabel: "Photobooth & Pingu",
      },
      {
        id: "book-page-4",
        pageLabel: "Page 4 of 4",
        title: "Welcoming 2027 together",
        dateLabel: "January 1, 2027",
        story:
          "I saved the final page with room for everything still ahead of us. May 2027 bring us softer mornings, bigger laughs, and plenty of new photos to tape right here.",
        handwrittenNote:
          "Happy New Year 2027, Helena. Let us write the next chapter together.",
        primaryPhotoIndex: 9,
        secondaryPhotoIndex: 10,
        locationLabel: "Chapter 2027",
      },
    ],
  },
  memories: [
    {
      id: "mem-1",
      src: assetPath("/images/memories/memory-1.jpg"),
      caption: "Retro booth warm smiles",
      dateLabel: "2026 · 01",
      placeholder: false,
    },
    {
      id: "mem-2",
      src: assetPath("/images/memories/memory-2.jpg"),
      caption: "My favorite quiet moment",
      dateLabel: "2026 · 02",
      placeholder: false,
    },
    {
      id: "mem-3",
      src: assetPath("/images/memories/memory-3.jpg"),
      caption: "Chasing fresh air together",
      dateLabel: "2026 · 03",
      placeholder: false,
    },
    {
      id: "mem-4",
      src: assetPath("/images/memories/memory-4.jpg"),
      caption: "Home is right beside you",
      dateLabel: "2026 · 04",
      placeholder: false,
    },
    {
      id: "mem-5",
      src: assetPath("/images/memories/memory-5.jpg"),
      caption: "Our favorite vinyl booth hug",
      dateLabel: "2026 · 05",
      placeholder: false,
    },
    {
      id: "mem-6",
      src: assetPath("/images/memories/memory-6.jpg"),
      caption: "Late night talks & laughter",
      dateLabel: "2026 · 06",
      placeholder: false,
    },
    {
      id: "mem-7",
      src: assetPath("/images/memories/memory-7.jpg"),
      caption: "Movie night grins",
      dateLabel: "2026 · 07",
      placeholder: false,
    },
    {
      id: "mem-8",
      src: assetPath("/images/memories/memory-8.jpg"),
      caption: "Always making me smile",
      dateLabel: "2026 · 08",
      placeholder: false,
    },
    {
      id: "mem-9",
      src: assetPath("/images/memories/memory-9.jpg"),
      caption: "Us & our little Pingu",
      dateLabel: "2026 · 09",
      placeholder: false,
    },
    {
      id: "mem-10",
      src: assetPath("/images/memories/memory-10.jpg"),
      caption: "Welcoming 2027 in your arms",
      dateLabel: "2027 · 01",
      placeholder: false,
    },
    {
      id: "mem-11",
      src: assetPath("/images/memories/memory-11.jpg"),
      caption: "Cozy afternoon corner",
      dateLabel: "2026 · 10",
      placeholder: false,
    },
    {
      id: "mem-12",
      src: assetPath("/images/memories/memory-12.jpg"),
      caption: "Wandering side by side",
      dateLabel: "2026 · 11",
      placeholder: false,
    },
    {
      id: "mem-13",
      src: assetPath("/images/memories/memory-13.jpg"),
      caption: "Your sweetest smile",
      dateLabel: "2026 · 12",
      placeholder: false,
    },
    {
      id: "mem-14",
      src: assetPath("/images/memories/memory-14.jpg"),
      caption: "Helena & penguin friends",
      dateLabel: "2026 · 13",
      placeholder: false,
    },
    {
      id: "mem-15",
      src: assetPath("/images/memories/memory-15.jpg"),
      caption: "Every quiet promise",
      dateLabel: "2026 · 14",
      placeholder: false,
    },
    {
      id: "mem-16",
      src: assetPath("/images/memories/memory-16.jpg"),
      caption: "Pingu night out",
      dateLabel: "2026 · 15",
      placeholder: false,
    },
    {
      id: "mem-17",
      src: assetPath("/images/memories/memory-17.jpg"),
      caption: "Close-up photobooth",
      dateLabel: "2026 · 16",
      placeholder: false,
    },
    {
      id: "mem-18",
      src: assetPath("/images/memories/memory-18.jpg"),
      caption: "Silly riverside adventure",
      dateLabel: "2026 · 17",
      placeholder: false,
    },
    {
      id: "mem-19",
      src: assetPath("/images/memories/memory-19.jpg"),
      caption: "Sweet evenings & warm lights",
      dateLabel: "2026 · 18",
      placeholder: false,
    },
    {
      id: "mem-20",
      src: assetPath("/images/memories/memory-20.jpg"),
      caption: "Golden hour embrace",
      dateLabel: "2026 · 19",
      placeholder: false,
    },
    {
      id: "mem-21",
      src: assetPath("/images/memories/memory-21.jpg"),
      caption: "Mirror snapshot",
      dateLabel: "2026 · 20",
      placeholder: false,
    },
    {
      id: "mem-22",
      src: assetPath("/images/memories/memory-22.jpg"),
      caption: "Sunny river trail",
      dateLabel: "2026 · 21",
      placeholder: false,
    },
    {
      id: "mem-23",
      src: assetPath("/images/memories/memory-23.jpg"),
      caption: "Warm wooden booth",
      dateLabel: "2026 · 22",
      placeholder: false,
    },
    {
      id: "mem-24",
      src: assetPath("/images/memories/memory-24.jpg"),
      caption: "Blue storefront hug",
      dateLabel: "2026 · 23",
      placeholder: false,
    },
    {
      id: "mem-25",
      src: assetPath("/images/memories/memory-25.jpg"),
      caption: "Playful pouts together",
      dateLabel: "2026 · 24",
      placeholder: false,
    },
    {
      id: "mem-26",
      src: assetPath("/images/memories/memory-26.jpg"),
      caption: "Ice cream date",
      dateLabel: "2026 · 25",
      placeholder: false,
    },
    {
      id: "mem-27",
      src: assetPath("/images/memories/memory-27.jpg"),
      caption: "Warm hug at home",
      dateLabel: "2026 · 26",
      placeholder: false,
    },
    {
      id: "mem-28",
      src: assetPath("/images/memories/memory-28.jpg"),
      caption: "Our little cafe corner",
      dateLabel: "2026 · 27",
      placeholder: false,
    },
    {
      id: "mem-29",
      src: assetPath("/images/memories/memory-29.jpg"),
      caption: "Road trip giggles",
      dateLabel: "2026 · 28",
      placeholder: false,
    },
    {
      id: "mem-30",
      src: assetPath("/images/memories/memory-30.jpg"),
      caption: "Peace & happy 2027",
      dateLabel: "2027 · 01",
      placeholder: false,
    },
  ],
  tracks: [
    {
      id: "lucky-crying-city",
      number: "01",
      title: "Lucky",
      artist: "Crying City",
      duration: "04:04",
      youtubeId: "Vk0xo0rvnzs",
      accentNote: "How lucky I am to have you in my life",
    },
    {
      id: "always",
      number: "02",
      title: "Always",
      artist: "Daniel Caesar",
      duration: "03:45",
      youtubeId: "p1cEvNn88jM",
      accentNote: "A quiet promise to stay right beside you through 2027",
    },
    {
      id: "perfect",
      number: "03",
      title: "Perfect",
      artist: "Ed Sheeran",
      duration: "04:23",
      youtubeId: "2Vv-BfVoq4g",
      accentNote: "A slow song for welcoming New Year's Eve together",
    },
  ],
  keepsake: {
    pillLabel: "There's more here",
    miniLetterTitle: "A letter for you",
    miniLetterBody:
      "A small soundtrack for moments worth keeping forever, from 2026 into 2027 with you.",
    miniLetterFrom: "For Helena",
    voiceNoteTitle: "A note for you",
    voiceNoteSubtitle: "tap to listen",
    voiceNoteAudioSrc: null,
    voiceNoteDurationSec: 18,
    bouquetTitle: "Your bouquet",
    bouquetSubtitle: "FROM ME TO YOU",
    bouquetCaption: "A bouquet that will never fade all through 2027.",
  },
  closing: {
    yearBadge: "Happy New Year 2027",
    headline: "May this year always be gentle with you, Helena.",
    message:
      "Whatever waits on the fresh pages of 2027, I want to remain the first person celebrating your joy and the calmest hand holding yours whenever a day feels heavy.",
    wishes: [
      "More quiet mornings and laughter for no reason at all",
      "More little trips we will smile about years from now",
      "More reasons to feel grateful that we still have each other",
    ],
    backToHubLabel: "Back to Gifts",
    replayEnvelopeLabel: "Open Envelope Again",
  },
};
