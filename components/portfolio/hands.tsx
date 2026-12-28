"use client";

import { useEffect, useRef } from "react";
import { AsciiPainter, clamp } from "./ascii";
import { music } from "./music";

// The hands from Michelangelo's Creation of Adam, ending the page: drawn in dithered characters
// (ascii.ts). On the way down the page they sweep in from both sides, touch once, and ease
// apart. After that, the nearer the cursor is to the middle, the closer they reach; a press makes
// them touch, and the touch sends out a ring of light. Characters part around the cursor. It draws at 30 frames a second,
// and only while it's on screen.

const FRAME = 1000 / 30;
/** The entrance, in ms: the sweep, and when they hold their touch. */
const SWEEP = 1700;
const TOUCH = [1200, 2500];

/** The cut-outs in public/hands, and where the reaching fingertip is in each. */
const LEFT = { src: "/hands/left.webp", w: 697, h: 336, tipX: 690, tipY: 242 };
const RIGHT = { src: "/hands/right.webp", w: 686, h: 367, tipX: 13, tipY: 126 };

type Tone = { data: Uint8ClampedArray; w: number; h: number };

export function Hands() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const night = window.matchMedia("(prefers-color-scheme: dark)");
    const root = document.documentElement;

    const paint = new AsciiPainter(canvas, ctx);
    let width = 0;
    let height = 0;
    let dark = false;
    let scale = 1; // page pixels to one pixel of a cut-out
    let tones: Tone[] = [];

    let near = 0; // how close the hands are: 0 apart, 1 touching
    let part = 0; // how far the characters part around the cursor, 0 to 1
    let over = false;
    let holdUntil = 0;
    let touched = false;
    const at = { x: 0, y: 0 };
    let rings: number[] = []; // when each began
    let entered = 0; // when the entrance began; 0 while it waits to be scrolled to

    const images = [LEFT, RIGHT].map((hand) => {
      const img = new Image();
      img.onload = () => redress();
      img.src = hand.src;
      return img;
    });

    function dress() {
      const phone = canvas!.clientWidth < 600;
      paint.cellW = phone ? 4 : 5;
      paint.cellH = phone ? 6 : 7.5;
      paint.dress(["--v2-faint", "--v2-muted", "--v2-fg", "--spark"]);
      ({ width, height } = paint);
      const theme = root.getAttribute("data-v2-theme");
      dark = theme ? theme === "dark" : night.matches;
      scale = Math.max(300, Math.min(900, width * 0.48)) / LEFT.w;

      // The cut-outs, shrunk to two samples a cell each way.
      tones = images.every((img) => img.complete && img.naturalWidth)
        ? images.map((img, i) => {
            const hand = i ? RIGHT : LEFT;
            const small = document.createElement("canvas");
            small.width = Math.round((hand.w * scale * 2) / paint.cellW);
            small.height = Math.round((hand.h * scale * 2) / paint.cellH);
            const pen = small.getContext("2d", { willReadFrequently: true })!;
            pen.imageSmoothingQuality = "high";
            pen.drawImage(img, 0, 0, small.width, small.height);
            return { data: pen.getImageData(0, 0, small.width, small.height).data, w: small.width, h: small.height };
          })
        : [];
    }

    /** Ink for one hand at a point of its cut-out, 0 to 1. The arm dissolves towards its cut end. */
    function ink(i: number, x: number, y: number) {
      const hand = i ? RIGHT : LEFT;
      const tone = tones[i];
      const tx = Math.floor((x / hand.w) * tone.w);
      const ty = Math.floor((y / hand.h) * tone.h);
      if (tx < 0 || ty < 0 || tx >= tone.w || ty >= tone.h) return 0;
      const o = (ty * tone.w + tx) * 4;
      const cover = tone.data[o + 3] / 255;
      if (cover < 0.35) return 0;
      const light = tone.data[o] / 255;
      const fade = clamp((i ? hand.w - x : x) / (hand.w * 0.3));
      // Light is drawn on a dark page, shadow on a light one; neither ever drops out, so the shape stays whole.
      return cover * fade * (dark ? 0.2 + 0.82 * light ** 1.5 : 0.27 + 0.66 * (1 - light) ** 1.1);
    }

    function draw(now: number) {
      paint.clear();
      if (!tones.length || !entered) return;
      const sweep = still.matches ? 1 : 1 - (1 - clamp((now - entered) / SWEEP)) ** 4; // fast, then a long glide
      const off = (1 - sweep) * width * 0.62;
      const drop = (1 - sweep) * 70;
      const { cols, rows, cellW, cellH } = paint;
      const beat = music.playing ? music.level : 0;
      const gap = LEFT.w * scale * (0.012 + 0.2 * (1 - near));
      const midX = width / 2;
      const midY = height * 0.47;
      // They lean a little, each its own way, after the cursor's height.
      const lean = part * (at.y / height - 0.5) * 16;
      const spark = clamp((near - 0.72) / 0.28) * (0.75 + 0.25 * Math.sin(now / 47)) + 0.5 * beat * near;

      for (let row = 0; row < rows; row++)
        for (let col = 0; col < cols; col++) {
          let x = (col + 0.5) * cellW;
          let y = (row + 0.5) * cellH;
          const mx = x - midX;
          const my = y - midY;
          const away = Math.hypot(mx, my);

          let glow = 0;
          if (spark > 0.02 && away < 130) {
            const rays = 0.55 + 0.45 * Math.cos(Math.atan2(my, mx) * 6 + now / 260);
            glow = spark * (1.3 * Math.exp(-((away / 13) ** 2)) + 0.85 * rays * Math.exp(-away / 26));
          }
          for (const born of rings) {
            const age = (now - born) / 1000;
            glow += Math.max(0, 1 - age / 1.7) * Math.exp(-(((away - age * 460) / (12 + age * 40)) ** 2));
          }

          glow *= clamp(y / 90) * clamp((height - y) / 60); // it fades out before the picture's edge

          if (part > 0.02) {
            const dx = x - at.x;
            const dy = y - at.y;
            const d = Math.hypot(dx, dy) || 1;
            const shove = (30 * part * Math.exp(-((d / 52) ** 2))) / d;
            x -= dx * shove;
            y -= dy * shove;
          }
          const hand =
            x < midX
              ? ink(0, LEFT.tipX + (x - midX + gap / 2 + off) / scale, LEFT.tipY + (y - midY - lean + drop) / scale)
              : ink(1, RIGHT.tipX + (x - midX - gap / 2 - off) / scale, RIGHT.tipY + (y - midY + lean - drop) / scale);
          // On the way in they gather out of loose dots.
          const value = clamp(hand * (0.25 + 0.75 * sweep) * (1 + 0.3 * beat) + glow);
          paint.put(col, row, value, glow > 0.16 && glow > hand * 0.5 ? 3 : value > 0.5 ? 2 : value > 0.17 ? 1 : 0);
        }
      paint.show();
    }

    let raf = 0;
    let last = 0;
    let onScreen = false;
    function frame(now: number) {
      raf = 0;
      if (!onScreen || document.hidden) return;
      if (now - last >= FRAME - 2) {
        const dt = Math.min(0.1, (now - last) / 1000);
        last = now;
        const breath = still.matches ? 0.15 : 0.15 + 0.09 * Math.sin(now / 1500);
        const reach = over ? clamp(1.04 - Math.abs(at.x - width / 2) / (width * 0.4)) : breath;
        const age = now - entered;
        const hold = now < holdUntil || (!still.matches && entered > 0 && age > TOUCH[0] && age < TOUCH[1]);
        const want = hold ? 1 : age < TOUCH[0] ? 0 : Math.max(breath, reach);
        near += (want - near) * Math.min(1, dt * (hold ? 7 : 3));
        part += ((over ? 1 : 0) - part) * Math.min(1, dt * 8);
        // The moment they meet; they have to come apart before it can happen again.
        if (near > 0.96 && !touched) {
          touched = true;
          rings = [...rings.slice(-2), now];
        } else if (near < 0.8) touched = false;
        rings = rings.filter((born) => now - born < 1700);
        draw(now);
      }
      // With reduced motion it only moves in answer to someone.
      if (!still.matches || over || rings.length || now < holdUntil || part > 0.02 || near > 0.17) wake();
    }
    function wake() {
      if (!raf) raf = requestAnimationFrame(frame);
    }
    function redress() {
      dress();
      last = 0;
      wake();
    }

    const move = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      at.x = e.clientX - box.left;
      at.y = e.clientY - box.top;
      over = true;
      wake();
    };
    const press = () => {
      touched = near > 0.96 ? false : touched; // already together: spark again
      holdUntil = performance.now() + 1300;
      wake();
    };
    const leave = () => {
      over = false;
      wake();
    };
    const lift = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") leave();
    };

    const seen = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        if (!onScreen) {
          // Gone: the next time down it plays again.
          entered = 0;
          near = 0;
          touched = false;
          rings = [];
        } else if (!entered && (entry.intersectionRatio > 0.38 || still.matches)) entered = performance.now();
        wake();
      },
      { threshold: [0, 0.2, 0.4, 0.6] },
    );
    const sized = new ResizeObserver(redress);
    const themed = new MutationObserver(redress);
    seen.observe(canvas);
    sized.observe(canvas);
    themed.observe(root, { attributes: true, attributeFilter: ["data-v2-theme"] });
    night.addEventListener("change", redress);
    still.addEventListener("change", wake);
    document.addEventListener("visibilitychange", wake);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("click", press);
    canvas.addEventListener("pointerup", lift);
    canvas.addEventListener("pointerleave", leave);
    canvas.addEventListener("pointercancel", leave);
    void document.fonts?.ready.then(redress);

    return () => {
      cancelAnimationFrame(raf);
      raf = -1; // nothing may start it again
      images.forEach((img) => (img.onload = null));
      seen.disconnect();
      sized.disconnect();
      themed.disconnect();
      night.removeEventListener("change", redress);
      still.removeEventListener("change", wake);
      document.removeEventListener("visibilitychange", wake);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("click", press);
      canvas.removeEventListener("pointerup", lift);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("pointercancel", leave);
    };
  }, []);

  return (
    <section className="v2-fade" aria-label="Two hands reaching for each other">
      <canvas
        ref={ref}
        role="img"
        aria-label="The two reaching hands from Michelangelo's Creation of Adam, drawn in dithered text characters"
        className="hands"
      />
    </section>
  );
}
