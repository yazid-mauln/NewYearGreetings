export interface MixtapeTrack {
  id: string;
  number: string;
  title: string;
  artist: string;
  duration: string;
  youtubeId: string;
  /** Direct studio audio stream (plays seamlessly when YouTube blocks embedding via Error 150) */
  audioUrl: string;
  playbackMode: "youtube" | "audio";
  sideLabel: string;
  note: string;
}

export interface GiftConfig {
  recipientName: string;
  nickname: string;
  affectionateName: string;
  senderName: string;
  senderRealName: string;
  senderShortName: string;
  year: string;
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
  };
  tracks: MixtapeTrack[];
  helenaTopSongs: MixtapeTrack[];
  papoiTopSongs: MixtapeTrack[];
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
}

const HELENA_TOP_SONGS: MixtapeTrack[] = [
  {
    id: "helena-lucky",
    number: "01",
    title: "Lucky",
    artist: "Crying City",
    duration: "04:05",
    youtubeId: "Vk0xo0rvnzs",
    audioUrl:
      "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview126/v4/dc/9c/36/dc9c364e-1cf8-89e5-6c9d-8401fb082222/mzaf_15281149740923825154.plus.aac.p.m4a",
    playbackMode: "youtube",
    sideLabel: "SIDE A · JINJI'S TOP 3",
    note: "The song that sounds just like falling for you all over again.",
  },
  {
    id: "helena-so-high-school",
    number: "02",
    title: "So High School",
    artist: "Taylor Swift",
    duration: "03:54",
    youtubeId: "w-FkV0EM_CU",
    audioUrl:
      "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/a9/e6/52/a9e65213-adce-eb0e-6d14-bf3af1da455d/mzaf_2274513825472775344.plus.aac.p.m4a",
    playbackMode: "audio",
    sideLabel: "SIDE A · JINJI'S TOP 3",
    note: "That giddy, breathless feeling every time you smile at me.",
  },
  {
    id: "helena-training-wheels",
    number: "03",
    title: "Training Wheels",
    artist: "Melanie Martinez",
    duration: "03:26",
    youtubeId: "17lKhyL4qUI",
    audioUrl:
      "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/d3/1b/b3/d31bb3fa-eddc-a9e7-81ae-4a0f73001372/mzaf_12939942094475751178.plus.aac.p.m4a",
    playbackMode: "audio",
    sideLabel: "SIDE A · JINJI'S TOP 3",
    note: "Soft, close, and wanting to stay right beside you with no holding back.",
  },
];

const PAPOI_TOP_SONGS: MixtapeTrack[] = [
  {
    id: "papoi-shes-kinda-hot",
    number: "04",
    title: "She's Kinda Hot",
    artist: "5 Seconds of Summer",
    duration: "03:40",
    youtubeId: "NTxtioXVZQE",
    audioUrl:
      "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/cd/91/14/cd911443-6d4d-5a0e-6eb2-14f2ad76304c/mzaf_11105911017041482003.plus.aac.p.m4a",
    playbackMode: "audio",
    sideLabel: "SIDE B · FOR MY JINJI",
    note: "Because you still turn my head every single time you walk in.",
  },
  {
    id: "papoi-only-angel",
    number: "05",
    title: "Only Angel",
    artist: "Harry Styles",
    duration: "04:52",
    youtubeId: "QbShJru2WFc",
    audioUrl:
      "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/23/8b/e0/238be042-92ae-fc80-93bb-2f4b18523f3a/mzaf_14737965379104639207.plus.aac.p.m4a",
    playbackMode: "audio",
    sideLabel: "SIDE B · FOR MY JINJI",
    note: "Sweet and a little irresistible—just how you stole my heart, Jinji.",
  },
  {
    id: "papoi-vibes",
    number: "06",
    title: "Vibes",
    artist: "Chase Atlantic",
    duration: "03:36",
    youtubeId: "JdQJvyOxJJI",
    audioUrl:
      "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/cf/e7/42/cfe74281-397a-2b96-b84f-53cc57eb0115/mzaf_2263768851273713403.plus.aac.p.m4a",
    playbackMode: "youtube",
    sideLabel: "SIDE B · FOR MY JINJI",
    note: "For late-night drives when it feels like the whole city is just ours.",
  },
];

/**
 * Single configuration file for personalizing names, letters, bouquet wishes,
 * songs, and keepsake drawer notes for Helena (My Jinji).
 */
export const GIFT_CONFIG: GiftConfig = {
  recipientName: "Helena",
  nickname: "Jinji",
  affectionateName: "My Jinji",
  senderName: "Papoi",
  senderRealName: "Yazid",
  senderShortName: "Always yours, Papoi",
  year: "2027",
  letter: {
    greeting: "My dearest Helena,",
    paragraphs: [
      "Before 2026 ends, I want you to hear this plainly: you are my favorite place to come home to. Not because life is always easy, but because every ordinary day feels softer the second you walk into it.",
      "Thank you for every photo we laughed through this year, every midnight talk when we should have been asleep, and the patient way you hold my hand when my mind is loud.",
      "I do not know everything 2027 will bring us. I only know who I want beside me for all of it—on the slow mornings, the crowded nights, and the quiet days in between.",
      "Happy New Year 2027, Helena. I hope this year is gentle with your heart, and I hope you always feel how deeply you are loved.",
    ],
    closing: "Always yours,",
    signature: "Yazid 💝",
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
  },
  tracks: [...HELENA_TOP_SONGS, ...PAPOI_TOP_SONGS],
  helenaTopSongs: HELENA_TOP_SONGS,
  papoiTopSongs: PAPOI_TOP_SONGS,
  keepsake: {
    pillLabel: "Little keepsakes",
    miniLetterTitle: "A small note for My Jinji",
    miniLetterBody:
      "Keep this open whenever you miss me. I am still right here, choosing you into 2027.",
    miniLetterFrom: "From Papoi, Nji",
    voiceNoteTitle: "Our little melody",
    voiceNoteSubtitle: "Press play to listen",
    voiceNoteAudioSrc: null,
    voiceNoteDurationSec: 18,
    bouquetTitle: "Flowers for My Jinji",
    bouquetSubtitle: "FOR MY JINJI · 2027",
    bouquetCaption: "Fresh for you today, and still blooming all through 2027.",
  },
};
