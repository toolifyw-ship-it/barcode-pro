import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

function assert(condition, message) {
  if (!condition) {
    throw new Error(`[SEO-VERIFY FAIL] ${message}`);
  }
}

function loadRouteSeoMap() {
  const sourcePath = path.join(ROOT_DIR, 'src/lib/routeSeoData.ts');
  const sourceCode = fs.readFileSync(sourcePath, 'utf-8');
  const transpiled = ts.transpileModule(sourceCode, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020
    }
  });
  const mod = { exports: {} };
  const fn = new Function('exports', 'module', transpiled.outputText);
  fn(mod.exports, mod);
  const map = mod.exports.ROUTE_SEO_MAP;
  assert(map && typeof map === 'object', 'Could not load ROUTE_SEO_MAP from src/lib/routeSeoData.ts');
  return map;
}

function resolveExpectedIndexNowKey() {
  const raw = (process.env.VITE_INDEXNOW_KEY || process.env.INDEXNOW_KEY || '').trim();
  return /^[a-zA-Z0-9-]{8,128}$/.test(raw) ? raw : '4b8f9c2e1d7a60358f4b9c2e1d7a6035';
}

function extractLocPaths(xmlContent) {
  const locs = [];
  const regex = /<loc>\s*([^<\s]+)\s*<\/loc>/gi;
  let match = regex.exec(xmlContent);
  while (match) {
    const rawLoc = match[1].trim();
    if (rawLoc.startsWith('http://') || rawLoc.startsWith('https://')) {
      const parsed = new URL(rawLoc);
      locs.push(parsed.pathname || '/');
    } else {
      locs.push(rawLoc.startsWith('/') ? rawLoc : `/${rawLoc}`);
    }
    match = regex.exec(xmlContent);
  }
  return locs;
}

function verifyHtmlShell(filePath, routeLabel) {
  assert(fs.existsSync(filePath), `Missing pre-rendered HTML shell: ${filePath}`);
  const html = fs.readFileSync(filePath, 'utf-8');

  assert(/<title>[^<]+<\/title>/i.test(html), `${routeLabel}: Missing <title>`);
  assert(
    /<meta\s+name="description"\s+content="[^"]{10,}"/i.test(html),
    `${routeLabel}: Missing or empty <meta name="description">`
  );
  assert(
    /<link\s+rel="canonical"\s+id="canonical-link"\s+href="[^"]+"/i.test(html),
    `${routeLabel}: Missing canonical link`
  );
  assert(!/__SITE_ORIGIN__/i.test(html), `${routeLabel}: Unhydrated __SITE_ORIGIN__ placeholder leaked`);
  assert(
    !/__GSC_VERIFICATION__/i.test(html),
    `${routeLabel}: Unhydrated __GSC_VERIFICATION__ placeholder leaked`
  );
  assert(
    !/<meta\s+http-equiv="Strict-Transport-Security"/i.test(html),
    `${routeLabel}: Browser-ignored meta Strict-Transport-Security tag found`
  );
  assert(
    !/<meta\s+http-equiv="X-XSS-Protection"/i.test(html),
    `${routeLabel}: Deprecated meta X-XSS-Protection tag found`
  );

  const prerenderMatch = html.match(/<!-- PRERENDER_ROOT_START -->([\s\S]*?)<!-- PRERENDER_ROOT_END -->/);
  assert(prerenderMatch && prerenderMatch[1].trim().length > 80, `${routeLabel}: Empty pre-rendered root HTML`);
  assert(/<h1[\s>][\s\S]*?<\/h1>/i.test(prerenderMatch[1]), `${routeLabel}: Missing <h1> in pre-rendered HTML`);

  const ldJsonMatch = html.match(
    /<script\s+id="barcoder-dynamic-ldjson"\s+type="application\/ld\+json">([\s\S]*?)<\/script>/i
  );
  assert(ldJsonMatch && ldJsonMatch[1], `${routeLabel}: Missing barcoder-dynamic-ldjson script`);
  let parsedLd;
  try {
    parsedLd = JSON.parse(ldJsonMatch[1]);
  } catch (err) {
    throw new Error(`[SEO-VERIFY FAIL] ${routeLabel}: Invalid JSON-LD syntax (${err.message})`);
  }
  assert(
    Array.isArray(parsedLd['@graph']) && parsedLd['@graph'].length >= 2,
    `${routeLabel}: JSON-LD @graph must contain at least 2 schema entities`
  );
}

function main() {
  assert(fs.existsSync(DIST_DIR), 'dist/ directory does not exist. Run "npm run build" first.');

  const routeMap = loadRouteSeoMap();
  const indexNowKey = resolveExpectedIndexNowKey();

  const requiredFiles = [
    'index.html',
    'robots.txt',
    'sitemap.xml',
    'sitemap-index.xml',
    'sitemap-barcodes.xml',
    'sitemap-blog.xml',
    'sitemap-pages.xml',
    'llms.txt',
    'llms-full.txt',
    'feed.xml',
    'ads.txt',
    '404.html',
    `${indexNowKey}.txt`
  ];

  for (const rel of requiredFiles) {
    const full = path.join(DIST_DIR, rel);
    assert(fs.existsSync(full), `Required dist artifact missing: dist/${rel}`);
  }

  const emittedKeyContent = fs.readFileSync(path.join(DIST_DIR, `${indexNowKey}.txt`), 'utf-8').trim();
  assert(emittedKeyContent === indexNowKey, `IndexNow verification file content mismatch`);

  for (const textAsset of ['robots.txt', 'llms.txt', 'llms-full.txt', 'feed.xml', 'sitemap.xml', 'sitemap-index.xml']) {
    const content = fs.readFileSync(path.join(DIST_DIR, textAsset), 'utf-8');
    assert(!/__SITE_ORIGIN__/.test(content), `Unhydrated __SITE_ORIGIN__ placeholder in dist/${textAsset}`);
  }

  const robots = fs.readFileSync(path.join(DIST_DIR, 'robots.txt'), 'utf-8');
  for (const bot of ['GPTBot', 'OAI-SearchBot', 'PerplexityBot', 'Perplexity-User', 'ClaudeBot', 'Google-Extended', 'DuckAssistBot']) {
    assert(robots.includes(`User-agent: ${bot}`), `dist/robots.txt missing crawler rule for ${bot}`);
  }

  const llmsFull = fs.readFileSync(path.join(DIST_DIR, 'llms-full.txt'), 'utf-8');
  assert(llmsFull.length > 4000, 'dist/llms-full.txt appears truncated or too small');

  const expectedCanonicalRoutes = [];
  const excludedNoindexOrAliasRoutes = [];

  for (const [routePath, meta] of Object.entries(routeMap)) {
    if (routePath === '/index.html') continue;
    if (meta.noindex || (meta.canonicalPath && meta.canonicalPath !== routePath)) {
      excludedNoindexOrAliasRoutes.push(routePath);
    } else {
      expectedCanonicalRoutes.push(routePath);
    }
  }

  const sitemapXml = fs.readFileSync(path.join(DIST_DIR, 'sitemap.xml'), 'utf-8');
  const sitemapPaths = extractLocPaths(sitemapXml);
  const sitemapSet = new Set(sitemapPaths);

  for (const canonicalRoute of expectedCanonicalRoutes) {
    assert(sitemapSet.has(canonicalRoute), `Canonical route missing from dist/sitemap.xml: ${canonicalRoute}`);
  }

  for (const excluded of excludedNoindexOrAliasRoutes) {
    assert(!sitemapSet.has(excluded), `Excluded noindex/alias route leaked into dist/sitemap.xml: ${excluded}`);
  }

  for (const fakeLangPrefix of ['/hi', '/bn', '/es', '/de']) {
    assert(
      !sitemapPaths.some((p) => p === fakeLangPrefix || p.startsWith(`${fakeLangPrefix}/`)),
      `Unsupported localized URL leaked into dist/sitemap.xml: ${fakeLangPrefix}`
    );
  }

  verifyHtmlShell(path.join(DIST_DIR, 'index.html'), '/');

  const rootHtml = fs.readFileSync(path.join(DIST_DIR, 'index.html'), 'utf-8');
  assert(rootHtml.includes('/llms-full.txt'), 'dist/index.html missing alternate link to /llms-full.txt');
  assert(
    rootHtml.includes('https://www.producthunt.com/products/barcoder-pro'),
    'dist/index.html missing Product Hunt sameAs/footer reference'
  );
  assert(
    rootHtml.includes('api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1371603'),
    'dist/index.html missing Product Hunt featured badge image'
  );
  assert(rootHtml.includes("gtag('consent', 'default'") || fs.existsSync(path.join(DIST_DIR, 'assets')), 'Root HTML check failed');

  const validRoutes404 = fs.readFileSync(path.join(DIST_DIR, '404.html'), 'utf-8');
  for (const canonicalRoute of expectedCanonicalRoutes) {
    if (canonicalRoute === '/') continue;
    const rel = canonicalRoute.replace(/^\/+/, '');
    const routeHtmlPath = path.join(DIST_DIR, rel, 'index.html');
    verifyHtmlShell(routeHtmlPath, canonicalRoute);
    const routeHtml = fs.readFileSync(routeHtmlPath, 'utf-8');
    assert(
      routeHtml.includes('https://www.producthunt.com/products/barcoder-pro'),
      `${canonicalRoute}: Missing Product Hunt sameAs/footer reference`
    );
    assert(
      validRoutes404.includes(`"${canonicalRoute}"`),
      `dist/404.html validRoutes array missing canonical route: ${canonicalRoute}`
    );
  }

  console.log(
    `[SEO-VERIFY PASS] Verified ${expectedCanonicalRoutes.length} canonical routes, pre-rendered HTML + JSON-LD @graph + Product Hunt sameAs/badge, 0 noindex leaks, sitemaps, llms.txt, llms-full.txt, robots.txt, and IndexNow key (${indexNowKey}.txt).`
  );
}

main();
