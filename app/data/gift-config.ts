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

export interface TopSongPick {
  id: string;
  number: string;
  title: string;
  artist: string;
  note: string;
}

export interface GiftConfig {
  recipientName: string;
  nickname: string;
  affectionateName: string;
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
  helenaTopSongs: TopSongPick[];
  papoiTopSongs: TopSongPick[];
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
  nickname: "Jinji",
  affectionateName: "My Jinji",
  senderName: "Papoi",
  senderShortName: "Always yours, Papoi",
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
      "Before 2026 ends, I want you to hear this plainly: you are my favorite place to come home to. Not because life is always easy, but because every ordinary day feels softer the second you walk into it.",
      "Thank you for every photo we laughed through this year, every midnight talk when we should have been asleep, and the patient way you hold my hand when my mind is loud.",
      "I do not know everything 2027 will bring us. I only know who I want beside me for all of it—on the slow mornings, the crowded nights, and the quiet days in between.",
      "Happy New Year 2027, my Jinji. I hope this year is gentle with your heart, and I hope you always feel how deeply you are loved.",
    ],
    closing: "Always yours,",
    signature: "Papoi 💝",
  },
  flowers: {
    title: "Flowers for My Jinji",
    subtitle: "Six quiet wishes I tied up for your 2027.",
    notes: [
      "Whenever a day feels heavy, I hope my arms still feel like the easiest place to rest.",
      "Every small moment we shared in 2026 is still the part of my year I hold closest.",
      "Just sitting next to you makes the whole room feel calmer.",
      "Every time you look up and smile, I still cannot believe how lucky I got.",
      "Thank you for staying patient with me and choosing us on the quiet days too.",
      "May 2027 give you back every bit of warmth you give to me.",
    ],
  },
  mixtape: {
    dedication: "Our New Year 2027 Mixtape",
    title: "Songs for My Jinji",
    cassetteLabel: "For My Jinji · 2027",
    sideLabel: "SIDE A · JINJI'S TOP 3",
    linerNoteLabel: "Liner note",
    linerNoteGreeting: "My dearest Jinji,",
    linerNoteParagraphs: [
      "Every time Lucky by Crying City plays, I think of your laugh and how glad I am that you are mine, Jinji.",
      "Side A holds your top three songs for us. Side B holds the three songs I picked just for you. Press play whenever we are apart.",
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
      src: assetPath("/images/scraptbook/1.jpeg"),
      caption: "Retro booth warm smiles",
      dateLabel: "2026 · 01",
      placeholder: false,
    },
    {
      id: "mem-2",
      src: assetPath("/images/scraptbook/2.jpeg"),
      caption: "My favorite quiet moment",
      dateLabel: "2026 · 02",
      placeholder: false,
    },
    {
      id: "mem-3",
      src: assetPath("/images/scraptbook/3.jpeg"),
      caption: "Chasing fresh air together",
      dateLabel: "2026 · 03",
      placeholder: false,
    },
    {
      id: "mem-4",
      src: assetPath("/images/scraptbook/4.jpeg"),
      caption: "Home is right beside you",
      dateLabel: "2026 · 04",
      placeholder: false,
    },
    {
      id: "mem-5",
      src: assetPath("/images/scraptbook/5.jpeg"),
      caption: "Our favorite vinyl booth hug",
      dateLabel: "2026 · 05",
      placeholder: false,
    },
    {
      id: "mem-6",
      src: assetPath("/images/scraptbook/6.jpeg"),
      caption: "Late night talks & laughter",
      dateLabel: "2026 · 06",
      placeholder: false,
    },
    {
      id: "mem-7",
      src: assetPath("/images/scraptbook/7.jpeg"),
      caption: "Movie night grins",
      dateLabel: "2026 · 07",
      placeholder: false,
    },
    {
      id: "mem-8",
      src: assetPath("/images/scraptbook/8.jpeg"),
      caption: "Always making me smile",
      dateLabel: "2026 · 08",
      placeholder: false,
    },
    {
      id: "mem-9",
      src: assetPath("/images/scraptbook/9.jpeg"),
      caption: "Us & our little Pingu",
      dateLabel: "2026 · 09",
      placeholder: false,
    },
    {
      id: "mem-10",
      src: assetPath("/images/scraptbook/10.jpeg"),
      caption: "Welcoming 2027 in your arms",
      dateLabel: "2027 · 01",
      placeholder: false,
    },
    {
      id: "mem-11",
      src: assetPath("/images/scraptbook/11.jpeg"),
      caption: "Cozy afternoon corner",
      dateLabel: "2026 · 10",
      placeholder: false,
    },
    {
      id: "mem-12",
      src: assetPath("/images/scraptbook/12.jpeg"),
      caption: "Wandering side by side",
      dateLabel: "2026 · 11",
      placeholder: false,
    },
    {
      id: "mem-13",
      src: assetPath("/images/scraptbook/13.jpeg"),
      caption: "Your sweetest smile",
      dateLabel: "2026 · 12",
      placeholder: false,
    },
    {
      id: "mem-14",
      src: assetPath("/images/scraptbook/14.jpeg"),
      caption: "Helena & penguin friends",
      dateLabel: "2026 · 13",
      placeholder: false,
    },
    {
      id: "mem-15",
      src: assetPath("/images/scraptbook/15.jpeg"),
      caption: "Every quiet promise",
      dateLabel: "2026 · 14",
      placeholder: false,
    },
    {
      id: "mem-16",
      src: assetPath("/images/scraptbook/16.jpeg"),
      caption: "Pingu night out",
      dateLabel: "2026 · 15",
      placeholder: false,
    },
    {
      id: "mem-17",
      src: assetPath("/images/scraptbook/17.jpeg"),
      caption: "Close-up photobooth",
      dateLabel: "2026 · 16",
      placeholder: false,
    },
    {
      id: "mem-18",
      src: assetPath("/images/scraptbook/18.jpeg"),
      caption: "Silly riverside adventure",
      dateLabel: "2026 · 17",
      placeholder: false,
    },
    {
      id: "mem-19",
      src: assetPath("/images/scraptbook/19.jpeg"),
      caption: "Sweet evenings & warm lights",
      dateLabel: "2026 · 18",
      placeholder: false,
    },
    {
      id: "mem-20",
      src: assetPath("/images/scraptbook/20.jpeg"),
      caption: "Golden hour embrace",
      dateLabel: "2026 · 19",
      placeholder: false,
    },
    {
      id: "mem-21",
      src: assetPath("/images/scraptbook/21.jpeg"),
      caption: "Mirror snapshot",
      dateLabel: "2026 · 20",
      placeholder: false,
    },
    {
      id: "mem-22",
      src: assetPath("/images/scraptbook/22.jpeg"),
      caption: "Sunny river trail",
      dateLabel: "2026 · 21",
      placeholder: false,
    },
    {
      id: "mem-23",
      src: assetPath("/images/scraptbook/23.jpeg"),
      caption: "Warm wooden booth",
      dateLabel: "2026 · 22",
      placeholder: false,
    },
    {
      id: "mem-24",
      src: assetPath("/images/scraptbook/24.jpeg"),
      caption: "Blue storefront hug",
      dateLabel: "2026 · 23",
      placeholder: false,
    },
    {
      id: "mem-25",
      src: assetPath("/images/scraptbook/25.jpeg"),
      caption: "Playful pouts together",
      dateLabel: "2026 · 24",
      placeholder: false,
    },
    {
      id: "mem-26",
      src: assetPath("/images/scraptbook/26.jpeg"),
      caption: "Ice cream date",
      dateLabel: "2026 · 25",
      placeholder: false,
    },
    {
      id: "mem-27",
      src: assetPath("/images/scraptbook/27.jpeg"),
      caption: "Warm hug at home",
      dateLabel: "2026 · 26",
      placeholder: false,
    },
    {
      id: "mem-28",
      src: assetPath("/images/scraptbook/28.jpeg"),
      caption: "Our little cafe corner",
      dateLabel: "2026 · 27",
      placeholder: false,
    },
    {
      id: "mem-29",
      src: assetPath("/images/scraptbook/29.jpeg"),
      caption: "Road trip giggles",
      dateLabel: "2026 · 28",
      placeholder: false,
    },
    {
      id: "mem-30",
      src: assetPath("/images/scraptbook/30.jpeg"),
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
      accentNote: "Because having you beside me still feels unreal",
    },
    {
      id: "always",
      number: "02",
      title: "Always",
      artist: "Daniel Caesar",
      duration: "03:45",
      youtubeId: "p1cEvNn88jM",
      accentNote: "My quiet promise for 2027 and every year after",
    },
    {
      id: "perfect",
      number: "03",
      title: "Perfect",
      artist: "Ed Sheeran",
      duration: "04:23",
      youtubeId: "2Vv-BfVoq4g",
      accentNote: "For slow nights and welcoming midnight in your arms",
    },
  ],
  helenaTopSongs: [
    {
      id: "helena-lucky",
      number: "01",
      title: "Lucky",
      artist: "Crying City",
      note: "The song that sounds just like falling for you all over again.",
    },
    {
      id: "helena-so-high-school",
      number: "02",
      title: "So High School",
      artist: "Taylor Swift",
      note: "That giddy, breathless feeling every time you smile at me.",
    },
    {
      id: "helena-training-wheels",
      number: "03",
      title: "Training Wheels",
      artist: "Melanie Martinez",
      note: "Soft, close, and wanting to stay right beside you with no holding back.",
    },
  ],
  papoiTopSongs: [
    {
      id: "papoi-shes-kinda-hot",
      number: "04",
      title: "She's Kinda Hot",
      artist: "5 Seconds of Summer",
      note: "Because you still turn my head every single time you walk in.",
    },
    {
      id: "papoi-only-angel",
      number: "05",
      title: "Only Angel",
      artist: "Harry Styles",
      note: "Sweet and a little irresistible—just how you stole my heart, Jinji.",
    },
    {
      id: "papoi-vibes",
      number: "06",
      title: "Vibes",
      artist: "Chase Atlantic",
      note: "For late-night drives when it feels like the whole city is just ours.",
    },
  ],
  keepsake: {
    pillLabel: "Little keepsakes",
    miniLetterTitle: "A small note for My Jinji",
    miniLetterBody:
      "Keep this open whenever you miss me. I am still right here, choosing you into 2027.",
    miniLetterFrom: "From Papoi, for njiii 🩶",
    voiceNoteTitle: "Our little melody",
    voiceNoteSubtitle: "Press play to listen",
    voiceNoteAudioSrc: null,
    voiceNoteDurationSec: 18,
    bouquetTitle: "Flowers for My Jinji",
    bouquetSubtitle: "FOR MY JINJI · 2027",
    bouquetCaption: "Fresh for you today, and still blooming all through 2027.",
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
