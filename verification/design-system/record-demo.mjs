#!/usr/bin/env node
// Human-paced demo recording for the 拾页 design-spec example.
// Pauses below are scripted reading intervals only; the product itself only waits for its
// explicitly labelled local simulated service stages (560ms each) and never delays input state.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, launchBrowser, startStaticServer, stopServer } from '../evaluation/browser.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const arg = name => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
const outArg = arg('--out');
if (args.includes('--help') || !outArg) {
  console.log('node verification/design-system/record-demo.mjs --out <new-evidence-directory>\nRecords normal-speed browser WebM walkthroughs with human reading pauses between states, plus timeline.json and key screenshots. Requires Playwright installed in verification/web. Does not edit product files or add product-side delays.');
  process.exit(args.includes('--help') ? 0 : 2);
}
const out = path.resolve(outArg);
if (fs.existsSync(out)) {
  console.error(`Evidence directory must be new: ${out}`);
  process.exit(2);
}
fs.mkdirSync(out, { recursive: true });

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const pw = loadPlaywright();
const browser = await launchBrowser(pw);
const { server, base } = await startStaticServer(here);
const timeline = { note: 'Real browser input, real CSS/timers; archive service, 560ms stages and 08 first-attempt failure are labelled local simulation. Pauses are recording-script reading intervals, not product delays. Library topic links navigate to scoped review queues. Browser-rendered video, not OS-level screen capture or performance measurement.', events: [] };

async function mark(page, label, start) {
  const state = await page.evaluate(() => ({
    selection: document.querySelector('#selection-count')?.textContent.trim() || '',
    preview: document.querySelector('#archive-preview')?.textContent.trim() || '',
    button: document.querySelector('#archive-button')?.innerText.replace(/\s+/g, ' ').trim() || '',
    busy: document.querySelector('#archive-button')?.getAttribute('aria-busy') || null,
    status: document.querySelector('#archive-status')?.textContent.trim() || '',
    summary: document.querySelector('#result-summary')?.textContent.trim() || '',
    warning: document.querySelector('#result-warning-detail')?.textContent.trim() || '',
    liveStatus: document.querySelector('#archive-live')?.textContent.trim() || '',
    scope: document.querySelector('#scope-label, #library-scope')?.textContent.trim() || '',
    rows: [...document.querySelectorAll('[data-doc-list] > li')].map(li => `${li.dataset.docId}:${li.dataset.status || 'idle'}:${li.dataset.attempts || 0}`).join(' ')
  }));
  timeline.events.push({ tMs: Date.now() - start, label, ...state });
}

async function newRecording(name, reduce = false) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 1,
    reducedMotion: reduce ? 'reduce' : 'no-preference',
    recordVideo: { dir: out, size: { width: 1280, height: 800 } }
  });
  const page = await context.newPage();
  return { context, page, name };
}

async function finish(recording, targetName) {
  const video = recording.page.video();
  await recording.context.close();
  const source = await video.path();
  const target = path.join(out, targetName);
  fs.copyFileSync(source, target);
  fs.rmSync(source, { force: true });
  return path.basename(target);
}

try {
  const start = Date.now();
  const review = await newRecording('review');
  await review.page.goto(`${base}/review.html`, { waitUntil: 'load' });
  await wait(800);
  await mark(review.page, 'initial', start);
  await review.page.locator('[data-doc-list] > li[data-doc-id="A07"] input[type="checkbox"]').check();
  await wait(500);
  await review.page.locator('[data-doc-list] > li[data-doc-id="08"] input[type="checkbox"]').check();
  await wait(700);
  await mark(review.page, 'two-selected-immediate', start);
  await review.page.locator('[data-primary-action]').click();
  await mark(review.page, 'archive-click-immediate', start);
  await review.page.waitForFunction(() => {
    const result = document.querySelector('[data-result]');
    const control = document.querySelector('[data-primary-action]');
    return result && !result.hidden && result.dataset.state === 'partial' && control && !control.hasAttribute('aria-busy');
  }, null, { timeout: 6000 });
  await mark(review.page, 'partial-emerged', start);
  await wait(3200);
  await review.page.screenshot({ path: path.join(out, 'partial-1280x800.png') });
  timeline.events.push({ tMs: Date.now() - start, label: 'human-reading-pause-before-retry', durationMs: 3200 });
  await review.page.locator('[data-primary-action]').click();
  await mark(review.page, 'retry-click-immediate', start);
  await review.page.waitForFunction(() => {
    const result = document.querySelector('[data-result]');
    const control = document.querySelector('[data-primary-action]');
    return result && !result.hidden && result.dataset.state === 'complete' && control && !control.hasAttribute('aria-busy');
  }, null, { timeout: 6000 });
  await mark(review.page, 'complete-emerged', start);
  await wait(2600);
  await review.page.screenshot({ path: path.join(out, 'complete-1280x800.png') });
  timeline.events.push({ tMs: Date.now() - start, label: 'human-reading-pause-after-complete', durationMs: 2600 });
  timeline.reviewVideo = await finish(review, 'review-partial-retry-complete.webm');

  const startBrowse = Date.now();
  const browse = await newRecording('browse');
  await browse.page.goto(`${base}/browse.html`, { waitUntil: 'load' });
  await wait(900);
  await mark(browse.page, 'browse-initial', startBrowse);
  await browse.page.screenshot({ path: path.join(out, 'browse-library-1280x800.png') });
  await browse.page.getByRole('link', { name: /去核对：差旅票据/ }).click();
  await wait(900);
  await mark(browse.page, 'topic-travel', startBrowse);
  await browse.page.screenshot({ path: path.join(out, 'topic-travel-1280x800.png') });
  await browse.page.goto(`${base}/browse.html`, { waitUntil: 'load' });
  await wait(400);
  await browse.page.getByRole('link', { name: /去核对：报销单据/ }).click();
  await wait(900);
  await mark(browse.page, 'topic-reimbursement', startBrowse);
  await browse.page.screenshot({ path: path.join(out, 'topic-reimbursement-1280x800.png') });
  timeline.browseVideo = await finish(browse, 'browse-topic-scope.webm');

  timeline.reducedMotionNote = 'Reduced motion is verified by automated checks and the reduced-warning-complete screenshot: animations=0 and progress line animation=none while stage text still updates.';
  fs.writeFileSync(path.join(out, 'timeline.json'), JSON.stringify(timeline, null, 2) + '\n');
  console.log(JSON.stringify({ ok: true, out, videos: [timeline.reviewVideo, timeline.browseVideo], events: timeline.events.length }, null, 2));
} finally {
  await browser.close();
  await stopServer(server);
}
