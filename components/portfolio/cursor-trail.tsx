"use client";

import { useEffect, useRef } from "react";
import { clamp, glyphAt } from "./ascii";

const CELL_W = 8;
const CELL_H = 12;
const REACH = 30; // how far from the cursor characters wake, in pixels
const FADE = 0.32; // seconds for a character to lose most of its warmth

/** A faint wake of characters behind the cursor, under the page's text. It's only there while the cursor moves. Not on
 *  touch screens or with reduced motion, nor over the hands and the work cards' bars, which answer the cursor themselves. */
export function CursorTrail() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");

    /** The warm cells, as "col,row". There are only ever a few dozen, so they're drawn as plain text. */
    const warm = new Map<string, { col: number; row: number; heat: number }>();
    let from: { x: number; y: number } | null = null;
    let raf = 0;
    let last = 0;

    function size() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas!.width = Math.round(window.innerWidth * ratio);
      canvas!.height = Math.round(window.innerHeight * ratio);
      ctx!.setTransform(ratio, 0, 0, ratio, 0, 0);
      warm.clear();
    }

    function touch(x: number, y: number, strength: number) {
      for (let row = Math.floor((y - REACH) / CELL_H); row <= (y + REACH) / CELL_H; row++)
        for (let col = Math.floor((x - REACH) / CELL_W); col <= (x + REACH) / CELL_W; col++) {
          if (row < 0 || col < 0) continue;
          const d = Math.hypot((col + 0.5) * CELL_W - x, (row + 0.5) * CELL_H - y);
          const heat = strength * Math.exp(-((d / (REACH * 0.55)) ** 2));
          if (heat < 0.05) continue;
          const key = `${col},${row}`;
          const cell = warm.get(key);
          if (cell) cell.heat = Math.max(cell.heat, heat);
          else warm.set(key, { col, row, heat });
        }
    }

    function frame(now: number) {
      const cool = Math.exp(-Math.min(0.05, (now - last) / 1000) / FADE);
      last = now;
      ctx!.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (const [key, cell] of warm) {
        cell.heat *= cool;
        if (cell.heat < 0.04) {
          warm.delete(key);
          continue;
        }
        ctx!.globalAlpha = 0.18 + 0.42 * cell.heat;
        ctx!.fillText(glyphAt(cell.col, cell.row, cell.heat * 0.72), (cell.col + 0.5) * CELL_W, (cell.row + 0.5) * CELL_H);
      }
      raf = warm.size ? requestAnimationFrame(frame) : 0;
    }

    const move = (e: PointerEvent) => {
      const quiet = still.matches || e.pointerType !== "mouse" || (e.target as Element).closest?.(".hands, .skyline, .ascii-button, #pet");
      if (quiet) {
        from = null;
        return;
      }
      const to = { x: e.clientX, y: e.clientY };
      const start = from ?? to;
      from = to;
      const far = Math.hypot(to.x - start.x, to.y - start.y);
      const strength = clamp(0.3 + far / 45); // a slow cursor barely shows
      const steps = Math.min(24, Math.ceil(far / 10));
      for (let i = 1; i <= steps; i++) touch(start.x + ((to.x - start.x) * i) / steps, start.y + ((to.y - start.y) * i) / steps, strength);
      if (!raf && warm.size) {
        const look = getComputedStyle(canvas);
        ctx.font = `500 11px ${look.fontFamily}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = look.color;
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    const leave = () => {
      from = null;
    };

    size();
    window.addEventListener("resize", size);
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", size);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="cursor-trail" />;
}
