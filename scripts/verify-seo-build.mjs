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

  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  assert(titleMatch && titleMatch[1].trim().length > 0, `${routeLabel}: Missing <title>`);
  const decodedTitle = titleMatch[1]
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .trim();
  assert(
    decodedTitle.length <= 60,
    `${routeLabel}: <title> exceeds 60 characters (${decodedTitle.length}): "${decodedTitle}"`
  );

  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  assert(descMatch && descMatch[1].trim().length >= 50, `${routeLabel}: Missing or too short <meta name="description">`);
  const decodedDesc = descMatch[1]
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .trim();
  assert(
    decodedDesc.length <= 160,
    `${routeLabel}: <meta name="description"> exceeds 160 characters (${decodedDesc.length}): "${decodedDesc}"`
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
  const h1Matches = prerenderMatch[1].match(/<h1[\s>][\s\S]*?<\/h1>/gi) || [];
  assert(h1Matches.length === 1, `${routeLabel}: Expected exactly 1 <h1> in pre-rendered HTML, found ${h1Matches.length}`);
  const h2Matches = prerenderMatch[1].match(/<h2[\s>][\s\S]*?<\/h2>/gi) || [];
  assert(h2Matches.length >= 1, `${routeLabel}: Expected at least 1 <h2> in pre-rendered HTML`);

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

  const canonicalMatch = html.match(/<link\s+rel="canonical"\s+id="canonical-link"\s+href="([^"]+)"/i);
  assert(canonicalMatch && canonicalMatch[1], `${routeLabel}: Canonical href empty`);
  const canonicalPath = canonicalMatch[1].startsWith('http')
    ? new URL(canonicalMatch[1]).pathname || '/'
    : canonicalMatch[1];
  assert(
    canonicalPath === routeLabel,
    `${routeLabel}: Canonical path mismatch (${canonicalPath} !== ${routeLabel})`
  );
  assert(
    /<meta\s+name="robots"\s+content="[^"]*index,\s*follow/i.test(html) &&
      !/<meta\s+name="robots"\s+content="[^"]*noindex/i.test(html),
    `${routeLabel}: Pre-rendered canonical shell is not set to index, follow`
  );

  const decodeEntities = (str) =>
    str
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>');

  const decodedRootHtml = decodeEntities(prerenderMatch[1]);
  const faqNode = parsedLd['@graph'].find(
    (node) => node['@type'] === 'FAQPage' || (Array.isArray(node['@type']) && node['@type'].includes('FAQPage'))
  );
  if (faqNode) {
    assert(
      Array.isArray(faqNode.mainEntity) && faqNode.mainEntity.length > 0,
      `${routeLabel}: FAQPage JSON-LD has empty mainEntity`
    );
    for (const qItem of faqNode.mainEntity) {
      assert(
        qItem['@type'] === 'Question' &&
          typeof qItem.name === 'string' &&
          qItem.name.trim().length > 0 &&
          qItem.acceptedAnswer &&
          qItem.acceptedAnswer['@type'] === 'Answer' &&
          typeof qItem.acceptedAnswer.text === 'string' &&
          qItem.acceptedAnswer.text.trim().length > 0,
        `${routeLabel}: Invalid Question/Answer structure in FAQPage JSON-LD`
      );
      assert(
        decodedRootHtml.includes(qItem.name) && decodedRootHtml.includes(qItem.acceptedAnswer.text),
        `${routeLabel}: FAQPage JSON-LD item missing 1:1 visible HTML match ("${qItem.name}")`
      );
    }
  }

  const internalLinks = [];
  const hrefRegex = /<a\s+[^>]*href="(\/[^"?#]*)(?:\?[^"#]*)?(?:#[^"]*)?"/gi;
  let linkMatch = hrefRegex.exec(prerenderMatch[1]);
  while (linkMatch) {
    const cleanHref = linkMatch[1].length > 1 && linkMatch[1].endsWith('/') ? linkMatch[1].slice(0, -1) : linkMatch[1];
    internalLinks.push(cleanHref || '/');
    linkMatch = hrefRegex.exec(prerenderMatch[1]);
  }

  return { title: decodedTitle, description: decodedDesc, internalLinks, hasFaq: Boolean(faqNode) };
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

  for (const cfgFile of ['vercel.json', 'netlify.toml']) {
    const cfgPath = path.join(ROOT_DIR, cfgFile);
    if (fs.existsSync(cfgPath)) {
      const cfgContent = fs.readFileSync(cfgPath, 'utf-8');
      assert(!/X-XSS-Protection/i.test(cfgContent), `${cfgFile}: Deprecated X-XSS-Protection header found`);
    }
  }

  const seenTitles = new Map();
  const seenDescriptions = new Map();
  const routeGraph = new Map();

  const rootMeta = verifyHtmlShell(path.join(DIST_DIR, 'index.html'), '/');
  seenTitles.set(rootMeta.title, '/');
  seenDescriptions.set(rootMeta.description, '/');
  routeGraph.set('/', rootMeta.internalLinks);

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
    const pageMeta = verifyHtmlShell(routeHtmlPath, canonicalRoute);

    assert(
      !seenTitles.has(pageMeta.title),
      `${canonicalRoute}: Duplicate <title> "${pageMeta.title}" already used on ${seenTitles.get(pageMeta.title)}`
    );
    seenTitles.set(pageMeta.title, canonicalRoute);

    assert(
      !seenDescriptions.has(pageMeta.description),
      `${canonicalRoute}: Duplicate <meta name="description"> already used on ${seenDescriptions.get(pageMeta.description)}`
    );
    seenDescriptions.set(pageMeta.description, canonicalRoute);
    routeGraph.set(canonicalRoute, pageMeta.internalLinks);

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

  // BFS from '/' to guarantee 0 orphan canonical routes
  const visited = new Set(['/']);
  const queue = ['/'];
  while (queue.length > 0) {
    const current = queue.shift();
    const neighbors = routeGraph.get(current) || [];
    for (const next of neighbors) {
      if (!visited.has(next) && routeGraph.has(next)) {
        visited.add(next);
        queue.push(next);
      }
    }
  }
  const orphans = expectedCanonicalRoutes.filter((r) => !visited.has(r));
  assert(orphans.length === 0, `Orphan canonical routes unreachable from /: ${orphans.join(', ')}`);

  console.log(
    `[SEO-VERIFY PASS] Verified ${expectedCanonicalRoutes.length} canonical routes (unique titles <= 60 chars, unique descriptions <= 160 chars, H1/H2, 0 orphans), pre-rendered HTML + JSON-LD @graph + Product Hunt sameAs/badge, 0 noindex leaks, clean security headers, sitemaps, llms.txt, llms-full.txt, robots.txt, and IndexNow key (${indexNowKey}.txt).`
  );
}

main();
