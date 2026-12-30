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

## 4. GSC & Default Input Governance Rules
- **GSC Monitoring Rule:** Review indexed, not indexed, alternate and duplicate canonical counts regularly. Do not write changing GSC counts into this lock. Query-parameter URLs such as ?lng=, ?type= and UTM must not be forced to self-canonicalize. Keep clean base canonicals and sitemap URLs returning 200 only.
- **Default Input Rule:** On first load, use a valid sample input for the selected symbology so no red validation error appears. Never overwrite a returning user's saved input with the default sample.

## 5. Advanced Studio Features & Hardware Bridge Lock (Added: 2026-12-30)
- **Studio Command Palette (`Ctrl+K` / `Cmd+K`):** Navbar trigger button (`⌘ Commands`) and global keyboard shortcut open `StudioCommandPalette.tsx` with accessible `44x44px` close button (`aria-label`), `Escape` key handler, and backdrop dismissal (`max-h-[85vh] overflow-y-auto`).
- **Direct Thermal Printer Bridge (ZPL II & TSPL):** `ThermalPrinterBridgeModal.tsx` provides direct local WebSocket bridge (`ws://` / `wss:` validated) with CSP `connect-src` allowance (`ws://localhost:*`, `ws://127.0.0.1:*`, `wss:`), ZPL/TSPL toggle, `44x44px` close button, `Escape` dismissal, and Command Palette launcher.
- **Smart Wi-Fi Quick-Fill & Composite Vector QR SVG Copy:** `.smart-payload-templates` retains instant Wi-Fi QR quick-fill presets, while `#qrcode-canvas-wrapper` provides hover scaling/glow and a one-click floating `Copy SVG` button copying true composite vector `<svg>` markup (`buildTrueVectorSVG`) across desktop and touch devices.
- **Mobile First-Screen Viewport Order:** Mobile (`< lg`) places `Step 1: Enter Your Barcode Data` and the live barcode preview/download console above the `Symbology Formats` list via responsive CSS `order-*` classes while preserving Tablet/Laptop/Desktop multi-column layouts unchanged.
- **Route-Split Lazy Loading (Added: 2026-12-30):** Lightweight route matching lives in `src/lib/useCasePaths.ts` and programmatic SEO data lives in `src/lib/programmaticUseCases.ts` so `SEOHead.tsx` does not pull `MultilingualSeoHub.tsx` into the main bundle. `App.tsx` lazy-loads `ProStudioTabs`, `Gs1SupplyChainBuilder`, `ThermalSequenceControls`, `DeveloperSdkDocs`, `IsoDataValidatorBox`, `MultilingualSeoHub`, `ScannerExcelAudit`, and `WarehouseSkuGenerator` via `lazyWithRetry` with `<React.Suspense>` while keeping all studio controls directly accessible (no Basic/Pro mode switcher).
- **Indian Retail & D2C Quick Presets (Added: 2026-12-30):** Main studio includes 1-tap `Kirana MRP (EAN-13)`, `Store UPI Pay QR`, `D2C / Meesho SKU`, and `Pharma Batch + EXP` presets above `#userInput`, and `RetailStickerBuilder.tsx` includes 1-tap `Kirana MRP (INR)`, `D2C Apparel`, and `Pharma EXP` sticker templates.
- **100% Free AdSense Monetization & Gentle Ad Controls (Added: 2026-12-30):** All tools and commercial exports remain 100% free (footer links to `/pricing` instead of opening `SubscriptionModal`; modal code preserved). `VITE_ENABLE_ADSENSE` defaults enabled (`!== "false"`), and `adsterraMonetization.tsx` skips owner sessions, skips the first download click, and enforces a 10-minute cooldown.
- **Multi-Viewport Comfort Layout, Single Bottom Dock & CSP Parity (Added: 2026-12-30):** Tablet (`md:grid-cols-12`) uses a balanced 2-column layout with mobile `order-1/order-2` generator-first ordering, tightened `360px` mobile header spacing, `@media (max-width: 767px)` CSS breakpoint fix, aligned sticky preview bar offset (`top-[54px] sm:top-[72px]`), `1800ms` deferred `CookieConsentBanner` as the sole bottom consent dock (duplicate `AdBlockerNotice.tsx` permanently removed so two bottom cards never overlap), hidden floating `"S"` FAB on `<640px`, flush inside-card `44x44px` close controls across Cookie/PWA dialogs, and `wss: ws://localhost:* ws://127.0.0.1:*` CSP `connect-src` parity in `netlify.toml`.
- **Theme-Matched 1-Click Cookie & Privacy Dock (Added: 2026-12-30):** `CookieConsentBanner.tsx` receives `isDarkMode` from `App.tsx` and automatically matches Barcoder Pro's exact Day/Light (`bg-white/95`, `border-slate-200`) and Night/Dark (`bg-slate-900/95`, `border-slate-800`) surfaces with Blue (`#2563eb`) / Emerald (`#059669`) accents (no hardcoded `#141721` or orange `#ea580c`), supports 1-click `Options` expand/collapse toggle (`Hide`/`Essential`), `Escape` session dismissal, slimmer mobile spacing, and flush `44x44px` inside-card close controls.
- **Product Hunt Removal Lock (Updated: 2026-12-30):** All Product Hunt badges, `sameAs` links, directory listings, and SEO assertions have been removed permanently across source, pre-renderer, `index.html`, `llms*.txt`, and `verify-seo-build.mjs`.
- **Direct Excel (`.xlsx`) Import & Export (Added: 2026-12-30):** `src/lib/excelHelper.ts` lazy-loads `read-excel-file/browser` and `write-excel-file/browser` on demand (zero initial bundle overhead, 100% client-side, 5 MB safety limit, formula-injection sanitization, legacy `.xls` warning). Integrated alongside existing CSV logic in Bulk Batch Creator (`App.tsx`), `CsvMrpBatchDrawer.tsx` (`.xlsx` upload + `Template .xlsx`), and `ScannerExcelAudit.tsx` (`Export Excel .xlsx`).
- **All-India 12-Language Regional SEO (Added: 2026-12-30):** Dedicated, pre-rendered native-script landing routes for 12 major Indian languages (`/bn`, `/hi`, `/ta`, `/te`, `/mr`, `/gu`, `/kn`, `/ml`, `/pa`, `/or`, `/as`, `/ur` with `dir="rtl"` on Urdu) via `src/lib/indianLangSeoData.ts`, `useCasePaths.ts`, `MultilingualSeoHub.tsx` (reusing exact existing card design; main studio UI unchanged except one subtle footer language link row), `routeSeoData.ts` (`71` total canonical routes), `routePrerenderer.ts`, `SEOHead.tsx`, `vite.config.ts` (bidirectional `hreflang` + per-route `<html lang="...">`), `index.html`, `public/404.html`, and `scripts/verify-seo-build.mjs`.
