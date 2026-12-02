/**
 * VOYAGER — all site copy and data lives here.
 * Components read from this file and never hard-code text.
 *
 * Values marked `// TODO:` are sensible guesses that need confirming.
 * Strings starting with "[TODO" are unknown and hidden by `isTodo()`.
 *
 * Typography: use ’ “ ” — – (not ' " -) in visible copy.
 */

export const isTodo = (value: string | undefined | null) =>
  !value || value.trim().startsWith("[TODO");

/* ------------------------------------------------------------------ */
/* Brand + global                                                      */
/* ------------------------------------------------------------------ */

export const site = {
  name: "Voyager",
  city: "Mumbai",
  location: "Mumbai, India",
  timezone: "Asia/Kolkata",
  timezoneLabel: "IST",
  /** Static so pages can be prerendered. TODO: bump each January. */
  year: 2026,
  /** Short version of the brand line, for the footer and meta. */
  tagline: "We go the distance with you.",
  contact: {
    email: "voyagertalk@gmail.com",
  },
  /** Custom domain. Until set, lib/site-url.ts uses the Vercel URL. */
  domain: "[TODO: custom domain]",
  /** Leave empty until the accounts exist; the footer hides the block when empty. */
  socials: [] as { label: string; href: string }[],
} as const;

/** Per-page titles and descriptions. The layout appends "— Voyager" to page titles. */
export const seo = {
  home: {
    title: "Voyager — custom software studio in Mumbai",
    description:
      "Voyager is a Mumbai studio building custom CRMs, HRMS, business web apps and websites. Named after Voyager 1, we stay with our clients long after launch.",
  },
  about: {
    title: "About",
    description:
      "Why we named the studio after Voyager 1, what we build, our work abroad and the team in Mumbai.",
  },
  contact: {
    title: "Contact",
    description:
      "Tell us about your project. Voyager replies to every message within one working day.",
  },
  ogAlt: "Voyager — custom CRMs, HRMS, business web apps and websites, built in Mumbai.",
} as const;

export const nav = [
  { label: "Work", href: "/#work" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

/** Interface wording (buttons, menus, accessibility labels). */
export const ui = {
  skipLink: "Skip to content",
  menuOpen: "Menu",
  menuClose: "Close",
  menuLabel: "Site menu",
  homeLabel: "Voyager — home",
  backToTop: "Back to top",
  newTab: ", opens in a new tab",
  /** The small ink button in the nav (hidden on /contact). */
  startProject: { label: "Start a project", href: "/contact" },
} as const;

/* ------------------------------------------------------------------ */
/* Shared content                                                      */
/* ------------------------------------------------------------------ */

export type Service = {
  name: string;
  /** One plain sentence, used on the home page. */
  summary: string;
  /** One paragraph, used on the About page. */
  detail: string;
  specs: { scope: string; timeline: string; stack: string };
};

export const services: Service[] = [
  {
    name: "CRM systems",
    summary: "A CRM built around how your sales team already works.",
    detail:
      "We map your pipeline, hand-offs and the reports your managers actually read, then build a CRM that fits them. Leads, deals, follow-ups and customer history sit in one place, connected to the tools you already use.",
    specs: {
      scope: "Pipeline, contacts, tasks, reports, email and WhatsApp integration", // TODO: confirm
      timeline: "8–14 weeks", // TODO: confirm
      stack: "React, Node.js, PostgreSQL", // TODO: confirm
    },
  },
  {
    name: "HRMS",
    summary: "Hiring, attendance, leave and payroll in one system your HR team controls.",
    detail:
      "An HR system shaped around your policies rather than a vendor’s defaults. Employee records, attendance, leave, payroll inputs and approvals, with the access rules and audit trail your company needs.",
    specs: {
      scope: "Employee records, attendance, leave, payroll inputs, approvals", // TODO: confirm
      timeline: "10–16 weeks", // TODO: confirm
      stack: "React, Node.js, PostgreSQL", // TODO: confirm
    },
  },
  {
    name: "Mobile apps",
    summary: "iOS and Android apps for your customers or your teams in the field.",
    detail:
      "Apps for customers or for staff on the move, built once for iOS and Android and connected to your existing systems. We handle store submission and keep the app current as the platforms change.",
    specs: {
      scope: "iOS and Android app, admin panel, store submission", // TODO: confirm
      timeline: "8–12 weeks", // TODO: confirm
      stack: "React Native, Node.js", // TODO: confirm (React Native or Flutter?)
    },
  },
  {
    name: "AI-integrated apps",
    summary: "Search, chat and automation added to software you already run.",
    detail:
      "We add AI where it saves real time: search across your records, assistants inside your tools, and automations that draft, sort and summarise. It is added to the software you already run, with clear limits on what it can see.",
    specs: {
      scope: "AI search, in-app assistant, workflow automation", // TODO: confirm
      timeline: "4–8 weeks", // TODO: confirm
      stack: "OpenAI and Anthropic APIs, Node.js, Python", // TODO: confirm
    },
  },
  {
    name: "Custom AI on your data",
    summary: "AI that answers from your own documents and records, privately.",
    detail:
      "Assistants that answer from your company’s own documents, policies and records, so replies sound like your team and cite where they came from. Your data stays in an environment you control.",
    specs: {
      scope: "Data preparation, retrieval or fine-tuning, evaluation, hosting", // TODO: confirm
      timeline: "6–12 weeks", // TODO: confirm
      stack: "Python, PostgreSQL with pgvector, hosted or open models", // TODO: confirm
    },
  },
  {
    name: "Websites",
    summary: "Fast, considered websites that explain what you do and bring in enquiries.",
    detail:
      "Websites that load quickly, read clearly and are easy for your team to update. Design, copy structure, development and launch, plus the analytics to see what is working.",
    specs: {
      scope: "Design, development, CMS, analytics, launch", // TODO: confirm
      timeline: "3–6 weeks", // TODO: confirm
      stack: "Next.js, Vercel", // TODO: confirm
    },
  },
];

export type Project = {
  slug: string;
  name: string;
  /** Short category line shown under the name. */
  category: string;
  location: string;
  year: string;
  url: string;
  /** About page: one paragraph and the spec table. */
  summary: string;
  client: string;
  industry: string;
  scope: string;
  image: { src: string; width: number; height: number; alt: string };
};

/** Add a project by adding an entry here; the home list and About page pick it up. */
export const projects: Project[] = [
  {
    slug: "ceragres",
    name: "Ceragres",
    category: "Building materials retail",
    location: "Quebec, Canada",
    year: "2026",
    url: "https://www.ceragres.ca/",
    summary:
      "Ceragres sells tiles, countertops and kitchen and bathroom fittings across Quebec. We designed and built a new website that presents the full range clearly and makes it easy for homeowners and trade buyers to get in touch.",
    client: "Ceragres",
    industry: "Home improvement and building materials",
    scope: "Website design and development", // TODO: confirm
    image: {
      src: "/projects/ceragres.png",
      width: 2880,
      height: 1556,
      alt: "The Ceragres website home page",
    },
  },
  {
    slug: "internest-realty",
    name: "Internest Realty",
    category: "International property brokerage",
    location: "Hungary",
    year: "2026",
    url: "https://internestrealty.com/en/",
    summary:
      "Internest Realty helps international buyers find and purchase property in Hungary. We built a multilingual website for their listings and enquiries.", // TODO: confirm "multilingual"
    client: "Internest Realty",
    industry: "Real estate",
    scope: "Website design and development", // TODO: confirm
    image: {
      src: "/projects/internest-realty.png",
      width: 2880,
      height: 1552,
      alt: "The Internest Realty website home page",
    },
  },
];

/** Closing quote at the end of the home and About pages. */
export const closing = {
  quote:
    "Voyager 1 left Earth in 1977 and is still sending signals home. We build software the same way — and we stay with you long after launch.",
  lead: "Have a project in mind?",
  cta: { label: "Let’s talk", href: "/contact" },
} as const;

export const footer = {
  labels: { email: "Email", studio: "Studio", pages: "Pages", social: "Social" },
  copyright: `© ${site.year} Voyager`,
} as const;

/* ------------------------------------------------------------------ */
/* Imagery (credits for every file: content/credits.ts)                */
/* ------------------------------------------------------------------ */

export type SiteImage = { src: string; width: number; height: number; alt: string };

/** NASA/JPL space set: home hero mosaic and the closing-quote parallax. */
export const space = {
  spacecraft: {
    src: "/images/space/voyager-spacecraft.jpg",
    width: 2400,
    height: 1350,
    alt: "An artist’s impression of the Voyager 1 spacecraft, its white dish antenna turned towards a dark field of stars.",
  },
  goldenRecord: {
    src: "/images/space/golden-record-cover.jpg",
    width: 2389,
    height: 2389,
    alt: "The cover of the Voyager Golden Record, a gold disc engraved with diagrams showing how to play it and where Earth is.",
  },
  paleBlueDot: {
    src: "/images/space/pale-blue-dot.jpg",
    width: 2400,
    height: 2374,
    alt: "The Pale Blue Dot: Earth as a tiny speck inside a band of scattered sunlight, photographed by Voyager 1 from 6 billion kilometres away.",
  },
  jupiter: {
    src: "/images/space/jupiter.jpg",
    width: 1000,
    height: 1000,
    alt: "Jupiter and its banded clouds with three of its moons, photographed by Voyager 1 in 1979.",
  },
  saturn: {
    src: "/images/space/saturn.jpg",
    width: 1200,
    height: 1500,
    alt: "Saturn and its rings against black space, photographed by Voyager 2.",
  },
  neptune: {
    src: "/images/space/neptune-triton.jpg",
    width: 800,
    height: 600,
    alt: "Thin crescents of Neptune and its moon Triton, photographed by Voyager 2 as it left the planet behind.",
  },
  uranus: {
    src: "/images/space/uranus.jpg",
    width: 1720,
    height: 1720,
    alt: "The pale, almost featureless disc of Uranus, photographed by Voyager 2 in 1986.",
  },
  milkyWay: {
    src: "/images/space/milky-way.jpg",
    width: 2400,
    height: 1600,
    alt: "The Milky Way over the Atlantic shoreline at night, framed by the silhouettes of sea oats.",
  },
  earthTwilight: {
    src: "/images/space/earth-twilight.jpg",
    width: 2400,
    height: 1600,
    alt: "A thin line of twilight along Earth’s horizon above a dark ocean, seen from the International Space Station.",
  },
  earthHorizon: {
    src: "/images/space/earth-horizon.jpg",
    width: 2400,
    height: 1600,
    alt: "A faint band of atmospheric glow along Earth’s night-time horizon, with stars above, seen from the International Space Station.",
  },
} satisfies Record<string, SiteImage>;

/**
 * Footer wordmark fill: one horizontal strip, read left to right as the footer
 * scrolls into view. Decorative (the wordmark carries the label), so no alt text.
 * All four are 16:9 at 1600×900.
 */
export const wordmarkStrip = [
  "/images/tech/ceragres.jpg",
  "/images/tech/circuit-board.jpg",
  "/images/tech/golden-record.jpg",
  "/images/tech/internest-realty.jpg",
] as const;

/* ------------------------------------------------------------------ */
/* Home                                                                */
/* ------------------------------------------------------------------ */

export const home = {
  hero: {
    /** Set line by line so the headline always breaks in the same places. */
    headline: ["Software that", "goes the", "distance."],
    descriptor:
      "Custom CRMs, HRMS, business web apps and websites. Based in Mumbai, working worldwide.",
    lead: "We design, build and look after the software your business runs on, and stay with it long after launch.",
  },
  feature: {
    image: {
      src: "/images/laptop-hand.jpg",
      width: 1199,
      height: 1387,
      alt: "Two hands holding an open laptop showing a product website.",
    },
    caption: "Most of what we make lives on a screen like this one, opened every working day.",
  },
  build: {
    heading: "What we build",
    link: { label: "About the studio", href: "/about" },
  },
  work: {
    heading: "Selected work",
    note: "Recent launches. Each opens the live site.",
    cta: { label: "Start a project", href: "/contact" },
  },
  process: {
    heading: "How we work",
    intro:
      "No hand-off at the end and no disappearing act. The people who scope your project are the ones who build it, launch it and look after it.",
    phases: [
      {
        title: "Discover",
        body: "We learn your business first: who will use the software, how they work today and which numbers matter. You get a written scope and an estimate before anything is built.",
      },
      {
        title: "Build",
        body: "Design and development run in short cycles. Every week or two you see working software, not slides, and your feedback shapes what comes next.",
      },
      {
        title: "Launch",
        body: "We test with real users and real data, move you over from the old system, train your team and go live with us on call.",
      },
      {
        title: "Long haul",
        body: "After launch we stay. Support, fixes and new features continue for years, on a plan that matches how much you need us.",
      },
    ],
  },
} as const;

/* ------------------------------------------------------------------ */
/* About                                                               */
/* ------------------------------------------------------------------ */

export type TeamMember = {
  name: string;
  role: string;
  image: { src: string; width: number; height: number };
};

export const about = {
  title: ["About"],
  facts: [
    { label: "Services", values: services.map((s) => s.name) },
    { label: "Based", values: ["Mumbai, India"] },
    { label: "Working with", values: ["Clients in India, Canada and Europe"] },
  ],
  story: {
    numeral: "1977",
    numeralCaption: "Voyager 1 launches from Cape Canaveral, 5 September 1977.",
    lead: "We named the studio after Voyager 1. It left Earth in 1977 on a mission planned for a few years. Nearly fifty years later it is more than 25 billion kilometres away and still sending signals home.",
    body: "That is how we want to work. We build CRMs, HRMS, business web apps and websites for companies that will rely on them for years, and we stay with each one after launch — fixing, improving and adding what the business needs next.",
  },
  services: {
    heading: "What we build, in detail",
    specLabels: { scope: "Typical scope", timeline: "Timeline", stack: "Stack" },
  },
  abroad: {
    heading: "Work abroad",
    labels: {
      client: "Client",
      industry: "Industry",
      location: "Location",
      year: "Year",
      scope: "Scope",
      website: "Website",
    },
  },
  team: {
    heading: "The team",
    intro: "The people who will build your software and look after it.",
    // Founder and co-founder first, then the rest of the team.
    members: [
      {
        name: "Krishnakant Rout",
        role: "Founder",
        image: { src: "/team/krishnakant-rout.jpg", width: 1194, height: 1600 },
      },
      {
        name: "Chinmay Khatu",
        role: "Co-founder",
        image: { src: "/team/chinmay-khatu.jpg", width: 1194, height: 1600 },
      },
      {
        name: "Neeharika Jha",
        role: "Lead developer",
        image: { src: "/team/neeharika-jha.jpg", width: 1086, height: 1448 },
      },
      {
        name: "Mayuresh Khanvilkar",
        role: "App developer",
        image: { src: "/team/mayuresh-khanvilkar.jpg", width: 1190, height: 1322 },
      },
      {
        name: "Parth Mahadik",
        role: "Agentic AI developer",
        image: { src: "/team/parth-mahadik.jpg", width: 1032, height: 1524 },
      },
      {
        name: "Pulkita Tyagi",
        role: "Marketing head",
        image: { src: "/team/pulkita-tyagi.jpg", width: 1086, height: 1448 },
      },
      {
        name: "Rajiv Jha",
        role: "Junior PERN developer",
        image: { src: "/team/rajiv-jha.jpg", width: 693, height: 943 },
      },
      {
        name: "Priaranjan Bera",
        role: "Logistics",
        image: { src: "/team/priaranjan-bera.jpg", width: 1303, height: 1445 },
      },
    ] satisfies TeamMember[],
  },
} as const;

/* ------------------------------------------------------------------ */
/* Contact                                                             */
/* ------------------------------------------------------------------ */

export const contact = {
  title: ["Let’s talk"],
  intro: "Tell us what you need. We reply to every message within one working day.",
  fields: {
    name: { label: "Name" },
    email: { label: "Email" },
    company: { label: "Company" },
    phone: { label: "Phone" },
    services: { label: "What do you need?", other: "Something else" },
    budget: { label: "Budget", placeholder: "Choose a range" },
    date: { label: "Preferred call date" },
    time: { label: "Preferred time, IST", placeholder: "Any time" },
    message: {
      label: "Message",
      placeholder: "A few lines about the project, your timeline and anything we should know.",
    },
  },
  optional: "optional",
  callNote: "Optional. Leave both empty and we’ll suggest a time.",
  /** TODO: confirm the ranges. Stored and emailed as the visible text. */
  budgets: [
    "Under ₹5 lakh",
    "₹5–15 lakh",
    "₹15–40 lakh",
    "Above ₹40 lakh",
    "Not sure yet",
  ],
  /** 30-minute call slots, IST. */
  slots: { start: "10:00", end: "19:00", stepMinutes: 30 },
  submit: "Send message",
  sending: "Sending…",
  success: "Thanks — we’ll reply within one working day.",
  sendAnother: "Send another message",
  errorGeneric: "Something went wrong. Please try again, or email us directly.",
} as const;

/** Every option of the contact form's service selector, in order. */
export const serviceOptions: [string, ...string[]] = [
  services[0].name,
  ...services.slice(1).map((s) => s.name),
  contact.fields.services.other,
];
