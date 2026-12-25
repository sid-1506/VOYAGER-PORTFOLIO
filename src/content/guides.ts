/**
 * Guides at /guides/[slug]: plain answers to what people search for before they
 * hire anyone. They must be useful to a reader who never contacts the studio, so
 * they name the cases where a cheaper option wins. Same typography rules as
 * site.ts. Any figure from outside needs a source the reader can open.
 */
import { type Question, serviceBySlug } from "@/content/service-pages";

export type GuideSection = { heading: string } & (
  | { kind: "text"; body: string[] }
  | { kind: "table"; intro?: string; columns: string[]; rows: string[][] }
  | { kind: "steps"; intro?: string; items: { title: string; body: string }[] }
  | { kind: "list"; intro?: string; items: string[] }
);

export type Guide = {
  slug: string;
  metaTitle: string;
  description: string;
  title: string;
  /** Short line for the link to the guide. */
  summary: string;
  /** The direct answer, first on the page. */
  answer: string;
  /** ISO date of the last real change to the text. Also used by the sitemap. */
  updated: string;
  published: string;
  sections: GuideSection[];
  questions: Question[];
  /** The service page this guide leads to. */
  service: string;
  studio: { heading: string; body: string };
};

const timeline = (slug: string) => serviceBySlug(slug).specs.timeline;

export const guideUi = {
  updated: "Updated",
  by: "By Voyager Studio, Mumbai",
  questions: "Common questions",
  contact: { label: "Tell us about your project", href: "/contact" },
} as const;

export const guides: Guide[] = [
  {
    slug: "how-to-get-a-website-made",
    metaTitle: "How to Get a Website Made for Your Business | Voyager Studio",
    description:
      "Website builder, freelancer or studio? The steps to get a business website made, what changes the price, and what to ask before you pay anyone.",
    title: "How to get a website made for your business",
    summary: "Builder, freelancer or studio, the steps in order, and what changes the price.",
    answer:
      "There are three ways to get a business website: make it yourself with a website builder, hire a freelancer, or hire a studio. A builder suits a simple site on a small budget. A freelancer suits a clear, limited job. A studio makes sense when the site has to bring in enquiries, work in several languages or connect to your other software.",
    published: "2026-12-25",
    updated: "2026-12-25",
    service: "website-development",
    sections: [
      {
        kind: "table",
        heading: "Which way suits you?",
        columns: ["Option", "Good when", "Watch out for"],
        rows: [
          ["Website builder", "You need a few simple pages soon and can write and arrange them yourself.", "A monthly fee for as long as the site is live, and moving to another platform later usually means building it again."],
          ["Freelancer", "You know what you want and the job has a clear end.", "One person’s time. Ask who fixes the site when they are busy or have moved on."],
          ["Studio", "The site matters to sales, has many pages or languages, or must connect to a CRM or catalogue.", "A higher price and a longer start. Ask who will really do the work."],
        ],
      },
      {
        kind: "steps",
        heading: "The steps, in order",
        items: [
          { title: "Decide the one job of the site", body: "Enquiries, bookings, sales or proof that you are real. Every later decision gets easier once this is settled." },
          { title: "Buy the domain in your own name", body: "Register it with your own account and email, not the developer’s. Whoever holds the domain controls the website and often the email too." },
          { title: "List the pages", body: "Most small businesses need a home page, one page for each main service, about, work or reviews, and contact." },
          { title: "Collect text and photos", body: "Real photos of your work, your team and your place. This step delays more websites than the code does." },
          { title: "Agree the design on a phone screen", body: "Look at the phone version first, since that is where many of your visitors will see it." },
          { title: "Build and test", body: "Open it on an old phone with a slow connection. Send yourself an enquiry and check that it arrives." },
          { title: "Launch and tell Google", body: "Add the site to Google Search Console and submit the sitemap. If customers visit you or you visit them, create a Google Business Profile too." },
          { title: "Keep it alive", body: "Decide who updates prices, photos and software, and how often. An out of date site costs trust." },
        ],
      },
      {
        kind: "list",
        heading: "What changes the price",
        intro: "Two quotes for “a website” can be far apart because they describe different things. These are what move the number:",
        items: [
          "How many different page designs there are. Twenty pages in one layout cost less than five pages in five layouts.",
          "Who writes the text and takes the photos.",
          "The number of languages.",
          "Online payments, bookings, a catalogue or property listings.",
          "Connections to a CRM, billing or stock system.",
          "What happens after launch: hosting, updates, fixes and new pages.",
        ],
      },
      {
        kind: "list",
        heading: "What to ask before you pay anyone",
        items: [
          "Will the domain, hosting and code be in my name?",
          "Can I change text and photos myself, and will you show me how?",
          "Which live websites have you built, and may I speak to one of those clients?",
          "What exactly is included, and what would cost extra?",
          "Who do I call when something breaks, and how soon will you answer?",
        ],
      },
    ],
    studio: {
      heading: "If you would like us to build it",
      body: `Voyager Studio designs and builds business websites from Mumbai, usually in ${timeline("website-development")}. Recent work includes Ceragres in Quebec, Canada, and Internest Realty in Hungary. You get a written scope and an estimate before anything is built, and we stay with the site after launch.`,
    },
    questions: [
      {
        q: "Can I make a website for free?",
        a: "Yes, with the free plan of a website builder. These usually show the builder’s branding and use an address on its domain. For a business, your own domain is the first thing worth paying for.",
      },
      {
        q: "How long does it take to make a website?",
        a: `A simple site on a builder can be ready in a few days if the text and photos exist. A designed business website from our studio usually takes ${timeline("website-development")}.`,
      },
      {
        q: "Will my new website show up on Google?",
        a: "Google has to find and index it first, which can take from a few days to a few weeks. Your business name is the easiest search to appear for. Broad searches with many competitors take months of useful pages, reviews and mentions on other sites, and nobody can promise a position.",
      },
      {
        q: "What do I need before I contact a developer?",
        a: "One paragraph on what your business does, the one thing visitors should do on the site, two or three websites you like, and a rough budget. That is enough for a useful first call.",
      },
    ],
  },
  {
    slug: "custom-crm-or-ready-made",
    metaTitle: "Custom CRM or Ready-Made CRM? How to Choose | Voyager Studio",
    description:
      "When a ready-made CRM is the better buy, when a custom CRM pays off, and what to prepare before you choose. A plain comparison for growing businesses.",
    title: "Custom CRM or ready-made CRM?",
    summary: "When ready-made is the better buy, and when building your own pays off.",
    answer:
      "Choose a ready-made CRM if your team is small, your pipeline is simple and you need it this month. Choose a custom CRM if your way of selling does not fit ready-made tools, if several departments need the same customer record, or if you pay for many seats and use few of the features.",
    published: "2026-12-25",
    updated: "2026-12-25",
    service: "custom-crm-development",
    sections: [
      {
        kind: "table",
        heading: "The two, side by side",
        columns: ["Question", "Ready-made CRM", "Custom CRM"],
        rows: [
          ["How soon can we start?", "Often the same week.", `After a build. Ours usually take ${timeline("custom-crm-development")}.`],
          ["How do we pay?", "Usually per person, every month, for as long as you use it.", "Mostly once for the build, then hosting and maintenance."],
          ["Does it fit how we work?", "You adjust to the product, within its settings.", "The product is built around your process."],
          ["What if we need a change?", "You wait for the vendor, or pay for an add-on.", "You ask your developer, and pay for the work."],
          ["Who keeps it running?", "The vendor.", "Whoever you agree it with. Settle this before you build."],
          ["What if we leave?", "You export your data and start again elsewhere.", "Depends on your contract. Ask for the code and the data in writing."],
        ],
      },
      {
        kind: "list",
        heading: "Ready-made is the better buy when",
        items: [
          "Fewer than about ten people will use it.",
          "Your stages are the usual ones: new, contacted, quoted, won or lost.",
          "Nobody in the company has used a CRM before. Learn on a cheap one first.",
          "You cannot name three things the ready-made tools fail to do.",
        ],
      },
      {
        kind: "list",
        heading: "Custom starts to pay off when",
        items: [
          "People keep their own spreadsheets because the CRM does not match the work.",
          "One sale passes through several teams, and each keeps separate records.",
          "Quotes, stock, site visits or billing have to live next to the customer.",
          "The monthly bill grows with every new person, but the use does not.",
          "You have rules about where customer data is kept and who can open it.",
        ],
      },
      {
        kind: "text",
        heading: "There is a middle way",
        body: [
          "Many companies keep a ready-made CRM and build only the part it cannot do: a quoting tool, a WhatsApp link, a report for the owner. It costs less than a full build and shows you what a custom system would need.",
          "It works as long as the ready-made CRM lets other software read and write its data. Check that before you pay for a yearly plan.",
        ],
      },
      {
        kind: "steps",
        heading: "What to prepare before you decide",
        items: [
          { title: "Follow one real sale", body: "Write down every step from first message to payment, including the chats and spreadsheets." },
          { title: "Mark where it breaks", body: "Note where details are typed twice, lost or late. Those are the requirements. The rest is a wish list." },
          { title: "Add up three years", body: "Compare three years of licences and add-ons with the build plus three years of maintenance, not the first month with the first invoice." },
          { title: "Try the ready-made one properly", body: "Run one real week in a trial account. If it holds up, buy it." },
        ],
      },
    ],
    studio: {
      heading: "If custom is the answer",
      body: `Voyager Studio builds custom CRMs from Mumbai, usually in ${timeline("custom-crm-development")}. We start with how your team sells today and give you a written scope and an estimate before anything is built. If a ready-made CRM would serve you better, we will say so.`,
    },
    questions: [
      {
        q: "Is a custom CRM more expensive than a ready-made one?",
        a: "At the start, nearly always. Over several years it depends on how many people use it, because licences are paid for each person and a build is not.",
      },
      {
        q: "Can we move from a ready-made CRM to a custom one later?",
        a: "Yes. Most ready-made CRMs let you export contacts and deals. Keep the data clean from the first day and the move is much easier.",
      },
      {
        q: "Can one custom system cover CRM and billing?",
        a: "Yes, and it is a common reason to build. Start with the part that hurts most, use it for a while, then add the next.",
        link: { label: "Custom billing software", href: "/services/custom-billing-software" },
      },
    ],
  },
];

export const guideBySlug = (slug: string): Guide => {
  const guide = guides.find((g) => g.slug === slug);
  if (!guide) throw new Error(`guides.ts: no guide has the slug "${slug}"`);
  return guide;
};
