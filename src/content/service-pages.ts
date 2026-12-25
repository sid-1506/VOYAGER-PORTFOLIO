/**
 * Copy for /services and /services/[slug]: one page per software service.
 *
 * Kept out of site.ts so the client components that import site.ts don't ship
 * it. A page belongs to a service through `service`, which must match a `slug`
 * in site.ts; scope, timeline and stack come from there, so they are never
 * written twice. Same typography rules as site.ts.
 *
 * Only say what the studio really does. No prices, client counts or results
 * until they are confirmed.
 */
import { type Service, services } from "@/content/site";

export type Question = { q: string; a: string; link?: { label: string; href: string } };

export type ServicePage = {
  /** The service's `slug` in site.ts, and the page's address. */
  slug: string;
  metaTitle: string;
  description: string;
  /** The h1, line by line. */
  title: string[];
  /** First paragraph: says what it is and who makes it, and stands on its own. */
  answer: string;
  includes: { title: string; body: string }[];
  fit: { yes: string[]; no: string[] };
  questions: Question[];
  /** Show the client projects on this page. */
  showWork?: boolean;
};

export const servicesHub = {
  title: ["Services"],
  metaTitle: "Software & Website Development Services | Voyager Studio",
  description:
    "Custom CRMs, HRMS, billing software, mobile apps, AI and websites, designed, built and looked after by Voyager Studio, a software studio in Mumbai, India.",
  answer:
    "Voyager Studio is a software studio in Mumbai. We design and build custom CRMs, HRMS, billing systems, mobile apps, AI tools and websites for companies in India and abroad, and look after them once they are live.",
  guides: { heading: "Before you decide", note: "Two plain guides, useful whoever you hire." },
} as const;

/** Shared headings and labels of the service pages. */
export const servicePageUi = {
  crumb: "Services",
  breadcrumbLabel: "Breadcrumb",
  includes: "What it includes",
  fit: { heading: "Is it right for you?", yes: "A good fit when", no: "Probably not when" },
  process: { heading: "How a project runs", link: { label: "Start a project", href: "/contact" } },
  work: "Websites we have built",
  questions: "Common questions",
  more: "Other services",
} as const;

/** The entry in site.ts behind a service page. Throws at build time if the slugs don't match. */
export const serviceBySlug = (slug: string): Service => {
  const service = services.find((s) => s.slug === slug);
  if (!service) throw new Error(`service-pages.ts: no service in site.ts has the slug "${slug}"`);
  return service;
};

const timeline = (slug: string) => serviceBySlug(slug).specs.timeline;

const estimate = "We give you a written scope and an estimate before anything is built.";

const abroad: Question = {
  q: "Do you work with companies outside Mumbai?",
  a: "Yes. The studio is in Mumbai and we work with clients in India, Canada and Europe. Recent work includes websites for Ceragres in Quebec and Internest Realty in Hungary.",
};

export const servicePages: ServicePage[] = [
  {
    slug: "custom-crm-development",
    metaTitle: "Custom CRM Development in Mumbai | Voyager Studio",
    description:
      "Custom CRM development for companies in India and abroad: leads, deals, WhatsApp follow-ups and reports, built around how your team sells. Based in Mumbai.",
    title: ["Custom CRM", "development"],
    answer:
      "A custom CRM is customer software built around the way your own team sells, instead of a ready-made product you have to adjust to. Voyager Studio designs, builds and looks after custom CRMs from Mumbai, for companies in India and abroad.",
    includes: [
      { title: "Leads in one place", body: "Enquiries from your website, email and WhatsApp arrive in one list, each with an owner and a next step." },
      { title: "Your own pipeline", body: "Stages named the way your team names them, with the hand-offs and approvals you already follow." },
      { title: "Follow-ups that happen", body: "Tasks and reminders sit on the customer, so a deal does not go quiet because one person was on leave." },
      { title: "One customer history", body: "Messages, quotes, notes and files on a single page, open only to the people who should see them." },
      { title: "Reports your managers read", body: "We ask which numbers matter first, then build those reports and leave the rest out." },
      { title: "Your old data, moved", body: "Contacts and deals come across from spreadsheets or your current CRM, and we check them with you before you switch." },
    ],
    fit: {
      yes: [
        "Your team keeps a spreadsheet next to the CRM because the CRM does not match how you sell.",
        "You pay for seats and features that most people never open.",
        "Sales, operations and accounts each hold a different version of the same customer.",
      ],
      no: [
        "You are a small team with a simple pipeline. A ready-made CRM will do the job sooner and for less.",
        "Your sales process still changes every month. Settle it first, then build around it.",
      ],
    },
    questions: [
      {
        q: "How long does it take to build a custom CRM?",
        a: `Usually ${timeline("custom-crm-development")} from an agreed scope to launch. Connections to other systems and messy old data are what most often make it longer.`,
      },
      {
        q: "How much does a custom CRM cost?",
        a: `It depends on four things: how many kinds of user it has, how many other tools it connects to, how much old data has to move, and how detailed the reports are. ${estimate}`,
      },
      {
        q: "Can a custom CRM connect to WhatsApp?",
        a: "Yes. WhatsApp and email are part of our typical CRM scope. Messages go through WhatsApp’s official business platform, which has its own message charges from Meta.",
      },
      {
        q: "Is a custom CRM better than a ready-made one?",
        a: "Not always. Ready-made is faster and cheaper to start. Custom is worth it when your way of working is the thing you do not want to give up.",
        link: { label: "Custom CRM or ready-made CRM?", href: "/guides/custom-crm-or-ready-made" },
      },
      abroad,
    ],
  },
  {
    slug: "custom-hrms-software",
    metaTitle: "Custom HRMS Software Development in Mumbai | Voyager Studio",
    description:
      "Custom HRMS software for attendance, leave, employee records and payroll inputs, built around your HR policies by Voyager Studio, a software studio in Mumbai.",
    title: ["Custom HRMS", "software"],
    answer:
      "An HRMS is the system a company uses for employee records, attendance, leave and payroll inputs. Voyager Studio builds custom HRMS software around your own policies, shifts and approvals, so HR does not have to work around a vendor’s defaults.",
    includes: [
      { title: "Employee records", body: "Documents, roles, joining and exit details in one file per person, with clear rules on who can open what." },
      { title: "Attendance", body: "Shifts, late marks and corrections handled the way your policy describes them, for office and field staff." },
      { title: "Leave", body: "Leave types, balances and carry-forward worked out by your rules, with requests approved in the system instead of over chat." },
      { title: "Payroll inputs", body: "Days worked, leave and deductions gathered in the format your payroll or accounts team needs." },
      { title: "Hiring", body: "Open roles, candidates and interview notes kept next to the records they will become." },
      { title: "Audit trail", body: "Every approval and change is recorded with a name and a date." },
    ],
    fit: {
      yes: [
        "Your shifts, sites or leave rules do not fit the settings of a ready-made HRMS.",
        "HR rebuilds the same attendance sheet by hand at the end of every month.",
        "You need control over where employee data is kept and who can see it.",
      ],
      no: [
        "Your policies are standard and your team is small. A ready-made HR tool is the cheaper answer.",
        "You only need payroll filing. A payroll provider or your accountant will serve you better.",
      ],
    },
    questions: [
      {
        q: "How long does custom HRMS software take to build?",
        a: `Usually ${timeline("custom-hrms-software")}. We can put attendance and leave live first and add the rest once your team is using them.`,
      },
      {
        q: "How much does a custom HRMS cost?",
        a: `The price follows the number of policies and approval steps, the number of locations, and whether it has to talk to payroll software or attendance devices. ${estimate}`,
      },
      {
        q: "Does it calculate payroll?",
        a: "Our typical scope prepares the payroll inputs: days, leave and deductions. If you want salary calculation inside the system too, tell us at the start so it is part of the scope.",
      },
      {
        q: "Can we move our existing employee data?",
        a: "Yes. We bring records over from your spreadsheets or current tool and check them with your HR team before you go live.",
      },
      abroad,
    ],
  },
  {
    slug: "custom-billing-software",
    metaTitle: "Custom Billing Software Development, Mumbai | Voyager Studio",
    description:
      "Custom billing software for quotes, invoices, part payments, credit notes and reminders, built around how your business charges. By Voyager Studio, Mumbai.",
    title: ["Custom billing", "software"],
    answer:
      "Custom billing software handles quotes, invoices, payments and reminders the way your business actually charges. Voyager Studio builds billing systems for companies whose pricing, part payments or approvals do not fit a standard invoicing tool.",
    includes: [
      { title: "Quotes to invoices", body: "An approved quote becomes an invoice without anyone typing it again." },
      { title: "Part payments", body: "Advances, instalments and balances recorded against the right invoice and the right customer." },
      { title: "Credit notes and corrections", body: "Changes are made on the record, with the original kept, so the accounts always add up." },
      { title: "Reminders", body: "Customers are reminded before and after the due date, in wording you approve." },
      { title: "Customer ledgers", body: "What was billed, what came in and what is still due, for each customer, on one page." },
      { title: "Reports for accounts", body: "Outstanding, collected and overdue, ready to hand to your accountant." },
    ],
    fit: {
      yes: [
        "You charge in a way standard tools cannot describe: by stage, by usage, by site or by contract.",
        "Your accounts team checks a spreadsheet to know who has paid.",
        "Billing has to connect to your CRM, stock or delivery system.",
      ],
      no: [
        "You send a handful of simple invoices a month. A ready-made invoicing tool is enough.",
        "You need full accounting and tax filing. Keep your accounting software and connect billing to it.",
      ],
    },
    questions: [
      {
        q: "How long does custom billing software take to build?",
        a: `Usually ${timeline("custom-billing-software")}, depending on how many billing rules there are and what it has to connect to.`,
      },
      {
        q: "How much does custom billing software cost?",
        a: `The price depends on your billing rules, the number of connections to other systems, and how much past data you want inside. ${estimate}`,
      },
      {
        q: "What should we decide before the build starts?",
        a: "Your tax rates and item codes, the invoice number series, who may edit or cancel an invoice, and what happens when a customer pays only part of it. For GST invoices, ask your accountant to confirm the fields.",
      },
      {
        q: "Can it work with the accounting software we already use?",
        a: "Often, yes. It depends on what that software lets other systems send and read. We check this while writing the scope, before you commit.",
      },
      abroad,
    ],
  },
  {
    slug: "mobile-app-development",
    metaTitle: "Mobile App Development in Mumbai | Voyager Studio",
    description:
      "iOS and Android app development for customers or field teams, connected to the systems you already run. Built and maintained by Voyager Studio in Mumbai.",
    title: ["Mobile app", "development"],
    answer:
      "Voyager Studio builds iOS and Android apps for businesses: apps your customers use, or apps for staff who work away from a desk. Each app is built once for both platforms and connected to the systems you already run.",
    includes: [
      { title: "One app, two platforms", body: "A single codebase for iOS and Android, so both get new features at the same time." },
      { title: "An admin panel", body: "Your team manages users, content and orders from the browser, without calling a developer." },
      { title: "Connected to your systems", body: "The app reads and writes to your CRM, billing or stock system instead of becoming another place to update." },
      { title: "Store submission", body: "We prepare the listings and take the app through review on the App Store and Google Play." },
      { title: "Care after launch", body: "Phones and store rules change every year. We keep the app current so it does not quietly stop working." },
    ],
    fit: {
      yes: [
        "People will open it often, or need the camera, location or notifications.",
        "Your field team fills in paper or chat messages that someone types up later.",
        "Your customers already ask for one.",
      ],
      no: [
        "People will use it once or twice. A fast website that works well on phones is cheaper and easier to find.",
        "You have not tested the idea yet. Start with something smaller and learn from it.",
      ],
    },
    questions: [
      {
        q: "How long does it take to build a mobile app?",
        a: `Usually ${timeline("mobile-app-development")} for a first version. App store review happens after that and is outside our control.`,
      },
      {
        q: "How much does a mobile app cost?",
        a: `The number of screens matters less than what sits behind them: logins, payments, offline use and connections to other systems. ${estimate}`,
      },
      {
        q: "Do we need separate iOS and Android apps?",
        a: "In most business cases, no. One codebase covers both. Separate apps make sense when you depend heavily on features that only one platform has.",
      },
      {
        q: "Do we need an app or a website?",
        a: "If people need to find you, start with a website. If people already know you and will come back every week, an app earns its place.",
        link: { label: "How to get a website made", href: "/guides/how-to-get-a-website-made" },
      },
      abroad,
    ],
  },
  {
    slug: "ai-integration",
    metaTitle: "AI Integration for Business Software | Voyager Studio",
    description:
      "Add AI search, an in-app assistant or workflow automation to the software you already run, with clear limits on what it can see. By Voyager Studio, Mumbai.",
    title: ["AI integration"],
    answer:
      "AI integration means adding AI to software you already use, instead of buying another tool. Voyager Studio adds search, in-app assistants and automations to existing business systems, with clear limits on what the AI can see and do.",
    includes: [
      { title: "Search that understands", body: "Your team asks in plain words and finds the right record, even when the wording does not match." },
      { title: "An assistant inside your tool", body: "It answers questions about the screen in front of you, using only the data that person is allowed to see." },
      { title: "Drafts and summaries", body: "Replies, notes and reports written as a first draft for a person to check and send." },
      { title: "Sorting and routing", body: "Incoming enquiries, tickets or documents read, labelled and passed to the right person." },
      { title: "Limits and checks", body: "We agree what the AI may read, what it may never do alone, and how you can see what it did." },
    ],
    fit: {
      yes: [
        "Your team reads, copies or sorts the same kind of text every day.",
        "The answer is in your system, but people ask a colleague because searching is slow.",
        "You already run software that works and want more from it.",
      ],
      no: [
        "The task needs an exact answer every time, such as tax or payroll. Ordinary code is the safer choice.",
        "Your records are not in a system yet. Fix that first, and the AI will have something to work with.",
      ],
    },
    questions: [
      {
        q: "How long does it take to add AI to existing software?",
        a: `Usually ${timeline("ai-integration")}. We start with one task, measure whether it helps, and only then add the next.`,
      },
      {
        q: "How much does AI integration cost?",
        a: `There are two parts: the build, and the running cost charged by the AI provider for each use. We estimate both. ${estimate}`,
      },
      {
        q: "Can you add AI to software another company built?",
        a: "Often, yes, if we can reach its data through an API or a database and you have the right to change it. We check that before quoting.",
      },
      {
        q: "What happens when the AI is wrong?",
        a: "It will be, sometimes. So we keep a person in charge of anything that is sent, paid or deleted, and show the source next to the answer.",
      },
      {
        q: "Should the AI answer from our own documents?",
        a: "If your main need is questions about policies, manuals or records, that is a slightly different build.",
        link: { label: "Custom AI on your data", href: "/services/custom-ai-assistant" },
      },
    ],
  },
  {
    slug: "custom-ai-assistant",
    metaTitle: "Custom AI Assistants on Your Own Data | Voyager Studio",
    description:
      "A private AI assistant that answers from your company’s own documents and records and shows its sources. Built by Voyager Studio, a software studio in Mumbai.",
    title: ["Custom AI", "assistants"],
    answer:
      "A custom AI assistant answers questions from your company’s own documents, policies and records, and shows where each answer came from. Voyager Studio builds these assistants in an environment you control, for staff or for customers.",
    includes: [
      { title: "Your documents, prepared", body: "We collect, clean and organise the files first. This decides the quality of the answers more than the model does." },
      { title: "Answers with sources", body: "Each reply points to the document it came from, so your team can check it." },
      { title: "Access rules", body: "People only get answers from files they are already allowed to open." },
      { title: "Tested on real questions", body: "Before launch we run the assistant against questions your team actually asks and go through the wrong answers with you." },
      { title: "Hosting you control", body: "Hosted or open models, chosen with you according to how private the data is." },
    ],
    fit: {
      yes: [
        "The same questions reach the same two or three experienced people every day.",
        "Answers are spread over manuals, contracts, emails and old files.",
        "You cannot paste company documents into a public chatbot.",
      ],
      no: [
        "Your documents are out of date or contradict each other. The assistant would repeat them faithfully.",
        "You have a few pages of common questions. A good help page does the same job.",
      ],
    },
    questions: [
      {
        q: "How long does a custom AI assistant take to build?",
        a: `Usually ${timeline("custom-ai-assistant")}. Preparing the documents is often the longest part.`,
      },
      {
        q: "How much does a custom AI assistant cost?",
        a: `It depends on how many documents there are and what state they are in, how strict the access rules are, and where it is hosted. ${estimate}`,
      },
      {
        q: "Is our data used to train public AI models?",
        a: "It should not be, and this is something to settle in writing. We choose the model and hosting with you, and go through the provider’s data terms before any document is uploaded.",
      },
      {
        q: "How is this different from a public chatbot?",
        a: "A public chatbot answers from general knowledge. A custom assistant answers from your files, follows your access rules and shows its sources.",
      },
      abroad,
    ],
  },
  {
    slug: "website-development",
    metaTitle: "Website Design & Development in Mumbai | Voyager Studio",
    description:
      "Business website design and development by a Mumbai studio, with recent work in Canada and Hungary. Design, build, CMS, analytics and care after launch.",
    title: ["Website", "development"],
    answer:
      "Voyager Studio designs and builds business websites from Mumbai, for clients in India and abroad. Recent work includes Ceragres, a building materials retailer in Quebec, Canada, and Internest Realty, a property brokerage in Hungary.",
    includes: [
      { title: "Structure before design", body: "We work out what visitors come to find and what they should do next, then plan the pages around it." },
      { title: "Design made for you", body: "Pages drawn for your company and your content, not a theme with your logo on it." },
      { title: "Fast on phones", body: "Built and tested on phones first, on ordinary mobile connections." },
      { title: "Easy to update", body: "A CMS your own team can use to change text, photos and listings." },
      { title: "Ready for search", body: "Clear titles, readable addresses, a sitemap and clean code, so Google can read every page." },
      { title: "Analytics and care", body: "You see where enquiries come from, and we stay after launch for fixes and new pages." },
    ],
    fit: {
      yes: [
        "Your website has to bring in enquiries, not just exist.",
        "You sell to more than one country or in more than one language.",
        "It has to connect to a CRM, a catalogue or property listings.",
      ],
      no: [
        "You need one simple page this week. A website builder will get you there today.",
        "You want the lowest possible price. A template site from a freelancer will cost less.",
      ],
    },
    questions: [
      {
        q: "How long does it take to make a business website?",
        a: `Usually ${timeline("website-development")}. Text and photos are what most often hold a website up, so we start on those first.`,
      },
      {
        q: "How much does a business website cost?",
        a: `It depends on the number of different page designs, the languages, and whether it connects to other software. ${estimate}`,
      },
      {
        q: "Can we update the website ourselves?",
        a: "Yes. A CMS is part of our typical scope, and we show your team how to use it before launch.",
      },
      {
        q: "Should I make the website myself or hire someone?",
        a: "Both can be right. It depends on what the site has to do for the business.",
        link: { label: "How to get a website made for your business", href: "/guides/how-to-get-a-website-made" },
      },
      abroad,
    ],
    showWork: true,
  },
];

export const servicePageBySlug = (slug: string): ServicePage => {
  const page = servicePages.find((p) => p.slug === slug);
  if (!page) throw new Error(`service-pages.ts: no page has the slug "${slug}"`);
  return page;
};
