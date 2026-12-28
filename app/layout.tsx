import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Sans, Instrument_Serif, Playfair_Display, Press_Start_2P } from "next/font/google";
import "./globals.css";
import { CursorTrail } from "@/components/portfolio/cursor-trail";
import { ThemeScript } from "@/components/theme-script";
import { JsonLd } from "@/components/json-ld";
import { CONTACT, LINKS, SITE_URL } from "@/components/portfolio/data";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

// Fresh type system for the v2 page — a clean grotesque paired with an
// editorial serif for accents. Kept separate from the Geist stack the
// legacy shell uses.
const instrumentSans = Instrument_Sans({
  variable: "--font-instrument-sans",
  subsets: ["latin"],
});
const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
});
// Only for the name behind the hands (hands.tsx), which asks for it when it draws.
const playfair = Playfair_Display({
  variable: "--font-playfair",
  weight: "800",
  style: "italic",
  subsets: ["latin"],
  preload: false,
});
// Retro pixel font for the pixel pet's speech bubbles + particles.
const pressStart = Press_Start_2P({
  variable: "--font-press-start",
  weight: "400",
  subsets: ["latin"],
});

const SITE_NAME = "Neeraj Sharma";
const TITLE_DEFAULT = "Neeraj Sharma · Founder, Product Builder & Full-Stack Engineer";
const TITLE_TEMPLATE = "%s · Neeraj Sharma";
const DESCRIPTION =
  "Founder of Docsiv, product builder and full-stack engineer in Bangalore. Five years of building AI and SaaS products, including Govgrant.ca and SpeedIQ.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITLE_DEFAULT,
    template: TITLE_TEMPLATE,
  },
  description: DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: "Neeraj Kumar Sharma", url: SITE_URL }],
  creator: "Neeraj Kumar Sharma",
  publisher: "Neeraj Kumar Sharma",
  category: "technology",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "profile",
    siteName: SITE_NAME,
    title: TITLE_DEFAULT,
    description: DESCRIPTION,
    url: "/",
    locale: "en_US",
    firstName: "Neeraj",
    lastName: "Sharma",
    username: "NEER4J",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE_DEFAULT,
    description: DESCRIPTION,
    creator: "@NEER4J__",
    site: "@NEER4J__",
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  referrer: "origin-when-cross-origin",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0d" },
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
  ],
};

const PERSON = {
  "@type": "Person",
  "@id": `${SITE_URL}/#neeraj`,
  name: "Neeraj Sharma",
  alternateName: "Neeraj Kumar Sharma",
  url: `${SITE_URL}/`,
  image: `${SITE_URL}/neeraj-sharma.png`,
  jobTitle: "Founder and Full-Stack Engineer",
  description: DESCRIPTION,
  email: "mailto:ittsneeraj@gmail.com",
  worksFor: [
    { "@type": "Organization", name: "Docsiv", url: LINKS.docsiv },
    { "@type": "Organization", name: "Virtual Xcellence" },
  ],
  sameAs: CONTACT.filter((item) => item.href.startsWith("https://")).map((item) => item.href),
  knowsAbout: [
    "SaaS architecture",
    "AI agents",
    "Retrieval-augmented generation",
    "Model Context Protocol",
    "WebAssembly",
    "Real-time collaboration",
    "Next.js",
    "TypeScript",
    "PostgreSQL",
    "Product design",
    "Technical leadership",
  ],
  knowsLanguage: ["English", "Hindi"],
  alumniOf: { "@type": "CollegeOrUniversity", name: "Chhattisgarh Swami Vivekanand Technical University" },
  address: { "@type": "PostalAddress", addressLocality: "Bangalore", addressCountry: "IN" },
};

const SITE = {
  "@type": "WebSite",
  "@id": `${SITE_URL}/#site`,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  inLanguage: "en",
  publisher: { "@id": PERSON["@id"] },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSans.variable} ${instrumentSerif.variable} ${playfair.variable} ${pressStart.variable} h-full antialiased`}
    >
      <head>
        <ThemeScript />
        <JsonLd data={{ "@graph": [PERSON, SITE] }} />
      </head>
      <body className="v2-scope min-h-dvh">
        <CursorTrail />
        {children}
      </body>
    </html>
  );
}
