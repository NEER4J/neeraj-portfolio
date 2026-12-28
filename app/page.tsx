import Image from "next/image";
import { ThemeToggle } from "@/components/portfolio/theme-toggle";
import { LocalTime } from "@/components/portfolio/local-time";
import { WorkSlider } from "@/components/portfolio/work-slider";
import { Activity } from "@/components/portfolio/activity";
import { AsciiName } from "@/components/portfolio/ascii-name";
import { Hands } from "@/components/portfolio/hands";
import { MusicPlayer } from "@/components/portfolio/music-player";
import { Pet } from "@/components/portfolio/pet";
import { Loader } from "@/components/portfolio/loader";
import { SideNav } from "@/components/portfolio/side-nav";
import { getContributions } from "@/components/portfolio/github";
import { JsonLd } from "@/components/json-ld";
import {
  INTRO,
  LINKS,
  SITE_URL,
  SONG,
  UPDATED,
  EXPERIENCE,
  SERVICES,
  STACK,
  NOW,
  NOW_UPDATED,
  CONTACT,
  CALL,
  FOOTER_NOTE,
} from "@/components/portfolio/data";

const linkCls = "v2-link text-[var(--v2-fg)] decoration-[var(--v2-line-strong)]";

export default async function HomePage() {
  const contributions = await getContributions("NEER4J");

  return (
    <>
      <JsonLd
        data={{
          "@type": "ProfilePage",
          "@id": `${SITE_URL}/#page`,
          url: `${SITE_URL}/`,
          name: "Neeraj Sharma",
          inLanguage: "en",
          dateModified: UPDATED,
          isPartOf: { "@id": `${SITE_URL}/#site` },
          mainEntity: { "@id": `${SITE_URL}/#neeraj` },
        }}
      />
      <Loader />
      <Pet />
      <SideNav />
      {SONG.cleared && <MusicPlayer />}
      <div className="mx-auto w-full max-w-[620px] px-6 pb-10 pt-14 sm:pt-20">
      {/* Header ------------------------------------------------------- */}
      <header className="v2-fade flex items-center justify-between">
        <a href="#hello" aria-label="Neeraj Sharma" className="inline-flex">
          <Image
            src="/neeraj-sharma.png"
            alt="Neeraj Sharma"
            width={96}
            height={96}
            priority
            className="h-10 w-10 rounded-full object-cover"
          />
        </a>
        <ThemeToggle />
      </header>

      {/* Intro -------------------------------------------------------- */}
      <section
        id="hello"
        className="v2-fade mt-16 scroll-mt-8"
        style={{ animationDelay: "60ms" }}
      >
        <h1 className="text-[22px] leading-[1.55] tracking-[-0.015em] text-[var(--v2-fg)]">
          Hey, I&apos;m{" "}
          <a
            href={LINKS.linkedin}
            target="_blank"
            rel="noreferrer"
            className="v2-link decoration-[var(--v2-line-strong)]"
          >
            {INTRO.name}
          </a>
          , {INTRO.role}.
        </h1>
        <div className="mt-6 space-y-5 text-[16px] leading-[1.72] text-[var(--v2-fg-soft)]">
          <p>{INTRO.before}</p>
          <p>
            I&apos;m the founder of{" "}
            <a href={LINKS.docsiv} target="_blank" rel="noreferrer" className={linkCls}>
              Docsiv
            </a>
            , an AI workspace for creating and delivering client work, now
            serving users internationally.
          </p>
          <p>
            At{" "}
            <span className="font-medium text-[var(--v2-fg)]">Virtual Xcellence</span>
            , I lead engineering for AI products, including{" "}
            <a href={LINKS.govgrant} target="_blank" rel="noreferrer" className={linkCls}>
              Govgrant.ca
            </a>{" "}
            and{" "}
            <a href={LINKS.speediq} target="_blank" rel="noreferrer" className={linkCls}>
              SpeedIQ
            </a>
            .
          </p>
          <p>{INTRO.after}</p>
        </div>
      </section>

      {/* Selected work ----------------------------------------------- */}
      <section
        id="work"
        className="v2-fade mt-20 scroll-mt-8"
        style={{ animationDelay: "140ms" }}
      >
        <h2 className="v2-label mb-6">selected work</h2>
        <WorkSlider />
      </section>

      {/* Experience -------------------------------------------------- */}
      <Section id="about" label="experience" delay="60ms">
        <ul>
          {EXPERIENCE.map((r) => (
            <li
              key={r.title + r.org}
              className="grid grid-cols-[minmax(0,7.5rem)_1fr] gap-4 border-t border-[var(--v2-line)] py-4 first:border-t-0"
            >
              <span className="pt-0.5 text-[13px] tabular-nums text-[var(--v2-muted)]">
                {r.period}
              </span>
              <span className="text-[15px] tracking-[-0.01em] text-[var(--v2-fg)]">
                {r.title}{" "}
                <span className="text-[var(--v2-muted)]">{r.org}</span>
              </span>
            </li>
          ))}
        </ul>
      </Section>

      {/* Engineering + stack ----------------------------------------- */}
      <Section label="engineering" delay="60ms">
        {/* The gaps are the lines: the grid's own colour showing between the cells. */}
        <ul className="grid grid-cols-2 gap-px border border-[var(--v2-line)] bg-[var(--v2-line)] sm:grid-cols-3">
          {SERVICES.map((item, i) => (
            <li
              key={item}
              className="flex min-h-[116px] flex-col justify-between gap-5 bg-[var(--v2-bg)] p-4 last:col-span-2 last:min-h-0 sm:last:col-span-1 sm:last:min-h-[116px]"
            >
              <span aria-hidden className="font-[family-name:var(--v2-mono)] text-[11px] tabular-nums text-[var(--v2-muted)]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="text-pretty text-[14px] leading-[1.4] tracking-[-0.01em] text-[var(--v2-fg)]">{item}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section label="stack" delay="60ms">
        <dl>
          {STACK.map((row) => (
            <div
              key={row.area}
              className="grid grid-cols-[minmax(0,6rem)_1fr] items-baseline gap-4 border-t border-[var(--v2-line)] py-3 first:border-t-0 first:pt-0 sm:grid-cols-[minmax(0,7.5rem)_1fr]"
            >
              <dt className="text-[13px] text-[var(--v2-muted)]">{row.area}</dt>
              <dd className="text-[15px] leading-[1.5] tracking-[-0.01em] text-[var(--v2-fg)]">{row.tools}</dd>
            </div>
          ))}
        </dl>
      </Section>

      {/* Now --------------------------------------------------------- */}
      <section id="now" className="v2-fade mt-20 scroll-mt-8" style={{ animationDelay: "60ms" }}>
        <div className="mb-6 flex items-baseline justify-between gap-4">
          <h2 className="v2-label">now</h2>
          <span className="text-[13px] text-[var(--v2-muted)]">{NOW_UPDATED}</span>
        </div>
        <ul className="flex flex-col">
          {NOW.map((item) => (
            <li
              key={item.text}
              className="flex items-start gap-3 border-t border-[var(--v2-line)] py-3 first:border-t-0 first:pt-0"
            >
              <span
                aria-hidden
                className={`mt-[7px] h-[6px] w-[6px] shrink-0 rounded-[2px] ${
                  item.live ? "bg-[var(--gh3)] pulse-soft" : "bg-[var(--v2-faint)]"
                }`}
              />
              {item.href ? (
                <a
                  href={item.href}
                  target={item.href.startsWith("/") ? undefined : "_blank"}
                  rel="noreferrer"
                  className="group inline-flex items-baseline gap-1.5 text-[15px] leading-[1.55] text-[var(--v2-fg-soft)]"
                >
                  <span className="v2-link decoration-[var(--v2-line-strong)]">
                    {item.text}
                  </span>
                  <span
                    aria-hidden
                    className="text-[12px] text-[var(--v2-muted)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  >
                    {item.href.startsWith("/") ? "→" : "↗"}
                  </span>
                </a>
              ) : (
                <span
                  className={`text-[15px] leading-[1.55] ${
                    item.live ? "text-[var(--v2-fg)]" : "text-[var(--v2-fg-soft)]"
                  }`}
                >
                  {item.text}
                </span>
              )}
            </li>
          ))}
        </ul>
      </section>

      {/* Contact ----------------------------------------------------- */}
      <Section id="contact" label="contact" delay="60ms">
        <div className="space-y-4 text-[15px] leading-[1.72] text-[var(--v2-fg-soft)]">
          <p>
            I&apos;m open to senior engineering and hands-on technical leadership
            roles across AI and SaaS. I bring a founder&apos;s perspective to
            product development, with the ability to own architecture, design and
            delivery while staying close to the code.
          </p>
          <p>
            Let&apos;s start with a{" "}
            <a href={CALL} target="_blank" rel="noreferrer" className={linkCls}>
              30-minute conversation
            </a>
            .
          </p>
        </div>
        <ul className="mt-5 flex flex-col">
          {CONTACT.map((c) => (
            <li key={c.label} className="border-t border-[var(--v2-line)] first:border-t-0">
              <a
                href={c.href}
                target={c.href.startsWith("mailto:") ? undefined : "_blank"}
                rel="noreferrer"
                className="group flex items-center justify-between gap-4 py-3.5 text-[15px] text-[var(--v2-fg)]"
              >
                <span className="inline-flex min-w-0 items-baseline gap-2.5">
                  <span className="v2-link decoration-[var(--v2-line-strong)]">
                    {c.label}
                  </span>
                  <span className="truncate text-[13px] text-[var(--v2-muted)]">
                    {c.handle}
                  </span>
                </span>
                <span
                  aria-hidden
                  className="shrink-0 text-[12px] text-[var(--v2-muted)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                >
                  ↗
                </span>
              </a>
            </li>
          ))}
        </ul>
      </Section>

      {/* Activity ---------------------------------------------------- */}
      <Activity user="NEER4J" initial={contributions} />

      {/* Footer ------------------------------------------------------ */}
      <footer className="v2-fade mt-8 grid grid-cols-[1fr_auto_1fr] items-center border-t border-[var(--v2-line)] pt-6 text-[12px] text-[var(--v2-muted)]">
        <LocalTime />
        <AsciiName />
        <span className="text-right">{FOOTER_NOTE}</span>
      </footer>
      </div>

      {/* The very end ------------------------------------------------ */}
      <Hands />
    </>
  );
}

function Section({
  id,
  label,
  delay,
  children,
}: {
  id?: string;
  label: string;
  delay?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className="v2-fade mt-20 scroll-mt-8"
      style={delay ? { animationDelay: delay } : undefined}
    >
      <h2 className="v2-label mb-6">{label}</h2>
      {children}
    </section>
  );
}
