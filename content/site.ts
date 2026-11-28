/**
 * VOYAGER — all site content lives here.
 * Edit text in this file; components read from it and never hard-code copy.
 *
 * Anything still unknown is a string starting with "[TODO". Search this file
 * for "[TODO" to find them. Components use `isTodo()` to hide empty links.
 */

export const isTodo = (value: string | undefined | null) =>
  !value || value.trim().startsWith("[TODO");

/* ------------------------------------------------------------------ */
/* Brand + global                                                      */
/* ------------------------------------------------------------------ */

export const site = {
  name: "Voyager",
  wordmark: "VOYAGER",
  city: "Mumbai",
  location: "Mumbai, India",
  timezone: "Asia/Kolkata",
  timezoneLabel: "IST",
  projectsDelivered: "25+",
  year: 2026,
  /** Used in <title>, meta description and Open Graph. */
  seo: {
    title: "Voyager — CRMs, HRMS, apps and custom AI, built in Mumbai",
    description:
      "Voyager is a Mumbai-based tech studio building CRMs, HRMS, mobile apps, AI-integrated products and custom AI trained on your own data. We stay for the long journey.",
  },
  contact: {
    email: "voyagertalk@gmail.com",
  },
  /**
   * [TODO] Custom domain. Until set, the site uses the Vercel *.vercel.app URL
   * automatically (see lib/site-url.ts / NEXT_PUBLIC_SITE_URL).
   */
  domain: "[TODO: custom domain]",
  /** Leave as [] until the accounts exist; the footer hides the block when empty. */
  socials: [] as { label: string; href: string }[],
  // [TODO] Social links — "coming soon". Add e.g. { label: "LinkedIn", href: "https://..." }
} as const;

export const nav = [
  { label: "Work", href: "/#work" },
  { label: "Services", href: "/#services" },
  { label: "Crew", href: "/crew" },
  { label: "Contact", href: "/contact" },
] as const;

/* ------------------------------------------------------------------ */
/* Home                                                                */
/* ------------------------------------------------------------------ */

export const hero = {
  left: "Voyager",
  right: "Mumbai",
  /** Screen-reader description of the WebGL scene. */
  sceneAlt:
    "The Voyager logo drawn in thousands of small points, which drift apart into a field of stars as you scroll.",
} as const;

export const statement = {
  label: "Voyager",
  text: "Voyager is a Mumbai-based tech studio building CRMs, HRMS, apps and custom AI for growing businesses. We don't disappear after launch. We stay for the long journey.",
  cta: { label: "Let's talk", href: "/contact" },
} as const;

export const marquee = [
  "CRM",
  "HRMS",
  "Mobile Apps",
  "AI-Integrated Apps",
  "Custom AI",
  "Websites",
] as const;

export const services = {
  label: "Services",
  heading: "What we build",
  items: [
    {
      number: "01",
      title: "CRM Systems",
      description: "Custom CRMs shaped around how your sales team actually works.",
    },
    {
      number: "02",
      title: "HRMS",
      description: "Hiring, attendance, payroll and people data in one place.",
    },
    {
      number: "03",
      title: "Mobile Apps",
      description: "iOS and Android apps, built fast and built to last.",
    },
    {
      number: "04",
      title: "AI-Integrated Apps",
      description: "Chat, search and automation added to new or existing products.",
    },
    {
      number: "05",
      title: "Custom AI on Your Data",
      description:
        "We tune AI models on your own company data, so it answers like your team.",
    },
    {
      number: "06",
      title: "Websites",
      description: "Fast, animated, conversion-focused websites.",
    },
  ],
} as const;

export type Project = {
  slug: string;
  name: string;
  category: string;
  location: string;
  year: string;
  url: string;
  image: { src: string; width: number; height: number; alt: string };
};

export const projects = {
  heading: "Latest projects",
  counter: "25+",
  items: [
    {
      slug: "ceragres",
      name: "Ceragres",
      category: "Home Improvement / Building Materials",
      // Full description: retailer and supplier of tiles, countertops and
      // bathroom & kitchen fittings.
      location: "Quebec, Canada",
      year: "2026",
      url: "https://www.ceragres.ca/",
      image: {
        src: "/projects/ceragres.png",
        width: 2880,
        height: 1556,
        alt: "Ceragres website landing page",
      },
    },
    {
      slug: "internest-realty",
      name: "Internest Realty",
      category: "Real Estate / International Property Brokerage",
      location: "Hungary",
      year: "2026",
      url: "https://internestrealty.com/en/",
      image: {
        src: "/projects/internest-realty.png",
        width: 2880,
        height: 1552,
        alt: "Internest Realty website landing page",
      },
    },
  ] satisfies Project[],
  finalCard: {
    title: "25+ projects shipped.",
    subtitle: "Yours could be next.",
    cta: { label: "Let's talk", href: "/contact" },
  },
} as const;

export const approach = {
  label: "Mission phases",
  phases: [
    {
      number: "01",
      title: "Discover",
      description: "We learn your business, users and data.",
    },
    {
      number: "02",
      title: "Build",
      description: "Design and development in short, visible sprints.",
    },
    {
      number: "03",
      title: "Launch",
      description: "Testing, deployment and handover.",
    },
    {
      number: "04",
      title: "Long haul",
      description: "Support, improvements and new features for years, not weeks.",
    },
  ],
  note: "Voyager 1 launched in 1977 and it's still going. That's the kind of partnership we build.",
} as const;

export type TeamMember = {
  name: string;
  role: string;
  image: { src: string; width: number; height: number };
};

export const team = {
  label: "Crew",
  heading: "The crew",
  /** Compact row on the home page that links to /crew. */
  row: { link: "Meet the people behind Voyager", href: "/crew" },
  seo: { title: "Crew", description: "Meet the people behind Voyager." },
  // Founder and Co-Founder first, then the rest of the crew.
  members: [
    {
      name: "Krishnakant Rout",
      role: "Founder",
      image: { src: "/team/krishnakant-rout.jpg", width: 1194, height: 1600 },
    },
    {
      name: "Chinmay Khatu",
      role: "Co-Founder",
      image: { src: "/team/chinmay-khatu.jpg", width: 1194, height: 1600 },
    },
    {
      name: "Neeharika Jha",
      role: "Lead Developer",
      image: { src: "/team/neeharika-jha.jpg", width: 1086, height: 1448 },
    },
    {
      name: "Mayuresh Khanvilkar",
      role: "App Developer",
      image: { src: "/team/mayuresh-khanvilkar.jpg", width: 1190, height: 1322 },
    },
    {
      name: "Parth Mahadik",
      role: "Agentic AI Developer",
      image: { src: "/team/parth-mahadik.jpg", width: 1032, height: 1524 },
    },
    {
      name: "Pulkita Tyagi",
      role: "Marketing Head",
      image: { src: "/team/pulkita-tyagi.jpg", width: 1086, height: 1448 },
    },
    {
      name: "Rajiv Jha",
      role: "Junior PERN Developer",
      image: { src: "/team/rajiv-jha.jpg", width: 693, height: 943 },
    },
    {
      name: "Priaranjan Bera",
      role: "Logistics",
      image: { src: "/team/priaranjan-bera.jpg", width: 1303, height: 1445 },
    },
  ] satisfies TeamMember[],
} as const;

export const cta = {
  heading: "Let's start the journey",
  button: { label: "Let's talk", href: "/contact" },
} as const;

export const footer = {
  copyright: `© ${site.year} Voyager`,
  columns: {
    contact: "Contact",
    studio: "Studio",
    navigate: "Navigate",
    social: "Social",
  },
} as const;

/** Interface wording (buttons, menus, accessibility labels). */
export const ui = {
  skipLink: "Skip to content",
  menuOpen: "Menu",
  menuClose: "Close",
  menuLabel: "Site menu",
  homeLabel: "Voyager — home",
  visitSite: "Visit site",
  backToTop: "Back to top",
} as const;

/* ------------------------------------------------------------------ */
/* Contact page                                                        */
/* ------------------------------------------------------------------ */

export const contact = {
  heading: "Let's talk.",
  intro: "Tell us what you're building and pick a time for a call.",
  fields: {
    name: { label: "Full name", placeholder: "Your name" },
    company: { label: "Company name", placeholder: "Company" },
    email: { label: "Email", placeholder: "you@company.com" },
    date: { label: "Preferred date" },
    time: { label: "Preferred time (IST)" },
    message: { label: "Message", placeholder: "What are you building?" },
  },
  slots: { start: "10:00", end: "19:00", stepMinutes: 30 },
  submit: "Send",
  success: "Signal received. We'll get back to you soon.",
  errorGeneric: "Something went wrong. Please try again, or email us directly.",
} as const;

/** Reduced-motion and preloader copy. */
export const preloader = {
  ariaLabel: "Loading Voyager",
} as const;
