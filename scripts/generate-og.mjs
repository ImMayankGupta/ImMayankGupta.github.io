import { readdirSync, readFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const BASE_IMAGE = join(ROOT, "public/default-og.jpg");
const OUTPUT = join(ROOT, "public/og");
const SECTIONS = ["automation", "interview", "resources"];

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function parseFrontmatter(filePath) {
  const content = readFileSync(filePath, "utf8");
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return {};
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const field = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!field) continue;
    let value = field[2].trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    data[field[1]] = value;
  }
  return data;
}

function wrap(text, maxChars, maxLines) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > maxChars && current) {
      lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    } else {
      current = candidate;
    }
  }
  if (lines.length < maxLines && current) lines.push(current);
  if (lines.length === maxLines) {
    const consumed = lines.join(" ").length;
    if (consumed < String(text).length) {
      lines[maxLines - 1] = lines[maxLines - 1].replace(/[.,;:!?]+$/, "") + "…";
    }
  }
  return lines;
}

function overlaySvg({ badge, title, description }) {
  const titleLines = wrap(title, 34, 3);
  const titleSize = titleLines.length >= 3 ? 44 : 52;
  const titleStartY = titleLines.length >= 3 ? 208 : 232;
  const lineHeight = titleSize + 16;
  const descLines = description
    ? wrap(description, 96, 2).map(line => escapeXml(line))
    : [];
  const descStartY = titleStartY + titleLines.length * lineHeight + 16;

  const titleMarkup = titleLines
    .map(
      (line, index) =>
        `<text x="104" y="${titleStartY + index * lineHeight}" font-family="Helvetica, Arial, sans-serif" font-size="${titleSize}" font-weight="700" fill="#f9fafb">${escapeXml(line)}</text>`
    )
    .join("\n");

  const descMarkup = descLines
    .map(
      (line, index) =>
        `<text x="104" y="${descStartY + index * 34}" font-family="Helvetica, Arial, sans-serif" font-size="22" font-weight="400" fill="#cde0df">${escapeXml(line)}</text>`
    )
    .join("\n");

  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <defs>
      <linearGradient id="shade" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#082024" stop-opacity="0.9"/>
        <stop offset="60%" stop-color="#0d2d32" stop-opacity="0.84"/>
        <stop offset="100%" stop-color="#0a1e24" stop-opacity="0.95"/>
      </linearGradient>
      <linearGradient id="accent" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#05ce91"/>
        <stop offset="100%" stop-color="#007a7a"/>
      </linearGradient>
    </defs>
    <rect width="1200" height="630" fill="url(#shade)"/>
    <circle cx="1050" cy="120" r="210" fill="none" stroke="#05ce91" stroke-opacity="0.14" stroke-width="2"/>
    <circle cx="1050" cy="120" r="150" fill="none" stroke="#05ce91" stroke-opacity="0.12" stroke-width="2"/>
    <circle cx="1050" cy="120" r="90" fill="#05ce91" fill-opacity="0.08"/>
    <rect x="72" y="100" width="8" height="64" rx="4" fill="url(#accent)"/>
    <text x="104" y="138" font-family="Helvetica, Arial, sans-serif" font-size="21" font-weight="700" letter-spacing="3" fill="#05ce91">${escapeXml(badge)}</text>
    ${titleMarkup}
    ${descMarkup}
    <line x1="72" y1="546" x2="1128" y2="546" stroke="#05ce91" stroke-opacity="0.28" stroke-width="1"/>
    <text x="72" y="585" font-family="Helvetica, Arial, sans-serif" font-size="22" font-weight="700" fill="#05ce91">ImMayank</text>
    <text x="220" y="585" font-family="Helvetica, Arial, sans-serif" font-size="20" fill="#a9c2c2">Mayank Gupta · QA Automation Architect</text>
    <text x="1128" y="585" text-anchor="end" font-family="Helvetica, Arial, sans-serif" font-size="19" fill="#8fb0b0">immayankgupta.github.io</text>
  </svg>`);
}

async function generate(dest, options) {
  await sharp(BASE_IMAGE)
    .resize(1200, 630, { fit: "cover" })
    .composite([{ input: overlaySvg(options), top: 0, left: 0 }])
    .png({ compressionLevel: 9, palette: true, quality: 92 })
    .toFile(dest);
}

async function main() {
  if (!existsSync(BASE_IMAGE)) {
    throw new Error(`Missing base OG image: ${BASE_IMAGE}`);
  }
  mkdirSync(OUTPUT, { recursive: true });
  let count = 0;

  const staticPages = [
    {
      file: "home.png",
      badge: "PERSONAL PORTFOLIO · TESTWITHAI",
      title: "Mayank Gupta — QA Automation Architect",
      description:
        "Automation frameworks, developer resources, and interview prep for SDETs and QA engineers.",
    },
    {
      file: "automation.png",
      badge: "AUTOMATION GUIDES · TESTWITHAI",
      title: "QA Automation Guides & Frameworks",
      description:
        "Production-ready Playwright, Selenium, BDD, API testing, and CI/CD patterns.",
    },
    {
      file: "interview.png",
      badge: "INTERVIEW PREP · TESTWITHAI",
      title: "QA & SDET Interview Prep",
      description:
        "30+ in-depth answer guides covering Playwright, Selenium, Java, Python, SQL, REST API, and more.",
    },
    {
      file: "resources.png",
      badge: "FREE RESOURCES · TESTWITHAI",
      title: "Free Developer & QA Resources",
      description: "Curated public APIs, AI tools, and references for engineers.",
    },
    {
      file: "about.png",
      badge: "ABOUT · TESTWITHAI",
      title: "About Mayank Gupta",
      description:
        "SDET, automation engineer, and creator of the TestWithAI knowledge hub.",
    },
    {
      file: "tags.png",
      badge: "TOPICS · TESTWITHAI",
      title: "Explore Topics & Tags",
      description:
        "Browse automation frameworks, interview guides, and developer resources by topic.",
    },
  ];

  for (const page of staticPages) {
    await generate(join(OUTPUT, page.file), page);
    count++;
  }

  const badges = {
    automation: "AUTOMATION GUIDES · TESTWITHAI",
    interview: "INTERVIEW PREP · TESTWITHAI",
    resources: "FREE RESOURCES · TESTWITHAI",
  };

  for (const section of SECTIONS) {
    const dir = join(ROOT, "src/content", section);
    const destDir = join(OUTPUT, section);
    mkdirSync(destDir, { recursive: true });
    for (const file of readdirSync(dir)) {
      if (!/\.(md|mdx)$/.test(file) || file.startsWith("_")) continue;
      const data = parseFrontmatter(join(dir, file));
      const id = file.replace(/\.(md|mdx)$/, "");
      await generate(join(destDir, `${id}.png`), {
        badge: badges[section],
        title: data.title || id,
        description: data.description || "",
      });
      count++;
    }
  }

  console.log(`Generated ${count} OG images in public/og`);
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
