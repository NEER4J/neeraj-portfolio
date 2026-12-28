// Pictures made of characters: a brightness for each cell, ordered-dithered (Bayer 8x8) into a short ramp of glyphs.
// Shared by the hands (hands.tsx), the case study buttons (ascii-button.tsx), the theme switch (theme-wipe.ts)
// and the cursor's trail (cursor-trail.tsx).

const RAMP = [" ", ".", ":", "-", "+", "*", "#", "%", "@"];

/** The 8x8 ordered-dither thresholds, from 0 to 1. */
const BAYER = (() => {
  let m = [[0]];
  while (m.length < 8) {
    const n = m.length;
    const q = [[0, 2], [3, 1]];
    m = Array.from({ length: n * 2 }, (_, y) =>
      Array.from({ length: n * 2 }, (_, x) => 4 * m[y % n][x % n] + q[Math.floor(y / n)][Math.floor(x / n)]),
    );
  }
  return m.flat().map((v) => (v + 0.5) / 64);
})();

/** Which step of the ramp a cell gets for a brightness from 0 to 1. */
const step = (col: number, row: number, value: number) =>
  Math.min(RAMP.length - 1, Math.floor(value * (RAMP.length - 1) + BAYER[(row % 8) * 8 + (col % 8)]));

export const glyphAt = (col: number, row: number, value: number) => RAMP[step(col, row, value)];

export const clamp = (v: number) => Math.max(0, Math.min(1, v));

/** Draws character cells on a canvas. Each glyph is drawn once in each colour; a frame then copies pixels into one
 *  buffer, which is far cheaper than thousands of canvas calls. */
export class AsciiPainter {
  width = 0;
  height = 0;
  cols = 0;
  rows = 0;
  private ratio = 1;
  private glyphs: Uint32Array[] = [];
  private solids: number[] = [];
  private glyphW = 0;
  private glyphH = 0;
  private picture = new ImageData(1, 1);
  private pixels = new Uint32Array(this.picture.data.buffer);

  constructor(
    private canvas: HTMLCanvasElement,
    private ctx: CanvasRenderingContext2D,
    public cellW = 5,
    public cellH = 7.5,
    private sharpness = 2, // the most device pixels to draw for one page pixel
    private least = 1, // and the fewest: 2 keeps very small characters readable on an ordinary screen
  ) {}

  /** Measures the canvas and draws the glyphs again: call it after a resize, a theme change or a new cell size.
   *  `inks` are CSS custom properties. */
  dress(inks: string[]) {
    const { canvas, cellW, cellH } = this;
    const box = canvas.getBoundingClientRect();
    const ratio = (this.ratio = Math.max(this.least, Math.min(window.devicePixelRatio || 1, this.sharpness)));
    this.width = box.width;
    this.height = box.height;
    this.cols = Math.ceil(box.width / cellW);
    this.rows = Math.ceil(box.height / cellH);
    canvas.width = Math.max(1, Math.round(box.width * ratio));
    canvas.height = Math.max(1, Math.round(box.height * ratio));
    const look = getComputedStyle(canvas);
    const w = (this.glyphW = Math.ceil(cellW * ratio));
    const h = (this.glyphH = Math.ceil(cellH * ratio));
    const sheet = document.createElement("canvas");
    sheet.width = w;
    sheet.height = h;
    const pen = sheet.getContext("2d", { willReadFrequently: true })!;
    pen.font = `600 ${cellH * 0.98 * ratio}px ${look.fontFamily}`;
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    this.glyphs = inks.flatMap((ink) =>
      RAMP.map((glyph) => {
        pen.clearRect(0, 0, w, h);
        pen.fillStyle = look.getPropertyValue(ink).trim();
        pen.fillText(glyph, w / 2, h / 2);
        return new Uint32Array(pen.getImageData(0, 0, w, h).data.buffer);
      }),
    );
    this.solids = inks.map((ink) => {
      pen.fillStyle = look.getPropertyValue(ink).trim();
      pen.fillRect(0, 0, 1, 1);
      return new Uint32Array(pen.getImageData(0, 0, 1, 1).data.buffer)[0];
    });
    this.picture = new ImageData(canvas.width, canvas.height);
    this.pixels = new Uint32Array(this.picture.data.buffer);
  }

  clear() {
    this.pixels.fill(0);
  }

  /** One cell, by its brightness (0 to 1) and which of the inks. */
  put(col: number, row: number, value: number, ink: number) {
    const level = step(col, row, value);
    if (level < 1) return;
    const { glyphW, glyphH, pixels, picture } = this;
    const glyph = this.glyphs[ink * RAMP.length + level];
    const left = Math.round(col * this.cellW * this.ratio);
    const top = Math.round(row * this.cellH * this.ratio);
    const wide = Math.min(glyphW, picture.width - left); // the last column may be cut by the edge
    for (let y = 0; y < glyphH && top + y < picture.height; y++) {
      const line = (top + y) * picture.width + left;
      for (let x = 0; x < wide; x++) {
        const dot = glyph[y * glyphW + x];
        if (dot) pixels[line + x] = dot;
      }
    }
  }

  /** Fills a whole cell, for the share of cells that `amount` (0 to 1) says: a dithered edge. */
  block(col: number, row: number, amount: number, ink: number) {
    if (amount <= BAYER[(row % 8) * 8 + (col % 8)]) return;
    const { pixels, picture, ratio, cellW, cellH } = this;
    const [left, right] = [col, col + 1].map((c) => Math.min(picture.width, Math.round(c * cellW * ratio)));
    const [top, bottom] = [row, row + 1].map((r) => Math.min(picture.height, Math.round(r * cellH * ratio)));
    for (let y = top; y < bottom; y++) pixels.fill(this.solids[ink], y * picture.width + left, y * picture.width + right);
  }

  show() {
    this.ctx.putImageData(this.picture, 0, 0);
  }
}
