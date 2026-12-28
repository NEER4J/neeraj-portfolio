// Engineering and technical-leadership content shared by the portfolio pages.

/** The address the site is really served at: the one without www redirects here. Pages end in a slash (next.config.ts). */
export const SITE_URL = "https://www.itsneeraj.com";

export const LINKS = {
  linkedin: "https://linkedin.com/in/neer4j",
  github: "https://github.com/NEER4J",
  x: "https://x.com/NEER4J__",
  docsiv: "https://docsiv.com",
  govgrant: "https://govgrant.ca",
  speediq: "https://www.speediq.ai/",
  resume: "/Neeraj_Sharma_Full_Stack_Engineering_Resume.pdf",
};

export const PROFILE = {
  name: "Neeraj Sharma",
  role: "Full-Stack Engineer & Technical Lead",
  headline: "I build AI and SaaS products, and lead the engineering that makes them work.",
  summary:
    "Full-stack engineer with 5+ years building AI and SaaS products across frontend, backend, data, and integrations. I stay hands-on while owning technical direction, architecture, and delivery from the first version through production.",
};

export const INTRO = {
  name: PROFILE.name,
  role: "a founder, product builder and full-stack engineer",
  before:
    "For over five years, I've been building software at the intersection of engineering, design and AI.",
  after: "I like building thoughtful products that make complex things simple.",
};

export const METRICS = [
  { value: "5 years", label: "building products" },
  { value: "3,000+", label: "users served" },
  { value: "100k+", label: "messages delivered" },
  { value: "40%", label: "support workload reduced" },
];

export type CaseStudy = {
  slug: string;
  name: string;
  label: string;
  year: string;
  url: string;
  image: string;
  metric: string;
  summary: string;
  /** What search results and shared links show. */
  seo: { title: string; description: string };
  /** Short facts under the picture. Only what the product shows publicly. */
  facts?: { value: string; label: string }[];
  problem: string;
  research: string[];
  role: string;
  decisions: string[];
  /** The hard parts, each told on its own. */
  deepDives?: { title: string; text: string }[];
  shipped: string[];
  outcomes: string[];
  nextMetrics: string[];
  learning: string;
  demonstrates: string[];
};

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: "docsiv",
    name: "Docsiv",
    label: "AI SaaS · founder and lead engineer",
    year: "2026",
    url: LINKS.docsiv,
    image: "/projects/docsiv-2026-12.webp",
    metric: "1,000+ users, live since October 2026",
    summary:
      "An AI workspace where agencies and freelancers pitch, propose, send, get signed, onboard clients and deliver the work. Seventeen editors, one AI that works inside all of them, and a branded portal for every client.",
    seo: {
      title: "Docsiv case study: an AI workspace for client work",
      description:
        "How I built Docsiv: seventeen browser editors, AI agents that operate them, live co-editing, e-signatures and client portals, with 1,000+ users.",
    },
    facts: [
      { value: "1,000+", label: "users, internationally" },
      { value: "17", label: "editors, from proposals to PSD and DXF files" },
      { value: "600+", label: "templates, searchable by meaning and look" },
      { value: "42", label: "connected apps the AI can work with" },
    ],
    problem:
      "A small agency writes the proposal in one app, builds the deck in another, sends the contract through a signing tool, makes the invoice in a spreadsheet and shares files from a drive. Each step loses the brand, the context and any idea of what the client did with it. The first version of Docsiv, earlier in 2026, covered proposals and reports. In October I rebuilt it from scratch around the whole path, from first pitch to finished work.",
    research: [
      "Clients send real files: Word, Excel, PowerPoint, Photoshop, Illustrator, InDesign, PDF and CAD. Opening them properly needs desktop-class engines, not a rich-text box.",
      "An AI that only writes text into a chat leaves the person to do the layout. It has to operate the editor, see the result and fix it.",
      "The people reading and signing are clients without accounts, so sending, approval, signing and the portal need their own access rules, separate from the team's workspace.",
    ],
    role:
      "I'm the founder and the engineer. I design and build all of it: the editors' runtime, the AI, the data model and access rules, billing, the client portal, the public site and the release pipeline. I also decide what gets removed. Video, audio and motion editors were built, then cut because they were too heavy in a browser and off the point for agencies.",
    decisions: [
      "Two families of editor behind one contract. Web-native editors handle proposals, reports, decks, forms and invoices; open-source Rust engines, patched and compiled to WebAssembly, handle Office, Photoshop, Illustrator, InDesign and PDF files. Files, autosave, comments and the AI treat both the same way.",
      "The AI gets tools, not a text box. It runs an editor's own commands, takes screenshots to check its work, and saves a checkpoint before each reply's first change, so a person can undo it.",
      "Leave visible gaps instead of inventing. When a client name, a price or a date isn't known, the document says [Add: launch date] and the reply says so.",
      "Workspaces own the plan, the credits and the files. Access is enforced in Postgres with row-level security, not only in the interface.",
      "Docsiv is also an MCP server, with OAuth, so people can find, make and send their work from Claude, ChatGPT or Cursor.",
    ],
    deepDives: [
      {
        title: "Desktop editors in a browser tab",
        text: "The engines are 4 to 19 MB compressed, and the wait lands right after someone signs up. I moved them to a CDN with an edge near the visitor, split the downloads into pieces that resume after a dropped connection, and start fetching while the person is still signing up. Measured from Mumbai, one engine went from 0.09 MB/s to 2.4 MB/s. Editors then stay open in the background as people move around the app.",
      },
      {
        title: "An AI that carries long jobs through",
        text: "A single request can take dozens of steps across an editor. Each step is saved, so a lost connection picks up where it was instead of starting, and charging, again. Prompts are ordered so the provider's cache covers most of every step, older editor output is shortened, and long PDFs and workbooks of up to 100,000 rows are searched and calculated with tools rather than pasted into the prompt.",
      },
      {
        title: "Working on the same file at once",
        text: "Every file has its own private live room. Pages merge with Yjs over Supabase Realtime, with cursors and selections shown as presence. When someone loses access, the room's address changes and they drop out of it, so removing a person takes effect while the file is open.",
      },
      {
        title: "From sent to signed",
        text: "Each recipient gets their own link, and the sender sees who opened it and how long they spent on each page. Clients accept, ask for changes or sign without an account. When everyone has signed, all sides get the signed PDF and a certificate of completion, and accepting can open the client's portal with an onboarding form and a first task.",
      },
      {
        title: "Making it work on a phone",
        text: "Document editors are usually built for a desktop and left there. In December 2026 I reworked the whole app for phones, with tools under the thumb, sheets that pull up from the bottom, and the same care for signing, approving and the client portal.",
      },
    ],
    shipped: [
      "Editors for proposals, reports, presentations, documents, spreadsheets, designs, vectors, photos, PDFs, forms, invoices, whiteboards and notes",
      "Docsiv AI in every editor, with web research, brand extraction, memory and 42 connected apps",
      "Tracked links, approvals, e-signatures and branded client portals on custom domains",
      "Brand kits, comments, live co-editing, version history, plans and credit billing",
    ],
    outcomes: [
      "Rebuilt the product and took it live on 29 October 2026; it now has more than 1,000 users",
      "Shipping to production every week, with a public changelog",
      "One set of files, access, sharing and AI that a new editor can plug into",
    ],
    nextMetrics: [
      "How quickly a new person gets from sign-up to a document worth sending",
      "Time until an editor is ready, by region and connection",
      "AI cost and quality for each kind of document",
      "How many sent documents are read, accepted and signed",
    ],
    learning:
      "Making a document is the easy part to demo and the smaller part of the value. The harder and more useful work is everything around it: opening the file a client really sent, leaving honest gaps, getting it read and signed, and still working when the connection drops.",
    demonstrates: [
      "Owning a product from idea to production",
      "AI agents that operate real software",
      "WebAssembly, real-time and document engineering",
      "Multi-tenant access, billing and signing",
    ],
  },
  {
    slug: "govgrant",
    name: "Govgrant.ca",
    label: "AI grant matching · lead engineer",
    year: "2025-2026",
    url: LINKS.govgrant,
    image: "/projects/govgrant-2026-12.webp",
    metric: "3,000+ users and 700+ open programs",
    summary:
      "A Canadian funding platform that reads a business's profile once, then ranks every grant, tax credit and loan it may qualify for, with an expert a click away.",
    seo: {
      title: "Govgrant.ca case study: AI grant matching",
      description:
        "How I built Govgrant.ca: AI that matches Canadian businesses with 700+ grants, tax credits and loans, and a pipeline that keeps programs current.",
    },
    facts: [
      { value: "700+", label: "verified programs open now" },
      { value: "310", label: "funders tracked, from federal to municipal" },
      { value: "13", label: "provinces and territories covered" },
      { value: "3,000+", label: "users" },
    ],
    problem:
      "Canadian funding is spread across federal departments, thirteen provinces and territories, and dozens of regional agencies. Each program has its own rules, language and deadline, and many listings elsewhere are already closed. Most owners never find what they qualify for, and the ones who do lose weeks to paperwork.",
    research: [
      "A match is only as good as the program record behind it. Eligibility, amounts, regions and deadlines had to become structured fields, not paragraphs.",
      "Programs open, change and close without notice, so freshness had to be part of the system and not a yearly clean-up.",
      "A score on its own isn't trusted. People need to see why a program fits and what they still have to check.",
    ],
    role:
      "As lead engineer at Virtual Xcellence, I built the matching and the platform around it: retrieval and ranking, the pipeline that collects and re-checks programs, accounts, subscriptions, billing and the admin tools the team works in.",
    decisions: [
      "One business profile feeds the matching. It's entered once, and everything after that reads from it.",
      "Matching combines retrieval with structured filters: industry, location, funding amount, deadline and eligibility.",
      "Every program links to its source and is re-checked there. Closed intakes are marked, not hidden.",
      "Built a clear hand-off from self-serve matching to a consultation or a grant writer, because AI shouldn't be the last step of an application.",
    ],
    shipped: [
      "AI matching that ranks programs by fit and explains the match",
      "An automated pipeline that collects programs and re-checks them at the source",
      "Funding list, deadlines, news and pages for each region and industry",
      "Subscriptions with a trial, consultation booking and administration",
    ],
    outcomes: [
      "More than 3,000 users across Canada",
      "Over 700 open programs from 310 funders in one searchable place",
      "AI recommendations that lead into a paid product and human advice",
    ],
    nextMetrics: [
      "Share of programs re-checked at the source each week",
      "Match quality, judged by what people save and apply for",
      "Time from finishing a profile to the first useful match",
      "Failed sources, and how quickly they are repaired",
    ],
    learning:
      "RAG quality depends on the whole path of the data. Fresh sources, structured records, retrieval and the team's own tools all shape the match a business sees, not only the model.",
    demonstrates: [
      "RAG in a paid production product",
      "Data pipelines that stay fresh",
      "Full-stack SaaS engineering",
      "Leading a product from data to billing",
    ],
  },
  {
    slug: "speediq",
    name: "SpeedIQ",
    label: "Customer messaging platform · lead engineer",
    year: "2025-2026",
    url: LINKS.speediq,
    image: "/projects/speediq-2026-12.webp",
    metric: "100k+ messages delivered",
    summary:
      "One shared inbox for WhatsApp, Instagram, Facebook, website chat, email, SMS and calls, with a CRM, booking, campaigns and AI that answers and follows up.",
    seo: {
      title: "SpeedIQ case study: one inbox for every channel",
      description:
        "How I lead engineering on SpeedIQ: seven channels in one inbox, WhatsApp campaigns, AI replies and booking, with 100,000+ messages delivered.",
    },
    facts: [
      { value: "7", label: "channels in one conversation thread" },
      { value: "100k+", label: "messages delivered" },
      { value: "3", label: "campaign channels: WhatsApp, email and SMS" },
      { value: "1", label: "thread for each customer, however they write" },
    ],
    problem:
      "A small business gets leads from WhatsApp, social media, email, its website and the phone, usually in separate apps on separate people's devices. Messages get missed, nobody knows who replied, and campaigns run somewhere else again. SpeedIQ began as WhatsApp and email marketing, and grew into the place where the whole conversation happens.",
    research: [
      "The same person writes from several channels, so identity has to be matched on real phone numbers and emails before one thread can make sense.",
      "Delivery is asynchronous. Providers retry, reorder and rate-limit, so sending and receiving both had to survive repeats and delays.",
      "Connecting a WhatsApp Business account is a hard first step for a small team, so onboarding was an engineering problem as much as a design one.",
    ],
    role:
      "I lead engineering for the platform and write much of it: channel integrations, the inbox, campaigns, AI agents, booking, CRM, billing, and the onboarding flows for Meta's Business API.",
    decisions: [
      "One contact and one timeline, with each channel as an adapter, so a new channel doesn't need a new inbox.",
      "Campaigns are sent in small scheduled batches with limited concurrency, and credits, refunds and results are recorded for each recipient.",
      "AI agents act only through typed tools. Bookings and other real actions need the customer's own clear yes, understood in English, Hindi and Arabic.",
      "Contact details are saved only when they appear in the customer's words, so the AI can't fill a CRM with guesses.",
      "Projects are isolated with row-level security, with roles and masked personal data inside a team.",
    ],
    shipped: [
      "Shared inbox across WhatsApp, Instagram, Facebook, web chat, email, SMS and voice",
      "WhatsApp, email and SMS campaigns with delivery and engagement reporting",
      "AI replies, appointment booking, no-code forms and workflows",
      "CRM pipelines, lead capture, prospecting, team roles and billing",
    ],
    outcomes: [
      "More than 100,000 messages delivered",
      "Grew from a two-channel campaign tool into a full customer conversation platform",
      "Turned Meta's account setup into a guided flow inside the product",
    ],
    nextMetrics: [
      "Delivery and webhook success by channel",
      "Time to first reply, by a person and by AI",
      "How often an AI conversation needs a person to step in",
      "Channel connections that expire, and how fast they recover",
    ],
    learning:
      "Letting AI talk to customers is mostly a question of limits. Explicit confirmation, saving only what was said and an easy hand-off to a person belong in code, not in the prompt.",
    demonstrates: [
      "Multi-tenant, multi-channel architecture",
      "Meta, email and telephony integrations",
      "AI agents with real-world actions",
      "Technical leadership and delivery",
    ],
  },
];

// Kept for the shared slider component used on the portfolio homepage.
export type Work = {
  name: string;
  year: string;
  blurb: string;
  href?: string;
  /** The product itself, when `href` is its case study. */
  site?: string;
  metric?: string;
  image?: string;
};

export const SELECTED_WORK: Work[] = [
  ...CASE_STUDIES.map((study) => ({
    name: study.name,
    year: study.year,
    blurb: study.summary,
    href: `/work/${study.slug}/`,
    site: study.url,
    metric: study.metric,
    image: study.image,
  })),
  {
    name: "Apstic",
    year: "2025",
    blurb:
      "An AI automation studio. It maps how a team works, connects the tools they already use, and keeps people in charge of the decisions that need them.",
    href: "https://www.apstic.com",
    image: "/projects/apstic-2026-12.webp",
  },
];

export const EXPERIENCE = [
  {
    period: "06/2026-Present",
    title: "Founder and Lead Engineer",
    org: "Docsiv",
    detail: "Design and build the AI workspace end to end: seventeen editors, the AI inside them, sending and signing, client portals, billing and the release pipeline.",
  },
  {
    period: "01/2026-Present",
    title: "Lead Engineer, AI Products",
    org: "Virtual Xcellence",
    detail: "Lead engineering across Govgrant.ca and SpeedIQ, including grant matching, data pipelines, a seven-channel inbox, AI agents, and production SaaS delivery.",
  },
  {
    period: "10/2022-01/2026",
    title: "Full-Stack Developer, Technical Delivery",
    org: "NJ Designpark",
    detail: "Built and shipped SaaS products across education, trades, marketing, and services; delivered production AI workflows that reduced client support workload by 40%.",
  },
  {
    period: "2020-2022",
    title: "Independent Full-Stack Developer",
    org: "Freelance",
    detail: "Built production web products and payment workflows for small businesses while completing a B.Tech in Computer Science.",
  },
];

export const ENGINEERING_APPROACH = [
  { number: "01", title: "Design for the whole system", text: "Connect interface, APIs, data, integrations, and deployment around the workflow the product needs to support." },
  { number: "02", title: "Keep the architecture practical", text: "Make clear tradeoffs around tenancy, reliability, access, and the systems the team can operate." },
  { number: "03", title: "Lead close to the code", text: "Set technical direction, break down delivery, and stay hands-on through implementation and review." },
  { number: "04", title: "Own what ships", text: "Carry work through release and production, then use real failures and usage to guide the next improvement." },
];

export const SERVICES = [
  "End-to-end SaaS architecture and development",
  "Agentic AI and tool execution",
  "RAG, search and data pipelines",
  "Browser-based editors and WebAssembly",
  "Real-time collaboration and synchronisation",
  "Multi-tenant infrastructure and billing",
  "APIs, MCP servers and integrations",
  "Product design and engineering",
  "Technical leadership and delivery",
];

export const STACK = [
  { area: "Frontend", tools: "TypeScript · Next.js · React · Tailwind" },
  { area: "Backend", tools: "Node.js · Python · Express · Django" },
  { area: "Data", tools: "PostgreSQL · Supabase · MongoDB" },
  { area: "AI models", tools: "Claude · OpenAI · Gemini · Vercel AI SDK" },
  { area: "AI systems", tools: "AI Agents · RAG · MCP · n8n" },
  { area: "Real-time", tools: "WebAssembly · Yjs · Supabase Realtime" },
  { area: "Messaging", tools: "WhatsApp API · Twilio · Resend" },
  { area: "Payments", tools: "Stripe · Dodo · Razorpay · Chargebee" },
  { area: "Delivery", tools: "Vercel · Docker · Railway · CI/CD" },
];

export type NowItem = { text: string; live?: boolean; href?: string };
export const NOW: NowItem[] = [
  { text: "Building and growing Docsiv, with paying customers internationally", live: true },
  { text: "Just shipped a complete mobile experience for Docsiv", live: true, href: "https://www.docsiv.com/changelog" },
  { text: "Improving product usability, onboarding and activation", live: true },
  { text: "Building faster, more reliable and cost-efficient AI systems", live: true },
  { text: "Leading engineering for Govgrant.ca and SpeedIQ", live: true },
  { text: "Learning more about product design, distribution and growth" },
  { text: "Open to senior engineering and technical leadership roles" },
  { text: "Based in Bangalore, powered by filter coffee" },
];
export const NOW_UPDATED = "Updated December 2026";
/** When the content last changed, for search engines: change it with the words, not with every deploy. */
export const UPDATED = "2026-12-28";

/** The player's one song. Its beat is in music.ts. The player shows only once `cleared` is true: the artists have said
 *  it may be here, and public/music (the file and its cover) has been added to the repository. */
export const SONG = {
  cleared: false,
  title: "ghostlike",
  artist: "freshgoodies X ENRA",
  src: "/music/ghostlike.mp3",
  cover: "/music/ghostlike.webp",
  seconds: 102,
};

export const CONTACT = [
  { label: "Email", href: "mailto:ittsneeraj@gmail.com", handle: "ittsneeraj@gmail.com" },
  { label: "LinkedIn", href: LINKS.linkedin, handle: "in/neer4j" },
  { label: "GitHub", href: LINKS.github, handle: "@NEER4J" },
  { label: "X", href: LINKS.x, handle: "@NEER4J__" },
  { label: "Resume", href: LINKS.resume, handle: "PDF" },
];

export const CALL = "https://cal.com/neeraj-sharma/30min";
export const FOOTER_NOTE = "Still shipping.";
