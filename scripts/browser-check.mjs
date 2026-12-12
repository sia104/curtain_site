#!/usr/bin/env node
// Browser regression check for the Content-Security-Policy and other security headers.
//
// Visits every route at phone and desktop widths and exercises the flows the CSP must allow (photo previews
// via blob: URLs, configuration downloads, fonts, SVG). Fails on any CSP violation, console error, page error,
// horizontal overflow or cross-origin request. Submits only the built-in demo form, which sends nothing.
//
// Playwright is not a project dependency. To run:
//   npm i --no-save playwright@1.49.1 && npx playwright install chromium
//   node scripts/browser-check.mjs http://127.0.0.1:8787
// Optional: RESOLVE="thecurtainstudio.co.uk 104.21.48.54" pins a hostname (useful while DNS caches are stale).
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const pwPath = require.resolve('playwright', { paths: [process.env.PLAYWRIGHT_DIR ?? process.cwd(), process.cwd()] });
const { chromium } = require(pwPath);

const BASE = (process.argv[2] ?? 'http://127.0.0.1:8787').replace(/\/$/, '');
const origin = new URL(BASE).origin;
const routes = ['/', '/collections', '/studio', '/studio?step=fabric', '/studio?step=mount', '/studio?step=lining',
  '/studio?step=finishing', '/studio?step=review', '/fabrics', '/measuring', '/how-it-works', '/submit', '/about', '/missing'];

// 1×1 PNG for the photo preview flow.
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');

const results = [];
const check = (name, pass, detail = '') => results.push({ name, pass, detail });

const args = process.env.RESOLVE ? [`--host-resolver-rules=MAP ${process.env.RESOLVE}`] : [];
const browser = await chromium.launch({ args });

async function newPage(viewport) {
  const context = await browser.newContext({ viewport, acceptDownloads: true });
  await context.addInitScript(() => {
    window.__cspViolations = [];
    document.addEventListener('securitypolicyviolation', (e) =>
      window.__cspViolations.push(`${e.violatedDirective} blocked ${e.blockedURI || '(inline)'}`));
  });
  const page = await context.newPage();
  const errors = [];
  const foreign = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // Chrome ignores COOP on plain-http, non-localhost origins (e.g. a LAN test server) and logs it as an error.
  // That cannot happen over HTTPS, so it is not counted.
  const untrustedOriginNotice = /header has been ignored, because the URL's origin was untrustworthy/;
  page.on('console', (m) => m.type() === 'error' && !untrustedOriginNotice.test(m.text()) && errors.push(m.text()));
  page.on('request', (r) => {
    const u = r.url();
    if (!u.startsWith(origin) && !u.startsWith('blob:') && !u.startsWith('data:')) foreign.push(u);
  });
  return { context, page, errors, foreign };
}
const violations = (page) => page.evaluate(() => window.__cspViolations);

for (const viewport of [{ width: 375, height: 800 }, { width: 1440, height: 900 }]) {
  const { context, page, errors, foreign } = await newPage(viewport);
  const csp = [];
  const overflow = [];
  for (const r of routes) {
    const res = await page.goto(BASE + r, { waitUntil: 'networkidle' });
    if (r === '/') check(`CSP header present @${viewport.width}`, Boolean(res?.headers()['content-security-policy']));
    await page.evaluate(() => document.fonts.ready);
    csp.push(...(await violations(page)).map((v) => `${r}: ${v}`));
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    if (width > viewport.width) overflow.push(`${r}:${width}`);
  }
  const fontsLoaded = await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').length);
  check(`fonts load under CSP @${viewport.width}`, fontsLoaded >= 2, `${fontsLoaded} faces loaded`);
  check(`no CSP violations on any route @${viewport.width}`, csp.length === 0, csp.slice(0, 5).join(' | '));
  check(`no console or page errors @${viewport.width}`, errors.length === 0, errors.slice(0, 3).join(' | '));
  check(`no horizontal overflow @${viewport.width}`, overflow.length === 0, overflow.join(' '));
  check(`no cross-origin requests @${viewport.width}`, foreign.length === 0, foreign.slice(0, 3).join(' '));
  await context.close();
}

// Flows that depend on blob: URLs and downloads.
{
  const { context, page, errors } = await newPage({ width: 1280, height: 900 });
  await page.goto(BASE + '/studio?step=review', { waitUntil: 'networkidle' });
  const [studioDownload] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: /Download configuration/ }).first().click(),
  ]);
  const path = await studioDownload.path();
  const json = JSON.parse(await (await import('node:fs/promises')).readFile(path, 'utf8'));
  check('studio configuration download works', typeof json === 'object' && json !== null);

  await page.goto(BASE + '/submit', { waitUntil: 'networkidle' });
  await page.setInputFiles('#photo-input', { name: 'window.png', mimeType: 'image/png', buffer: PNG });
  const img = page.locator('img[src^="blob:"]').first();
  await img.waitFor();
  const loaded = await img.evaluate((el) => el.complete && el.naturalWidth > 0);
  check('photo preview (blob: image) renders', loaded);

  const requests = [];
  page.on('request', (r) => !r.url().includes('/fonts/') && !r.url().startsWith('blob:') && requests.push(r.url()));
  await page.getByLabel('I’d like help measuring').check();
  await page.getByRole('textbox', { name: /^Name/ }).fill('Sam Example');
  await page.getByRole('textbox', { name: /^Email/ }).fill('sam@example.com');
  await page.getByLabel(/I understand this is a demonstration/).check();
  await page.getByRole('button', { name: /Submit design/ }).click();
  await page.getByText('Nothing has been sent').first().waitFor();
  check('demo submit shows confirmation and sends nothing', requests.length === 0, requests.join(' '));

  const [submitDownload] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: /Download configuration/ }).click(),
  ]);
  check('confirmation download works', Boolean(await submitDownload.path()));
  const csp = await violations(page);
  check('no CSP violations during flows', csp.length === 0, csp.join(' | '));
  check('no console or page errors during flows', errors.length === 0, errors.slice(0, 3).join(' | '));
  await context.close();
}

// Framing must be refused (frame-ancestors 'none' / X-Frame-Options: DENY).
{
  const { context, page } = await newPage({ width: 800, height: 600 });
  await page.goto(BASE + '/robots.txt');
  await page.setContent(`<iframe id="f" src="${BASE}/" width="400" height="300"></iframe>`);
  await page.waitForTimeout(1500);
  const frame = page.frames().find((f) => f !== page.mainFrame());
  const framedTitle = frame ? await frame.title().catch(() => '') : '';
  check('site refuses to be framed', !framedTitle.includes('Curtain'), framedTitle ? `framed title: ${framedTitle}` : '');
  await context.close();
}

await browser.close();
for (const r of results) console.log(`${r.pass ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? `  (${r.detail})` : ''}`);
const failed = results.filter((r) => !r.pass).length;
console.log(`\n${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
