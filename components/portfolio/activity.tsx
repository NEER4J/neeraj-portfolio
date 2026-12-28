"use client";

import { useEffect, useRef, useState } from "react";
import { getContributions, type ContribDay } from "./github";

type Cell = ContribDay | null;

const fmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC", // the days are plain dates: in the visitor's own zone they could slip by one
});

const REFRESH_AFTER = 10 * 60 * 1000;

function label(d: ContribDay) {
  const n = d.count === 1 ? "1 contribution" : `${d.count} contributions`;
  return `${fmt.format(new Date(d.date))} · ${n}`;
}

/** The contribution grid. `initial` is what the build saw; the browser fetches today's on arrival, and again when
 *  someone comes back to the tab later. */
export function Activity({ user, initial }: { user: string; initial: ContribDay[] }) {
  const [days, setDays] = useState(initial);
  const wrapRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<{ x: number; y: number; text: string } | null>(null);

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

  // A year is wider than the column: start at today, not a year ago.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, [days]);

  if (!days.length) return null;

  // Pad the front so the first column starts on the correct weekday (Sun = 0),
  // then Tailwind's grid-flow-col + grid-rows-7 lays the days out as GitHub does.
  const firstDow = new Date(days[0].date).getUTCDay();
  const cells: Cell[] = [...Array.from({ length: firstDow }, () => null), ...days];
  const total = days.reduce((s, d) => s + d.count, 0);

  function onEnter(e: React.MouseEvent<HTMLDivElement>, d: ContribDay) {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const cr = e.currentTarget.getBoundingClientRect();
    const pr = wrap.getBoundingClientRect();
    setTip({ x: cr.left - pr.left + cr.width / 2, y: cr.top - pr.top, text: label(d) });
  }

  return (
    <section className="v2-fade mt-20" style={{ animationDelay: "60ms" }}>
      <div className="mb-6 flex items-baseline justify-between gap-4">
        <h2 className="v2-label">activity</h2>
        <span className="text-[13px] text-[var(--v2-muted)]">
          {total.toLocaleString()} contributions in the last year
        </span>
      </div>

      <div ref={wrapRef} className="relative">
        <div ref={scrollRef} className="no-scrollbar overflow-x-auto pb-1">
          <div className="grid w-max grid-flow-col grid-rows-7 gap-[3px]">
            {cells.map((c, i) =>
              c ? (
                <div
                  key={c.date}
                  onMouseEnter={(e) => onEnter(e, c)}
                  onMouseLeave={() => setTip(null)}
                  className="h-[11px] w-[11px] rounded-[2px] transition-colors"
                  style={{ background: `var(--gh${c.level})` }}
                />
              ) : (
                <div key={`pad-${i}`} className="h-[11px] w-[11px]" />
              ),
            )}
          </div>
        </div>

        {tip && (
          <div
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md bg-[var(--v2-fg)] px-2.5 py-1 text-[12px] font-medium text-[var(--v2-bg)] shadow-sm"
            style={{ left: tip.x, top: tip.y - 8 }}
          >
            {tip.text}
          </div>
        )}
      </div>
    </section>
  );
}
