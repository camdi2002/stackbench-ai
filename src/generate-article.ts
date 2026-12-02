import fs from "node:fs";
import path from "node:path";
import type { SiteConfig } from "./types.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const CONFIG_PATH = path.join(ROOT, "config", "affiliates.json");
const ARTICLES_DIR = path.join(ROOT, "content", "articles");

async function main() {
  const topic = process.argv.slice(2).join(" ").trim();
  if (!topic) {
    console.error('Usage: npm run new-article -- "ElevenLabs vs HeyGen for YouTube Automation 2026"');
    process.exit(1);
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("Missing GEMINI_API_KEY environment variable. Set your official Gemini API key first.");
    process.exit(1);
  }

  const config: SiteConfig = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8"));
  const toolIds = config.affiliates.map((t) => `${t.id} (${t.name} - ${t.category})`).join(", ");
  const today = new Date().toISOString().slice(0, 10);

  const prompt = `Write a high-buyer-intent English SEO comparison article as strict JSON matching this schema:
{
  "slug": "url-safe-kebab-case-slug",
  "title": "SEO title",
  "metaDescription": "130-155 char meta description",
  "category": "one of: AI Voice, Automation, Cloud & VPS, AI Video, Productivity, Security & VPN",
  "publishedAt": "${today}",
  "updatedAt": "${today}",
  "readTime": "6 min read",
  "featuredTools": ["2 or 3 tool ids from: ${toolIds}"],
  "quickVerdict": "2 concise sentences",
  "comparisonRows": [{"feature": "...", "values": ["val1", "val2"]}],
  "sections": [{"heading": "...", "body": "..."}],
  "faqs": [{"q": "...", "a": "..."}]
}
Topic: ${topic}
Return ONLY valid JSON with no markdown fences.`;

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json", temperature: 0.4 },
    }),
  });

  if (!res.ok) {
    throw new Error(`Gemini API HTTP ${res.status}: ${await res.text()}`);
  }
  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const raw = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!raw) throw new Error("Empty Gemini API response");

  const parsed = JSON.parse(raw);
  const slug = String(parsed.slug).replace(/[^a-z0-9-]/gi, "-").toLowerCase();
  const outPath = path.join(ARTICLES_DIR, `${slug}.json`);
  fs.writeFileSync(outPath, JSON.stringify(parsed, null, 2) + "\n", "utf8");
  console.log(`Created article: ${outPath}`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
