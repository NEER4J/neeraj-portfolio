"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { SONG } from "./data";
import { hear, music } from "./music";

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

/** One song, in the bottom right corner. Silent, and not downloaded, until someone presses play. While it plays, the
 *  gumball listens and the hands' spark follows it (music.ts). On a phone it's the cover and the button. */
export function MusicPlayer() {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [at, setAt] = useState(0);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const listen = () => {
      if (audio.current) hear(audio.current.currentTime);
      raf = requestAnimationFrame(listen);
    };
    music.playing = true;
    listen();
    return () => {
      cancelAnimationFrame(raf);
      music.playing = false;
      music.level = 0;
    };
  }, [playing]);

  function toggle() {
    const el = audio.current;
    if (!el) return;
    setFailed(false);
    if (el.paused) el.play().catch((e: Error) => e.name !== "AbortError" && setFailed(true));
    else el.pause();
  }

  return (
    <section
      aria-label="Music player"
      className="v2-fade fixed bottom-4 right-4 z-50 flex items-center gap-3 border border-[var(--v2-line-strong)] bg-[var(--v2-bg)] p-2 sm:bottom-6 sm:right-6 sm:w-[296px]"
    >
      <audio
        ref={audio}
        src={SONG.src}
        preload="none"
        loop
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => setAt(e.currentTarget.currentTime)}
      />
      <Image src={SONG.cover} alt="" width={192} height={192} className="h-10 w-10 shrink-0 object-cover sm:h-12 sm:w-12" />
      <div className="hidden min-w-0 flex-1 sm:block">
        <div className="flex items-baseline justify-between gap-2">
          <p className="truncate text-[13px] text-[var(--v2-fg)]">{SONG.title}</p>
          <span className="shrink-0 text-[11px] tabular-nums text-[var(--v2-muted)]">
            {failed ? "Couldn\u2019t play it" : playing || at ? clock(at) : clock(SONG.seconds)}
          </span>
        </div>
        <p className="truncate text-[11px] text-[var(--v2-muted)]">{SONG.artist}</p>
        <input
          type="range"
          min={0}
          max={SONG.seconds}
          step={0.1}
          value={Math.min(at, SONG.seconds)}
          onChange={(e) => {
            const to = Number(e.currentTarget.value);
            if (audio.current) audio.current.currentTime = to;
            setAt(to);
          }}
          aria-label="Position in the song"
          aria-valuetext={`${clock(at)} of ${clock(SONG.seconds)}`}
          className="music-seek"
          style={{ "--at": `${(at / SONG.seconds) * 100}%` } as React.CSSProperties}
        />
      </div>
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? "Pause" : `Play ${SONG.title} by ${SONG.artist}`}
        className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--v2-fg)] text-[var(--v2-bg)] transition-transform active:scale-95"
      >
        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
          <path d={playing ? "M7 5h4v14H7zM13 5h4v14h-4z" : "M8 5v14l11-7z"} />
        </svg>
      </button>
    </section>
  );
}
