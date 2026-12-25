/**
 * VOYAGER: all site copy and data lives here.
 * Components read from this file and never hard-code text.
 *
 * Values marked `// TODO:` are sensible guesses that need confirming.
 * Strings starting with "[TODO" are unknown and hidden by `isTodo()`.
 *
 * Typography: use ’ “ ” (not ' ") in visible copy, and – only in number ranges
 * (8–14 weeks). No em dashes between phrases: use a comma, a full stop or "and".
 */

export const isTodo = (value: string | undefined | null) =>
  !value || value.trim().startsWith("[TODO");

/* ------------------------------------------------------------------ */
/* Brand + global                                                      */
/* ------------------------------------------------------------------ */

export const site = {
  name: "Voyager",
  /** The name people search for (and the domain). Used in page titles and structured data. */
  fullName: "Voyager Studio",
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
  /** Footer "Follow Voyager" row and the Organization sameAs list. `label` picks the icon (FooterSocials). */
  socials: [
    { label: "Instagram", handle: "@voyager.software", href: "https://www.instagram.com/voyager.software/" },
    { label: "LinkedIn", handle: "voyager1977", href: "https://www.linkedin.com/company/voyager1977/" },
    { label: "X", handle: "@voyager_studio_", href: "https://x.com/voyager_studio_" },
    { label: "Facebook", handle: "Voyager", href: "https://www.facebook.com/profile.php?id=61597232747092" },
  ] as { label: string; handle: string; href: string }[],
} as const;

/**
 * Per-page search metadata. `title` is the page's short name (breadcrumbs,
 * structured data); `metaTitle` is the full <title>, used as-is. Titles stay
 * within 60 characters and descriptions within 160, and both name services, so
 * search results say what the studio builds, not just its name.
 */
export const seo = {
  home: {
    title: "Home",
    metaTitle: "Voyager software studio",
    description:
      "Custom CRMs, HRMS, billing systems, mobile apps, AI-integrated apps and websites, built by a Mumbai studio that stays with your software long after launch.",
  },
  about: {
    title: "About",
    metaTitle: "About Voyager | Software Studio in Mumbai",
    description:
      "A Mumbai software studio building CRMs, HRMS, apps and websites for clients in India, Canada and Europe. Why we are named after Voyager 1, and how we work.",
  },
  contact: {
    title: "Contact",
    metaTitle: "Contact Voyager | Start a Software Project",
    description:
      "Tell us about your CRM, HRMS, app or website project. Custom software studio in Mumbai; we reply to every message within one working day.",
  },
  ogAlt: "Voyager builds custom CRMs, HRMS, business web apps and websites in Mumbai.",
} as const;

export type NavItem = {
  label: string;
  href: string;
  /** Desktop bar: this item is the pill button at the end, with this wording. */
  cta?: string;
};

export const nav: NavItem[] = [
  { label: "Work", href: "/#work" },
  { label: "Services", href: "/services" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact", cta: "Let’s talk" },
];

/** Interface wording (buttons, menus, accessibility labels). */
export const ui = {
  skipLink: "Skip to content",
  menuOpen: "Menu",
  menuClose: "Close",
  menuLabel: "Site menu",
  /** Bottom of the mobile menu. */
  menuCta: { label: "Start a project", href: "/contact" },
  homeLabel: "Voyager home page",
  backToTop: "Back to top",
  newTab: ", opens in a new tab",
} as const;

/**
 * Page-load intro (components/layout/Intro.tsx): the logo mark draws itself,
 * then "Voyager" is written beside it in single pen lines
 * (components/brand/VoyagerLine.tsx).
 * Two small labels sit in the bottom corners. Sentence case, no numbers.
 */
export const intro = {
  cornerLeft: site.name,
  cornerRight: site.location,
} as const;

/* ------------------------------------------------------------------ */
/* Shared content                                                      */
/* ------------------------------------------------------------------ */

export type Service = {
  name: string;
  /** Address under /services, for services with their own page (content/service-pages.ts). */
  slug?: string;
  /** One plain sentence, used on the home page. */
  summary: string;
  /** One paragraph, used on the About page. */
  detail: string;
  /** `stack` is the third spec row; a group can relabel it (see `specLabel`). */
  specs: { scope: string; timeline: string; stack: string };
};

export type ServiceGroup = {
  name: string;
  /** Short line shown opposite the group name. */
  note: string;
  /** Replaces the "Stack" spec label on the About page where a stack makes no sense. */
  specLabel?: string;
  services: Service[];
};

/** Add a service by adding an entry to its group; every list on the site picks it up. */
export const serviceGroups: ServiceGroup[] = [
  {
    name: "Software",
    note: "The systems your business runs on",
    services: [
      {
        name: "CRM systems",
        slug: "custom-crm-development",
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
        slug: "custom-hrms-software",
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
        name: "Billing systems",
        slug: "custom-billing-software",
        summary: "Invoices, payments and records, built around the way you bill.",
        detail:
          "Billing software that follows the way you actually charge: quotes, invoices, part payments, credit notes and reminders. Every payment is recorded against the right customer, so your accounts team can see what is due and what has come in without a spreadsheet.",
        specs: {
          scope: "Quotes, invoices, payment tracking, customer ledgers, reports", // TODO: confirm
          timeline: "8–12 weeks", // TODO: confirm
          stack: "React, Node.js, PostgreSQL", // TODO: confirm
        },
      },
      {
        name: "Mobile apps",
        slug: "mobile-app-development",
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
        slug: "ai-integration",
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
        slug: "custom-ai-assistant",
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
        slug: "website-development",
        summary: "Fast, considered websites that explain what you do and bring in enquiries.",
        detail:
          "Websites that load quickly, read clearly and are easy for your team to update. Design, copy structure, development and launch, plus the analytics to see what is working.",
        specs: {
          scope: "Design, development, CMS, analytics, launch", // TODO: confirm
          timeline: "3–6 weeks", // TODO: confirm
          stack: "Next.js, Vercel", // TODO: confirm
        },
      },
    ],
  },
  {
    name: "Brand & presence",
    note: "How the world sees you",
    specLabel: "You get",
    services: [
      {
        name: "Brand identity & cards",
        summary: "Logo, colours and visiting cards that give your company its look.",
        detail:
          "A logo, colour palette and typeface chosen for your company, then applied to the things people actually hold and see: visiting cards, letterheads and email signatures. You get the files and a short guide, so everything made later looks like it belongs.",
        specs: {
          scope: "Logo, colour palette, typography, visiting cards, stationery", // TODO: confirm
          timeline: "2–4 weeks", // TODO: confirm
          stack: "Logo files, brand guide, print-ready card artwork", // TODO: confirm
        },
      },
      {
        name: "Brand posts & creatives",
        summary: "Posts, carousels and creatives designed in your brand colours and fonts.",
        detail:
          "Posts, carousels and campaign creatives designed in your colours and fonts, so everything you publish looks like one company. We set up templates your team can reuse, or design each piece for you.",
        specs: {
          scope: "Post templates, carousels, launch and campaign creatives", // TODO: confirm
          timeline: "Monthly, or per campaign", // TODO: confirm
          stack: "Ready-to-post exports and editable source files", // TODO: confirm
        },
      },
      {
        name: "X & LinkedIn handling",
        summary: "Regular posting and replies on X and LinkedIn, handled for you.",
        detail:
          "We plan, write and publish for your company on X and LinkedIn, and reply to the comments and messages that come in. You approve the plan each month and see what reached people.",
        specs: {
          scope: "Content plan, writing, posting, replies", // TODO: confirm
          timeline: "Ongoing, month to month", // TODO: confirm
          stack: "Monthly content plan and a reach summary", // TODO: confirm
        },
      },
    ],
  },
];

/** Every service in display order, across the groups. */
export const services: Service[] = serviceGroups.flatMap((g) => g.services);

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

/** The closing line at the end of the home and About pages. */
export const closing = {
  lead: "Have a project in mind?",
  cta: { label: "Let’s talk", href: "/contact" },
} as const;

/**
 * 404 (app/not-found.tsx): "signal lost". The digits are a constellation on the
 * signal field; the logo's ring closes over `seconds` and the page heads home.
 */
export const notFound = {
  title: "Page not found",
  digits: "404",
  kicker: "Error 404. Signal lost.",
  headline: ["Lost in", "deep space."],
  lead: "This page drifted out of range. The link may be old, or the address mistyped.",
  probeLine: "No signal from this address.",
  hint: "Click anywhere to send a signal.",
  seconds: 10,
  countdown: (s: number) => `Heading home in ${s} s`,
  stayed: "Staying here. Take your time.",
  home: { label: "Take me home", href: "/" },
  stay: "Stay here",
} as const;

export const footer = {
  labels: { email: "Email", studio: "Studio", pages: "Pages", social: "Follow Voyager" },
  copyright: `© ${site.year} Voyager`,
} as const;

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
    cta: { label: "Start a project", href: "/contact" },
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
    intro:
      "Everything a company needs to exist, run and be seen: the systems behind it and the brand in front of it.",
    link: { label: "See all services", href: "/services" },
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
    body: "That is how we want to work. We build CRMs, HRMS, business web apps and websites for companies that will rely on them for years, and we stay with each one after launch, fixing, improving and adding what the business needs next.",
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
  /** Text only. No numbers until they are confirmed. */
  people: {
    heading: "Who runs Voyager",
    body: [
      "Voyager is run by a small team of experienced engineers and designers who have built and maintained business software for years.",
      // TODO: a real, confirmed fact could go here (e.g. the founding year, or where the team has worked before).
      "You work directly with the people building your product, from the first call to long after launch. No account managers in between and no hand-offs.",
    ],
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
  success: "Thanks, we’ll reply within one working day.",
  sendAnother: "Send another message",
  errorGeneric: "Something went wrong. Please try again, or email us directly.",
} as const;

/** Every option of the contact form's service selector, in order. */
export const serviceOptions: [string, ...string[]] = [
  services[0].name,
  ...services.slice(1).map((s) => s.name),
  contact.fields.services.other,
];
