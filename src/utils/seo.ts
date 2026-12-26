import config from "@/config";

export type JsonLdNode = Record<string, unknown>;

export type HubSection = "automation" | "interview" | "resources";

export const SECTION_META: Record<
  HubSection,
  { label: string; indexTitle: string; description: string; ogImage: string }
> = {
  automation: {
    label: "Automation Guides",
    indexTitle: "QA Automation Guides & Frameworks",
    description:
      "Production-ready QA automation guides, Playwright and Selenium frameworks, API testing walkthroughs, cheatsheets, and CI/CD recipes for test engineers.",
    ogImage: "og/automation.png",
  },
  interview: {
    label: "Interview Prep",
    indexTitle: "QA & SDET Interview Prep: Questions with Answers",
    description:
      "In-depth QA and SDET interview prep with answers covering Playwright, Selenium, Java, Python, SQL, REST API, Appium, JMeter, strategy, and career growth.",
    ogImage: "og/interview.png",
  },
  resources: {
    label: "Free Resources",
    indexTitle: "Free Developer & QA Resources",
    description:
      "Curated free public APIs, AI tools, and references for developers, QA engineers, and SDETs.",
    ogImage: "og/resources.png",
  },
};

const SITE_URL = config.site.url.replace(/\/+$/, "/");

export function absoluteUrl(path = ""): string {
  return new URL(path.replace(/^\/+/, ""), SITE_URL).href;
}

export function canonicalUrl(pathname: string): string {
  const clean = pathname.replace(/\/+$/, "");
  return absoluteUrl(clean ? `${clean}/` : "");
}

export function pageTitle(title: string, section?: string): string {
  if (title === config.site.title) return title;
  const suffix = ` | ${config.site.title}`;
  const withSection = section
    ? `${title} | ${section}${suffix}`
    : `${title}${suffix}`;
  if (withSection.length <= 65) return withSection;
  if (`${title}${suffix}`.length <= 65) return `${title}${suffix}`;
  const maxLength = 65 - suffix.length - 1;
  const shortened = title
    .slice(0, maxLength)
    .replace(/\s+\S*$/, "")
    .trimEnd();
  return `${shortened}…${suffix}`;
}

export function personSchema(): JsonLdNode {
  const logo = absoluteUrl("images/mayank-logo.webp");
  const sameAs = [
    config.site.profile,
    ...config.socials.map(s => s.url),
  ].filter((url): url is string => Boolean(url));

  return {
    "@type": "Person",
    "@id": `${SITE_URL}#person`,
    name: config.site.author,
    alternateName: ["ImMayank", "TestWithAI"],
    url: SITE_URL,
    image: logo,
    jobTitle: "QA Automation Architect & SDET",
    description:
      "Software Development Engineer in Test building scalable automation frameworks, AI-powered QA solutions, and free resources for the testing community.",
    knowsAbout: [
      "Playwright",
      "Cypress",
      "Selenium",
      "Test Automation",
      "API Testing",
      "QA Automation",
      "CI/CD",
      "JavaScript",
      "TypeScript",
      "Python",
      "Java",
    ],
    sameAs,
  };
}

export function websiteSchema(): JsonLdNode {
  return {
    "@type": "WebSite",
    "@id": `${SITE_URL}#website`,
    url: SITE_URL,
    name: config.site.title,
    alternateName: "TestWithAI",
    description: config.site.description,
    inLanguage: config.site.lang,
    publisher: { "@id": `${SITE_URL}#person` },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${absoluteUrl("search")}?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function webPageSchema({
  url,
  name,
  description,
  datePublished,
  dateModified,
  image,
  type = "WebPage",
}: {
  url: string;
  name: string;
  description: string;
  datePublished?: Date;
  dateModified?: Date;
  image?: string;
  type?: string;
}): JsonLdNode {
  return {
    "@type": type,
    "@id": `${url}#webpage`,
    url,
    name,
    description,
    isPartOf: { "@id": `${SITE_URL}#website` },
    about: { "@id": `${SITE_URL}#person` },
    inLanguage: config.site.lang,
    ...(image && {
      primaryImageOfPage: { "@type": "ImageObject", url: image },
    }),
    ...(datePublished && { datePublished: datePublished.toISOString() }),
    ...(dateModified && { dateModified: dateModified.toISOString() }),
  };
}

export function breadcrumbSchema(
  items: { name: string; url: string }[]
): JsonLdNode {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function articleSchema({
  url,
  headline,
  description,
  image,
  section,
  keywords,
  datePublished,
  dateModified,
}: {
  url: string;
  headline: string;
  description: string;
  image: string;
  section: string;
  keywords: string[];
  datePublished: Date;
  dateModified?: Date;
}): JsonLdNode {
  return {
    "@type": "TechArticle",
    "@id": `${url}#article`,
    mainEntityOfPage: { "@id": `${url}#webpage` },
    headline,
    description,
    image: { "@type": "ImageObject", url: image, width: 1200, height: 630 },
    datePublished: datePublished.toISOString(),
    ...(dateModified && { dateModified: dateModified.toISOString() }),
    author: { "@id": `${SITE_URL}#person` },
    publisher: { "@id": `${SITE_URL}#person` },
    articleSection: section,
    keywords: keywords.join(", "),
    inLanguage: config.site.lang,
    isAccessibleForFree: true,
    about: { "@id": `${SITE_URL}#person` },
  };
}

export function faqSchema(
  items: { question: string; answer: string }[]
): JsonLdNode {
  return {
    "@type": "FAQPage",
    mainEntity: items.map(item => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function itemListSchema(
  url: string,
  items: { name: string; url: string }[]
): JsonLdNode {
  return {
    "@type": "ItemList",
    "@id": `${url}#itemlist`,
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: item.url,
    })),
  };
}

export function serializeJsonLd(nodes: JsonLdNode[]): string {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": nodes,
  })
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}

type DetailEntry = {
  id: string;
  data: {
    title: string;
    description: string;
    pubDatetime: Date;
    updatedDatetime?: Date;
    tags: string[];
  };
};

export function sectionIndexSeo(
  section: HubSection,
  items: { name: string; url: string }[]
) {
  const meta = SECTION_META[section];
  const url = canonicalUrl(section);
  const title = pageTitle(meta.indexTitle);

  return {
    title,
    description: meta.description,
    ogImage: meta.ogImage,
    jsonLd: [
      webPageSchema({
        url,
        name: title,
        description: meta.description,
        image: absoluteUrl(meta.ogImage),
        type: "CollectionPage",
      }),
      itemListSchema(url, items),
      breadcrumbSchema([
        { name: "Home", url: absoluteUrl() },
        { name: meta.label, url },
      ]),
    ] satisfies JsonLdNode[],
  };
}

export function detailPageSeo(section: HubSection, entry: DetailEntry) {
  const meta = SECTION_META[section];
  const url = canonicalUrl(`${section}/${entry.id}`);
  const image = absoluteUrl(`og/${section}/${entry.id}.png`);
  const title = pageTitle(entry.data.title, meta.label);

  return {
    title,
    description: entry.data.description,
    ogType: "article" as const,
    publishedTime: entry.data.pubDatetime,
    modifiedTime: entry.data.updatedDatetime,
    articleSection: meta.label,
    tags: entry.data.tags,
    ogImage: `og/${section}/${entry.id}.png`,
    jsonLd: [
      webPageSchema({
        url,
        name: title,
        description: entry.data.description,
        image,
        datePublished: entry.data.pubDatetime,
        dateModified: entry.data.updatedDatetime,
      }),
      articleSchema({
        url,
        headline: entry.data.title,
        description: entry.data.description,
        image,
        section: meta.label,
        keywords: entry.data.tags,
        datePublished: entry.data.pubDatetime,
        dateModified: entry.data.updatedDatetime,
      }),
      breadcrumbSchema([
        { name: "Home", url: absoluteUrl() },
        { name: meta.label, url: absoluteUrl(section) },
        { name: entry.data.title, url },
      ]),
    ] satisfies JsonLdNode[],
  };
}
