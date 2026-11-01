import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

/**
 * Resolves the production or custom domain origin dynamically at build/server time
 * without any hardcoded FREE_DOMAIN or CUSTOM_DOMAIN strings.
 */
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
    const cleaned = (raw || '').trim();
    if (
      cleaned &&
      !cleaned.startsWith('MY_') &&
      !cleaned.startsWith('REPLACE_WITH_')
    ) {
      return cleaned.replace(/\/+$/, '');
    }
  }
  return '';
}

function customDomainSeoPlugin(env: Record<string, string | undefined>): Plugin {
  const buildOrigin = resolveBuildOrigin(env);
  const seoFiles: Record<string, string> = {
    '/sitemap.xml': 'application/xml; charset=utf-8',
    '/robots.txt': 'text/plain; charset=utf-8',
    '/llms.txt': 'text/plain; charset=utf-8'
  };

  const hydrateTemplate = (raw: string, origin: string) => {
    return raw.replace(/__SITE_ORIGIN__/g, origin);
  };

  const attachDynamicSeoMiddleware = (middlewares: {
    use: (fn: (req: any, res: any, next: () => void) => void) => void;
  }) => {
    middlewares.use((req, res, next) => {
      const cleanPath = (req.url || '').split('?')[0];
      const contentType = seoFiles[cleanPath];
      if (!contentType) {
        next();
        return;
      }

      const filePath = path.resolve(__dirname, 'public', cleanPath.slice(1));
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

      const raw = fs.readFileSync(filePath, 'utf-8');
      res.setHeader('Content-Type', contentType);
      res.statusCode = 200;
      res.end(hydrateTemplate(raw, effectiveOrigin));
    });
  };

  return {
    name: 'custom-domain-seo-plugin',
    configureServer(server) {
      attachDynamicSeoMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachDynamicSeoMiddleware(server.middlewares);
    },
    transformIndexHtml(html) {
      return hydrateTemplate(html, buildOrigin);
    },
    closeBundle() {
      const distDir = path.resolve(__dirname, 'dist');
      for (const rel of Object.keys(seoFiles)) {
        const target = path.join(distDir, rel.slice(1));
        if (fs.existsSync(target)) {
          const content = fs.readFileSync(target, 'utf-8');
          fs.writeFileSync(target, hydrateTemplate(content, buildOrigin), 'utf-8');
        }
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
      "default-src 'self' https: data: blob: 'unsafe-inline' 'unsafe-eval'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://pagead2.googlesyndication.com https://www.googletagmanager.com https://adservice.google.com https://googleads.g.doubleclick.net https://cdn.jsdelivr.net https://cdnjs.cloudflare.com https://*.profitableratecpmnetwork.com https://*.highrevenueformat.com https://*.alwingulla.com https://*.profitablecpmrate.com https://*.tsyndicate.com blob:; worker-src 'self' blob:; manifest-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https:; font-src 'self' https://fonts.gstatic.com data: https:; img-src 'self' data: blob: https:; connect-src 'self' https: blob: data:; frame-src 'self' https: data: blob:; object-src 'none'; base-uri 'self';",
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
          maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
          navigateFallback: '/index.html',
          navigateFallbackDenylist: [
            /^\/ads\.txt$/,
            /^\/robots\.txt$/,
            /^\/sitemap\.xml$/,
            /^\/llms\.txt$/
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
            }
          ]
        },
        devOptions: {
          enabled: true,
          type: 'module'
        }
      })
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src')
      }
    },
    build: {
      cssMinify: true,
      minify: 'esbuild',
      chunkSizeWarningLimit: 1200,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('bwip-js')) {
                return 'vendor-bwip';
              }
              if (id.includes('jspdf') || id.includes('jszip')) {
                return 'vendor-pdf';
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
