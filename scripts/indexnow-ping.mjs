import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

function parseCliArgs(argv) {
  const args = { origin: '', dryRun: false, singleUrl: '' };
  for (const item of argv) {
    if (item === '--dry-run') args.dryRun = true;
    else if (item.startsWith('--origin=')) args.origin = item.slice('--origin='.length).trim();
    else if (item.startsWith('--url=')) args.singleUrl = item.slice('--url='.length).trim();
  }
  return args;
}

function resolveIndexNowKey() {
  const raw = (process.env.VITE_INDEXNOW_KEY || process.env.INDEXNOW_KEY || '').trim();
  return /^[a-zA-Z0-9-]{8,128}$/.test(raw) ? raw : '4b8f9c2e1d7a60358f4b9c2e1d7a6035';
}

function extractSitemapUrls(sitemapXml) {
  const urls = [];
  const regex = /<loc>\s*([^<\s]+)\s*<\/loc>/gi;
  let match = regex.exec(sitemapXml);
  while (match) {
    urls.push(match[1].trim());
    match = regex.exec(sitemapXml);
  }
  return Array.from(new Set(urls));
}

function resolveOrigin(cliOrigin, sitemapUrls) {
  const candidates = [
    cliOrigin,
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.VITE_SITE_URL,
    process.env.SITE_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : '',
    process.env.URL,
    process.env.CF_PAGES_URL,
    process.env.RENDER_EXTERNAL_URL
  ];

  for (const candidate of candidates) {
    if (!candidate) continue;
    try {
      const parsed = new URL(candidate.trim());
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return `${parsed.protocol}//${parsed.host}`;
      }
    } catch {
      // Ignore invalid origin
    }
  }

  for (const url of sitemapUrls) {
    try {
      const parsed = new URL(url);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return `${parsed.protocol}//${parsed.host}`;
      }
    } catch {
      // Relative URL in CI dry-build
    }
  }

  return '';
}

function isPublicProductionHost(host) {
  const lower = (host || '').toLowerCase();
  if (!lower) return false;
  if (lower.startsWith('localhost') || lower.startsWith('127.0.0.1')) return false;
  if (/^ais-(dev|pre)-/i.test(lower)) return false;
  if (/^deploy-preview-\d+--/i.test(lower)) return false;
  return true;
}

async function main() {
  const { origin: cliOrigin, dryRun, singleUrl } = parseCliArgs(process.argv.slice(2));
  const key = resolveIndexNowKey();
  const sitemapPath = path.join(DIST_DIR, 'sitemap.xml');

  let urls = [];
  if (singleUrl) {
    urls = [singleUrl];
  } else {
    if (!fs.existsSync(sitemapPath)) {
      console.error('[IndexNow] dist/sitemap.xml not found. Run "npm run build" first.');
      process.exit(1);
    }
    const xml = fs.readFileSync(sitemapPath, 'utf-8');
    urls = extractSitemapUrls(xml);
  }

  const origin = resolveOrigin(cliOrigin, urls);
  if (!origin) {
    console.log(
      '[IndexNow] No public origin configured in env (VITE_SITE_URL / SITE_URL / --origin). Skipping ping.'
    );
    return;
  }

  const normalizedUrls = urls.map((u) => (u.startsWith('http') ? u : `${origin}${u.startsWith('/') ? '' : '/'}${u}`));
  const parsedOrigin = new URL(origin);
  const payload = {
    host: parsedOrigin.host,
    key,
    keyLocation: `${origin}/${key}.txt`,
    urlList: normalizedUrls.slice(0, 10000)
  };

  if (dryRun || !isPublicProductionHost(parsedOrigin.hostname)) {
    console.log('[IndexNow] Dry-run / preview host detected — skipping external API POST.');
    console.log(
      JSON.stringify(
        {
          host: payload.host,
          keyLocation: payload.keyLocation,
          urlCount: payload.urlList.length,
          sampleUrls: payload.urlList.slice(0, 5)
        },
        null,
        2
      )
    );
    return;
  }

  const response = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload)
  });

  if (response.ok || response.status === 202) {
    console.log(
      `[IndexNow] Submitted ${payload.urlList.length} canonical URLs for ${payload.host} (HTTP ${response.status}).`
    );
  } else {
    const body = await response.text().catch(() => '');
    console.error(`[IndexNow] Failed with HTTP ${response.status}: ${body}`);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('[IndexNow] Unexpected error:', err);
  process.exit(1);
});
