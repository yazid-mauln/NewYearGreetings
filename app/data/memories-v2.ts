import { assetPath } from "../lib/asset-path";

export type MemoryCategory =
  | "together"
  | "dates"
  | "photobooth"
  | "outdoors"
  | "smiles";

export interface ArchivePhoto {
  id: string;
  filename: string;
  src: string;
  width: number;
  height: number;
  caption: string;
  moment: string;
  category: MemoryCategory;
  featured?: boolean;
}

export interface CourtyardPair {
  id: string;
  label: string;
  leftPhotoId: string;
  rightPhotoId: string;
  note: string;
}

export interface DiptychChapter {
  id: string;
  title: string;
  label: string;
  period: string;
  story: string;
  leftPhotoId: string;
  rightPhotoId: string;
  leftNote: string;
  rightNote: string;
}

function waPhoto(
  index: number,
  filename: string,
  width: number,
  height: number,
  caption: string,
  moment: string,
  category: MemoryCategory,
  featured = false
): ArchivePhoto {
  return {
    id: `wa-${index}`,
    filename,
    src: assetPath(`/images/scraptbook/${encodeURIComponent(filename)}`),
    width,
    height,
    caption,
    moment,
    category,
    featured,
  };
}

/**
 * 60 curated archive photo entries referencing their single canonical numbered files in public/images/scraptbook/.
 */
export const ARCHIVE_PHOTOS_V2: ArchivePhoto[] = [
  waPhoto(1, "66.jpeg", 1280, 960, "Mirror check before heading out", "Evening stroll", "together", true),
  waPhoto(2, "59.jpeg", 1600, 1200, "Fresh air by the rocky river", "River trail", "outdoors", true),
  waPhoto(3, "67.jpeg", 960, 1280, "Silly pouts under the red roof", "Afternoon wander", "together"),
  waPhoto(4, "65.jpeg", 1200, 1600, "Warm lantern glow and shared desserts", "Cafe dinner", "dates", true),
  waPhoto(5, "69.jpeg", 1280, 960, "Sunlit river selfie side by side", "River trail", "outdoors", true),
  waPhoto(6, "70.jpeg", 1280, 960, "Red cinema seats before the trailers", "Movie date", "dates", true),
  waPhoto(7, "68.jpeg", 1280, 960, "Goofy faces by the waterfall stream", "River trail", "outdoors"),
  waPhoto(8, "72.jpeg", 1280, 960, "String lights on a quiet night walk", "Night out", "smiles"),
  waPhoto(9, "73.jpeg", 1280, 960, "Waiting for late-night comfort food", "Dinner date", "dates"),
  waPhoto(10, "71.jpeg", 960, 1280, "Helena surrounded by penguin friends", "Pingu corner", "smiles", true),
  waPhoto(11, "52.jpeg", 1600, 1200, "Resting your chin across the table", "Late dinner", "smiles"),
  waPhoto(12, "74.jpeg", 1280, 960, "Two hands framing your favorite grin", "Late dinner", "smiles"),
  waPhoto(13, "53.jpeg", 1600, 1200, "Soft smile at our little cafe table", "Cafe corner", "smiles"),
  waPhoto(14, "76.jpeg", 854, 1280, "Cheek-to-cheek in the dot booth", "Photobooth", "photobooth", true),
  waPhoto(15, "77.jpeg", 854, 1280, "Peace signs and loud laughter", "Photobooth", "photobooth", true),
  waPhoto(16, "75.jpeg", 960, 1280, "Quiet evening portrait across from me", "Night out", "smiles"),
  waPhoto(17, "79.jpeg", 1600, 1066, "Polka-dot curtain solo pose", "Photobooth", "photobooth"),
  waPhoto(18, "80.jpeg", 1600, 1066, "Sweetest grin against the polka dots", "Photobooth", "smiles"),
  waPhoto(19, "78.jpeg", 960, 1280, "Warm soup and wide-eyed happiness", "Food date", "dates"),
  waPhoto(20, "46.jpeg", 800, 600, "Arms wrapped tight at home", "Cozy evening", "together", true),
  waPhoto(21, "45.jpeg", 800, 600, "Gentle hand on your head", "Cozy evening", "together"),
  waPhoto(22, "44.jpeg", 800, 600, "Quiet giggles on the webcam", "Cozy evening", "together"),
  waPhoto(23, "43.jpeg", 800, 600, "A soft kiss on your cheek", "Cozy evening", "together", true),
  waPhoto(24, "42.jpeg", 1200, 1600, "Sitting close at our favorite corner", "Cafe corner", "dates", true),
  waPhoto(25, "81.jpeg", 800, 600, "Home feels like sitting beside you", "Cozy evening", "together"),
  waPhoto(26, "83.jpeg", 720, 1280, "Evening hug by the blue storefront", "Night stroll", "together", true),
  waPhoto(27, "82.jpeg", 960, 1280, "Walking slowly with nowhere to rush", "Afternoon date", "dates"),
  waPhoto(28, "38.jpeg", 1600, 1067, "Standing close inside the vinyl booth", "Retro booth", "photobooth", true),
  waPhoto(29, "37.jpeg", 1600, 1067, "On-air glow and matching brown tones", "Retro booth", "photobooth"),
  waPhoto(30, "84.jpeg", 960, 1280, "Ice cream stop on a warm afternoon", "Sweet date", "dates"),
  waPhoto(31, "41.jpeg", 1600, 1067, "Hugging from behind by the records", "Retro booth", "photobooth", true),
  waPhoto(32, "39.jpeg", 1600, 1067, "Lifting you up in the vinyl booth", "Retro booth", "photobooth", true),
  waPhoto(33, "86.jpeg", 720, 1280, "Evening reflection outside the shop", "Night stroll", "together"),
  waPhoto(34, "87.jpeg", 720, 1280, "Close beside you in city dusk", "Night stroll", "together"),
  waPhoto(35, "85.jpeg", 720, 1280, "Blue awning frame after dinner", "Night stroll", "together"),
  waPhoto(36, "88.jpeg", 960, 1280, "Warm light across a quiet afternoon", "Weekend outing", "dates"),
  waPhoto(37, "89.jpeg", 960, 1280, "Keeping another candid frame of us", "Weekend outing", "together"),
  waPhoto(38, "40.jpeg", 1600, 1200, "Road trip giggles in the passenger seat", "On the road", "outdoors"),
  waPhoto(39, "91.jpeg", 1280, 960, "Sunlit afternoon drive together", "On the road", "outdoors"),
  waPhoto(40, "90.jpeg", 1280, 960, "Laughter between every turn", "On the road", "outdoors"),
  waPhoto(41, "93.jpeg", 1170, 1170, "Close-up under the woven bamboo roof", "Gazebo rest", "together", true),
  waPhoto(42, "94.jpeg", 854, 1280, "Looking up with your hand by my cheek", "Campus afternoon", "together", true),
  waPhoto(43, "92.jpeg", 1170, 1170, "Quiet pause side by side", "Gazebo rest", "together"),
  waPhoto(44, "95.jpeg", 854, 1280, "Mirror snapshot on a weekend market trip", "Market stroll", "dates", true),
  waPhoto(45, "97.jpeg", 960, 1280, "Late-night car ride wave", "Night drive", "smiles"),
  waPhoto(46, "98.jpeg", 960, 1280, "City lights past the window", "Night drive", "dates"),
  waPhoto(47, "96.jpeg", 1170, 1170, "Framed together in warm afternoon light", "Gazebo rest", "together"),
  waPhoto(48, "100.jpeg", 960, 1280, "Unplanned snapshot worth keeping", "Afternoon stroll", "smiles"),
  waPhoto(49, "101.jpeg", 854, 1280, "Golden wooden hallway peace sign", "Vinyl hallway", "photobooth", true),
  waPhoto(50, "99.jpeg", 960, 1280, "Soft smile before heading home", "Evening date", "dates"),
  waPhoto(51, "103.jpeg", 960, 1280, "Another favorite ordinary day", "Weekend date", "dates"),
  waPhoto(52, "102.jpeg", 854, 1280, "Forehead kiss under amber slats", "Vinyl hallway", "photobooth", true),
  waPhoto(53, "104.jpeg", 960, 1280, "Holding onto a slow afternoon", "Weekend date", "together"),
  waPhoto(54, "105.jpeg", 960, 1280, "Warm colors and easy company", "Cafe stop", "dates"),
  waPhoto(55, "20.jpeg", 1200, 1600, "Caught smiling at the exact right moment", "Weekend date", "smiles"),
  waPhoto(56, "107.jpeg", 1280, 960, "Outdoors with fresh wind and laughs", "Day trip", "outdoors"),
  waPhoto(57, "106.jpeg", 1280, 960, "Wide sky and your hand in mine", "Day trip", "outdoors"),
  waPhoto(58, "109.jpeg", 960, 1280, "One more snapshot before sunset", "Evening light", "together"),
  waPhoto(59, "7.jpeg", 1067, 1600, "Crimson curtain film strip together", "Film booth", "photobooth", true),
  waPhoto(60, "108.jpeg", 1280, 854, "Final frame from our retro booth roll", "Retro booth", "photobooth", true),
];

export const PHOTO_BY_ID: Record<string, ArchivePhoto> = Object.fromEntries(
  ARCHIVE_PHOTOS_V2.map((photo) => [photo.id, photo])
);

/**
 * Curated twin inward-facing pairs for the opening Courtyard hero.
 * Clicking either frame cycles gently through these four matched scenes.
 */
export const COURTYARD_PAIRS: CourtyardPair[] = [
  {
    id: "candlelit",
    label: "Lantern dinner & amber kiss",
    leftPhotoId: "wa-4",
    rightPhotoId: "wa-52",
    note: "Candlelit desserts and a forehead kiss under warm wooden light.",
  },
  {
    id: "booth",
    label: "Vinyl booth & crimson strip",
    leftPhotoId: "wa-31",
    rightPhotoId: "wa-59",
    note: "Matching brown tones in the vinyl booth and our red-curtain film roll.",
  },
  {
    id: "evening",
    label: "Cafe corner & blue awning",
    leftPhotoId: "wa-24",
    rightPhotoId: "wa-26",
    note: "Quiet corner talks followed by slow walks after dinner.",
  },
  {
    id: "playful",
    label: "Dot photobooth pair",
    leftPhotoId: "wa-14",
    rightPhotoId: "wa-15",
    note: "Cheek-to-cheek pouts and loud laughter inside the photobooth.",
  },
];

/**
 * Registered matched pair for Section 4's scroll-driven slide transition.
 * Both shots were taken in the exact same retro wooden vinyl booth.
 */
export const SLIDE_PAIR_V2 = {
  topSrc: assetPath("/images/scraptbook/41.jpeg"),
  topAlt: "Helena hugging Papoi from behind inside the retro vinyl booth",
  baseSrc: assetPath("/images/scraptbook/39.jpeg"),
  baseAlt: "Papoi carrying Helena in his arms inside the same retro vinyl booth",
  ratio: 1600 / 1067,
};

/**
 * Four matched diptych stories for Section 5.
 */
export const DIPTYCH_CHAPTERS: DiptychChapter[] = [
  {
    id: "amber-hallway",
    title: "Under the amber ceiling",
    label: "Vinyl hallway",
    period: "Autumn 2026",
    story:
      "Warm slats of light overhead, shelves of old records on both sides, and two frames taken seconds apart—first a bright peace sign, then a quiet forehead kiss when you thought the camera had paused.",
    leftPhotoId: "wa-49",
    rightPhotoId: "wa-52",
    leftNote: "Frame one: smiling for the lens",
    rightNote: "Frame two: forehead kiss between songs",
  },
  {
    id: "cozy-home",
    title: "Ordinary evenings at home",
    label: "At home",
    period: "2026",
    story:
      "We never needed a grand plan or a crowded room. Sitting close in soft indoor light, laughing at small things, and resting your cheek beside mine turned ordinary nights into the ones I replay most.",
    leftPhotoId: "wa-20",
    rightPhotoId: "wa-23",
    leftNote: "Wrapped in a warm hug",
    rightNote: "A quick kiss caught on camera",
  },
  {
    id: "river-cinema",
    title: "From river rocks to red velvet seats",
    label: "Out & about",
    period: "2026",
    story:
      "Whether we were chasing cool mountain air beside flowing water or sinking into red movie seats with cold hands, every outing felt lighter simply because we went together.",
    leftPhotoId: "wa-5",
    rightPhotoId: "wa-6",
    leftNote: "Sunlit river afternoon",
    rightNote: "Red cinema seats before the lights dim",
  },
  {
    id: "photobooth-roll",
    title: "Ten seconds between shutter clicks",
    label: "Photobooth",
    period: "Late 2026",
    story:
      "Three-second countdowns never left time to overthink—just goofy poses, close shoulders, and the kind of unguarded smiles I want to keep collecting all through 2027.",
    leftPhotoId: "wa-14",
    rightPhotoId: "wa-59",
    leftNote: "Cheek-to-cheek in the studio booth",
    rightNote: "Six frames behind the crimson curtain",
  },
];

export const DECK_PHOTO_IDS: string[] = [
  "wa-23",
  "wa-4",
  "wa-52",
  "wa-32",
  "wa-59",
  "wa-42",
  "wa-5",
  "wa-6",
  "wa-20",
  "wa-26",
  "wa-41",
  "wa-14",
  "wa-24",
  "wa-28",
  "wa-49",
  "wa-44",
];

export const CATEGORY_LABELS: { id: "all" | MemoryCategory | "favorites"; label: string }[] = [
  { id: "all", label: "All 60" },
  { id: "together", label: "Together" },
  { id: "dates", label: "Dates & Cafes" },
  { id: "photobooth", label: "Photobooth" },
  { id: "outdoors", label: "Adventures" },
  { id: "smiles", label: "Your Smiles" },
  { id: "favorites", label: "Favorites" },
];

function sbPhoto(index: number, width: number, height: number): ArchivePhoto {
  const filename = `${index}.jpeg`;
  return {
    id: `sb-${index}`,
    filename,
    src: assetPath(`/images/scraptbook/${filename}`),
    width,
    height,
    caption: "",
    moment: "Our 2026–2027 memories",
    category: "together",
  };
}

/**
 * Complete 109-photo numbered scrapbook sequence from public/images/scraptbook/1.jpeg .. 109.jpeg.
 * Exact natural width & height are preserved for every print so zero faces or edges are cropped.
 */
export const SCRAPBOOK_PHOTOS: ArchivePhoto[] = [
  sbPhoto(1, 1200, 1600),
  sbPhoto(2, 1600, 1067),
  sbPhoto(3, 1600, 1067),
  sbPhoto(4, 1600, 1200),
  sbPhoto(5, 1600, 1200),
  sbPhoto(6, 1067, 1600),
  sbPhoto(7, 1067, 1600),
  sbPhoto(8, 1200, 1600),
  sbPhoto(9, 983, 739),
  sbPhoto(10, 1200, 1600),
  sbPhoto(11, 1200, 1600),
  sbPhoto(12, 1600, 1200),
  sbPhoto(13, 1200, 1600),
  sbPhoto(14, 1600, 1200),
  sbPhoto(15, 739, 993),
  sbPhoto(16, 1200, 1600),
  sbPhoto(17, 1008, 899),
  sbPhoto(18, 1200, 1600),
  sbPhoto(19, 1200, 1600),
  sbPhoto(20, 1200, 1600),
  sbPhoto(21, 1200, 1600),
  sbPhoto(22, 1600, 1200),
  sbPhoto(23, 1600, 1067),
  sbPhoto(24, 1200, 1600),
  sbPhoto(25, 1200, 1600),
  sbPhoto(26, 1067, 1600),
  sbPhoto(27, 1200, 1600),
  sbPhoto(28, 1200, 1600),
  sbPhoto(29, 1200, 1600),
  sbPhoto(30, 1170, 1170),
  sbPhoto(31, 1200, 1600),
  sbPhoto(32, 1200, 1600),
  sbPhoto(33, 1200, 1600),
  sbPhoto(34, 1080, 810),
  sbPhoto(35, 1600, 1200),
  sbPhoto(36, 1200, 1600),
  sbPhoto(37, 1600, 1067),
  sbPhoto(38, 1600, 1067),
  sbPhoto(39, 1600, 1067),
  sbPhoto(40, 1600, 1200),
  sbPhoto(41, 1600, 1067),
  sbPhoto(42, 1200, 1600),
  sbPhoto(43, 800, 600),
  sbPhoto(44, 800, 600),
  sbPhoto(45, 800, 600),
  sbPhoto(46, 800, 600),
  sbPhoto(47, 800, 600),
  sbPhoto(48, 800, 600),
  sbPhoto(49, 1600, 900),
  sbPhoto(50, 1200, 1600),
  sbPhoto(51, 1200, 1600),
  sbPhoto(52, 1600, 1200),
  sbPhoto(53, 1600, 1200),
  sbPhoto(54, 1600, 1200),
  sbPhoto(55, 1600, 1200),
  sbPhoto(56, 1600, 1200),
  sbPhoto(57, 1600, 1200),
  sbPhoto(58, 1600, 1200),
  sbPhoto(59, 1600, 1200),
  sbPhoto(60, 1600, 1200),
  sbPhoto(61, 1600, 1200),
  sbPhoto(62, 1200, 1600),
  sbPhoto(63, 1600, 1200),
  sbPhoto(64, 1200, 1600),
  sbPhoto(65, 1200, 1600),
  sbPhoto(66, 1280, 960),
  sbPhoto(67, 960, 1280),
  sbPhoto(68, 1280, 960),
  sbPhoto(69, 1280, 960),
  sbPhoto(70, 1280, 960),
  sbPhoto(71, 960, 1280),
  sbPhoto(72, 1280, 960),
  sbPhoto(73, 1280, 960),
  sbPhoto(74, 1280, 960),
  sbPhoto(75, 960, 1280),
  sbPhoto(76, 854, 1280),
  sbPhoto(77, 854, 1280),
  sbPhoto(78, 960, 1280),
  sbPhoto(79, 1600, 1066),
  sbPhoto(80, 1600, 1066),
  sbPhoto(81, 800, 600),
  sbPhoto(82, 960, 1280),
  sbPhoto(83, 720, 1280),
  sbPhoto(84, 960, 1280),
  sbPhoto(85, 720, 1280),
  sbPhoto(86, 720, 1280),
  sbPhoto(87, 720, 1280),
  sbPhoto(88, 960, 1280),
  sbPhoto(89, 960, 1280),
  sbPhoto(90, 1280, 960),
  sbPhoto(91, 1280, 960),
  sbPhoto(92, 1170, 1170),
  sbPhoto(93, 1170, 1170),
  sbPhoto(94, 854, 1280),
  sbPhoto(95, 854, 1280),
  sbPhoto(96, 1170, 1170),
  sbPhoto(97, 960, 1280),
  sbPhoto(98, 960, 1280),
  sbPhoto(99, 960, 1280),
  sbPhoto(100, 960, 1280),
  sbPhoto(101, 854, 1280),
  sbPhoto(102, 854, 1280),
  sbPhoto(103, 960, 1280),
  sbPhoto(104, 960, 1280),
  sbPhoto(105, 960, 1280),
  sbPhoto(106, 1280, 960),
  sbPhoto(107, 1280, 960),
  sbPhoto(108, 1280, 854),
  sbPhoto(109, 960, 1280),
];
