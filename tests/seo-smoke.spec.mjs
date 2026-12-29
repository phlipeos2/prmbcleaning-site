import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { expect, test } from '@playwright/test';

const routes = [
  '/',
  '/services/',
  '/services/house-cleaning-utah',
  '/services/commercial-cleaning',
  '/services/deep-cleaning-utah',
  '/services/move-in-move-out-cleaning-utah',
  '/services/post-construction-cleaning',
  '/services/airbnb-vacation-rental-cleaning',
  '/services/apartment-turnover-cleaning',
  '/service-areas',
  '/pricing',
  '/locations/',
  '/locations/salt-lake-city-ut',
  '/locations/sandy-ut',
  '/locations/draper-ut',
  '/locations/south-jordan-ut',
  '/locations/west-jordan-ut',
  '/locations/murray-ut',
  '/locations/lehi-ut',
  '/locations/american-fork-ut',
  '/locations/bountiful-ut',
  '/locations/park-city-ut',
  '/locations/taylorsville-ut',
  '/locations/cottonwood-heights-ut',
  '/locations/holladay-ut',
  '/locations/herriman-ut',
  '/guides/',
  '/guides/house-cleaning-cost-salt-lake-city',
  '/guides/move-out-cleaning-checklist-utah',
  '/guides/airbnb-turnover-checklist-park-city'
];

for (const route of routes) {
  test(`${route} keeps its SEO and conversion essentials`, async ({ page }) => {
    const pageErrors = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));

    const response = await page.goto(route, { waitUntil: 'domcontentloaded' });
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `https://prmbcleaning.com${route}`
    );
    await expect(page.locator('a[href="tel:+13853149098"]').first()).toBeAttached();
    await expect(page.locator('script[src="/assets/clarity.js"]')).toBeAttached();
    expect(await page.locator('body').innerText()).not.toContain('(801) 793-6251');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    expect(pageErrors).toEqual([]);
  });
}

test('unknown URLs return a real noindex 404', async ({ page }) => {
  const response = await page.goto('/playwright-seo-missing-page', { waitUntil: 'domcontentloaded' });
  expect(response?.status()).toBe(404);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/i);
  await expect(page.locator('a[href="tel:+13853149098"]').first()).toBeAttached();
  await expect(page.locator('script[src="/assets/clarity.js"]')).toBeAttached();
});

test('quote form keeps explicit session-recording masking', async ({ page }) => {
  const response = await page.goto('/', { waitUntil: 'domcontentloaded' });
  expect(response?.status()).toBe(200);
  await expect(page.locator('#quoteForm')).toHaveAttribute('data-clarity-mask', 'true');
});

test('local QA traffic does not initialize the production Clarity project', async ({ page }) => {
  const clarityRequests = [];
  page.on('request', (request) => {
    if (/clarity\.(?:ms|microsoft)/i.test(request.url())) clarityRequests.push(request.url());
  });

  const response = await page.goto('/', { waitUntil: 'networkidle' });
  expect(response?.status()).toBe(200);
  expect(await page.evaluate(() => typeof window.clarity)).toBe('undefined');
  expect(clarityRequests).toEqual([]);
});


test('contact analytics excludes SMS message content from link_url', () => {
  const callbacks = {};
  const sandbox = {
    window: {},
    document: {
      createElement() { return {}; },
      head: { appendChild() {} },
      addEventListener(name, callback) { callbacks[name] = callback; }
    }
  };
  const source = readFileSync(new URL('../assets/site-events.js', import.meta.url), 'utf8');
  runInNewContext(source, sandbox, { timeout: 1000 });
  callbacks.DOMContentLoaded();
  const href = 'sms:+13853149098?&body=PRIVATE_MESSAGE_MARKER';
  callbacks.click({ target: { closest() { return { getAttribute() { return href; } }; } } });
  const event = sandbox.window.dataLayer.find((entry) => entry[0] === 'event' && entry[1] === 'click_to_text');
  expect(event).toBeDefined();
  expect(event[2].link_url).toBe('sms:+13853149098');
});

const runSiteEvents = (hostname) => {
  const callbacks = {};
  const appended = [];
  const sandbox = {
    window: { location: { hostname } },
    document: {
      createElement() { return {}; },
      head: { appendChild(node) { appended.push(node.src); } },
      addEventListener(name, callback) { callbacks[name] = callback; }
    }
  };
  const source = readFileSync(new URL('../assets/site-events.js', import.meta.url), 'utf8');
  runInNewContext(source, sandbox, { timeout: 1000 });
  callbacks.DOMContentLoaded();
  return { window: sandbox.window, callbacks, appended };
};

test('Meta Pixel stays off outside the live domain', () => {
  for (const host of ['localhost', '127.0.0.1', 'preview.prmbcleaning-site.pages.dev']) {
    const { window, appended } = runSiteEvents(host);
    expect(window.fbq).toBeUndefined();
    expect(appended.some((src) => src.includes('facebook'))).toBe(false);
    expect(() => window.prmbTrackLead('web_form', 'House Cleaning')).not.toThrow();
  }
});

test('Meta Pixel sends page view, lead and contact without customer data', () => {
  const { window, callbacks, appended } = runSiteEvents('prmbcleaning.com');
  expect(appended).toContain('https://connect.facebook.net/en_US/fbevents.js');
  window.prmbTrackLead('web_form', 'House Cleaning');
  const href = 'sms:+13853149098?&body=PRIVATE_MESSAGE_MARKER';
  callbacks.click({ target: { closest() { return { getAttribute() { return href; } }; } } });
  const calls = window.fbq.queue.map((entry) => JSON.parse(JSON.stringify([...entry])));
  expect(calls).toEqual([
    ['set', 'autoConfig', false, '436683906153713'],
    ['init', '436683906153713'],
    ['track', 'PageView'],
    ['track', 'Lead', { content_name: 'web_form', content_category: 'House Cleaning' }],
    ['track', 'Contact', { content_name: 'text' }]
  ]);
});
