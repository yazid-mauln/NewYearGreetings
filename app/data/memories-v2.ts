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
  sbPhoto(1, 960, 1280),
  sbPhoto(2, 1280, 854),
  sbPhoto(3, 1280, 854),
  sbPhoto(4, 1080, 810),
  sbPhoto(5, 1280, 960),
  sbPhoto(6, 1280, 960),
  sbPhoto(7, 854, 1280),
  sbPhoto(8, 854, 1280),
  sbPhoto(9, 960, 1280),
  sbPhoto(10, 983, 739),
  sbPhoto(11, 960, 1280),
  sbPhoto(12, 960, 1280),
  sbPhoto(13, 1280, 960),
  sbPhoto(14, 1280, 960),
  sbPhoto(15, 1280, 960),
  sbPhoto(16, 1280, 960),
  sbPhoto(17, 960, 1280),
  sbPhoto(18, 960, 1280),
  sbPhoto(19, 1008, 899),
  sbPhoto(20, 960, 1280),
  sbPhoto(21, 960, 1280),
  sbPhoto(22, 960, 1280),
  sbPhoto(23, 960, 1280),
  sbPhoto(24, 960, 1280),
  sbPhoto(25, 739, 993),
  sbPhoto(26, 960, 1280),
  sbPhoto(27, 960, 1280),
  sbPhoto(28, 1280, 960),
  sbPhoto(29, 960, 1280),
  sbPhoto(30, 960, 1280),
  sbPhoto(31, 1280, 854),
  sbPhoto(32, 960, 1280),
  sbPhoto(33, 960, 1280),
  sbPhoto(34, 854, 1280),
  sbPhoto(35, 960, 1280),
  sbPhoto(36, 854, 1280),
  sbPhoto(37, 854, 1280),
  sbPhoto(38, 960, 1280),
  sbPhoto(39, 960, 1280),
  sbPhoto(40, 1170, 1170),
  sbPhoto(41, 1170, 1170),
  sbPhoto(42, 1170, 1170),
  sbPhoto(43, 1170, 1170),
  sbPhoto(44, 960, 1280),
  sbPhoto(45, 960, 1280),
  sbPhoto(46, 960, 1280),
  sbPhoto(47, 960, 1280),
  sbPhoto(48, 960, 1280),
  sbPhoto(49, 960, 1280),
  sbPhoto(50, 1280, 960),
  sbPhoto(51, 1280, 854),
  sbPhoto(52, 1280, 854),
  sbPhoto(53, 1280, 854),
  sbPhoto(54, 1280, 854),
  sbPhoto(55, 1280, 960),
  sbPhoto(56, 720, 1280),
  sbPhoto(57, 720, 1280),
  sbPhoto(58, 720, 1280),
  sbPhoto(59, 960, 1280),
  sbPhoto(60, 854, 1280),
  sbPhoto(61, 854, 1280),
  sbPhoto(62, 800, 600),
  sbPhoto(63, 800, 600),
  sbPhoto(64, 800, 600),
  sbPhoto(65, 800, 600),
  sbPhoto(66, 1280, 720),
  sbPhoto(67, 1280, 853),
  sbPhoto(68, 1280, 853),
  sbPhoto(69, 1280, 854),
  sbPhoto(70, 960, 1280),
  sbPhoto(71, 960, 1280),
  sbPhoto(72, 960, 1280),
  sbPhoto(73, 960, 1280),
  sbPhoto(74, 1280, 960),
  sbPhoto(75, 1280, 960),
  sbPhoto(76, 960, 1280),
  sbPhoto(77, 1280, 960),
  sbPhoto(78, 1280, 960),
  sbPhoto(79, 1280, 960),
  sbPhoto(80, 1280, 960),
  sbPhoto(81, 960, 1280),
  sbPhoto(82, 1280, 960),
  sbPhoto(83, 1280, 960),
  sbPhoto(84, 720, 1280),
  sbPhoto(85, 1280, 960),
  sbPhoto(86, 1280, 960),
  sbPhoto(87, 1280, 960),
  sbPhoto(88, 1280, 960),
  sbPhoto(89, 1280, 960),
  sbPhoto(90, 960, 1280),
  sbPhoto(91, 1280, 960),
  sbPhoto(92, 1280, 960),
  sbPhoto(93, 1280, 960),
  sbPhoto(94, 1280, 960),
  sbPhoto(95, 1280, 960),
  sbPhoto(96, 960, 1280),
  sbPhoto(97, 960, 1280),
  sbPhoto(98, 1280, 960),
  sbPhoto(99, 960, 1280),
  sbPhoto(100, 960, 1280),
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
