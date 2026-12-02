import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { buildSite } from "../src/build.ts";
import { generateSocialPacks } from "../src/generate-social.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const DIST = path.join(ROOT, "dist");

test("buildSite generates homepage, 6 SEO articles, affiliate redirects, and feeds", () => {
  const res = buildSite();
  assert.equal(res.articleCount, 6);
  assert.equal(res.toolCount, 8);

  const indexHtml = fs.readFileSync(path.join(DIST, "index.html"), "utf8");
  assert.match(indexHtml, /StackBench AI/);
  assert.match(indexHtml, /Affiliate Disclosure/i);

  const articleHtml = fs.readFileSync(
    path.join(DIST, "articles", "best-ai-workflow-automation-tools-2026", "index.html"),
    "utf8",
  );
  assert.match(articleHtml, /"@type":"FAQPage"/);
  assert.match(articleHtml, /rel="nofollow sponsored noopener"/);
  assert.match(articleHtml, /\/go\/make\//);

  const redirectHtml = fs.readFileSync(path.join(DIST, "go", "elevenlabs", "index.html"), "utf8");
  assert.match(redirectHtml, /noindex, nofollow/);
  assert.match(redirectHtml, /elevenlabs\.io/);

  const sitemap = fs.readFileSync(path.join(DIST, "sitemap.xml"), "utf8");
  assert.match(sitemap, /best-ai-workflow-automation-tools-2026/);
  assert.match(fs.readFileSync(path.join(DIST, "robots.txt"), "utf8"), /Disallow: \/go\//);
  assert.match(fs.readFileSync(path.join(DIST, "rss.xml"), "utf8"), /<rss version="2.0">/);
});

test("generateSocialPacks outputs markdown packs for every article", () => {
  const count = generateSocialPacks();
  assert.equal(count, 6);
  const pack = fs.readFileSync(
    path.join(DIST, "social", "best-ai-workflow-automation-tools-2026.md"),
    "utf8",
  );
  assert.match(pack, /YouTube Shorts/);
  assert.match(pack, /X \/ Twitter Thread/);
});
