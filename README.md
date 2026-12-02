# StackBench AI — USD SaaS & AI Affiliate Hub

Zero-cost static SEO affiliate site + automated social distribution pipeline for high-commission USD software & AI tools (`20%–50%` recurring or `$25–$100+` per referral).

## Quick Start

```bash
npm run build
npm run social
npm test
npm run serve   # http://127.0.0.1:4800
```

## 3 Steps to Start Earning USD

1. **Register Affiliate Accounts (Free):** Sign up at the `signupUrl` listed in `config/affiliates.json` (PartnerStack for ElevenLabs, Make.com, n8n, Notion; Direct/Impact for Hostinger, Vultr, NordVPN; FirstPromoter for HeyGen).
2. **Paste Your Real Referral Links:** Replace `YOUR_*_ID` inside `config/affiliates.json` and push to `main` — GitHub Actions automatically rebuilds and publishes to GitHub Pages.
3. **Publish Daily Traffic:** Use `dist/social/*.md` (auto-generated YouTube Shorts/TikTok scripts, X threads, and Medium/Dev.to posts) or generate new articles with:
   ```bash
   GEMINI_API_KEY="your-key" npm run new-article -- "Cursor vs Windsurf for Solo Developers 2026"
   npm run build && npm run social
   ```
