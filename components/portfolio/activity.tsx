"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AsciiPainter, clamp } from "./ascii";
import { getContributions, type ContribDay } from "./github";

const REFRESH_AFTER = 10 * 60 * 1000;
const FRAME = 1000 / 30;
/** The picture, top to bottom in pixels: the towers, a breath, then the seven days of each week. */
const SKY = 168;
const GAP = 8;

// The days are plain dates: read in the visitor's own zone they could slip by one.
const dateIn = (options: Intl.DateTimeFormatOptions) => {
  const format = new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" });
  return (date: string) => format.format(new Date(date));
};
const dayMonth = dateIn({ day: "numeric", month: "long" });
const shortDay = dateIn({ day: "numeric", month: "short" });
const month = dateIn({ month: "short" });
const weekday = dateIn({ weekday: "long" });

const count = (n: number) => `${n.toLocaleString("en-US")} ${n === 1 ? "contribution" : "contributions"}`;

type Week = { days: (ContribDay | null)[]; total: number; height: number };

/** Weeks as GitHub draws them, Sunday first. Heights are on a square root, so one huge week doesn't flatten the year. */
function toWeeks(days: ContribDay[]): Week[] {
  const cells = [...Array.from({ length: new Date(days[0].date).getUTCDay() }, () => null), ...days];
  const weeks = Array.from({ length: Math.ceil(cells.length / 7) }, (_, i) => {
    const week = cells.slice(i * 7, i * 7 + 7);
    return { days: week, total: week.reduce((sum, d) => sum + (d?.count ?? 0), 0), height: 0 };
  });
  const top = Math.max(1, ...weeks.map((w) => w.total));
  return weeks.map((w) => ({ ...w, height: Math.sqrt(w.total / top) }));
}

function toStats(days: ContribDay[]) {
  let longest = 0;
  let run = 0;
  for (const d of days) {
    run = d.count ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  // Today isn't over: an empty one doesn't end the streak.
  let current = 0;
  for (let i = days.length - (days[days.length - 1].count ? 1 : 2); i >= 0 && days[i].count; i--) current++;
  const best = days.reduce((a, d) => (d.count > a.count ? d : a));
  const byWeekday = new Map<string, number>();
  for (const d of days) byWeekday.set(weekday(d.date), (byWeekday.get(weekday(d.date)) ?? 0) + d.count);
  const busiest = [...byWeekday].reduce((a, b) => (b[1] > a[1] ? b : a))[0];
  const inDays = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;
  return [
    { label: "current streak", value: inDays(current) },
    { label: "longest streak", value: inDays(longest) },
    { label: `best day, ${shortDay(best.date)}`, value: best.count.toLocaleString("en-US") },
    { label: "busiest weekday", value: busiest },
  ];
}

/** The last year on GitHub as a skyline: a tower of dithered characters for each week, over its seven days. `initial` is
 *  what the build saw; the browser fetches today's on arrival, and again when someone comes back to the tab later. */
export function Activity({ user, initial }: { user: string; initial: ContribDay[] }) {
  const [days, setDays] = useState(initial);
  const [picked, setPicked] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const weeksRef = useRef<Week[]>([]);
  const redraw = useRef<() => void>(() => {});

  const weeks = useMemo(() => (days.length ? toWeeks(days) : []), [days]);
  const stats = useMemo(() => (days.length ? toStats(days) : []), [days]);
  const total = days.reduce((sum, d) => sum + d.count, 0);
  const shown = days.length > 0;

  useEffect(() => {
    let alive = true;
    let last = 0;
    const refresh = async () => {
      if (document.hidden || Date.now() - last < REFRESH_AFTER) return;
      last = Date.now();
      const fresh = await getContributions(user);
      if (!alive) return;
      if (fresh.length) setDays(fresh);
      else last = 0; // it failed: keep what's shown and ask again next time
    };
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      alive = false;
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [user]);

  useEffect(() => {
    weeksRef.current = weeks;
    redraw.current();
  }, [weeks]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const night = window.matchMedia("(prefers-color-scheme: dark)");
    const paint = new AsciiPainter(canvas, ctx);

    let pitch = 10; // one week's width
    let levels: string[] = [];
    let ember = "";
    let began = 0; // when the towers started rising
    let at: { x: number; y: number } | null = null;
    let warmth = 0; // how much the skyline leans towards the cursor, 0 to 1
    let lastX = 0;

    function dress() {
      pitch = canvas!.clientWidth / Math.max(1, weeksRef.current.length);
      canvas!.style.height = `${SKY + GAP + pitch * 7}px`;
      paint.cellW = pitch / 2; // two characters to a week
      paint.cellH = 7;
      paint.dress(["--gh1", "--gh2", "--gh3", "--gh4", "--c-ember"]);
      const look = getComputedStyle(canvas!);
      levels = [0, 1, 2, 3, 4].map((n) => look.getPropertyValue(`--gh${n}`).trim());
      ember = look.getPropertyValue("--c-ember").trim();
    }

    /** What the cursor is on: a week, and in the lower part one of its days. */
    function find() {
      if (!at) return null;
      const w = Math.floor(at.x / pitch);
      const week = weeksRef.current[w];
      if (!week) return null;
      const d = Math.floor((at.y - SKY - GAP) / pitch);
      return { w, week, d: d >= 0 && d < 7 && week.days[d] ? d : -1 };
    }

    function draw(now: number) {
      const all = weeksRef.current;
      const on = find();
      const rows = Math.floor(SKY / paint.cellH);
      const t = now / 1000;
      paint.clear();
      all.forEach((week, w) => {
        // They rise one after another, left to right, and settle.
        const grown = still.matches ? 1 : clamp((now - began - w * 16) / 900);
        const rise = began ? 1 - (1 - grown) ** 3 : 0;
        const near = warmth * Math.exp(-((((w + 0.5) * pitch - lastX) / 34) ** 2));
        const tall = Math.min(1, week.height * (0.86 + 0.14 * near) + 0.05 * near) * rise * rows;
        const latest = w === all.length - 1;
        for (let up = 0; up < tall; up++) {
          const fromTop = tall - up;
          for (let side = 0; side < 2; side++) {
            const flicker = still.matches ? 0 : 0.1 * Math.sin(t * 1.7 + w * 1.9 + up * 0.8 + side * 2.4);
            // Dense at the roof, thinning towards the ground, like lit floors.
            const value = clamp((0.34 + 0.6 * Math.exp(-fromTop / 5) + flicker + 0.35 * near) * Math.min(1, fromTop));
            const lit = on?.w === w || (latest && fromTop < 3);
            paint.put(w * 2 + side, rows - 1 - up, value, lit ? 4 : fromTop < 2.5 ? 3 : fromTop < 6 ? 2 : 1);
          }
        }
      });
      paint.show();

      // The days, in page pixels over the characters.
      const ratio = canvas!.width / canvas!.clientWidth;
      const box = Math.max(2, pitch - Math.max(1.5, pitch * 0.2));
      ctx!.setTransform(ratio, 0, 0, ratio, 0, 0);
      all.forEach((week, w) => {
        const seen = still.matches ? 1 : began ? clamp((now - began - w * 16) / 400) : 0;
        if (!seen) return;
        week.days.forEach((day, d) => {
          if (!day) return;
          const dim = on && on.w !== w ? 0.55 : 1;
          ctx!.globalAlpha = seen * dim;
          ctx!.fillStyle = on?.w === w && on.d === d ? ember : levels[day.level];
          ctx!.fillRect(w * pitch, SKY + GAP + d * pitch, box, box);
        });
      });
      ctx!.globalAlpha = 1;
      ctx!.setTransform(1, 0, 0, 1, 0, 0);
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
        warmth += ((at ? 1 : 0) - warmth) * (still.matches ? 1 : Math.min(1, dt * 8));
        draw(now);
      }
      if (!still.matches) wake();
    }
    function wake() {
      if (!raf) raf = requestAnimationFrame(frame);
    }
    function refit() {
      if (!weeksRef.current.length) return;
      dress();
      last = 0;
      wake();
    }
    redraw.current = refit;

    const point = (e: PointerEvent) => {
      const edge = canvas.getBoundingClientRect();
      at = { x: e.clientX - edge.left, y: e.clientY - edge.top };
      lastX = at.x;
      const on = find();
      const day = on && on.d >= 0 ? on.week.days[on.d] : null;
      const first = on?.week.days.find((d) => d);
      setPicked(day ? `${dayMonth(day.date)} · ${count(day.count)}` : on && first ? `Week of ${dayMonth(first.date)} · ${count(on.week.total)}` : null);
      last = still.matches ? 0 : last;
      wake();
    };
    const leave = () => {
      at = null;
      setPicked(null);
      wake();
    };
    const lift = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") leave();
    };

    let width = 0;
    const sized = new ResizeObserver(() => {
      if (canvas.clientWidth === width) return; // only its own height changed
      width = canvas.clientWidth;
      refit();
    });
    const seen = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        if (!began && entry.intersectionRatio > 0.45) began = performance.now();
        wake();
      },
      { threshold: [0, 0.5] },
    );
    const themed = new MutationObserver(refit);
    sized.observe(canvas);
    seen.observe(canvas);
    themed.observe(document.documentElement, { attributes: true, attributeFilter: ["data-v2-theme"] });
    night.addEventListener("change", refit);
    document.addEventListener("visibilitychange", wake);
    canvas.addEventListener("pointermove", point);
    canvas.addEventListener("pointerdown", point);
    canvas.addEventListener("pointerup", lift);
    canvas.addEventListener("pointerleave", leave);
    canvas.addEventListener("pointercancel", leave);
    void document.fonts?.ready.then(refit);
    return () => {
      cancelAnimationFrame(raf);
      raf = -1; // nothing may start it again
      redraw.current = () => {};
      sized.disconnect();
      seen.disconnect();
      themed.disconnect();
      night.removeEventListener("change", refit);
      document.removeEventListener("visibilitychange", wake);
      canvas.removeEventListener("pointermove", point);
      canvas.removeEventListener("pointerdown", point);
      canvas.removeEventListener("pointerup", lift);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("pointercancel", leave);
    };
  }, [shown]);

  if (!shown) return null;

  // A month's name goes over the first full week it starts in.
  const months = weeks.flatMap((week, i) => {
    const start = week.days.find((d) => d && d.date.endsWith("-01"));
    return start && i < weeks.length - 2 ? [{ name: month(start.date), left: (i / weeks.length) * 100 }] : [];
  });

  return (
    <section className="v2-fade mt-20" style={{ animationDelay: "60ms" }}>
      <div className="mb-6 flex items-baseline justify-between gap-4">
        <h2 className="v2-label">activity</h2>
        <span className={`text-right text-[13px] tabular-nums ${picked ? "text-[var(--v2-fg)]" : "text-[var(--v2-muted)]"}`}>
          {picked ?? `${count(total)} in the last year`}
        </span>
      </div>

      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`A skyline of the last year on GitHub, a tower for each week: ${count(total)}`}
        className="skyline"
      />
      <div aria-hidden className="relative mt-2 h-4 font-[family-name:var(--v2-mono)] text-[9px] uppercase text-[var(--v2-muted)] sm:text-[10px]">
        {months.map((m) => (
          <span key={m.left} className="absolute top-0" style={{ left: `${m.left}%` }}>
            {m.name}
          </span>
        ))}
      </div>

      <dl className="mt-7 grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="flex flex-col">
            <dt className="order-2 mt-1.5 text-[13px] text-[var(--v2-muted)]">{stat.label}</dt>
            <dd className="text-[20px] leading-none tracking-[-0.02em] tabular-nums text-[var(--v2-fg)]">{stat.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
