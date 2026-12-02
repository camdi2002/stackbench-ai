import fs from "node:fs";
import path from "node:path";
import type { AffiliateTool, Article, SiteConfig } from "./types.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const CONFIG_PATH = path.join(ROOT, "config", "affiliates.json");
const ARTICLES_DIR = path.join(ROOT, "content", "articles");
const DIST_DIR = path.join(ROOT, "dist");

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function writeOut(relPath: string, content: string): void {
  const fullPath = path.join(DIST_DIR, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content, "utf8");
}

function basePathFromUrl(siteUrl: string): string {
  try {
    const u = new URL(siteUrl);
    return u.pathname.replace(/\/+$/, "");
  } catch {
    return "";
  }
}

const STYLES_CSS = `:root {
  --bg: #0b0f17;
  --surface: #121826;
  --surface-2: #192235;
  --border: #25324d;
  --text: #e6edf7;
  --muted: #9aa9c4;
  --accent: #38bdf8;
  --accent-2: #818cf8;
  --good: #34d399;
  --warn: #fbbf24;
  --max: 1080px;
}
* { box-sizing: border-box; }
html, body {
  margin: 0;
  padding: 0;
  background: var(--bg);
  color: var(--text);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, sans-serif;
  line-height: 1.65;
}
a { color: var(--accent); text-decoration: none; }
a:hover { text-decoration: underline; }
.wrap { max-width: var(--max); margin: 0 auto; padding: 0 20px; }
header.topbar {
  position: sticky; top: 0; z-index: 20;
  background: rgba(11, 15, 23, 0.92);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--border);
}
.topbar-inner {
  display: flex; align-items: center; justify-content: space-between;
  padding: 14px 0; gap: 16px; flex-wrap: wrap;
}
.brand { font-weight: 800; font-size: 1.15rem; color: #fff; letter-spacing: -0.02em; }
.brand span { color: var(--accent); }
nav.nav { display: flex; gap: 18px; font-size: 0.94rem; }
nav.nav a { color: var(--muted); font-weight: 500; }
nav.nav a:hover { color: #fff; text-decoration: none; }
.disclosure-bar {
  background: #101726;
  border-bottom: 1px solid var(--border);
  font-size: 0.82rem;
  color: var(--muted);
  padding: 8px 0;
}
.hero {
  padding: 56px 0 36px;
  border-bottom: 1px solid var(--border);
  background: radial-gradient(circle at 20% 0%, rgba(56,189,248,0.12), transparent 55%);
}
.hero h1 { font-size: clamp(1.9rem, 4vw, 2.8rem); line-height: 1.15; margin: 0 0 14px; letter-spacing: -0.03em; }
.hero p { color: var(--muted); max-width: 720px; font-size: 1.08rem; margin: 0 0 22px; }
.chips { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 12px; }
.chip {
  background: var(--surface); border: 1px solid var(--border); color: var(--text);
  padding: 7px 14px; border-radius: 999px; font-size: 0.88rem; cursor: pointer;
}
.chip.active, .chip:hover { border-color: var(--accent); color: #fff; background: var(--surface-2); }
section.block { padding: 36px 0; }
h2.sec-title { font-size: 1.45rem; margin: 0 0 18px; letter-spacing: -0.02em; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 18px; }
.card {
  background: var(--surface); border: 1px solid var(--border); border-radius: 14px;
  padding: 20px; display: flex; flex-direction: column; gap: 10px;
  transition: transform 0.15s ease, border-color 0.15s ease;
}
.card:hover { transform: translateY(-2px); border-color: var(--accent); }
.badge {
  display: inline-block; width: fit-content;
  font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em;
  color: var(--accent); background: rgba(56,189,248,0.12);
  padding: 3px 9px; border-radius: 999px;
}
.card h3 { margin: 2px 0; font-size: 1.14rem; line-height: 1.3; }
.card h3 a { color: #fff; }
.card p { margin: 0; color: var(--muted); font-size: 0.94rem; }
.meta { font-size: 0.82rem; color: var(--muted); margin-top: auto; padding-top: 8px; display: flex; justify-content: space-between; }
.btn {
  display: inline-block; text-align: center; font-weight: 700; font-size: 0.92rem;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  color: #06101d; padding: 10px 16px; border-radius: 10px; border: none;
}
.btn:hover { text-decoration: none; filter: brightness(1.08); }
.btn-outline {
  display: inline-block; text-align: center; font-weight: 600; font-size: 0.9rem;
  border: 1px solid var(--border); color: var(--text); padding: 9px 14px; border-radius: 10px;
}
.verdict {
  background: linear-gradient(135deg, rgba(56,189,248,0.12), rgba(129,140,248,0.1));
  border: 1px solid rgba(56,189,248,0.35); border-radius: 14px; padding: 20px; margin: 24px 0;
}
.verdict strong { color: var(--accent); display: block; margin-bottom: 6px; font-size: 0.85rem; text-transform: uppercase; }
table.cmp { width: 100%; border-collapse: collapse; margin: 24px 0; background: var(--surface); border-radius: 12px; overflow: hidden; }
table.cmp th, table.cmp td { padding: 13px 14px; border-bottom: 1px solid var(--border); text-align: left; font-size: 0.93rem; }
table.cmp th { background: var(--surface-2); color: #fff; font-weight: 700; }
.tool-box {
  background: var(--surface); border: 1px solid var(--border); border-radius: 14px;
  padding: 20px; margin: 18px 0;
}
.tool-head { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; }
.rating { color: var(--warn); font-weight: 700; font-size: 0.95rem; }
.pros-cons { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px; margin: 14px 0; }
.pros-cons ul { margin: 6px 0 0; padding-left: 18px; color: var(--muted); font-size: 0.92rem; }
.pros h4 { color: var(--good); margin: 0; font-size: 0.9rem; }
.cons h4 { color: #f87171; margin: 0; font-size: 0.9rem; }
.faq-item { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 16px 18px; margin-bottom: 12px; }
.faq-item h3 { margin: 0 0 6px; font-size: 1.02rem; color: #fff; }
.faq-item p { margin: 0; color: var(--muted); font-size: 0.94rem; }
footer.footer {
  border-top: 1px solid var(--border); padding: 28px 0 42px; margin-top: 40px;
  color: var(--muted); font-size: 0.88rem;
}
footer.footer .links { display: flex; gap: 18px; flex-wrap: wrap; margin-bottom: 10px; }
article.prose { max-width: 820px; }
article.prose h2 { margin-top: 30px; font-size: 1.38rem; }
article.prose p { color: #cbd5e1; font-size: 1.02rem; }
@media (max-width: 640px) {
  table.cmp { display: block; overflow-x: auto; }
}
`;

function layout(opts: {
  config: SiteConfig;
  base: string;
  title: string;
  description: string;
  canonicalPath: string;
  body: string;
  jsonLd?: Record<string, unknown>[];
}): string {
  const { config, base, title, description, canonicalPath, body, jsonLd = [] } = opts;
  const fullCanonical = `${config.siteUrl.replace(/\/+$/, "")}${canonicalPath}`;
  const ldTags = jsonLd
    .map((obj) => `<script type="application/ld+json">${JSON.stringify(obj)}</script>`)
    .join("\n  ");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
  <link rel="canonical" href="${escapeHtml(fullCanonical)}" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:url" content="${escapeHtml(fullCanonical)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(title)}" />
  <meta name="twitter:description" content="${escapeHtml(description)}" />
  <link rel="alternate" type="application/rss+xml" title="${escapeHtml(config.siteName)} RSS" href="${base}/rss.xml" />
  <link rel="stylesheet" href="${base}/styles.css" />
  ${ldTags}
</head>
<body>
  <div class="disclosure-bar">
    <div class="wrap">
      Editorial Transparency: Some links on ${escapeHtml(config.siteName)} are affiliate links. If you sign up through them, we may earn a commission at no extra cost to you. <a href="${base}/disclosure/">Read full disclosure</a>.
    </div>
  </div>
  <header class="topbar">
    <div class="wrap topbar-inner">
      <a class="brand" href="${base}/">${escapeHtml(config.siteName.split(" ")[0])}<span> ${escapeHtml(config.siteName.split(" ").slice(1).join(" "))}</span></a>
      <nav class="nav">
        <a href="${base}/#comparisons">Comparisons</a>
        <a href="${base}/#tools">Top Tools</a>
        <a href="${base}/about/">About</a>
        <a href="${base}/disclosure/">Disclosure</a>
      </nav>
    </div>
  </header>
  <main class="wrap">
    ${body}
  </main>
  <footer class="footer">
    <div class="wrap">
      <div class="links">
        <a href="${base}/">Home</a>
        <a href="${base}/about/">About</a>
        <a href="${base}/disclosure/">Affiliate Disclosure</a>
        <a href="${base}/privacy/">Privacy Policy</a>
        <a href="${base}/rss.xml">RSS Feed</a>
        <a href="${base}/sitemap.xml">Sitemap</a>
      </div>
      <div>&copy; ${new Date().getUTCFullYear()} ${escapeHtml(config.siteName)}. Independent software benchmarks for builders &amp; creators.</div>
    </div>
  </footer>
</body>
</html>`;
}

export function buildSite(): { articleCount: number; toolCount: number } {
  const config: SiteConfig = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8"));
  const toolMap = new Map<string, AffiliateTool>(config.affiliates.map((t) => [t.id, t]));
  const base = basePathFromUrl(config.siteUrl);

  const articleFiles = fs
    .readdirSync(ARTICLES_DIR)
    .filter((f) => f.endsWith(".json"))
    .sort();
  const articles: Article[] = articleFiles.map((f) =>
    JSON.parse(fs.readFileSync(path.join(ARTICLES_DIR, f), "utf8")),
  );
  articles.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  fs.mkdirSync(DIST_DIR, { recursive: true });
  writeOut("styles.css", STYLES_CSS);
  writeOut(".nojekyll", "");

  const categories = Array.from(new Set(articles.map((a) => a.category)));

  // 1. Homepage
  const homeBody = `
  <section class="hero">
    <h1>Independent AI, Automation &amp; Cloud Benchmarks for Builders</h1>
    <p>${escapeHtml(config.tagline)}. Practical pricing breakdowns, real-world latency tradeoffs, and transparent comparisons—updated for 2026.</p>
    <div class="chips" id="cat-chips">
      <button class="chip active" data-cat="all">All Guides (${articles.length})</button>
      ${categories.map((c) => `<button class="chip" data-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join("")}
    </div>
  </section>

  <section class="block" id="comparisons">
    <h2 class="sec-title">Latest Head-to-Head Comparisons</h2>
    <div class="grid" id="article-grid">
      ${articles
        .map(
          (a) => `
      <div class="card" data-cat="${escapeHtml(a.category)}">
        <span class="badge">${escapeHtml(a.category)}</span>
        <h3><a href="${base}/articles/${escapeHtml(a.slug)}/">${escapeHtml(a.title)}</a></h3>
        <p>${escapeHtml(a.metaDescription)}</p>
        <div class="meta"><span>Updated ${escapeHtml(a.updatedAt)}</span><span>${escapeHtml(a.readTime)}</span></div>
      </div>`,
        )
        .join("")}
    </div>
  </section>

  <section class="block" id="tools">
    <h2 class="sec-title">Top Recommended Software Stack (2026)</h2>
    <div class="grid">
      ${config.affiliates
        .map(
          (t) => `
      <div class="card">
        <span class="badge">${escapeHtml(t.category)}</span>
        <h3>${escapeHtml(t.name)} <span class="rating">&starf; ${t.rating.toFixed(1)}</span></h3>
        <p>${escapeHtml(t.tagline)}</p>
        <p><strong>Pricing:</strong> ${escapeHtml(t.pricing)}</p>
        <p><strong>Best for:</strong> ${escapeHtml(t.bestFor)}</p>
        <div style="margin-top:auto;padding-top:10px;">
          <a class="btn" href="${base}/go/${escapeHtml(t.id)}/" rel="nofollow sponsored noopener" target="_blank">Visit ${escapeHtml(t.name)} &rarr;</a>
        </div>
      </div>`,
        )
        .join("")}
    </div>
  </section>

  <script>
    const chips = document.querySelectorAll('#cat-chips .chip');
    const cards = document.querySelectorAll('#article-grid .card');
    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        chips.forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        const cat = chip.getAttribute('data-cat');
        cards.forEach((card) => {
          card.style.display = (cat === 'all' || card.getAttribute('data-cat') === cat) ? 'flex' : 'none';
        });
      });
    });
  </script>`;

  writeOut(
    "index.html",
    layout({
      config,
      base,
      title: `${config.siteName} — AI, Automation & Cloud Software Benchmarks`,
      description: config.tagline,
      canonicalPath: "/",
      body: homeBody,
    }),
  );

  // 2. Article Pages
  for (const a of articles) {
    const tools = a.featuredTools
      .map((id) => toolMap.get(id))
      .filter((t): t is AffiliateTool => Boolean(t));

    const tableHtml =
      a.comparisonRows.length > 0 && tools.length > 0
        ? `<table class="cmp">
        <thead><tr><th>Feature</th>${tools.map((t) => `<th>${escapeHtml(t.name)}</th>`).join("")}</tr></thead>
        <tbody>
          ${a.comparisonRows
            .map(
              (r) =>
                `<tr><td><strong>${escapeHtml(r.feature)}</strong></td>${r.values
                  .map((v) => `<td>${escapeHtml(v)}</td>`)
                  .join("")}</tr>`,
            )
            .join("")}
        </tbody>
      </table>`
        : "";

    const toolCardsHtml = tools
      .map(
        (t) => `
      <div class="tool-box">
        <div class="tool-head">
          <div>
            <span class="badge">${escapeHtml(t.category)}</span>
            <h3 style="margin:6px 0 2px;">${escapeHtml(t.name)} <span class="rating">&starf; ${t.rating.toFixed(1)}/5</span></h3>
            <div style="color:var(--muted);font-size:0.9rem;">${escapeHtml(t.pricing)}</div>
          </div>
          <a class="btn" href="${base}/go/${escapeHtml(t.id)}/" rel="nofollow sponsored noopener" target="_blank">Try ${escapeHtml(t.name)} &rarr;</a>
        </div>
        <p style="margin:12px 0 8px;">${escapeHtml(t.tagline)} — <strong>Best for:</strong> ${escapeHtml(t.bestFor)}.</p>
        <div class="pros-cons">
          <div class="pros"><h4>Pros</h4><ul>${t.pros.map((p) => `<li>${escapeHtml(p)}</li>`).join("")}</ul></div>
          <div class="cons"><h4>Cons</h4><ul>${t.cons.map((c) => `<li>${escapeHtml(c)}</li>`).join("")}</ul></div>
        </div>
      </div>`,
      )
      .join("");

    const articleBody = `
    <article class="prose" style="padding-top:34px;">
      <div style="margin-bottom:10px;"><a href="${base}/">&larr; Back to all guides</a></div>
      <span class="badge">${escapeHtml(a.category)}</span>
      <h1 style="font-size:clamp(1.7rem,3.6vw,2.35rem);line-height:1.18;margin:10px 0;">${escapeHtml(a.title)}</h1>
      <div style="color:var(--muted);font-size:0.9rem;margin-bottom:18px;">
        By ${escapeHtml(config.author)} &middot; Updated ${escapeHtml(a.updatedAt)} &middot; ${escapeHtml(a.readTime)}
      </div>

      <div class="verdict">
        <strong>Quick Verdict</strong>
        <div>${escapeHtml(a.quickVerdict)}</div>
      </div>

      <h2>Side-by-Side Comparison</h2>
      ${tableHtml}

      ${a.sections.map((s) => `<h2>${escapeHtml(s.heading)}</h2><p>${escapeHtml(s.body)}</p>`).join("")}

      <h2>Featured Tools Breakdown</h2>
      ${toolCardsHtml}

      <h2>Frequently Asked Questions</h2>
      ${a.faqs.map((f) => `<div class="faq-item"><h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p></div>`).join("")}
    </article>`;

    const jsonLd: Record<string, unknown>[] = [
      {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: a.title,
        description: a.metaDescription,
        datePublished: a.publishedAt,
        dateModified: a.updatedAt,
        author: { "@type": "Organization", name: config.siteName },
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: a.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ];

    writeOut(
      `articles/${a.slug}/index.html`,
      layout({
        config,
        base,
        title: `${a.title} | ${config.siteName}`,
        description: a.metaDescription,
        canonicalPath: `/articles/${a.slug}/`,
        body: articleBody,
        jsonLd,
      }),
    );
  }

  // 3. Clean Outbound Redirect Pages (/go/<tool-id>/)
  for (const t of config.affiliates) {
    const safeUrl = escapeHtml(t.affiliateUrl);
    const redirectHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="robots" content="noindex, nofollow" />
  <meta http-equiv="refresh" content="0;url=${safeUrl}" />
  <title>Redirecting to ${escapeHtml(t.name)}...</title>
  <link rel="stylesheet" href="${base}/styles.css" />
</head>
<body style="display:grid;place-items:center;min-height:100vh;text-align:center;padding:24px;">
  <div class="card" style="max-width:460px;">
    <span class="badge">Partner Redirect</span>
    <h2>Opening ${escapeHtml(t.name)}...</h2>
    <p>If your browser does not redirect automatically, click below.</p>
    <a class="btn" href="${safeUrl}" rel="nofollow sponsored noopener">Continue to ${escapeHtml(t.name)} &rarr;</a>
  </div>
  <script>window.location.replace(${JSON.stringify(t.affiliateUrl)});</script>
</body>
</html>`;
    writeOut(`go/${t.id}/index.html`, redirectHtml);
  }

  // 4. Compliance Pages (FTC Disclosure, About, Privacy)
  writeOut(
    "disclosure/index.html",
    layout({
      config,
      base,
      title: `Affiliate Disclosure | ${config.siteName}`,
      description: `FTC affiliate disclosure and editorial independence policy for ${config.siteName}.`,
      canonicalPath: "/disclosure/",
      body: `<article class="prose" style="padding-top:34px;">
        <h1>Affiliate Disclosure</h1>
        <p>${escapeHtml(config.siteName)} is an independent software review and benchmark publication. In accordance with FTC guidelines, please assume that outbound links to software providers on this site are affiliate links.</p>
        <p>When you click a partner link and purchase a subscription or service, ${escapeHtml(config.siteName)} may receive a referral commission at zero additional cost to you. Commissions never influence our benchmark data, pros/cons analysis, or tool recommendations.</p>
      </article>`,
    }),
  );

  writeOut(
    "about/index.html",
    layout({
      config,
      base,
      title: `About | ${config.siteName}`,
      description: `About ${config.siteName} and our methodology for testing AI, automation, and cloud developer tools.`,
      canonicalPath: "/about/",
      body: `<article class="prose" style="padding-top:34px;">
        <h1>About ${escapeHtml(config.siteName)}</h1>
        <p>${escapeHtml(config.siteName)} publishes concise, data-backed comparisons of AI tools, workflow automation platforms, and developer cloud hosting.</p>
        <p>Every guide evaluates transparent pricing, API/automation capabilities, hidden limits, and real-world tradeoffs so solo builders and small teams can pick the right stack faster.</p>
      </article>`,
    }),
  );

  writeOut(
    "privacy/index.html",
    layout({
      config,
      base,
      title: `Privacy Policy | ${config.siteName}`,
      description: `Privacy policy for ${config.siteName}.`,
      canonicalPath: "/privacy/",
      body: `<article class="prose" style="padding-top:34px;">
        <h1>Privacy Policy</h1>
        <p>${escapeHtml(config.siteName)} is a static publication and does not sell personal data or require user accounts. When you click an outbound partner link, the destination software vendor may set a referral cookie according to their own privacy policy.</p>
      </article>`,
    }),
  );

  // 5. sitemap.xml, robots.txt, rss.xml
  const origin = config.siteUrl.replace(/\/+$/, "");
  const urls = [
    `${origin}/`,
    `${origin}/about/`,
    `${origin}/disclosure/`,
    `${origin}/privacy/`,
    ...articles.map((a) => `${origin}/articles/${a.slug}/`),
  ];

  writeOut(
    "sitemap.xml",
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${escapeHtml(u)}</loc></url>`).join("\n")}
</urlset>\n`,
  );

  writeOut(
    "robots.txt",
    `User-agent: *\nAllow: /\nDisallow: /go/\nSitemap: ${origin}/sitemap.xml\n`,
  );

  writeOut(
    "rss.xml",
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
<channel>
  <title>${escapeHtml(config.siteName)}</title>
  <link>${escapeHtml(origin)}/</link>
  <description>${escapeHtml(config.tagline)}</description>
${articles
  .map(
    (a) => `  <item>
    <title>${escapeHtml(a.title)}</title>
    <link>${escapeHtml(origin)}/articles/${escapeHtml(a.slug)}/</link>
    <description>${escapeHtml(a.metaDescription)}</description>
    <pubDate>${new Date(a.publishedAt + "T00:00:00Z").toUTCString()}</pubDate>
  </item>`,
  )
  .join("\n")}
</channel>
</rss>\n`,
  );

  return { articleCount: articles.length, toolCount: config.affiliates.length };
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, "/")}`) {
  const res = buildSite();
  console.log(`Built ${res.articleCount} articles and ${res.toolCount} affiliate redirects into dist/`);
}
