import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { ROUTE_SEO_MAP } from './src/lib/routeSeoData.ts';
import {
  buildPrerenderedRootHtml,
  buildPrerenderedRouteLdJson
} from './src/lib/routePrerenderer.ts';
import { INDIAN_LANG_FOOTER_LINKS, INDIAN_LANG_PATHS } from './src/lib/useCasePaths.ts';

/**
 * Resolves the production or custom domain origin dynamically at build/server time
 * without any hardcoded FREE_DOMAIN or CUSTOM_DOMAIN strings.
 */
function parseValidOrigin(raw?: string): string {
  const cleaned = (raw || '').trim();
  if (!cleaned || cleaned.startsWith('MY_') || cleaned.startsWith('REPLACE_WITH_')) {
    return '';
  }
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return `${parsed.protocol}//${parsed.host}`;
    }
  } catch {
    // Ignore invalid/placeholder env strings such as "NEXT_PUBLIC_SITE_URL"
  }
  return '';
}

function resolveBuildOrigin(env: Record<string, string | undefined>): string {
  const candidates = [
    env.NEXT_PUBLIC_SITE_URL,
    env.VITE_SITE_URL,
    env.SITE_URL,
    env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : '',
    env.URL, // Netlify primary custom domain
    env.DEPLOY_PRIME_URL, // Netlify branch/deploy URL fallback
    env.CF_PAGES_URL, // Cloudflare Pages domain
    env.RENDER_EXTERNAL_URL, // Render custom/service URL
    env.RAILWAY_PUBLIC_DOMAIN ? `https://${env.RAILWAY_PUBLIC_DOMAIN}` : '', // Railway domain
    env.APP_URL, // Cloud Run / AI Studio runtime URL
    env.VERCEL_URL ? `https://${env.VERCEL_URL}` : ''
  ];

  for (const raw of candidates) {
    const valid = parseValidOrigin(raw);
    if (valid) {
      return valid;
    }
  }
  return '';
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function customDomainSeoPlugin(env: Record<string, string | undefined>): Plugin {
  const buildOrigin = resolveBuildOrigin(env);
  let resolvedOutDir = path.resolve(import.meta.dirname, 'dist');
  const rawGscToken = (env.VITE_GSC_VERIFICATION || '').trim();
  const gscVerificationToken =
    rawGscToken &&
    !rawGscToken.startsWith('MY_') &&
    !rawGscToken.startsWith('REPLACE_WITH_') &&
    rawGscToken !== 'VITE_GSC_VERIFICATION'
      ? rawGscToken
      : 'selMzWOIiFn0ZoUxVxxFV2HPgPs7Y-j487wT491-_Uc';
  const rawIndexNowKey = (env.VITE_INDEXNOW_KEY || env.INDEXNOW_KEY || '').trim();
  const indexNowKey = /^[a-zA-Z0-9-]{8,128}$/.test(rawIndexNowKey)
    ? rawIndexNowKey
    : '4b8f9c2e1d7a60358f4b9c2e1d7a6035';
  const seoFiles: Record<string, string> = {
    '/sitemap-index.xml': 'application/xml; charset=utf-8',
    '/sitemap-barcodes.xml': 'application/xml; charset=utf-8',
    '/sitemap-blog.xml': 'application/xml; charset=utf-8',
    '/sitemap-pages.xml': 'application/xml; charset=utf-8',
    '/sitemap.xml': 'application/xml; charset=utf-8',
    '/feed.xml': 'application/xml; charset=utf-8',
    '/robots.txt': 'text/plain; charset=utf-8',
    '/llms.txt': 'text/plain; charset=utf-8',
    '/llms-full.txt': 'text/plain; charset=utf-8'
  };

  const buildSegmentedSitemaps = (origin: string) => {
    const today = new Date().toISOString().slice(0, 10);
    const barcodeUrls: Array<{ loc: string; changefreq: string; priority: string }> = [];
    const blogUrls: Array<{ loc: string; changefreq: string; priority: string }> = [];
    const pageUrls: Array<{ loc: string; changefreq: string; priority: string }> = [];

    const resolveSeoHints = (routePath: string): { changefreq: string; priority: string } => {
      if (routePath === '/') return { changefreq: 'daily', priority: '1.0' };
      if (routePath === '/qr-code-generator' || routePath === '/bulk-barcode-generator') {
        return { changefreq: 'weekly', priority: '0.95' };
      }
      if (
        routePath === '/code128-generator' ||
        routePath === '/ean13-generator' ||
        routePath === '/upca-generator' ||
        routePath === '/gs1-barcode-generator' ||
        routePath === '/barcode-scanner'
      ) {
        return { changefreq: 'weekly', priority: '0.9' };
      }
      if (
        routePath === '/code39-generator' ||
        routePath === '/code93-generator' ||
        routePath === '/ean8-generator' ||
        routePath === '/upce-generator' ||
        routePath === '/itf-generator' ||
        routePath === '/isbn-generator' ||
        routePath === '/pdf417-generator' ||
        routePath === '/datamatrix-generator' ||
        routePath === '/aztec-generator' ||
        routePath === '/saved-projects' ||
        routePath === '/sku-generator' ||
        routePath === '/developer-sdk' ||
        routePath === '/amazon-fba-fnsku-label-maker' ||
        routePath === '/retail-mrp-sticker-generator' ||
        routePath === '/upi-qr-standee-generator' ||
        routePath === '/wifi-qr-card-generator' ||
        routePath === '/csv-mrp-barcode-label-generator' ||
        routePath === '/thermal-roll-barcode-label-pdf' ||
        routePath === '/4x6-shipping-label-generator' ||
        routePath === '/barcode-scan-verifier' ||
        routePath === '/jewelry-apparel-pharmacy-barcode-tags' ||
        routePath === '/csv-thermal-roll-mini-tag-batch-generator' ||
        routePath === '/gs1-supply-chain-labels' ||
        routePath === '/courier-logistics-barcode-labels' ||
        routePath === '/warehouse-inventory-audit-scanner' ||
        routePath === '/blog'
      ) {
        return { changefreq: 'weekly', priority: '0.85' };
      }
      if (routePath.endsWith('-generator')) return { changefreq: 'weekly', priority: '0.8' };
      if (routePath.startsWith('/blog/')) return { changefreq: 'monthly', priority: '0.8' };
      if (routePath === '/pricing' || routePath === '/reviews' || routePath === '/faq') {
        return { changefreq: 'monthly', priority: '0.8' };
      }
      if (routePath === '/search') return { changefreq: 'monthly', priority: '0.7' };
      return { changefreq: 'monthly', priority: '0.75' };
    };

    for (const [routePath, meta] of Object.entries(ROUTE_SEO_MAP)) {
      if (routePath === '/index.html' || meta.noindex) continue;
      if (meta.canonicalPath && meta.canonicalPath !== routePath) continue;

      const loc = `${origin}${routePath}`;
      const { changefreq, priority } = resolveSeoHints(routePath);
      const entry = { loc, changefreq, priority };

      if (routePath === '/blog' || routePath.startsWith('/blog/')) {
        blogUrls.push(entry);
      } else if (
        routePath === '/' ||
        routePath.endsWith('-generator') ||
        routePath === '/barcode-scanner' ||
        routePath === '/bulk-barcode-generator' ||
        routePath === '/saved-projects'
      ) {
        barcodeUrls.push(entry);
      } else {
        pageUrls.push(entry);
      }
    }

    const renderUrlSet = (entries: Array<{ loc: string; changefreq: string; priority: string }>) => {
      const nodes = entries
        .map(
          (item) =>
            `  <url>\n    <loc>${escapeHtmlAttr(item.loc)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${item.changefreq}</changefreq>\n    <priority>${item.priority}</priority>\n  </url>`
        )
        .join('\n');
      return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${nodes}\n</urlset>\n`;
    };

    const sitemapIndexXml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      '  <sitemap>',
      `    <loc>${escapeHtmlAttr(`${origin}/sitemap-barcodes.xml`)}</loc>`,
      `    <lastmod>${today}</lastmod>`,
      '  </sitemap>',
      '  <sitemap>',
      `    <loc>${escapeHtmlAttr(`${origin}/sitemap-blog.xml`)}</loc>`,
      `    <lastmod>${today}</lastmod>`,
      '  </sitemap>',
      '  <sitemap>',
      `    <loc>${escapeHtmlAttr(`${origin}/sitemap-pages.xml`)}</loc>`,
      `    <lastmod>${today}</lastmod>`,
      '  </sitemap>',
      '</sitemapindex>',
      ''
    ].join('\n');

    return {
      'sitemap-index.xml': sitemapIndexXml,
      'sitemap-barcodes.xml': renderUrlSet(barcodeUrls),
      'sitemap-blog.xml': renderUrlSet(blogUrls),
      'sitemap-pages.xml': renderUrlSet(pageUrls),
      'sitemap.xml': renderUrlSet([...barcodeUrls, ...blogUrls, ...pageUrls])
    };
  };

  const hydrateTemplate = (raw: string, origin: string) => {
    return raw
      .replace(/__SITE_ORIGIN__/g, origin)
      .replace(/__GSC_VERIFICATION__/g, escapeHtmlAttr(gscVerificationToken));
  };

  const attachDynamicSeoMiddleware = (middlewares: {
    use: (fn: (req: any, res: any, next: () => void) => void) => void;
  }) => {
    middlewares.use((req, res, next) => {
      const cleanPath = (req.url || '').split('?')[0];
      if (cleanPath === `/${indexNowKey}.txt`) {
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.statusCode = 200;
        res.end(indexNowKey);
        return;
      }
      const contentType = seoFiles[cleanPath];
      if (!contentType) {
        next();
        return;
      }

      const filePath = path.resolve(import.meta.dirname, 'public', cleanPath.slice(1));
      if (!fs.existsSync(filePath)) {
        next();
        return;
      }

      const protoHeader = req.headers?.['x-forwarded-proto'];
      const proto = Array.isArray(protoHeader)
        ? protoHeader[0]
        : protoHeader
        ? String(protoHeader).split(',')[0].trim()
        : 'http';
      const host = req.headers?.['x-forwarded-host'] || req.headers?.host || '';
      const requestOrigin = host ? `${proto}://${host}`.replace(/\/+$/, '') : '';
      const effectiveOrigin = buildOrigin || requestOrigin;

      const generatedMaps = buildSegmentedSitemaps(effectiveOrigin);
      const fileName = cleanPath.slice(1) as keyof typeof generatedMaps;
      if (fileName in generatedMaps) {
        res.setHeader('Content-Type', contentType);
        res.statusCode = 200;
        res.end(generatedMaps[fileName]);
        return;
      }

      const raw = fs.readFileSync(filePath, 'utf-8');
      res.setHeader('Content-Type', contentType);
      res.statusCode = 200;
      res.end(hydrateTemplate(raw, effectiveOrigin));
    });
  };

  return {
    name: 'custom-domain-seo-plugin',
    configResolved(config) {
      resolvedOutDir = path.resolve(config.root, config.build.outDir || 'dist');
    },
    configureServer(server) {
      attachDynamicSeoMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachDynamicSeoMiddleware(server.middlewares);
    },
    transformIndexHtml(html) {
      let optimized = hydrateTemplate(html, buildOrigin)
        .replace(
          /<link rel="preconnect" href="https:\/\/(cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com)">/gi,
          '<link rel="dns-prefetch" href="https://$1">'
        );
      optimized = optimized.replace(
        /<link\s+rel="stylesheet"\s+crossorigin\s+href="(\/assets\/[^"]+\.css)"\s*\/?>/i,
        '<link rel="preload" as="style" crossorigin href="$1">\n    <link rel="stylesheet" crossorigin href="$1">'
      );
      return optimized;
    },
    closeBundle() {
      const distDir = resolvedOutDir;
      if (!fs.existsSync(distDir)) return;
      const generatedMaps = buildSegmentedSitemaps(buildOrigin);
      for (const [name, xml] of Object.entries(generatedMaps)) {
        fs.writeFileSync(path.join(distDir, name), xml, 'utf-8');
      }
      for (const rel of Object.keys(seoFiles)) {
        const name = rel.slice(1);
        if (name in generatedMaps) continue;
        const target = path.join(distDir, name);
        if (fs.existsSync(target)) {
          const content = fs.readFileSync(target, 'utf-8');
          fs.writeFileSync(target, hydrateTemplate(content, buildOrigin), 'utf-8');
        }
      }
      fs.writeFileSync(path.join(distDir, `${indexNowKey}.txt`), indexNowKey, 'utf-8');

      // Pre-render static per-route HTML shells so search crawlers & AI bots receive route-specific
      // <title>, <meta description>, <link canonical>, OpenGraph, Twitter & hreflang with HTTP 200.
      const baseHtmlPath = path.join(distDir, 'index.html');
      if (!fs.existsSync(baseHtmlPath)) return;

      const buildRegionalHreflangBlock = () => {
        if (!buildOrigin) return '';
        const rootCanonical = escapeHtmlAttr(`${buildOrigin}/`);
        return [
          `    <link rel="alternate" hreflang="en" href="${rootCanonical}" />`,
          `    <link rel="alternate" hreflang="en-IN" href="${rootCanonical}" />`,
          ...INDIAN_LANG_FOOTER_LINKS.map(
            (l) => `    <link rel="alternate" hreflang="${l.hreflang}" href="${escapeHtmlAttr(`${buildOrigin}${l.path}`)}" />`
          ),
          `    <link rel="alternate" hreflang="x-default" href="${rootCanonical}" />`
        ].join('\n');
      };

      const rawBaseHtml = fs.readFileSync(baseHtmlPath, 'utf-8');
      const baseHtml = rawBaseHtml.replace(/\n?\s*<link\s+rel="alternate"\s+hreflang="[^"]+"\s+href="[^"]*"\s*\/?>/gi, '');
      if (buildOrigin) {
        const rootHreflangBlock = buildRegionalHreflangBlock();
        fs.writeFileSync(
          baseHtmlPath,
          baseHtml.replace('</head>', () => `${rootHreflangBlock}\n</head>`),
          'utf-8'
        );
      }

      for (const [routePath, meta] of Object.entries(ROUTE_SEO_MAP)) {
        if (routePath === '/' || routePath === '/index.html' || meta.noindex) continue;

        const targetPath = meta.canonicalPath || routePath;
        const canonicalUrl = buildOrigin ? `${buildOrigin}${targetPath}` : targetPath;
        const safeTitle = escapeHtmlAttr(meta.title);
        const safeDesc = escapeHtmlAttr(meta.description);
        const safeCanonical = escapeHtmlAttr(canonicalUrl);
        const ogType = meta.type === 'article' ? 'article' : 'website';

        const routeLdJson = buildPrerenderedRouteLdJson(routePath, meta, buildOrigin);
        const routeRootHtml = buildPrerenderedRootHtml(routePath, meta);

        const htmlLang = escapeHtmlAttr(meta.lang || 'en');
        let routeHtml = baseHtml
          .replace(/<html\s+lang="[^"]*"/i, () => `<html lang="${htmlLang}"`)
          .replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${safeTitle}</title>`)
          .replace(
            /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
            () => `<meta name="description" content="${safeDesc}">`
          )
          .replace(
            /<link\s+rel="canonical"\s+id="canonical-link"\s+href="[^"]*"\s*\/?>/i,
            () => `<link rel="canonical" id="canonical-link" href="${safeCanonical}" />`
          )
          .replace(
            /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
            () => `<meta property="og:title" content="${safeTitle}" />`
          )
          .replace(
            /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
            () => `<meta property="og:description" content="${safeDesc}" />`
          )
          .replace(
            /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
            () => `<meta property="og:url" content="${safeCanonical}" />`
          )
          .replace(
            /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
            () => `<meta property="og:type" content="${ogType}" />`
          )
          .replace(
            /<meta\s+property="og:locale"\s+content="[^"]*"\s*\/?>/i,
            () => `<meta property="og:locale" content="${escapeHtmlAttr((meta.lang || 'en-US').replace('-', '_'))}" />`
          )
          .replace(
            /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
            () => `<meta name="twitter:title" content="${safeTitle}" />`
          )
          .replace(
            /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
            () => `<meta name="twitter:description" content="${safeDesc}" />`
          )
          .replace(
            /<script\s+id="barcoder-dynamic-ldjson"\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
            () =>
              `<script id="barcoder-dynamic-ldjson" type="application/ld+json">\n    ${routeLdJson}\n    </script>`
          )
          .replace(
            /<!-- PRERENDER_ROOT_START -->[\s\S]*?<!-- PRERENDER_ROOT_END -->/,
            () => `<!-- PRERENDER_ROOT_START -->\n${routeRootHtml}\n    <!-- PRERENDER_ROOT_END -->`
          );

        if (buildOrigin) {
          const hreflangBlock = INDIAN_LANG_PATHS.has(targetPath)
            ? buildRegionalHreflangBlock()
            : [
                `    <link rel="alternate" hreflang="en" href="${safeCanonical}" />`,
                `    <link rel="alternate" hreflang="en-IN" href="${safeCanonical}" />`,
                `    <link rel="alternate" hreflang="x-default" href="${safeCanonical}" />`
              ].join('\n');
          routeHtml = routeHtml.replace('</head>', () => `${hreflangBlock}\n</head>`);
        }

        const relRouteDir = routePath.replace(/^\/+/, '').replace(/\/+$/, '');
        if (!relRouteDir) continue;
        const outDir = path.join(distDir, relRouteDir);
        fs.mkdirSync(outDir, { recursive: true });
        fs.writeFileSync(path.join(outDir, 'index.html'), routeHtml, 'utf-8');
      }
    }
  };
}

export default defineConfig(({ mode }) => {
  const loadedEnv = loadEnv(mode, process.cwd(), '');
  const mergedEnv: Record<string, string | undefined> = {
    ...process.env,
    ...loadedEnv
  };

  const securityHeaders = {
    'Content-Security-Policy':
      "default-src 'self' https: data: blob: 'unsafe-inline'; script-src 'self' 'unsafe-inline' https://pagead2.googlesyndication.com https://www.googletagmanager.com https://adservice.google.com https://googleads.g.doubleclick.net https://*.adtrafficquality.google https://cdn.jsdelivr.net https://cdnjs.cloudflare.com https://*.profitableratecpmnetwork.com https://*.highrevenueformat.com https://*.alwingulla.com https://*.profitablecpmrate.com https://*.tsyndicate.com blob:; worker-src 'self' blob:; manifest-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https:; font-src 'self' https://fonts.gstatic.com data: https:; img-src 'self' data: blob: https:; media-src 'self' https: data: blob:; connect-src 'self' https: wss: ws://localhost:* ws://127.0.0.1:* data: blob:; frame-src 'self' https: data: blob:; frame-ancestors 'self' https://aistudio.google.com https://ai.studio; object-src 'none'; base-uri 'self'; form-action 'self' https:;",
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(self), microphone=(), geolocation=()'
  };

  return {
    envPrefix: ['VITE_', 'NEXT_PUBLIC_'],
    plugins: [
      customDomainSeoPlugin(mergedEnv),
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: [
          'favicon.ico',
          'favicon.svg',
          'apple-touch-icon.png',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png'
        ],
        manifest: {
          id: '/',
          name: 'Barcoder Pro - Free Barcode & QR Code Generator',
          short_name: 'BarcoderPro',
          description:
            'Generate 18+ commercial barcodes and QR codes instantly offline or online with zero tracking.',
          theme_color: '#0b0f1a',
          background_color: '#0b0f1a',
          display: 'standalone',
          start_url: '/',
          scope: '/',
          orientation: 'any',
          categories: ['business', 'productivity', 'utilities'],
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any'
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any'
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable'
            }
          ],
          shortcuts: [
            {
              name: 'Single Barcode Maker',
              short_name: 'Single',
              description: 'Create individual barcodes & QR codes',
              url: '/',
              icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }]
            },
            {
              name: 'Bulk Batch Creator',
              short_name: 'Bulk ZIP',
              description: 'Generate hundreds of sequential barcodes',
              url: '/bulk-barcode-generator',
              icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }]
            },
            {
              name: 'Camera Barcode Scanner',
              short_name: 'Scanner',
              description: 'Scan 1D/2D barcodes instantly via camera',
              url: '/barcode-scanner',
              icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }]
            },
            {
              name: 'Saved Projects Vault',
              short_name: 'Saved Vault',
              description: 'Reopen pinned retail SKUs & custom QR codes',
              url: '/saved-projects',
              icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }]
            }
          ]
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
          globIgnores: ['*/index.html', '*/*/index.html'],
          maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
          navigateFallback: '/index.html',
          navigateFallbackDenylist: [
            /^\/api\//,
            /^\/ads\.txt$/,
            /^\/robots\.txt$/,
            /^\/sitemap\.xml$/,
            /^\/sitemap-index\.xml$/,
            /^\/sitemap-barcodes\.xml$/,
            /^\/sitemap-blog\.xml$/,
            /^\/sitemap-pages\.xml$/,
            /^\/feed\.xml$/,
            /^\/llms\.txt$/,
            /^\/llms-full\.txt$/,
            /^\/[a-zA-Z0-9-]{8,128}\.txt$/
          ],
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365
                },
                cacheableResponse: {
                  statuses: [0, 200]
                }
              }
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365
                },
                cacheableResponse: {
                  statuses: [0, 200]
                }
              }
            },
            {
              urlPattern: /^https?:\/\/[^/]+\/(?:pwa-.*\.png|apple-touch-icon\.png|favicon\.(?:ico|svg))$/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'static-icons-cache',
                expiration: {
                  maxEntries: 20,
                  maxAgeSeconds: 60 * 60 * 24 * 30
                },
                cacheableResponse: {
                  statuses: [0, 200]
                }
              }
            }
          ]
        },
        devOptions: {
          enabled: false,
          type: 'module'
        }
      })
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src')
      }
    },
    build: {
      cssMinify: true,
      minify: true,
      chunkSizeWarningLimit: 1200,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('bwip-js')) {
                return 'vendor-bwip';
              }
              if (id.includes('lucide-react')) {
                return 'vendor-icons';
              }
              if (id.includes('/react/') || id.includes('/react-dom/')) {
                return 'vendor-react';
              }
            }
          }
        }
      }
    },
    server: {
      headers: securityHeaders,
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {}
    },
    preview: {
      headers: securityHeaders
    }
  };
});
