import { AsciiPainter, clamp } from "./ascii";

const DURATION = 800;
/** How far ahead of the new theme its edge breaks up, in pixels. */
const EDGE = 72;

/** Changes the theme from a point outwards. A view transition uncovers the new page in a growing circle, and a canvas
 *  over it breaks the circle's edge into fine dither, with a faint line of characters along it. */
export function wipeTheme(x: number, y: number, change: () => void) {
  const far = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const canvas = document.createElement("canvas");
  canvas.className = "theme-wipe"; // its own layer of the transition, above the page (globals.css)
  canvas.setAttribute("aria-hidden", "true");

  const transition = document.startViewTransition(() => {
    change();
    document.body.append(canvas);
  });
  const done = () => canvas.remove();
  transition.finished.then(done, done);

  transition.ready.then(
    () => {
      const reach = far + EDGE;
      const circle = document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
        { duration: DURATION, easing: "cubic-bezier(0.45, 0.05, 0.3, 1)", pseudoElement: "::view-transition-new(root)" },
      );
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const paint = new AsciiPainter(canvas, ctx, 6, 9, 1);
      // In the new theme's own colours: it's already on.
      paint.dress(["--v2-bg", "--v2-faint", "--v2-muted"]);

      // Stepped by hand, so the circle and its edge always move in the same frame.
      circle.pause();
      const began = performance.now();
      const frame = (now: number) => {
        if (!canvas.isConnected) return;
        const time = Math.max(0, now - began);
        if (time >= DURATION) {
          circle.finish();
          return;
        }
        circle.currentTime = time;
        const progress = circle.effect?.getComputedTiming().progress ?? 1;
        const radius = progress * reach;
        paint.clear();
        for (let row = 0; row < paint.rows; row++)
          for (let col = 0; col < paint.cols; col++) {
            const dx = (col + 0.5) * paint.cellW - x;
            const dy = (row + 0.5) * paint.cellH - y;
            const past = Math.hypot(dx, dy) - radius; // how far ahead of the edge; behind it is below 0
            if (past > EDGE || past < -56) continue;
            if (past > -paint.cellH) paint.block(col, row, clamp(1 - past / EDGE) ** 1.6, 0);
            const ripple = 0.75 + 0.25 * Math.sin(Math.atan2(dy, dx) * 14 + now / 120);
            const value = 0.46 * ripple * Math.exp(-((past / 26) ** 2));
            paint.put(col, row, value, value > 0.3 ? 2 : 1);
          }
        paint.show();
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    },
    () => {}, // skipped, by a second press or a hidden tab: the theme has changed all the same
  );
}
