// SVG paths for world map regions — positioned on 1000x500 viewBox

export const regionPaths = {
  permian: {
    d: 'M 210,148 L 242,148 L 242,172 L 210,172 Z',
    labelX: 226, labelY: 138,
    cx: 226, cy: 160,
  },
  gulf_mexico: {
    d: 'M 196,190 L 228,182 L 256,190 L 246,206 L 214,210 L 196,200 Z',
    labelX: 224, labelY: 218,
    cx: 224, cy: 196,
  },
  north_sea: {
    d: 'M 455,66 L 480,60 L 496,70 L 492,88 L 474,94 L 455,84 Z',
    labelX: 476, labelY: 54,
    cx: 476, cy: 76,
  },
  persian_gulf: {
    d: 'M 588,186 L 618,178 L 636,192 L 630,210 L 608,216 L 588,204 Z',
    labelX: 612, labelY: 170,
    cx: 612, cy: 198,
  },
  siberia: {
    d: 'M 616,46 L 706,40 L 734,52 L 728,74 L 662,80 L 616,68 Z',
    labelX: 672, labelY: 34,
    cx: 672, cy: 58,
  },
  west_africa: {
    d: 'M 428,248 L 458,240 L 470,258 L 462,280 L 440,286 L 426,268 Z',
    labelX: 448, labelY: 232,
    cx: 448, cy: 264,
  },
  arctic: {
    d: 'M 290,16 L 385,10 L 448,14 L 442,34 L 376,42 L 290,38 Z',
    labelX: 370, labelY: 6,
    cx: 370, cy: 26,
  },
  venezuela: {
    d: 'M 236,258 L 272,252 L 290,264 L 282,282 L 256,288 L 236,276 Z',
    labelX: 264, labelY: 244,
    cx: 264, cy: 270,
  },
  philippines: {
    d: 'M 784,218 L 798,212 L 808,222 L 804,238 L 792,244 L 782,234 Z',
    labelX: 794, labelY: 206,
    cx: 794, cy: 228,
  },
};

// Simplified continent silhouettes for background
export const continentPaths = [
  // North America
  'M 80,62 L 148,50 L 212,56 L 258,78 L 284,104 L 298,134 L 282,168 L 262,192 L 242,214 L 226,234 L 196,244 L 172,238 L 142,222 L 122,198 L 102,172 L 86,142 L 76,112 L 74,88 Z',
  // Central America
  'M 196,244 L 226,234 L 238,252 L 228,262 L 212,266 L 196,258 Z',
  // South America
  'M 228,268 L 264,258 L 296,272 L 310,290 L 316,322 L 304,358 L 290,392 L 276,422 L 266,442 L 260,458 L 266,472 L 250,478 L 240,456 L 234,422 L 228,390 L 224,356 L 222,320 L 224,290 Z',
  // Europe
  'M 432,68 L 464,60 L 496,64 L 516,76 L 524,96 L 518,116 L 508,136 L 496,148 L 478,154 L 460,158 L 448,144 L 442,122 L 438,100 L 434,82 Z',
  // Africa
  'M 438,174 L 468,166 L 500,172 L 524,186 L 536,208 L 540,238 L 536,274 L 526,304 L 516,334 L 504,358 L 494,374 L 478,382 L 460,374 L 450,348 L 444,318 L 440,288 L 436,258 L 434,228 L 434,200 Z',
  // Asia
  'M 524,56 L 576,48 L 636,44 L 698,52 L 748,62 L 798,58 L 838,70 L 858,92 L 848,118 L 828,142 L 808,162 L 778,174 L 748,184 L 716,194 L 686,204 L 656,214 L 626,220 L 596,216 L 572,200 L 552,182 L 538,162 L 528,138 L 524,108 L 522,80 Z',
  // Middle East
  'M 558,170 L 596,164 L 626,176 L 642,194 L 646,216 L 636,226 L 616,230 L 590,226 L 570,218 L 558,200 L 556,186 Z',
  // Australia
  'M 776,316 L 818,306 L 852,312 L 866,328 L 864,354 L 852,372 L 828,382 L 802,378 L 782,364 L 774,346 L 772,332 Z',
];

// Grid lines for the map background
export const gridLines = {
  // Horizontal (latitude) — every ~30 degrees
  horizontal: [50, 125, 200, 275, 350, 425],
  // Vertical (longitude) — every ~30 degrees
  vertical: [100, 200, 300, 400, 500, 600, 700, 800, 900],
};
