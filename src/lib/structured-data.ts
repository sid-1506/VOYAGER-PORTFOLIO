import { home, type Project, seo, type Service, serviceGroups, site } from "@/content/site";
import { siteUrl } from "@/lib/site-url";

/**
 * schema.org structured data (JSON-LD) for search engines and AI assistants.
 * Built from content/site.ts so it never drifts from the visible copy. Only
 * confirmed facts go here: nothing marked TODO in the content file.
 *
 * Every node has an @id, so the page-level graphs can point at the organisation
 * and the website from the root layout instead of repeating them.
 */

type Node = Record<string, unknown>;
type Graph = { "@context": "https://schema.org"; "@graph": Node[] };

const abs = (path: string) => `${siteUrl}${path === "/" ? "/" : path}`;

export const ids = {
  organization: `${siteUrl}/#organization`,
  website: `${siteUrl}/#website`,
  logo: `${siteUrl}/#logo`,
} as const;

const LANGUAGE = "en-IN";

const serviceId = (slug: string) => `${siteUrl}/services/${slug}#service`;

/** Where the studio works: the same list for the organisation and every service. */
const areaServed: Node[] = [
  { "@type": "Country", name: "India" },
  { "@type": "Country", name: "Canada" },
  { "@type": "Place", name: "Europe" },
];

/** The studio and the website. Rendered once, in the root layout. */
export function siteGraph(): Graph {
  const sameAs = site.socials.map((s) => s.href);

  const organization: Node = {
    // ProfessionalService is an Organization (via LocalBusiness), so it carries
    // both the company profile and the local, Mumbai-based service signal.
    "@type": "ProfessionalService",
    "@id": ids.organization,
    name: site.fullName,
    alternateName: site.name,
    url: abs("/"),
    description: seo.home.description,
    slogan: site.tagline,
    email: site.contact.email,
    logo: {
      "@type": "ImageObject",
      "@id": ids.logo,
      url: abs("/apple-icon.png"),
      width: 180,
      height: 180,
      caption: site.name,
    },
    image: { "@id": ids.logo },
    address: {
      "@type": "PostalAddress",
      addressLocality: site.city,
      addressRegion: "Maharashtra",
      addressCountry: "IN",
    },
    areaServed,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "sales",
      email: site.contact.email,
      url: abs("/contact"),
      availableLanguage: ["English"],
    },
    knowsAbout: serviceGroups.flatMap((g) => g.services.map((s) => s.name)),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Services",
      itemListElement: serviceGroups.map((group) => ({
        "@type": "OfferCatalog",
        name: group.name,
        description: group.note,
        itemListElement: group.services.map((service) => ({
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            // Services with a page of their own share its @id, so search engines
            // read the catalogue entry and the page as one thing.
            ...(service.slug
              ? { "@id": serviceId(service.slug), url: abs(`/services/${service.slug}`) }
              : {}),
            name: service.name,
            serviceType: service.name,
            description: service.detail,
            provider: { "@id": ids.organization },
            areaServed,
          },
        })),
      })),
    },
    ...(sameAs.length ? { sameAs } : {}),
  };

  const website: Node = {
    "@type": "WebSite",
    "@id": ids.website,
    url: abs("/"),
    name: site.fullName,
    alternateName: site.name,
    description: home.hero.descriptor,
    inLanguage: LANGUAGE,
    publisher: { "@id": ids.organization },
  };

  return { "@context": "https://schema.org", "@graph": [organization, website] };
}

/** One page: its type, its place in the site and, below the home page, a breadcrumb. */
export function pageGraph({
  path,
  type = "WebPage",
  name,
  description,
  breadcrumb,
  parent,
  service,
  article,
  work,
}: {
  path: string;
  type?: "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage";
  name: string;
  description: string;
  /** Visible name of this page in the breadcrumb; omit on the home page. */
  breadcrumb?: string;
  /** The page between the home page and this one in the breadcrumb. */
  parent?: { name: string; path: string };
  /** Service page: the service it is about. */
  service?: Service;
  /** Guide: headline and dates. */
  article?: { headline: string; published: string; updated: string };
  /** Client projects shown on the page, listed as websites the studio made. */
  work?: readonly Project[];
}): Graph {
  const url = abs(path);
  const page: Node = {
    "@type": type,
    "@id": `${url}#webpage`,
    url,
    name,
    description,
    inLanguage: LANGUAGE,
    isPartOf: { "@id": ids.website },
    about: { "@id": service?.slug ? serviceId(service.slug) : ids.organization },
    primaryImageOfPage: {
      "@type": "ImageObject",
      url: abs("/opengraph-image"),
      width: 1200,
      height: 630,
    },
  };

  const nodes: Node[] = [page];
  if (breadcrumb) {
    page.breadcrumb = { "@id": `${url}#breadcrumb` };
    nodes.push({
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        { name: site.name, item: abs("/") },
        ...(parent ? [{ name: parent.name, item: abs(parent.path) }] : []),
        { name: breadcrumb, item: url },
      ].map((crumb, i) => ({ "@type": "ListItem", position: i + 1, ...crumb })),
    });
  }

  if (service?.slug) {
    nodes.push({
      "@type": "Service",
      "@id": serviceId(service.slug),
      name: service.name,
      serviceType: service.name,
      description: service.detail,
      url,
      provider: { "@id": ids.organization },
      areaServed,
    });
  }

  if (article) {
    nodes.push({
      "@type": "Article",
      "@id": `${url}#article`,
      headline: article.headline,
      description,
      datePublished: article.published,
      dateModified: article.updated,
      inLanguage: LANGUAGE,
      image: abs("/opengraph-image"),
      author: { "@id": ids.organization },
      publisher: { "@id": ids.organization },
      mainEntityOfPage: { "@id": `${url}#webpage` },
    });
  }

  if (work?.length) {
    nodes.push({
      "@type": "ItemList",
      "@id": `${url}#work`,
      name: "Selected work",
      itemListElement: work.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "WebSite",
          name: p.name,
          url: p.url,
          description: `${p.category}, ${p.location}.`,
          creator: { "@id": ids.organization },
          dateCreated: p.year,
        },
      })),
    });
  }

  return { "@context": "https://schema.org", "@graph": nodes };
}

/**
 * JSON for a <script type="application/ld+json">. `<` is escaped so no string in
 * the content can close the script tag (Next's JSON-LD guide).
 */
export function serializeJsonLd(data: Graph): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
