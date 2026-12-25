import { about, home, projects, seo, serviceGroups, site } from "@/content/site";
import { guides } from "@/content/guides";
import { servicesHub } from "@/content/service-pages";
import { siteUrl } from "@/lib/site-url";

/**
 * /llms.txt (llmstxt.org): a plain Markdown summary of the studio for AI
 * assistants such as ChatGPT, Claude and Perplexity. Built from content/site.ts
 * and prerendered at build time, since it reads no request data.
 */
export function GET() {
  const services = serviceGroups
    .map(
      (group) =>
        `### ${group.name}\n\n` +
        group.services
          .map((s) =>
            s.slug
              ? `- [${s.name}](${siteUrl}/services/${s.slug}): ${s.summary}`
              : `- **${s.name}**: ${s.summary}`,
          )
          .join("\n"),
    )
    .join("\n\n");

  const work = projects
    .map((p) => `- [${p.name}](${p.url}): ${p.category}, ${p.location}, ${p.year}. ${p.summary}`)
    .join("\n");

  const process = home.process.phases.map((p) => `- **${p.title}**: ${p.body}`).join("\n");

  const body = `# ${site.fullName}

> ${seo.home.description}

${site.fullName} (also called ${site.name}) is a custom software studio based in ${site.location} (${site.timezoneLabel}), working with clients in India, Canada and Europe. ${home.hero.lead}

${about.story.lead} ${about.story.body}

## Services

${services}

## Selected work

${work}

## How we work

${home.process.intro}

${process}

## Guides

${guides.map((g) => `- [${g.title}](${siteUrl}/guides/${g.slug}): ${g.description}`).join("\n")}

## Contact

- Email: ${site.contact.email}
- Contact form: ${siteUrl}/contact
- We reply to every message within one working day.

## Pages

- [Home](${siteUrl}/): ${seo.home.description}
- [Services](${siteUrl}/services): ${servicesHub.description}
- [About](${siteUrl}/about): ${seo.about.description}
- [Contact](${siteUrl}/contact): ${seo.contact.description}
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
