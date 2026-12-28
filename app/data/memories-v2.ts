import { assetPath } from "../lib/asset-path";

export interface ArchivePhoto {
  id: string;
  filename: string;
  src: string;
  width: number;
  height: number;
}

function sbPhoto(index: number, width: number, height: number): ArchivePhoto {
  const filename = `${index}.jpeg`;
  return {
    id: `sb-${index}`,
    filename,
    src: assetPath(`/images/scraptbook/${filename}`),
    width,
    height,
  };
}

/**
 * Complete 100-photo chronological scrapbook timeline from public/images/scraptbook/1.jpeg .. 100.jpeg.
 * Exact natural width & height are preserved for every print so zero faces or edges are cropped.
 */
export const SCRAPBOOK_PHOTOS: ArchivePhoto[] = [
  sbPhoto(1, 1200, 1600),
  sbPhoto(2, 1600, 1067),
  sbPhoto(3, 1600, 1067),
  sbPhoto(4, 1080, 810),
  sbPhoto(5, 1600, 1200),
  sbPhoto(6, 1600, 1200),
  sbPhoto(7, 1067, 1600),
  sbPhoto(8, 1067, 1600),
  sbPhoto(9, 1200, 1600),
  sbPhoto(10, 983, 739),
  sbPhoto(11, 1200, 1600),
  sbPhoto(12, 1200, 1600),
  sbPhoto(13, 1600, 1200),
  sbPhoto(14, 1280, 960),
  sbPhoto(15, 1280, 960),
  sbPhoto(16, 1600, 1200),
  sbPhoto(17, 1200, 1600),
  sbPhoto(18, 960, 1280),
  sbPhoto(19, 1008, 899),
  sbPhoto(20, 1200, 1600),
  sbPhoto(21, 960, 1280),
  sbPhoto(22, 960, 1280),
  sbPhoto(23, 960, 1280),
  sbPhoto(24, 960, 1280),
  sbPhoto(25, 739, 993),
  sbPhoto(26, 1200, 1600),
  sbPhoto(27, 1200, 1600),
  sbPhoto(28, 1600, 1200),
  sbPhoto(29, 1200, 1600),
  sbPhoto(30, 1200, 1600),
  sbPhoto(31, 1600, 1067),
  sbPhoto(32, 1200, 1600),
  sbPhoto(33, 1200, 1600),
  sbPhoto(34, 1067, 1600),
  sbPhoto(35, 1200, 1600),
  sbPhoto(36, 854, 1280),
  sbPhoto(37, 854, 1280),
  sbPhoto(38, 1200, 1600),
  sbPhoto(39, 1200, 1600),
  sbPhoto(40, 1170, 1170),
  sbPhoto(41, 1170, 1170),
  sbPhoto(42, 1170, 1170),
  sbPhoto(43, 1170, 1170),
  sbPhoto(44, 1200, 1600),
  sbPhoto(45, 1200, 1600),
  sbPhoto(46, 1200, 1600),
  sbPhoto(47, 1200, 1600),
  sbPhoto(48, 960, 1280),
  sbPhoto(49, 960, 1280),
  sbPhoto(50, 1600, 1200),
  sbPhoto(51, 1600, 1067),
  sbPhoto(52, 1600, 1067),
  sbPhoto(53, 1600, 1067),
  sbPhoto(54, 1600, 1067),
  sbPhoto(55, 1600, 1200),
  sbPhoto(56, 720, 1280),
  sbPhoto(57, 720, 1280),
  sbPhoto(58, 720, 1280),
  sbPhoto(59, 1200, 1600),
  sbPhoto(60, 854, 1280),
  sbPhoto(61, 854, 1280),
  sbPhoto(62, 800, 600),
  sbPhoto(63, 800, 600),
  sbPhoto(64, 800, 600),
  sbPhoto(65, 800, 600),
  sbPhoto(66, 1600, 900),
  sbPhoto(67, 1600, 1066),
  sbPhoto(68, 1600, 1066),
  sbPhoto(69, 1280, 854),
  sbPhoto(70, 960, 1280),
  sbPhoto(71, 1200, 1600),
  sbPhoto(72, 960, 1280),
  sbPhoto(73, 1200, 1600),
  sbPhoto(74, 1600, 1200),
  sbPhoto(75, 1280, 960),
  sbPhoto(76, 960, 1280),
  sbPhoto(77, 1600, 1200),
  sbPhoto(78, 1280, 960),
  sbPhoto(79, 1280, 960),
  sbPhoto(80, 1600, 1200),
  sbPhoto(81, 960, 1280),
  sbPhoto(82, 1280, 960),
  sbPhoto(83, 1280, 960),
  sbPhoto(84, 720, 1280),
  sbPhoto(85, 1600, 1200),
  sbPhoto(86, 1600, 1200),
  sbPhoto(87, 1600, 1200),
  sbPhoto(88, 1600, 1200),
  sbPhoto(89, 1280, 960),
  sbPhoto(90, 960, 1280),
  sbPhoto(91, 1600, 1200),
  sbPhoto(92, 1600, 1200),
  sbPhoto(93, 1280, 960),
  sbPhoto(94, 1280, 960),
  sbPhoto(95, 1600, 1200),
  sbPhoto(96, 960, 1280),
  sbPhoto(97, 1200, 1600),
  sbPhoto(98, 1600, 1200),
  sbPhoto(99, 1200, 1600),
  sbPhoto(100, 1200, 1600),
];

const byNum = (n: number): ArchivePhoto =>
  SCRAPBOOK_PHOTOS[n - 1] ?? SCRAPBOOK_PHOTOS[0];

/** 6 featured couple highlights for the interactive Hero Polaroid stack */
export const HERO_PHOTOS: ArchivePhoto[] = [
  byNum(60), // Forehead kiss under amber wooden slats
  byNum(37), // Peace signs & laughter in brown polka-dot booth
  byNum(69), // Cheek poke in black polka-dot booth
  byNum(61), // Golden wooden hallway peace sign
  byNum(93), // Sunlit river selfie side by side
  byNum(90), // Jinji surrounded by penguin friends
];

/** 6 featured photos for the 4 craft pages of the 3D Scrapbook book */
export const BOOK_PAGE_PHOTOS = {
  page1Left: byNum(36), // Cheek-to-cheek in brown polka-dot booth
  page1Right: byNum(83), // Night tree date
  page2Right: byNum(94), // Goofy waterfall selfie
  page3RightA: byNum(42), // Bamboo gazebo close-up
  page3RightB: byNum(96), // Afternoon wander under red roof
  page4Left: byNum(68), // Sweetest grin against black polka dots
};
