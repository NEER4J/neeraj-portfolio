"use client";

import { useEffect, useRef } from "react";
import { AsciiPainter, clamp } from "./ascii";

const NAME = "Neeraj";

/** The name as a small signature in the footer: a bold italic turned into very fine characters, each shaded by how much
 *  of the letter it covers, so it stays readable. A slow swell passes through it, and the cursor sends out a ripple. */
export function AsciiName() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const night = window.matchMedia("(prefers-color-scheme: dark)");
    const paint = new AsciiPainter(canvas, ctx, 1.6, 2.4, 3, 2);
    let cover = new Uint8ClampedArray();
    let ripple = { x: 0, y: 0, born: -1e9 };

    function dress() {
      paint.dress(["--v2-muted", "--v2-fg", "--c-ember"]);
      const { cols, rows, width, height } = paint;
      if (!cols || !rows) return;
      const face = (size: number) => `italic 800 ${size}px ${getComputedStyle(canvas!).getPropertyValue("--v2-display")}`;
      // Set large, then shrunk to one sample a cell: the shrinking does the shading.
      const large = document.createElement("canvas");
      large.width = width * 8;
      large.height = height * 8;
      const pen = large.getContext("2d")!;
      pen.font = face(100);
      const size = ((width * 0.95) / pen.measureText(NAME).width) * 100;
      pen.scale(8, 8);
      pen.font = face(size);
      pen.textAlign = "center";
      pen.fillText(NAME, width / 2, height - size * 0.29);
      const small = document.createElement("canvas");
      small.width = cols;
      small.height = rows;
      const fine = small.getContext("2d", { willReadFrequently: true })!;
      fine.imageSmoothingQuality = "high";
      fine.drawImage(large, 0, 0, cols, rows);
      cover = fine.getImageData(0, 0, cols, rows).data;
    }

    function draw(now: number) {
      const age = (now - ripple.born) / 1000;
      paint.clear();
      for (let row = 0; row < paint.rows; row++)
        for (let col = 0; col < paint.cols; col++) {
          const ink = ((cover[(row * paint.cols + col) * 4 + 3] ?? 0) / 255) ** 0.65; // lifts the thin strokes
          if (ink < 0.2) continue;
          const x = (col + 0.5) * paint.cellW;
          const y = (row + 0.5) * paint.cellH;
          const swell = still.matches ? 0 : 0.12 * Math.sin(x * 0.07 - now / 650 + y * 0.05);
          const lit = age < 1.4 ? (1 - age / 1.4) * Math.exp(-(((Math.hypot(x - ripple.x, y - ripple.y) - age * 130) / 12) ** 2)) : 0;
          paint.put(col, row, clamp(ink * (0.86 + swell) + lit * 0.4), lit > 0.25 ? 2 : ink > 0.4 ? 1 : 0);
        }
      paint.show();
    }

    let raf = 0;
    let last = 0;
    let onScreen = false;
    function frame(now: number) {
      raf = 0;
      if (!onScreen || document.hidden) return;
      if (now - last >= 48) {
        last = now;
        draw(now);
      }
      if (!still.matches || now - ripple.born < 1400) wake();
    }
    function wake() {
      if (!raf) raf = requestAnimationFrame(frame);
    }
    function redress() {
      dress();
      last = 0;
      wake();
    }
    const enter = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      ripple = { x: e.clientX - box.left, y: e.clientY - box.top, born: performance.now() };
      wake();
    };

    const seen = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      wake();
    });
    const themed = new MutationObserver(redress);
    redress();
    seen.observe(canvas);
    themed.observe(document.documentElement, { attributes: true, attributeFilter: ["data-v2-theme"] });
    night.addEventListener("change", redress);
    document.addEventListener("visibilitychange", wake);
    canvas.addEventListener("pointerenter", enter);
    canvas.addEventListener("pointerdown", enter);
    // Nothing else on the page uses the typeface, so it isn't there until it's asked for.
    void document.fonts
      .load(`italic 800 40px ${getComputedStyle(canvas).getPropertyValue("--v2-display")}`, NAME)
      .then(redress, () => {});
    return () => {
      cancelAnimationFrame(raf);
      raf = -1; // nothing may start it again
      seen.disconnect();
      themed.disconnect();
      night.removeEventListener("change", redress);
      document.removeEventListener("visibilitychange", wake);
      canvas.removeEventListener("pointerenter", enter);
      canvas.removeEventListener("pointerdown", enter);
    };
  }, []);

  return <canvas ref={ref} role="img" aria-label={NAME} className="ascii-name" />;
}
