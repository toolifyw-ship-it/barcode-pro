# PROGRESS.md — Barcoder Pro Trust, Security & SEO Hardening Log

## STEP 0 — Complete Read-Only Audit & Strategy (Completed)
- Audited repository, stack (`React 19 + TypeScript + Vite 6 + Tailwind v4 + Vite PWA`), hosting configs (`netlify.toml`, `vercel.json`), SEO architecture (`SEOHead.tsx`, `urlHelper.ts`, `sitemap.xml`, `robots.txt`), and security compliance against `SYSTEM_LOCK.md` & Master Prompt Lock 5B.
- Identified prioritized fixes (`P0 #1` Owner Auth Hardening, `P0 #2` `/sitemap` Indexation Mismatch, `P1` Custom 404 + `noindex` / Granular Cookie Toggles / Dashboard Simulated Data Removal, `P2` Backup & `hreflang` Documentation).

## STEP 1 — P0 #1: Owner Authentication Hardening & Zero-Hardcode Security (Completed)
- **Added `src/lib/ownerAuth.ts`:** Web Crypto SHA-256 verification against `VITE_OWNER_PASSCODE_HASH` (env var only), constant-time hex comparison, strict fail-closed when unconfigured, in-memory-only session state, automatic scrubbing of legacy `localStorage`/`sessionStorage` owner flags.
- **Updated `.env.example`:** Documented `VITE_OWNER_PASSCODE_HASH=""` without hardcoded secrets.
- **Updated `src/App.tsx`:** Removed hardcoded PINs (`8945`, `owner2026`), removed `localStorage`/`sessionStorage` owner persistence, removed public footer `"🔒 Owner Portal (...)"` exposure when unauthenticated, stopped pre-filling owner email in the verification gate, preserved secret shortcuts (`Ctrl+Shift+O/A/S` & 5-tap shield logo), and gated `OwnerDashboard` mounting on `checkIsOwnerAuthenticated()`.
- **Updated `src/components/OwnerDashboard.tsx`:** Enforced SHA-256 verification for both email + passcode, removed PIN hint placeholder, replaced `sessionStorage` with `ownerAuth.ts`.
- **Updated `src/components/ClaudeAgentsSuite.tsx`:** Switched Lock button to `lockOwnerSession()`.
- **Updated `src/components/StaticPages.tsx`:** Removed hardcoded keys (`2026`, `sukanta786`, email-as-key), removed `localStorage` auth persistence, and removed the exposed admin clearance form from public `/author` page.

## STEP 2 — P0 #2: HTML Sitemap (`/sitemap`) Owner-Only & SEO Indexation Alignment (Completed)
- **Updated `public/sitemap.xml`:** Removed `/sitemap` from XML sitemap so crawlers do not index an owner-restricted route.
- **Updated `public/robots.txt`:** Disallowed `/sitemap`, `/*?admin=`, and `/*?manage=` while keeping public tools, guides, AI bots, and `Sitemap: __SITE_ORIGIN__/sitemap.xml` open.
- **Updated `public/llms.txt` & `index.html`:** Removed `/sitemap` from public crawler/AI index listings and linked `/search` instead in `index.html` fallback.
- **Updated `src/App.tsx`:** Gated the footer `HTML Sitemap` link behind `isOwnerAuth` (visible only when owner is authenticated).
- **Updated `src/components/SEOHead.tsx`:** Added `noindex?: boolean` to `RouteMetadata`, marked `/sitemap` as `noindex: true`, and dynamically set `meta[name="robots"]` to `noindex, nofollow` on noindex routes.
- **Updated `src/components/StaticPages.tsx`:** Removed `/sitemap` from public `DIRECTORY_INDEX` search results and updated the unauthenticated notice with a clean link to `/search`.

## STEP 3 — P1 #1: Custom 404 Upgrade & Automatic `noindex, nofollow` on 404 / Preview Domains (Completed)
- **Updated `src/App.tsx`:** Restricted `isBlogPath` to valid editorial article URLs, added `isHomeOrFormatPath`, and routed unrecognized URLs to the Custom 404 view in `StaticPages.tsx` instead of duplicating the homepage generator.
- **Updated `src/components/StaticPages.tsx`:** Built a helpful Custom 404 view containing a live search input with instant matching directory suggestions, Home link, Search Directory button, and Popular Barcode Tools & Guides grid.
- **Updated `src/components/SEOHead.tsx`:** Added `isPreviewOrStagingHost()` and `is404Route` detection so unknown/404 routes and preview/staging deployments automatically emit `<meta name="robots" content="noindex, nofollow" />`.
- **Updated `public/404.html`:** Strengthened robots meta to `noindex, nofollow` and added a search form, Home link, and popular tool shortcuts while preserving the domain-agnostic SPA rescue script.

## STEP 4 — P1 #2: Granular Cookie Consent & Removal of Fake/Simulated Data + Hardcoded Domains (Completed)
- **Updated `src/components/CookieConsentBanner.tsx`:** Added granular toggles for `Essential Storage` (always active), `Analytics`, and `Marketing & Ads` with `Accept All`, `Save Choices`, and 1-click `Essential Only` buttons, storing structured preferences and emitting `barcoder:consent-updated`.
- **Updated `src/App.tsx`:** Replaced all 5 hardcoded external `netlify.app` / `vercel.app` showcase marquee links with domain-agnostic internal Barcoder Pro suite routes (`/code128-generator`, `/ean13-generator`, `/gs1-barcode-generator`, `/qr-code-generator`, `/bulk-barcode-generator`).
- **Updated `src/components/OwnerDashboard.tsx`:** Removed 49 simulated domain records, fake revenue numbers, and fabricated customer tickets; now displays real local browser telemetry (`barcoderProGenCount`, local user feedback) for the active site.

## STEP 5 — P2: International `hreflang`, Full Backup Strategy & Final Audit (Completed)
- **Updated `src/components/SEOHead.tsx`:** Added dynamic, domain-agnostic `<link rel="alternate" hreflang="en" | "en-IN" | "x-default">` tags synced with `canonicalUrl` (`SITE_URL` / `window.location.origin`), automatically omitted on `noindex` routes (`/sitemap`, 404, staging/preview).
- **Verified Zero Hardcodes & Zero Secret Leaks:** Confirmed no hardcoded `netlify.app` / `vercel.app` / `run.app` domains and no hardcoded PINs/passcodes in source files.

---

## Full Backup & Monthly Maintenance Plan (Rule 3B)

### 1. Full Backup Scope (Code + Content + SEO + Search Console + Analytics)
- **Source Code & Config (`GitHub`):** Protected main branch (`src/`, `public/`, `index.html`, `package.json`, `netlify.toml`, `vercel.json`, `SYSTEM_LOCK.md`, `.env.example`). Never commit real `.env` secrets.
- **SEO Discovery Files:** Archive versioned snapshots of `public/sitemap.xml`, `public/robots.txt`, and `public/llms.txt` in Git tags before major releases.
- **Environment Variables Offline Backup:** Store `VITE_SITE_URL`, `VITE_OWNER_PASSCODE_HASH` (SHA-256 hex), `VITE_ADSTERRA_DIRECT_LINK`, and `VITE_ADSTERRA_SOCIAL_BAR_SRC` inside an encrypted personal password manager.
- **Google Search Console (Monthly Export):** Export monthly CSV/Google Sheets backups of Performance (Queries, Pages, Countries), Indexing/Pages report, and Sitemap submission status.
- **Analytics & Ad Dashboards (Monthly Export):** Export monthly revenue/traffic CSV backups from Google Analytics / AdSense / Adsterra.
- **User Local Vault Backup:** Users can export Saved Projects JSON directly from `/saved-projects` (`safetyBackup.ts` local mirroring + IndexedDB safety store).

### 2. Monthly Maintenance & Post-Deploy Checklist
1. Confirm primary domain SSL (`HTTPS`) and `VITE_SITE_URL` env match in Netlify/Vercel dashboard.
2. Verify `/robots.txt` and `/sitemap.xml` render the live custom domain (`__SITE_ORIGIN__` hydrated).
3. Test 1 non-existent URL (e.g. `/test-broken-url`) to verify Custom 404 renders with Search + Home + Popular Links and `noindex, nofollow`.
4. Verify preview/staging deploy domains return `<meta name="robots" content="noindex, nofollow">`.
5. Test Barcode Generator, Bulk CSV/ZIP, Camera Scanner, and Cookie Granular Toggles across Mobile (360px), Tablet, and Desktop (`0` horizontal overflow).
6. Run `npm run lint` and `npm run build` before any production merge.

## STEP 6 — GA4 Consent Gating, Pre-Rendered Per-Route SEO Shells & Zero-Code Custom Domain Portability (Completed)
- **Extracted `src/lib/routeSeoData.ts`:** Centralized `ROUTE_SEO_MAP` & `RouteMetadata` cleanly without React/DOM dependencies so both client-side `SEOHead.tsx` and Vite build-time HTML pre-rendering share one source of truth.
- **Updated `src/components/ScriptLoader.tsx` & `src/App.tsx`:** Gated GA4 (`VITE_GA_MEASUREMENT_ID` or default `G-59JGW43VDT`) behind `cookie_consent_preferences.analytics === true`, wired live `barcoder:consent-updated` / `storage` listeners, and added automatic SPA route `page_view` tracking via `gtag('config', ..., { page_path })`.
- **Updated `index.html` & `vite.config.ts`:** Replaced hardcoded GSC token with `__GSC_VERIFICATION__` (hydrated via `VITE_GSC_VERIFICATION` env override with fallback preserved) and added build-time static per-route HTML shell generation (`dist/<route>/index.html`) for all indexable routes (`!meta.noindex`) with unique `<title>`, `<meta name="description">`, `<link rel="canonical">`, OG/Twitter meta tags, and `hreflang`, while excluding duplicate route shells from Workbox precache.
- **Updated `public/sitemap.xml` & `.env.example`:** Refreshed `<lastmod>` dates to `2026-11-22` and documented `VITE_GA_MEASUREMENT_ID` and `VITE_GSC_VERIFICATION`.

## STEP 7 — Client-Side SubtleCrypto Vault Lock for Saved Projects (Completed)
- **Added `src/lib/vaultCrypto.ts`:** Implemented 100% browser-side encryption using `window.crypto.subtle` (`PBKDF2-HMAC-SHA256` with `310,000` iterations + `16-byte` random salt + `AES-256-GCM` with fresh `12-byte` IV per write). Holds a non-extractable `CryptoKey` strictly in memory and never persists plaintext passwords or decrypted projects while locked.
- **Updated `src/App.tsx` & `src/components/ProjectsDashboard.tsx`:** Added Enable Vault Lock modal (strength indicator, confirm password, accessible `44x44px` close `✕`, `Escape` & backdrop dismissal), Lock Screen on reload/manual lock, instant Lock Vault action (wipes memory + hides plaintext from DOM), Change Password, Disable Lock, Encrypted `.enc.json` backup download, and 2-step inline Reset Vault flow.

## STEP 8 — 1-Click Mobile App (PWA) Download & Real Customer Usage Telemetry (Completed)
- **Updated `index.html` & `src/hooks/usePWAInstall.ts`:** Captured `beforeinstallprompt` & `appinstalled` before React hydration so 1-click Android/Chromium app installs never miss pre-mount events, and added platform + standalone launch mode detection.
- **Updated `src/components/PWAInstallButton.tsx`:** Enabled mobile app install banner and header `Install App` button across Android, iOS Safari, and Desktop (1-click native prompt when supported + accessible step-by-step modal fallback with `44x44px` `✕` close button, keeping the compact small `✕` option on the top download banner).
- **Added `src/lib/analytics.ts` & Updated `src/components/ScriptLoader.tsx`, `src/App.tsx`, `src/components/OwnerDashboard.tsx`:** Tracked real local usage counters (`barcodesGenerated`, `bulkBatchesExported`, `cameraScansCompleted`, `appInstallClicks`, `launchMode`) and consent-gated GA4 custom events (`app_session_start`, `pwa_install_clicked`, `pwa_installed`, `barcode_generated`, `bulk_barcode_exported`, `camera_barcode_scanned`) with a direct GA4 customer dashboard link inside the Owner Command Center.
## STEP 9 — Continuous Deployment CI/CD, Rapid RSS Bot Discovery & 12-Year Zero-Code Custom Domain Guarantee (Completed)
- **Created `.github/workflows/ci.yml`:** Automated GitHub Actions pipeline triggered on `push` and `pull_request` to `main`/`master`. Validates Node 20, runs `npm ci`, type checks via `npm run lint` (`tsc --noEmit`), builds production bundle, and verifies that `dist/index.html`, `dist/sitemap.xml`, `dist/feed.xml`, `dist/robots.txt`, `dist/llms.txt`, `dist/sw.js`, and all static pre-rendered route shells (`dist/code128-generator/index.html`, `dist/ean13-generator/index.html`, `dist/qr-code-generator/index.html`, etc.) are properly generated.
- **Created `.github/dependabot.yml`:** Automated weekly dependency vulnerability scans and ecosystem updates for 12-year maintenance (2026–2038).
- **Created `public/feed.xml` & Linked in `index.html`:** Published RSS 2.0 feed containing all 18+ barcode generator formats, bulk creator, scanner lens, and 8+ engineering blog guides with `__SITE_ORIGIN__` template tag and added `<link rel="alternate" type="application/rss+xml">` in `<head>`.
- **Updated `vite.config.ts`:** Integrated `/feed.xml` into `customDomainSeoPlugin` `seoFiles` map for dynamic runtime/build domain hydration and excluded it from Service Worker fallback routing.
- **Updated `public/sitemap.xml`:** Refreshed all `<lastmod>` timestamps across 40+ endpoints to `2026-11-29`.
- **Updated `vercel.json` & `netlify.toml`:** Configured `"cleanUrls": true` and `"trailingSlash": false` in `vercel.json` so search crawlers receive pre-rendered HTML static shells directly with HTTP 200, and added caching headers & redirect exemptions for `/feed.xml`.
- **Zero-Code Custom Domain Guarantee (2026–2038):** Fully verified that transitioning from the current free domain to any custom domain (`.com`, `.in`, etc.) requires 0 lines of code change. All links, sitemaps, RSS feeds, JSON-LD schemas, canonical links, and OpenGraph images resolve dynamically from the active origin or `VITE_SITE_URL` environment variable.

## STEP 10 — Advanced Merchant Workflow Upgrades & Lock Hardening (2026-12-30)
- **Updated `src/components/StudioCommandPalette.tsx` & `src/App.tsx`:** Added active global `Ctrl+K` / `Cmd+K` toggle, `Escape` dismissal, accessible `44x44px` close button (`aria-label`), `max-h-[85vh]`, and integrated a `Direct Thermal Printer Bridge (ZPL/TSPL)` quick action item.
- **Updated `src/components/ThermalPrinterBridgeModal.tsx` & CSP (`index.html`, `vercel.json`, `vite.config.ts`):** Enforced strict `ws://` / `wss:` WebSocket URL validation, added ZPL II / TSPL protocol toggle, added `44x44px` `✕` close control + `Escape` + backdrop dismissal, and permitted `ws://localhost:*`, `ws://127.0.0.1:*`, and `wss:` inside CSP `connect-src`.
- **Updated `src/components/SmartPayloadTemplates.tsx` & `src/App.tsx` (`#qrcode-canvas-wrapper`):** Verified instant `Quick-Fill Wi-Fi Template`, hover scaling/glow ring animations, mobile first-screen responsive order (`order-1`/`order-2`), and upgraded the floating `Copy SVG` button to generate and copy valid standalone composite vector `<svg>` markup (`buildTrueVectorSVG`).
- **Updated `SYSTEM_LOCK.md` (2026-12-30):** Appended Section 5 governance rules covering all new advanced features while keeping all existing lock rules strictly verbatim.

## STEP 11 — Bundle Splitting, Indian D2C Presets, 100% Free AdSense Mode, Multi-Viewport Polish & CSP Parity (2026-12-30)
*(Scope approved by owner: Points 1, 3, 4, 5, and 6 only — Point 2 Basic/Pro toggle & 3-question hero strip intentionally excluded so regular users keep direct access to all studio controls.)*
- **Point 1 — Extracted SEO Data & Lazy-Loaded 8 Heavy Tools (`src/lib/useCasePaths.ts`, `src/lib/programmaticUseCases.ts`, `SEOHead.tsx`, `MultilingualSeoHub.tsx`, `src/App.tsx`):** Split route matching and the 13 programmatic SEO use-case records out of `MultilingualSeoHub.tsx`, and converted `ProStudioTabs`, `Gs1SupplyChainBuilder`, `ThermalSequenceControls`, `DeveloperSdkDocs`, `IsoDataValidatorBox`, `MultilingualSeoHub`, `ScannerExcelAudit`, and `WarehouseSkuGenerator` to `lazyWithRetry` with `<React.Suspense>`.
- **Point 3 — 1-Tap Indian Retail & D2C Presets (`src/App.tsx`, `src/components/RetailStickerBuilder.tsx`):** Added `Kirana MRP (EAN-13)`, `Store UPI Pay QR`, `D2C / Meesho SKU`, and `Pharma Batch + EXP` presets above `#userInput`, plus `Kirana MRP (INR)`, `D2C Apparel`, and `Pharma EXP` sticker templates inside `RetailStickerBuilder`.
- **Point 4 — 100% Free AdSense Monetization & Gentle Ad Limits (`src/lib/siteConfig.ts`, `.env.example`, `src/lib/adsterraMonetization.tsx`, `src/App.tsx`):** Defaulted `VITE_ENABLE_ADSENSE` to enabled (`!== "false"`), replaced the footer `Commercial License Plans` modal button with a `/pricing` link (`100% Free Commercial License`, preserving `SubscriptionModal`), skipped Adsterra direct-links for owner sessions and first download click, and extended cooldown to 10 minutes.
- **Point 5 — Comfortable Mobile / Tablet / Laptop / Desktop Layout & Zero-Annoyance UX (`src/App.tsx`, `src/index.css`, `CookieConsentBanner.tsx`, `AdBlockerNotice.tsx`, `PWAInstallButton.tsx`):** Upgraded workspace grid to `md:grid-cols-12` (tablet 2-column, mobile generator-first `order-1/order-2`, desktop `xl:grid-cols-12`), tightened `360px` mobile header spacing (hiding secondary status dot on `<640px` and theme label word on `<380px`, `min-h-[32px]` buttons), fixed `@media (max-width: 767px)` breakpoint overlap, aligned sticky preview bar (`top-[54px] sm:top-[72px]`), delayed cookie dock to `1800ms`, hid `"S"` FAB on `<640px`, converted `AdBlockerNotice` to a `0.00 CLS` fixed bottom card, and upgraded close (`✕`) controls to `44x44px`.
- **Point 6 — Netlify CSP Parity & Lock Update (`netlify.toml`, `SYSTEM_LOCK.md`):** Added `wss: ws://localhost:* ws://127.0.0.1:*` to `connect-src` for local Thermal Printer Bridge parity and recorded all approved updates with date `2026-12-30`.

## STEP 12 — Removed Overlapping AdBlockerNotice Bottom Card & Fixed Close Button Alignment (2026-12-30)
- **Permanently Deleted `src/components/AdBlockerNotice.tsx` & Removed Mount (`src/App.tsx`):** Eliminated the duplicate fixed-bottom card (`Keep Barcoder Pro 100% Free`) that stacked behind the original `Cookie & Privacy` dock on mobile and desktop screens. Only the single original `CookieConsentBanner` dock renders now.
- **Flush Inside-Card `44x44px` Close Controls (`CookieConsentBanner.tsx`, `PWAInstallButton.tsx`):** Removed negative margins (`-my-2 -mr-2`, `-my-1 -mr-1`, `-my-1.5 -mr-1.5`) so `44x44px` close (`✕`) buttons stay cleanly aligned inside rounded card borders across Mobile, Tablet, Laptop, and Desktop.

## STEP 13 — Theme-Matched 1-Click Cookie & Privacy Dock (2026-12-30)
- **Synced Light/Dark Theme (`src/components/CookieConsentBanner.tsx`, `src/App.tsx`):** Added `isDarkMode?: boolean` prop and wired `isDarkMode={isDarkMode}` from `App.tsx`. Replaced hardcoded `#141721` / orange (`#ea580c`) dock, FAB, and privacy modal styling with Barcoder Pro's exact Day/Light (`bg-white/95`, `border-slate-200`) and Night/Dark (`bg-slate-900/95`, `border-slate-800`) surfaces using Blue (`bg-blue-600`) and Emerald (`bg-emerald-600`) accents.
- **1-Click Open/Close & Slimmer Mobile Dock:** Converted `Options` into a 1-click expand/collapse toggle (`Hide` button when expanded), persisted session dismissal on `Escape`, tightened mobile bottom offset/padding (`bottom-1.5`, `p-2`) to reduce overlap with the preview/scannability bar, and kept flush inside-card `44x44px` close buttons plus all consent storage keys & `barcoder:consent-updated` events intact.

## STEP 14 — Direct Excel (.xlsx) Import & Export Support (2026-12-30)
- **Added `src/lib/excelHelper.ts` (using `read-excel-file/browser` + `write-excel-file/browser`):** Installed lightweight, browser-safe `.xlsx` libraries and wrapped them with dynamic `import()` lazy loading (zero extra initial bundle cost), 5 MB cap, formula-injection neutralization, Date/number normalization, and friendly rejection for legacy `.xls` files.
- **Integrated Across 3 Workflows (All CSV Logic Preserved):**
  - **Bulk Batch Creator (`src/App.tsx` & `src/lib/analytics.ts`):** Added `.xlsx` file upload/drag-drop support alongside `.csv/.tsv/.txt`, `Export .xlsx` metadata workbook download beside `Export CSV`, and `"xlsx"` tracking in `recordBulkExport`.
  - **MRP / Thermal Roll / Mini Tag Batch (`src/components/CsvMrpBatchDrawer.tsx`):** Added `.xlsx` file upload parsing directly into the existing column mapper and a `Template .xlsx` download button beside `Template CSV`.
  - **Warehouse Scanner Audit (`src/components/ScannerExcelAudit.tsx`):** Added `Export Excel .xlsx` workbook download beside `CSV` export.

## STEP 15 — All-India 12-Language Regional SEO (2026-12-30)
- **Added `src/lib/indianLangSeoData.ts`:** Authored authentic native-script regional landing content, specs, and FAQs for 12 major Indian languages: Bengali (`/bn`, `bn-IN`), Hindi (`/hi`, `hi-IN`), Tamil (`/ta`, `ta-IN`), Telugu (`/te`, `te-IN`), Marathi (`/mr`, `mr-IN`), Gujarati (`/gu`, `gu-IN`), Kannada (`/kn`, `kn-IN`), Malayalam (`/ml`, `ml-IN`), Punjabi (`/pa`, `pa-IN`), Odia (`/or`, `or-IN`), Assamese (`/as`, `as-IN`), and Urdu (`/ur`, `ur-IN`, `dir="rtl"`).
- **Zero Design Change on Main Studio:** Reused the exact existing `MultilingualSeoHub.tsx` card layout for regional pages and added only a subtle single-line `India Languages:` text link row inside the existing footer (`src/App.tsx`, `index.html`, `routePrerenderer.ts`).
- **Full Technical SEO & Verification (`routeSeoData.ts`, `useCasePaths.ts`, `SEOHead.tsx`, `routePrerenderer.ts`, `vite.config.ts`, `public/404.html`, `scripts/verify-seo-build.mjs`):** Added bidirectional `hreflang` cross-links (`en`, `en-IN`, all 12 Indian locales, `x-default`), per-route `<html lang="...">`, accurate `inLanguage` + 1:1 `FAQPage` JSON-LD, auto-segmented sitemaps, and `404.html` rescue entries. Verified **71 canonical routes** pass `compile_applet`, `lint_applet`, and `npm run verify:seo` with 0 errors and 0 orphans.
