# SYSTEM_LOCK.md — Universal Governance, Custom Domain & SEO Architecture Lock

## 1. Single-Owner Governance & Provenance
- **Platform Name:** Barcoder Pro
- **Verified Owner & Lead Architect:** Sukanta Singha (`sukanta.singha786@gmail.com`)
- **Headquarters:** Berhampore, Murshidabad, West Bengal, India (PIN: `742101`)
- **Google AdSense Publisher ID:** `ca-pub-2742120971645455` (Preserve intact across `index.html`, `public/ads.txt`, and `siteConfig.ts`)
- **Owner Shield Rule:** Owner Command Center and protected administrative controls remain strictly gated behind `sukanta.singha786@gmail.com` verification.

## 2. Zero-Hardcode Custom Domain Architecture (Permanent Rule)
- **Zero Hardcoded Domains:** Never hardcode any temporary `*.run.app`, `*.vercel.app`, `*.netlify.app`, or static custom domain string in source code, `index.html`, `public/sitemap.xml`, `public/robots.txt`, `public/llms.txt`, `vercel.json`, or `netlify.toml`.
- **Runtime URL Resolution (`src/lib/urlHelper.ts`):**
  ```ts
  getBaseUrl = () =>
    env.NEXT_PUBLIC_SITE_URL ||
    env.VITE_SITE_URL ||
    (typeof window !== "undefined" ? window.location.origin : "");
  ```
- **Build & Dev Hydration (`vite.config.ts`):**
  Static SEO discovery files (`public/sitemap.xml`, `public/robots.txt`, `public/llms.txt`, and `index.html`) use the `__SITE_ORIGIN__` token, hydrated automatically at build/request time via `customDomainSeoPlugin`.
- **Custom Domain Activation (Zero Code Regeneration Required):**
  When attaching a new custom domain in Vercel, Netlify, Cloudflare Pages, or Cloud Run, set `VITE_SITE_URL=https://yourcustomdomain.com` (no trailing slash) in the hosting environment dashboard and trigger a standard deploy. All canonicals, OpenGraph tags, JSON-LD `@id` URIs, sitemaps, and deep-links adapt automatically.

## 3. UI, Accessibility & Data Preservation Lock
- **Never Delete Working Features:** Preserve all 18+ barcode symbologies, Smart QR Builders (Wi-Fi, UPI, WhatsApp, vCard), Bulk CSV/ZIP Generator, Camera Scanner, Saved Projects Vault (`/saved-projects`), A4 Print Wizard, Referral Rewards, Owner Dashboard, and 5-column Footer.
- **Accessible Close Controls:** Every modal, drawer, and popup must maintain a minimum `44x44px` close (`✕`) button with an explicit `aria-label`, `Escape` key handler, and outside-backdrop click dismissal.
- **Zero Horizontal Overflow & Zero CLS:** Maintain `min-w-0`, `max-w-full`, and `overflow-x-clip` across mobile (360px), tablet, and desktop viewports with `0.00` Cumulative Layout Shift.
- **Zero Fake Metrics & 100% Client-Side Privacy:** Never inject fabricated counters, fake ratings, or unverified telemetry. All barcode generation and camera decoding execute 100% locally in the user's browser under GDPR, CCPA, and India DPDP Act 2023 compliance, backed by the 5-Layer Safety Backup (`src/lib/safetyBackup.ts`).
