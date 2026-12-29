import { readFileSync, existsSync } from 'node:fs';
import { resolve, relative, dirname } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const errors = [];
const warnings = [];

const routeMap = new Map([
  ['/', 'index.html'],
  ['/services/', 'services/index.html'],
  ['/services/house-cleaning-utah', 'services/house-cleaning-utah.html'],
  ['/services/commercial-cleaning', 'services/commercial-cleaning.html'],
  ['/services/deep-cleaning-utah', 'services/deep-cleaning-utah.html'],
  ['/services/move-in-move-out-cleaning-utah', 'services/move-in-move-out-cleaning-utah.html'],
  ['/services/post-construction-cleaning', 'services/post-construction-cleaning.html'],
  ['/services/airbnb-vacation-rental-cleaning', 'services/airbnb-vacation-rental-cleaning.html'],
  ['/services/apartment-turnover-cleaning', 'services/apartment-turnover-cleaning.html'],
  ['/service-areas', 'service-areas.html'],
  ['/pricing', 'pricing.html'],
  ['/locations/', 'locations/index.html'],
  ['/locations/salt-lake-city-ut', 'locations/salt-lake-city-ut.html'],
  ['/locations/sandy-ut', 'locations/sandy-ut.html'],
  ['/locations/draper-ut', 'locations/draper-ut.html'],
  ['/locations/south-jordan-ut', 'locations/south-jordan-ut.html'],
  ['/locations/west-jordan-ut', 'locations/west-jordan-ut.html'],
  ['/locations/murray-ut', 'locations/murray-ut.html'],
  ['/locations/lehi-ut', 'locations/lehi-ut.html'],
  ['/locations/american-fork-ut', 'locations/american-fork-ut.html'],
  ['/locations/bountiful-ut', 'locations/bountiful-ut.html'],
  ['/locations/park-city-ut', 'locations/park-city-ut.html'],
  ['/locations/taylorsville-ut', 'locations/taylorsville-ut.html'],
  ['/locations/cottonwood-heights-ut', 'locations/cottonwood-heights-ut.html'],
  ['/locations/holladay-ut', 'locations/holladay-ut.html'],
  ['/locations/herriman-ut', 'locations/herriman-ut.html'],
  ['/guides/', 'guides/index.html'],
  ['/guides/house-cleaning-cost-salt-lake-city', 'guides/house-cleaning-cost-salt-lake-city.html'],
  ['/guides/move-out-cleaning-checklist-utah', 'guides/move-out-cleaning-checklist-utah.html'],
  ['/guides/airbnb-turnover-checklist-park-city', 'guides/airbnb-turnover-checklist-park-city.html'],
  ['/privacy-policy', 'privacy-policy.html']
]);

const indexableRoutes = [...routeMap.keys()].filter((route) => route !== '/privacy-policy');
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const match = (html, pattern) => html.match(pattern)?.[1]?.trim() ?? '';
const stripTags = (value) => value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const unsupportedClaimPatterns = [
  /licensed\s*(?:&|and)\s*insured/i,
  /eco[- ]friendly/i,
  /satisfaction guaranteed/i,
  /5\.0★,? every time/i,
  /no extra charge/i,
  /within 24 hours/i,
  /immediate assistance/i,
  /medical\s*(?:\/|and)\s*dental/i,
  /restaurant cleaning/i,
  /window cleaning/i,
  /post-event cleaning/i,
  /garage cleaning/i
];
unsupportedClaimPatterns.push(/free (?:quote|estimate)/i);
// Owner decision 2026-12-07: the service area is the Wasatch Front from Bountiful to American Fork, plus Park City.
// These places are outside it and must not appear on pages or in llms.txt (only _redirects may keep legacy paths).
const unverifiedAreaPatterns = [/\bProvo\b/i, /\bOgden\b/i, /\bHeber\b/i, /\bTooele\b/i];
const targetFileForPath = (pathname) => {
  if (routeMap.has(pathname)) return routeMap.get(pathname);
  if (/\.[a-z0-9]+$/i.test(pathname)) return pathname.slice(1);
  if (pathname.endsWith('/')) return `${pathname.slice(1)}index.html`;
  return `${pathname.slice(1)}.html`;
};

for (const required of ['404.html', '_headers', '_redirects', 'robots.txt', 'sitemap.xml', 'llms.txt', 'assets/seo-pages.css', 'assets/site-events.js', 'assets/clarity.js']) {
  if (!existsSync(resolve(root, required))) errors.push(`Missing required file: ${required}`);
}

const sitemap = read('sitemap.xml');
const sitemapUrls = [...sitemap.matchAll(/<loc>(https:\/\/prmbcleaning\.com[^<]+)<\/loc>/g)].map((item) => item[1]);
const sitemapPaths = sitemapUrls.map((url) => new URL(url).pathname);

for (const route of indexableRoutes) {
  if (!sitemapPaths.includes(route)) errors.push(`Indexable route missing from sitemap: ${route}`);
}
for (const route of sitemapPaths) {
  if (!indexableRoutes.includes(route)) errors.push(`Unexpected or non-indexable route in sitemap: ${route}`);
}

const titles = new Map();
const descriptions = new Map();

for (const [route, file] of routeMap) {
  const absolute = resolve(root, file);
  if (!existsSync(absolute)) {
    errors.push(`Route ${route} has no file: ${file}`);
    continue;
  }

  const html = read(file);
  const title = stripTags(match(html, /<title>([\s\S]*?)<\/title>/i));
  const description = match(html, /<meta\s+name=["']description["']\s+content=["']([^"']+)["']/i);
  const canonical = match(html, /<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i);
  const h1Count = (html.match(/<h1(?:\s|>)/gi) ?? []).length;
  const robots = match(html, /<meta\s+name=["']robots["']\s+content=["']([^"']+)["']/i);

  if (!title || title.length > 65) errors.push(`${file}: invalid title length (${title.length})`);
  if (!description || description.length < 70 || description.length > 165) errors.push(`${file}: invalid meta description length (${description.length})`);
  if (h1Count !== 1) errors.push(`${file}: expected 1 H1, found ${h1Count}`);
  if (route !== '/privacy-policy' && robots.includes('noindex')) errors.push(`${file}: indexable page contains noindex`);
  if (route !== '/privacy-policy' && canonical !== `https://prmbcleaning.com${route}`) errors.push(`${file}: canonical mismatch (${canonical})`);
  if (!html.includes('tel:+13853149098')) errors.push(`${file}: canonical PRMB phone link is missing`);
  if (html.includes('(801) 793-6251')) errors.push(`${file}: legacy phone number must not be reused`);
  if (!html.includes('/assets/site-events.js')) errors.push(`${file}: Google Analytics loader is missing`);
  if (!html.includes('/assets/clarity.js')) errors.push(`${file}: Microsoft Clarity loader is missing`);
  const mailtoCount = (html.match(/href=["']mailto:/gi) ?? []).length;
  const emailOffCount = (html.match(/<!--email_off-->/g) ?? []).length;
  const emailOnCount = (html.match(/<!--\/email_off-->/g) ?? []).length;
  if (mailtoCount !== emailOffCount || mailtoCount !== emailOnCount) {
    errors.push(`${file}: each mailto link must be protected from Cloudflare email rewriting`);
  }
  for (const pattern of unsupportedClaimPatterns) {
    if (pattern.test(stripTags(html))) errors.push(`${file}: unsupported claim or unverified service matched ${pattern}`);
  }
  for (const pattern of unverifiedAreaPatterns) {
    if (pattern.test(stripTags(html))) errors.push(`${file}: unverified service-area city matched ${pattern}`);
  }

  if (route.startsWith('/locations/') && route !== '/locations/') {
    if (!html.includes('"FAQPage"')) errors.push(`${file}: city page must include FAQPage JSON-LD`);
    if (!html.includes('"provider":{"@id":"https://prmbcleaning.com/#business"}')) errors.push(`${file}: city page must reference the business as provider`);
    if (!html.includes('"areaServed":{"@type":"City"')) errors.push(`${file}: city page must declare areaServed`);
    if (!html.includes('"BreadcrumbList"')) errors.push(`${file}: city page must include a breadcrumb`);
    if (/streetAddress|PostalAddress/i.test(html)) errors.push(`${file}: service-area city pages must not publish an address`);
  }

  if (route.startsWith('/guides/') && route !== '/guides/') {
    for (const type of ['"Article"', '"FAQPage"', '"BreadcrumbList"']) {
      if (!html.includes(type)) errors.push(`${file}: guide must include ${type} JSON-LD`);
    }
    if (/(?:\$\s?\d+\s*(?:\/|per|an)\s*(?:hr|hour))/i.test(stripTags(html))) errors.push(`${file}: guides must not publish an hourly price`);
  }

  if (titles.has(title)) errors.push(`${file}: duplicate title also used by ${titles.get(title)}`);
  else titles.set(title, file);
  if (descriptions.has(description)) errors.push(`${file}: duplicate description also used by ${descriptions.get(description)}`);
  else descriptions.set(description, file);

  for (const script of html.matchAll(/<script\s+type=["']application\/ld\+json["']>([\s\S]*?)<\/script>/gi)) {
    try { JSON.parse(script[1]); }
    catch (error) { errors.push(`${file}: invalid JSON-LD (${error.message})`); }
  }

  for (const link of html.matchAll(/href=["']([^"']+)["']/gi)) {
    const href = link[1];
    if (/^(?:https?:|mailto:|tel:|sms:|data:)/i.test(href) || href.startsWith('#')) continue;
    const url = new URL(href, `https://prmbcleaning.com${route}`);
    if (url.hostname !== 'prmbcleaning.com') continue;
    const targetFile = targetFileForPath(url.pathname);
    if (!existsSync(resolve(root, targetFile))) errors.push(`${file}: broken internal link ${href} -> ${targetFile}`);
  }
}

const page404 = read('404.html');
if (!/name=["']robots["'][^>]+noindex/i.test(page404)) errors.push('404.html must be noindex');
if ((page404.match(/<h1(?:\s|>)/gi) ?? []).length !== 1) errors.push('404.html must contain exactly one H1');
if (!page404.includes('/assets/site-events.js')) errors.push('404.html: Google Analytics loader is missing');
if (!page404.includes('/assets/clarity.js')) errors.push('404.html: Microsoft Clarity loader is missing');

const analytics = read('assets/site-events.js');
for (const token of ['G-QRXZ5P920F', 'generate_lead', 'click_to_call', 'click_to_text', 'click_to_email', '436683906153713', "'autoConfig', false"]) {
  if (!analytics.includes(token)) errors.push(`assets/site-events.js missing ${token}`);
}

const clarity = read('assets/clarity.js');
if (!clarity.includes('yqjnlg0o72')) errors.push('assets/clarity.js: PRMB Clarity project ID is missing');
for (const localHost of ['localhost', '127.0.0.1', '[::1]']) {
  if (!clarity.includes(localHost)) errors.push(`assets/clarity.js: local Clarity exclusion is missing ${localHost}`);
}
for (const forbidden of ['identify', 'prmbcleaning@gmail.com', '+13853149098']) {
  if (clarity.includes(forbidden)) errors.push(`assets/clarity.js must not transmit customer or business identifiers (${forbidden})`);
}

const homepage = read('index.html');
if (!/<form[^>]+id=["']quoteForm["'][^>]+data-clarity-mask=["']true["']/i.test(homepage)) {
  errors.push('index.html: quote form must keep explicit Microsoft Clarity masking');
}
if (!homepage.includes('name="ahrefs-site-verification" content="0e450402dc5fe1bdb6f904eb763f70ae4217c5337024d45d0eb11ba100a2ae49"')) {
  errors.push('index.html: Ahrefs ownership verification tag is missing');
}

const robots = read('robots.txt');
for (const token of ['Sitemap: https://prmbcleaning.com/sitemap.xml', 'OAI-SearchBot', 'Claude-SearchBot', 'Googlebot']) {
  if (!robots.includes(token)) errors.push(`robots.txt missing ${token}`);
}

const redirects = read('_redirects');
for (const legacy of ['/privacy-policy.html', '/privacy-policy/', '/about/']) {
  if (!redirects.includes(legacy)) errors.push(`_redirects missing legacy route ${legacy}`);
}

const llms = read('llms.txt');
if (!llms.includes('+1-385-314-9098')) errors.push('llms.txt is missing the canonical PRMB phone number');
if (llms.includes('(801) 793-6251')) errors.push('llms.txt contains the legacy phone number');
for (const pattern of unsupportedClaimPatterns) {
  if (pattern.test(llms)) errors.push(`llms.txt: unsupported claim or unverified service matched ${pattern}`);
}
for (const pattern of unverifiedAreaPatterns) {
  if (pattern.test(llms)) errors.push(`llms.txt: unverified service-area city matched ${pattern}`);
}

const headers = read('_headers');
if ((headers.match(/^\/\*$/gm) ?? []).length !== 1) errors.push('_headers must contain exactly one global /* rule');
for (const header of ['Strict-Transport-Security', 'X-Frame-Options', 'Permissions-Policy', 'Cache-Control']) {
  if (!headers.includes(header)) errors.push(`_headers missing ${header}`);
}

if (warnings.length) console.warn(`Warnings:\n- ${warnings.join('\n- ')}`);
if (errors.length) {
  console.error(`SEO validation failed (${errors.length}):\n- ${errors.join('\n- ')}`);
  process.exit(1);
}

console.log(`SEO validation passed: ${indexableRoutes.length} indexable routes, ${sitemapUrls.length} sitemap URLs, ${titles.size} unique page titles.`);
