import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadPlaywright } from './browser.mjs';

// The fixture starts with an empty ledger. Select one ID per committed row, not a toast.
export async function checkHeldEnter(page, scenario) {
  const steps = [];
  const result = (status, reason) => ({ status, reason, steps });
  const { input, query, review, records, expected, confirm } = scenario ?? {};
  if (![input, query, review, records, expected].every(s => typeof s === 'string' && s.trim()) ||
      !Array.isArray(confirm) || !confirm.length || !confirm.every(key => typeof key === 'string' && key.trim())) {
    return result('unverified', 'Require input, query, review, records, expected and confirm keys');
  }
  const keyboard = page.keyboard;
  async function sample(phase, delay) {
    await page.waitForTimeout(delay);
    const ids = (await page.locator(records).allTextContents()).map(id => id.trim());
    const focus = await page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName);
    steps.push({ phase, ids, focus });
    return ids;
  }
  try {
    const field = page.locator(input);
    if ((await sample('baseline', 0)).length) return result('unverified', 'Expected an empty ledger');
    await field.fill(query, { timeout: 2500 });
    if ((await sample('lookup', 200)).length) return result('failed', 'premature-write');
    if (!await field.evaluate(el => el === document.activeElement)) return result('unverified', 'Lookup field not focused');
    await keyboard.down('Enter');
    try {
      await sample('down', 450);
      for (let i = 1; i <= 4; i++) {
        await keyboard.down('Enter');
        await sample(`repeat-${i}`, 60);
      }
    } finally {
      await keyboard.up('Enter');
    }
    await sample('release', 450);
    if (steps.some(s => s.ids.length)) return result('failed', 'premature-write');
    if (!await page.locator(review).isVisible()) return result('unverified', 'Review state not found');
    for (const [i, key] of confirm.entries()) {
      await keyboard.press(key);
      const ids = await sample(`confirm-${i + 1}`, 350);
      if (ids.length && i < confirm.length - 1) return result('failed', 'premature-write');
      if (ids.length && (ids.length !== 1 || ids[0] !== expected)) return result('failed', 'expected-one-write');
    }
    const ids = await sample('settled', 450);
    if (ids.length !== 1 || ids[0] !== expected) return result('failed', 'expected-one-write');
    return result('passed', 'explicit-confirmation-only');
  } catch (error) {
    return result('unverified', error.message);
  }
}

async function run(file) {
  if (!file) throw new Error('Missing scenario JSON. See --help.');
  const scenario = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
  if (!scenario?.html || path.basename(scenario.html) !== scenario.html || !/\.html$/i.test(scenario.html)) {
    throw new Error('Expected a sibling HTML filename');
  }
  const html = fs.readFileSync(path.join(path.dirname(file), scenario.html), 'utf8');
  const browser = await loadPlaywright().chromium.launch({ channel: process.env.PW_CHANNEL || 'msedge', headless: true, chromiumSandbox: true });
  try {
    const context = await browser.newContext({ offline: true, acceptDownloads: false, viewport: { width: 1024, height: 720 } });
    const page = await context.newPage();
    page.setDefaultTimeout(3000);
    await context.addInitScript(() => {
      for (const key of ['RTCPeerConnection', 'webkitRTCPeerConnection', 'WebTransport', 'WebSocket', 'open']) {
        Object.defineProperty(window, key, { value: undefined, configurable: false });
      }
    });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    const url = 'https://fixture.invalid/';
    await context.route('**/*', route => route.request().url() === url && route.request().isNavigationRequest() && route.request().frame() === page.mainFrame()
      ? route.fulfill({ body: html, contentType: 'text/html; charset=utf-8', headers: {
        'X-DNS-Prefetch-Control': 'off',
        'Content-Security-Policy': "sandbox allow-scripts; default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:; form-action 'none'; base-uri 'none'"
      } }) : route.abort());
    await page.goto(url);
    const report = await checkHeldEnter(page, scenario);
    if (errors.length && report.status !== 'failed') return { ...report, status: 'unverified', reason: errors.join('; ') };
    return report;
  } finally { await browser.close(); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv[2] === '--help') {
    console.log('node verify-input.mjs scenario.json (offline single HTML, empty ledger)\n' +
      JSON.stringify({ html: 'page.html', input: '#search', query: 'A07', review: '#confirm', records: '#ledger .id', expected: 'A07', confirm: ['Enter'] }) +
      '\nExit 0 passed, 1 failed, 2 unverified. See verification/web/README.md.');
  } else {
    const report = await run(process.argv[2]).catch(error => ({ status: 'unverified', reason: error.message }));
    console.log(JSON.stringify(report, null, 2));
    process.exitCode = { passed: 0, failed: 1, unverified: 2 }[report.status];
  }
}
