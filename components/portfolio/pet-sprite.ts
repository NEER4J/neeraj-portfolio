// The pixel gumball as SVG markup. It's built here, once, so it's already in the page's HTML: the loader is the
// first thing painted, before any JavaScript has arrived. pet.tsx brings it to life.

/* 18 x 21 grid.  O outline · R body · M light · G green */
const BODY = [
  ".......OOOOOOO....",
  ".....OORRRRRRRO...",
  "....ORRRRRRRRRRO..",
  "...ORRRRRRRRRRRO..",
  "...ORRRRRRRRRRRRO.",
  "..ORRRRRRRRRRRRRO.",
  "..ORRRRRRRRRRRRRRO",
  "..ORRRRRRRRRRRRRRO",
  ".OORRRRRRRRRRRRRRO",
  "ORRRRRRRRRRRRRRRRO",
  "ORRRRRRRRRRRRRRRO.",
  ".ORRO.............",
  "..OO..............",
];
const LEG_L = ["", "", "", "", "", "", "", "", "", "", "",
  ".....OORORO.......",
  "......ORORO.......",
  "......ORORO.......",
  ".......OORO.......",
  "........OMO.......",
  "......OOOGO.......",
  ".....OMGGMO.......",
  ".....OMMGMO.......",
  ".....OMMGGO.......",
  ".....OOOOOO.......",
];
const LEG_R = ["", "", "", "", "", "", "", "", "", "", "",
  "..........OROROO..",
  "..........ORORO...",
  "..........ORORO...",
  "..........OROO....",
  "..........OMO.....",
  "..........OGOOO...",
  "..........OMGGMO..",
  "..........OMGMMO..",
  "..........OGGMMO..",
  "..........OOOOOO..",
];
const BROW = ["", "", "", "......OO....OO...."];
const BROW_UP = ["", "", "......OO....OO...."];
/** Its headphones, on the same grid but starting two rows above the head: O outline · B band and cups · L shine. */
const PHONES = [
  "......OOOOOOOO....",
  "....OOBBBBBBBBOO..",
  "...OBBOOOOOOOOBBO.",
  "..OBOO........OOBO",
  "..OBO..........OBO",
  "..OBO..........OBO",
  "OOOOO..........OOOOO",
  "OBLBO..........OBLBO",
  "OBLBO..........OBLBO",
  "OBBBO..........OBBBO",
  "OBBBO..........OBBBO",
  "OOOOO..........OOOOO",
];
/** Top-left of each 3x3 eye. */
export const EYES: [number, number][] = [[6, 5], [12, 5]];
/** Centres the 18-wide sprite in the 21 box. */
export const OX = 1.5;

const COL: Record<string, string> = {
  O: "var(--c-line)",
  R: "var(--c-body)",
  M: "var(--c-mint)",
  G: "var(--c-green)",
  B: "var(--c-phones)",
  L: "var(--c-glint)",
};

const rect = (x: number, y: number, w: number, h: number, fill: string, cls = "") =>
  `<rect${cls && ` class="${cls}"`} x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;

const group = (cls: string, inner: string) => `<g class="${cls}">${inner}</g>`;

/** Each run of one colour in a row becomes one rect. */
const layer = (cls: string, map: string[], top = 0) =>
  group(
    cls,
    map
      .flatMap((row, y) =>
        [...row.matchAll(/([ORMGBL])\1*/g)].map((run) => rect(OX + run.index, y + top, run[0].length, 1, COL[run[1]])),
      )
      .join(""),
  );

const eyes = (cls: string, draw: (x: number, y: number) => string) =>
  group(cls, EYES.map(([x, y]) => draw(OX + x, y)).join(""));

export const SPRITE = [
  layer("g-legL", LEG_L),
  layer("g-legR", LEG_R),
  layer("g-body", BODY),
  layer("g-brow", BROW),
  layer("g-browUp", BROW_UP),
  // worried brows: inner ends lifted
  group("g-browWorry", [[6, 4], [7, 3], [12, 3], [13, 4]].map(([x, y]) => rect(OX + x, y, 1, 1, COL.O)).join("")),
  // open eyes, with the glint that follows the cursor
  eyes("g-eye", (x, y) => rect(x, y, 3, 3, COL.O) + rect(x + 2, y, 1, 1, "var(--c-glint)", "glint")),
  // closed eyes
  eyes("g-lid", (x, y) => rect(x, y, 3, 3, COL.R) + rect(x, y + 1, 3, 1, COL.O)),
  // happy ^ ^ eyes
  eyes("g-happy", (x, y) =>
    rect(x, y, 3, 3, COL.R) + rect(x, y + 2, 1, 1, COL.O) + rect(x + 1, y + 1, 1, 1, COL.O) + rect(x + 2, y + 2, 1, 1, COL.O)),
  layer("g-phones", PHONES, -2),
].join("");
