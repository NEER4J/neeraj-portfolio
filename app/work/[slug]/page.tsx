import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CASE_STUDIES, LINKS, SITE_URL, UPDATED } from "@/components/portfolio/data";
import { JsonLd } from "@/components/json-ld";
import { AsciiButton } from "@/components/portfolio/ascii-button";
import { ThemeToggle } from "@/components/portfolio/theme-toggle";
import { Loader } from "@/components/portfolio/loader";
import { Pet } from "@/components/portfolio/pet";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return CASE_STUDIES.map((study) => ({ slug: study.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const study = CASE_STUDIES.find((item) => item.slug === slug);
  if (!study) return {};
  const { title, description } = study.seo;
  const url = `/work/${study.slug}/`;
  const image = { url: `/og/${study.slug}.jpg`, width: 1200, height: 630, alt: `${study.name}, as it looks today` };
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "article", siteName: "Neeraj Sharma", title, description, url, images: [image], authors: [`${SITE_URL}/`] },
    twitter: { card: "summary_large_image", title, description, images: [image], creator: "@NEER4J__", site: "@NEER4J__" },
  };
}

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const study = CASE_STUDIES.find((item) => item.slug === slug);
  if (!study) notFound();

  return (
    <>
      <JsonLd
        data={{
          "@graph": [
            {
              "@type": "Article",
              headline: study.seo.title,
              description: study.seo.description,
              image: `${SITE_URL}/og/${study.slug}.jpg`,
              url: `${SITE_URL}/work/${study.slug}/`,
              mainEntityOfPage: `${SITE_URL}/work/${study.slug}/`,
              dateModified: UPDATED,
              inLanguage: "en",
              author: { "@id": `${SITE_URL}/#neeraj` },
              publisher: { "@id": `${SITE_URL}/#neeraj` },
              about: { "@type": "WebApplication", name: study.name, url: study.url },
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Neeraj Sharma", item: `${SITE_URL}/` },
                { "@type": "ListItem", position: 2, name: study.name, item: `${SITE_URL}/work/${study.slug}/` },
              ],
            },
          ],
        }}
      />
      <Loader />
      <Pet />
      <main className="mx-auto w-full max-w-[620px] px-6 pb-28 pt-14 sm:pt-20">
        <header className="v2-fade flex items-center justify-between">
          <Link href="/#work" aria-label="Back to selected work" className="inline-flex">
            <Image
              src="/neeraj-sharma.png"
              alt="Neeraj Sharma"
              width={96}
              height={96}
              priority
              className="h-10 w-10 rounded-full object-cover"
            />
          </Link>
          <ThemeToggle />
        </header>

        <article className="v2-fade mt-16" style={{ animationDelay: "60ms" }}>
          <Link href="/#work" className="v2-label">selected work</Link>
          <h1 className="mt-5 text-[32px] leading-[1.15] tracking-[-0.03em] text-[var(--v2-fg)] sm:text-[38px]">{study.name}</h1>
          <p className="mt-2 text-[13px] text-[var(--v2-muted)]">{study.label} · {study.year}</p>
          <p className="mt-6 text-[17px] leading-[1.72] text-[var(--v2-fg-soft)]">{study.summary}</p>
          <p className="mt-4 font-[family-name:var(--v2-mono)] text-[12px] uppercase tracking-[0.08em] text-[var(--gh3)]">{study.metric}</p>
          <AsciiButton href={study.url} label="Visit live site" name={study.name} className="mt-8 w-full sm:w-[260px]" />

          <div className="v2-backdrop mt-10 flex items-center justify-center overflow-hidden px-5 py-8 sm:px-8 sm:py-12">
            <Image src={study.image} alt={`${study.name} product interface`} width={1600} height={1000} priority className="h-auto w-full" />
          </div>

          {study.facts && (
            <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-7 sm:grid-cols-4 sm:gap-x-6">
              {study.facts.map((fact) => (
                <div key={fact.label} className="flex flex-col">
                  <dt className="order-2 mt-1.5 text-[13px] leading-[1.45] text-[var(--v2-muted)]">{fact.label}</dt>
                  <dd className="text-[24px] leading-none tracking-[-0.03em] tabular-nums text-[var(--v2-fg)]">{fact.value}</dd>
                </div>
              ))}
            </dl>
          )}

          <CaseSection label="the problem"><p>{study.problem}</p></CaseSection>
          <CaseSection label="technical context">
            <ul className="flex flex-col">
              {study.research.map((item) => <li key={item} className="border-t border-[var(--v2-line)] py-3 text-[15px] leading-[1.65] first:border-t-0 first:pt-0">{item}</li>)}
            </ul>
          </CaseSection>
          <CaseSection label="my role and technical scope"><p>{study.role}</p></CaseSection>
          <CaseSection label="architecture and engineering decisions">
            <ol className="flex flex-col">
              {study.decisions.map((decision) => (
                <li key={decision} className="border-t border-[var(--v2-line)] py-3.5 text-[15px] leading-[1.65] text-[var(--v2-fg-soft)] first:border-t-0 first:pt-0">{decision}</li>
              ))}
            </ol>
          </CaseSection>

          {study.deepDives && (
            <CaseSection label="the hard parts">
              <div className="flex flex-col gap-9">
                {study.deepDives.map((part) => (
                  <div key={part.title}>
                    <h3 className="text-[17px] tracking-[-0.01em] text-[var(--v2-fg)]">{part.title}</h3>
                    <p className="mt-2">{part.text}</p>
                  </div>
                ))}
              </div>
            </CaseSection>
          )}

          <div className="mt-20 grid gap-14 sm:grid-cols-2 sm:gap-8">
            <ListSection label="what shipped" items={study.shipped} />
            <ListSection label="outcomes" items={study.outcomes} />
          </div>

          <CaseSection label="engineering priorities">
            <ul className="flex flex-col">
              {study.nextMetrics.map((item) => <li key={item} className="border-t border-[var(--v2-line)] py-3 text-[15px] leading-[1.65] first:border-t-0 first:pt-0">{item}</li>)}
            </ul>
          </CaseSection>

          <CaseSection label="what I learned"><p>{study.learning}</p></CaseSection>

          <CaseSection label="engineering strengths demonstrated">
            <ul className="flex flex-col">
              {study.demonstrates.map((item) => <li key={item} className="border-t border-[var(--v2-line)] py-3 text-[15px] text-[var(--v2-fg-soft)] first:border-t-0 first:pt-0">{item}</li>)}
            </ul>
          </CaseSection>

          <CaseSection label="more work">
            <ul className="flex flex-col">
              {CASE_STUDIES.filter((other) => other.slug !== study.slug).map((other) => (
                <li key={other.slug} className="border-t border-[var(--v2-line)] py-3 first:border-t-0 first:pt-0">
                  <a href={`/work/${other.slug}/`} className="group flex items-baseline justify-between gap-4 text-[15px] text-[var(--v2-fg)]">
                    <span>
                      <span className="v2-link">{other.name}</span>{" "}
                      <span className="text-[13px] text-[var(--v2-muted)]">{other.metric}</span>
                    </span>
                    <span aria-hidden className="text-[var(--v2-muted)] transition-transform group-hover:translate-x-0.5">→</span>
                  </a>
                </li>
              ))}
            </ul>
          </CaseSection>

          <footer className="v2-fade mt-20 border-t border-[var(--v2-line)] pt-6">
            <p className="text-[15px] leading-[1.72] text-[var(--v2-fg-soft)]">Want to discuss the engineering behind the build?</p>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[15px]">
              <a href="mailto:ittsneeraj@gmail.com" className="v2-link text-[var(--v2-fg)]">Email Neeraj</a>
              <a href={study.url} target="_blank" rel="noreferrer" className="v2-link text-[var(--v2-fg)]">Visit {study.name} ↗</a>
              <a href={LINKS.resume} className="v2-link text-[var(--v2-fg)]">Full-stack resume</a>
            </div>
          </footer>
        </article>
      </main>
    </>
  );
}

function CaseSection({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="v2-fade mt-20 scroll-mt-8 border-t border-[var(--v2-line)] pt-6" style={{ animationDelay: "60ms" }}>
      <h2 className="v2-label mb-6">{label}</h2>
      <div className="text-[15px] leading-[1.72] text-[var(--v2-fg-soft)]">{children}</div>
    </section>
  );
}

function ListSection({ label, items }: { label: string; items: string[] }) {
  return (
    <section className="v2-fade" style={{ animationDelay: "60ms" }}>
      <h2 className="v2-label mb-6">{label}</h2>
      <ul className="flex flex-col">
        {items.map((item) => <li key={item} className="border-t border-[var(--v2-line)] py-3 text-[15px] leading-[1.6] text-[var(--v2-fg-soft)] first:border-t-0 first:pt-0">{item}</li>)}
      </ul>
    </section>
  );
}
