"use client";

import { useEffect, useRef } from "react";
import { AsciiPainter, clamp } from "./ascii";

/** The wide bar at the foot of a work card. The card itself is the link, so this only looks like a button. Under the
 *  cursor (or a finger, or keyboard focus on the card) dithered characters flow out from where it came in, and part
 *  around the words. */
export function AsciiButton({ label, arrow }: { label: string; arrow: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const bar = ref.current;
    const canvas = bar?.querySelector("canvas");
    const ctx = canvas?.getContext("2d");
    if (!bar || !canvas || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const card = bar.closest("a");
    const paint = new AsciiPainter(canvas, ctx, 6, 9);
    const at = { x: 0, y: 0 };
    let words: { x: number; y: number; w: number; h: number }[] = [];
    let on = false;
    let spread = 0; // how far the flow has reached, in pixels
    let level = 0; // how strong it is, 0 to 1
    let raf = 0;
    let last = 0;

    function dress() {
      const box = canvas!.getBoundingClientRect();
      paint.dress(["--v2-faint", "--v2-muted", "--gh3", "--c-ember"]);
      words = [...bar!.querySelectorAll<HTMLElement>("[data-word]")].map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2, w: r.width / 2, h: r.height / 2 };
      });
    }

    function draw(now: number) {
      const t = now / 1000;
      paint.clear();
      for (let row = 0; row < paint.rows; row++)
        for (let col = 0; col < paint.cols; col++) {
          const x = (col + 0.5) * paint.cellW;
          const y = (row + 0.5) * paint.cellH;
          const d = Math.hypot(x - at.x, (y - at.y) * 1.6);
          if (d > spread) continue;
          // Slow waves crossing each other, a warm glow at the cursor, and a bright front as it spreads.
          const wave = 0.5 + 0.28 * Math.sin(x * 0.045 - t * 2.6 + Math.sin(y * 0.09 + t)) + 0.22 * Math.sin(x * 0.021 + y * 0.13 + t * 1.7);
          const ember = Math.exp(-((d / 46) ** 2));
          const front = Math.exp(-(((d - spread) / 26) ** 2));
          // Room for the words.
          let room = 1;
          for (const word of words) {
            const out = Math.hypot(Math.max(0, Math.abs(x - word.x) - word.w), Math.max(0, Math.abs(y - word.y) - word.h));
            room = Math.min(room, clamp((out - 7) / 16));
          }
          const value = clamp((wave * 0.62 + ember * 0.55 + front * 0.4) * level * room);
          paint.put(col, row, value, ember > 0.4 ? 3 : front > 0.5 || value > 0.46 ? 2 : value > 0.24 ? 1 : 0);
        }
      paint.show();
    }

    function frame(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (on) spread = Math.min(paint.width * 1.3, spread + dt * (260 + spread * 3.4));
      level += ((on ? 1 : 0) - level) * Math.min(1, dt * (on ? 10 : 7));
      if (still.matches) [spread, level] = [paint.width * 1.3, on ? 1 : 0];
      draw(now);
      if (on ? !still.matches : level > 0.02) raf = requestAnimationFrame(frame);
      else {
        raf = 0;
        if (!on) {
          paint.clear();
          paint.show();
        }
      }
    }
    function start(x: number, y: number) {
      if (!on && level < 0.05) {
        dress();
        spread = 0;
      }
      at.x = x;
      at.y = y;
      on = true;
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    }
    const point = (e: PointerEvent) => {
      const box = bar.getBoundingClientRect();
      start(e.clientX - box.left, e.clientY - box.top);
    };
    const stop = () => {
      on = false;
      if (still.matches && !raf) raf = requestAnimationFrame(frame);
    };
    const focus = () => {
      if (card?.matches(":focus-visible")) start(bar.clientWidth / 2, bar.clientHeight / 2);
    };

    bar.addEventListener("pointerenter", point);
    bar.addEventListener("pointermove", point);
    bar.addEventListener("pointerdown", point);
    bar.addEventListener("pointerleave", stop);
    bar.addEventListener("pointercancel", stop);
    card?.addEventListener("focus", focus);
    card?.addEventListener("blur", stop);
    return () => {
      cancelAnimationFrame(raf);
      bar.removeEventListener("pointerenter", point);
      bar.removeEventListener("pointermove", point);
      bar.removeEventListener("pointerdown", point);
      bar.removeEventListener("pointerleave", stop);
      bar.removeEventListener("pointercancel", stop);
      card?.removeEventListener("focus", focus);
      card?.removeEventListener("blur", stop);
    };
  }, []);

  return (
    <span ref={ref} className="ascii-button group/bar">
      <canvas aria-hidden="true" />
      <span data-word className="relative">
        {label}
      </span>
      <span
        data-word
        aria-hidden
        className="relative text-[18px] leading-none transition-transform duration-300 group-hover/bar:translate-x-1"
      >
        {arrow}
      </span>
    </span>
  );
}
