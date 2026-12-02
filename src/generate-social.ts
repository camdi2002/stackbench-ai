import fs from "node:fs";
import path from "node:path";
import type { Article, SiteConfig } from "./types.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const CONFIG_PATH = path.join(ROOT, "config", "affiliates.json");
const ARTICLES_DIR = path.join(ROOT, "content", "articles");
const SOCIAL_DIR = path.join(ROOT, "dist", "social");

export function generateSocialPacks(): number {
  const config: SiteConfig = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8"));
  const origin = config.siteUrl.replace(/\/+$/, "");
  const files = fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".json")).sort();
  fs.mkdirSync(SOCIAL_DIR, { recursive: true });

  for (const file of files) {
    const a: Article = JSON.parse(fs.readFileSync(path.join(ARTICLES_DIR, file), "utf8"));
    const url = `${origin}/articles/${a.slug}/`;

    const md = `# Social Distribution Pack: ${a.title}

Article URL: ${url}

---

## 1. YouTube Shorts / TikTok / Reels Script (45s)

- **0:00–0:04 (Hook):** Stop overpaying for ${a.category.toLowerCase()} tools in 2026. Here is the 30-second breakdown.
- **0:05–0:20 (Core Comparison):** ${a.quickVerdict}
- **0:21–0:35 (Key Tradeoff):** ${a.sections[0]?.body ?? a.metaDescription}
- **0:36–0:45 (CTA):** Full side-by-side benchmark table and free-tier links are pinned in the description / bio: ${url}

---

## 2. X / Twitter Thread

1/ ${a.title}

Most builders pick the wrong stack and burn $100+/mo unnecessarily. Here is the short breakdown:

2/ Quick verdict:
${a.quickVerdict}

3/ Key comparison points:
${a.comparisonRows
  .slice(0, 4)
  .map((r) => `- ${r.feature}: ${r.values.join(" vs ")}`)
  .join("\n")}

4/ Full benchmark table + FAQ:
${url}

---

## 3. Medium / Dev.to / Reddit Value Post

**Title:** ${a.title}

${a.metaDescription}

${a.sections.map((s) => `### ${s.heading}\n\n${s.body}`).join("\n\n")}

> Full interactive comparison table and updated 2026 pricing: ${url}
`;

    fs.writeFileSync(path.join(SOCIAL_DIR, `${a.slug}.md`), md, "utf8");
  }

  return files.length;
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, "/")}`) {
  const count = generateSocialPacks();
  console.log(`Generated ${count} social distribution packs in dist/social/`);
}
