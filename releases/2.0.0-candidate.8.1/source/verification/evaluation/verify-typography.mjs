#!/usr/bin/env node
// Verifies rendered typography, brand proportions, and row hierarchy through Edge CDP.
// It reads actual platform fonts used for glyphs, not only CSS declarations, and never edits files.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, launchBrowser, startStaticServer, stopServer } from './browser.mjs';
import { validateSchema } from '../../tools/design-spec.mjs';

const SERIF_OR_LEGACY = /(?:Noto\s*Serif|Source\s*Han\s*Serif|SimSun|NSimSun|Song|FangSong|KaiTi|STSong|STFangsong|STKaiti|Palatino|Iowan|Times\s*New\s*Roman|Georgia)/i;

const ROLE_SELECTORS = {
  title: 'h1',
  wordmark: '.brand__name',
  mark: '.brand__mark',
  navCurrent: '.site-nav [aria-current="page"]',
  navOther: '.site-nav a:not([aria-current="page"])',
  itemName: '[data-doc-list] > li .doc-row__name',
  itemMeta: '[data-doc-list] > li .doc-row__note',
  itemId: '[data-doc-list] > li .doc-row__id',
  primaryAction: '[data-primary-action]',
  dockCount: '#selection-count, .action-dock__count',
  search: '.input',
  addAction: '#open-add'
};

function hasCjk(text) {
  return /[\u3400-\u9fff]/.test(text || '');
}

async function inspectSelector(client, page, rootNodeId, selector) {
  const { nodeId } = await client.send('DOM.querySelector', { nodeId: rootNodeId, selector });
  if (!nodeId) return null;
  return page.locator(selector).first().evaluate((node, selectorArg) => {
    const cs = getComputedStyle(node);
    const rect = node.getBoundingClientRect();
    return {
      selector: selectorArg,
      text: (node.innerText || node.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80),
      tag: node.tagName.toLowerCase(),
      rect: { x: +rect.x.toFixed(1), y: +rect.y.toFixed(1), width: +rect.width.toFixed(1), height: +rect.height.toFixed(1), bottom: +rect.bottom.toFixed(1), left: +rect.left.toFixed(1) },
      computed: {
        fontFamily: cs.fontFamily, fontSize: cs.fontSize, fontWeight: cs.fontWeight, fontStyle: cs.fontStyle,
        lineHeight: cs.lineHeight, letterSpacing: cs.letterSpacing, color: cs.color,
        fontVariantNumeric: cs.fontVariantNumeric, fontSynthesis: cs.fontSynthesis
      }
    };
  }, selector).then(async info => {
    let fonts = [];
    try {
      ({ fonts } = await client.send('CSS.getPlatformFontsForNode', { nodeId }));
    } catch (error) {
      info.fontError = error.message;
    }
    info.platformFonts = fonts.map(font => ({
      familyName: font.familyName,
      postScriptName: font.postScriptName,
      glyphCount: font.glyphCount,
      isCustomFont: font.isCustomFont
    }));
    return info;
  });
}

function px(value) {
  return Number.parseFloat(value) || 0;
}

// Call again after a task-specific interaction. Only mounted rows are observable.
export async function inspectComparison(page, contract, baseline) {
  return page.evaluate(({ columns, distinguishBy, minClearance = 0, previous, priorText }) => {
    const issues = [];
    const headers = document.querySelectorAll('[data-compare-head]');
    const rows = document.querySelectorAll('[data-compare-row]');
    if (headers.length !== 1 || !rows.length) issues.push('expected one header and populated comparison rows');
    const anchors = [];
    const gaps = [];
    const textAnchors = {};
    const sets = new Map();
    for (const [index, row] of [...headers, ...rows].entries()) {
      const cells = [...row.querySelectorAll('[data-column]')];
      const group = row.dataset.compareSet;
      if (index && group) {
        if (!sets.has(group)) sets.set(group, []);
        const values = distinguishBy.map(field => {
          const cell = cells.find(c => c.dataset.column === field);
          if (!cell) return '';
          // innerText includes transparent descendants, even when they carry the only difference.
          const walker = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
          let text = '';
          while (walker.nextNode()) {
            const node = walker.currentNode;
            if (node.parentElement.checkVisibility({ opacityProperty: true, visibilityProperty: true })) text += node.data;
          }
          return text.trim().replace(/\s+/g, ' ');
        });
        sets.get(group).push({ index, key: JSON.stringify(values) });
      }
      if (cells.length !== columns.length) issues.push(`row ${index}: unexpected column count`);
      const bounds = row.getBoundingClientRect();
      const scale = bounds.width / row.offsetWidth || 1;
      const style = getComputedStyle(row);
      const ring = row.matches(':focus-visible') && style.outlineStyle !== 'none';
      const offset = ring ? parseFloat(style.outlineOffset) * scale : 0;
      const outside = ring ? Math.max(0, offset + parseFloat(style.outlineWidth) * scale) : 0;
      let left = 0, right = innerWidth, top = 0, bottom = innerHeight;
      for (let parent = row.parentElement; parent; parent = parent.parentElement) {
        const css = getComputedStyle(parent);
        const rect = parent.getBoundingClientRect();
        if (css.overflowX !== 'visible') {
          left = Math.max(left, rect.left + parent.clientLeft * scale);
          right = Math.min(right, rect.left + (parent.clientLeft + parent.clientWidth) * scale);
        }
        if (css.overflowY !== 'visible') {
          top = Math.max(top, rect.top + parent.clientTop * scale);
          bottom = Math.min(bottom, rect.top + (parent.clientTop + parent.clientHeight) * scale);
        }
      }
      if (ring && (bounds.left - outside < left - 1 || bounds.right + outside > right + 1 ||
          bounds.top - outside < top - 1 || bounds.bottom + outside > bottom + 1)) issues.push(`row ${index}: clipped focus`);
      left = Math.max(left, bounds.left, bounds.left - offset);
      right = Math.min(right, bounds.right, bounds.right + offset);
      for (const marker of row.querySelectorAll('[data-compare-marker]')) {
        if (!marker.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
        const mark = marker.getBoundingClientRect();
        if (mark.left < bounds.left + bounds.width / 2) left = Math.max(left, mark.right);
        else right = Math.min(right, mark.left);
      }
      let end = bounds.left;
      columns.forEach((field, i) => {
        const cell = cells[i];
        const at = `row ${index} ${field}`;
        if (cell?.dataset.column !== field) return issues.push(`${at}: missing or reordered`);
        const box = cell.getBoundingClientRect();
        if (!cell.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || !box.width || !box.height ||
            cell.scrollWidth > cell.clientWidth + 1 || cell.scrollHeight > cell.clientHeight + 1 ||
            box.left < end - 1 || box.right > bounds.right + 1 || box.top < bounds.top - 1 || box.bottom > bounds.bottom + 1) issues.push(`${at}: hidden, clipped or overlapping`);
        if ((!index || distinguishBy.includes(field)) && !cell.innerText.trim()) issues.push(`${at}: empty`);
        const range = document.createRange();
        range.selectNodeContents(cell);
        const ink = range.getBoundingClientRect();
        const content = ink.width ? ink : box;
        const key = JSON.stringify([row.dataset.row ?? index, field]);
        const { textAlign, direction } = getComputedStyle(cell);
        const trailing = textAlign === 'right' || textAlign === (direction === 'rtl' ? 'start' : 'end');
        const anchor = textAlign === 'center' ? (content.left + content.right) / 2 : trailing ? content.right : content.left;
        textAnchors[key] = anchor;
        if (priorText && Math.abs(priorText[key] - anchor) > 1) issues.push(`${at}: text moved between states`);
        if (ring && (content.top < bounds.top - offset || content.bottom > bounds.bottom + offset)) issues.push(`${at}: focus overlaps content`);
        if (i === 0 || i === columns.length - 1) {
          const gap = (i === 0 ? content.left - left : right - content.right) / scale;
          gaps.push(gap);
          if (gap <= 0 || gap + 0.05 < minClearance) issues.push(`${at}: ${i === 0 ? 'start' : 'end'} clearance`);
        }
        if (!index) {
          anchors.push(box.left);
          if (previous && Math.abs(previous[i] - box.left) > 1) issues.push(`column ${field}: moved between states`);
        }
        else if (Math.abs(box.left - anchors[i]) > 1) issues.push(`${at}: header alignment`);
        end = box.right;
      });
    }
    for (const [group, records] of sets) {
      if (records.length < 2) issues.push(`${group}: incomplete comparison set`);
      const first = new Map();
      for (const { index, key } of records) {
        if (first.has(key)) issues.push(`rows ${first.get(key)}/${index}: indistinguishable in ${group}`);
        else first.set(key, index);
      }
    }
    return { mounted: rows.length, anchors, textAnchors, gaps, issues };
  }, { ...contract, previous: baseline?.anchors, priorText: baseline?.textAnchors });
}

export async function verifyTypography({ root, page: pageName = 'review.html', out } = {}) {
  if (!root || !out) throw new Error('verifyTypography requires root and out');
  const rootDir = path.resolve(root);
  const outDir = path.resolve(out);
  if (!fs.existsSync(rootDir) || !fs.statSync(rootDir).isDirectory()) throw new Error(`Missing root directory: ${rootDir}`);
  if (fs.existsSync(outDir)) throw new Error(`Evidence directory must be new: ${outDir}`);
  fs.mkdirSync(outDir, { recursive: true });
  const entry = path.join(rootDir, pageName);
  if (!fs.existsSync(entry)) throw new Error(`Missing entry page: ${entry}`);
  const specPath = path.join(rootDir, 'design-spec.json');
  const spec = fs.existsSync(specPath) ? JSON.parse(fs.readFileSync(specPath, 'utf8')) : null;
  const contract = spec?.schemaVersion === 2 && spec.components?.comparison;
  if (contract) {
    const errors = validateSchema(spec);
    if (errors.length) throw new Error(errors.join('; '));
  }
  const compare = contract && contract.page === pageName.replaceAll('\\', '/');

  const pw = loadPlaywright();
  const browser = await launchBrowser(pw);
  const { server, base } = await startStaticServer(rootDir);
  const report = {
    verifier: 'verify-typography',
    page: pageName,
    root: rootDir,
    checkedAt: new Date().toISOString(),
    method: 'Edge CDP DOM.querySelector + CSS.getPlatformFontsForNode plus live computed styles and bounding rects',
    ok: false,
    checks: [],
    errors: [],
    pageErrors: [],
    consoleErrors: [],
    externalRequests: [],
    items: {},
    screenshots: [],
    manualReview: {
      notAutomatedByThisVerifier: [
        'first-glance focal object and next action',
        'typographic color, rhythm and overall visual quality',
        'brand feel, originality and fit',
        'real-user reading and satisfaction',
        'normal-speed motion feel and physical performance'
      ],
      note: 'These checks catch common rendered-font, scale, weight, logo-dominance and row-stacking failures. They do not score taste, hierarchy by eye or user understanding.'
    }
  };
  const record = (id, ok, detail) => {
    report.checks.push({ id, ok, detail });
    if (!ok) report.errors.push(`${id}: ${detail}`);
  };

  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    page.on('pageerror', error => report.pageErrors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') report.consoleErrors.push(message.text()); });
    page.on('request', request => {
      const url = request.url();
      if (!url.startsWith(base + '/') && !url.startsWith('data:') && !url.startsWith('blob:') && !url.startsWith('about:')) report.externalRequests.push(url);
    });
    await page.goto(`${base}/${pageName.replaceAll('\\', '/')}`, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(200);

    const client = await context.newCDPSession(page);
    await client.send('DOM.enable');
    await client.send('CSS.enable');
    const { root: doc } = await client.send('DOM.getDocument', { depth: -1 });
    for (const [role, selector] of Object.entries(ROLE_SELECTORS)) {
      const info = await inspectSelector(client, page, doc.nodeId, selector);
      if (info) report.items[role] = info;
    }
    // Keep the full selector menu in the report for reuse when a role is absent on a page.
    report.selectorMenu = ROLE_SELECTORS;

    // A. Actual glyph fonts for every inspected text role containing CJK.
    const fontIssues = [];
    for (const [role, item] of Object.entries(report.items)) {
      if (!hasCjk(item.text)) continue;
      if (!item.platformFonts?.length) {
        fontIssues.push(`${role}: no rendered platform fonts recorded`);
        continue;
      }
      const bad = item.platformFonts.filter(font => SERIF_OR_LEGACY.test(font.familyName));
      if (bad.length) fontIssues.push(`${role}: serif/legacy fallback ${bad.map(font => font.familyName).join(', ')}`);
    }
    record('actual-cjk-fonts', fontIssues.length === 0, fontIssues.length ? fontIssues.join('; ') : Object.entries(report.items).filter(([, item]) => hasCjk(item.text)).map(([role, item]) => `${role}=${[...new Set(item.platformFonts.map(font => font.familyName))].join('/')}`).join('; '));

    const title = report.items.title;
    const wordmark = report.items.wordmark;
    const mark = report.items.mark;
    const itemName = report.items.itemName;
    const itemMeta = report.items.itemMeta;

    // B. Real size and weight tiers; prevents every role collapsing to one size/weight.
    const sizeIssues = [];
    const sizes = {};
    if (!title || !wordmark || !itemName || !itemMeta) {
      sizeIssues.push('missing title, wordmark, item-name or item-meta role');
    } else {
      for (const [role, item] of Object.entries({ title, wordmark, itemName, itemMeta })) sizes[role] = px(item.computed.fontSize);
      if (sizes.title < sizes.wordmark * 1.35) sizeIssues.push(`title ${sizes.title}px must be >= 1.35x wordmark ${sizes.wordmark}px`);
      if (sizes.title < sizes.itemName * 1.5) sizeIssues.push(`title ${sizes.title}px must be >= 1.5x item ${sizes.itemName}px`);
      if (!compare && sizes.itemName < sizes.itemMeta * 1.15) sizeIssues.push(`item ${sizes.itemName}px must be >= 1.15x meta ${sizes.itemMeta}px`);
      const distinctSizes = new Set(Object.values(sizes).map(n => Math.round(n * 10) / 10));
      if (distinctSizes.size < 3) sizeIssues.push(`only ${distinctSizes.size} distinct sizes across title/wordmark/item/meta`);
    }
    record('type-scale', sizeIssues.length === 0, sizeIssues.length ? sizeIssues.join('; ') : `title=${sizes.title}px, wordmark=${sizes.wordmark}px, item=${sizes.itemName}px, meta=${sizes.itemMeta}px`);

    const weightItems = ['title', 'wordmark', 'itemName', 'itemMeta', 'navCurrent', 'primaryAction'].map(key => report.items[key]).filter(Boolean);
    const weights = weightItems.map(item => Number(item.computed.fontWeight));
    const weightSet = [...new Set(weights)].sort((a, b) => a - b);
    const weightIssues = [];
    if (weightSet.length < 2) weightIssues.push(`only one computed weight across key roles (${weightSet.join(', ')})`);
    // A comparison key may itself be bold. Compare against the quieter of the two row roles.
    const secondaryWeight = compare && itemName && itemMeta
      ? Math.min(Number(itemName.computed.fontWeight), Number(itemMeta.computed.fontWeight))
      : Number(itemMeta?.computed.fontWeight);
    if (title && Number(title.computed.fontWeight) <= secondaryWeight) weightIssues.push(`title weight ${title.computed.fontWeight} is not stronger than ${compare ? 'secondary text' : 'meta'} ${secondaryWeight}`);
    record('weight-tiers', weightIssues.length === 0, weightIssues.length ? weightIssues.join('; ') : `computed weights=${weightSet.join('/')}; actual fonts=${weightItems.map(item => `${item.computed.fontWeight}:${item.platformFonts.map(font => font.postScriptName || font.familyName).join('+') || 'none'}`).join(' | ')}`);

    // C. Brand mark / wordmark / page title optical relationship.
    const brandIssues = [];
    let brandDetail = '';
    if (!title || !wordmark || !mark) {
      brandIssues.push('missing title, wordmark or mark box');
    } else {
      const markHeight = mark.rect.height;
      const wordSize = sizes.wordmark || px(wordmark.computed.fontSize);
      const titleSize = sizes.title || px(title.computed.fontSize);
      brandDetail = `mark=${markHeight}px, wordmark=${wordSize}px, title=${titleSize}px; mark/wordmark=${(markHeight / wordSize).toFixed(2)}, mark/title=${(markHeight / titleSize).toFixed(2)}, title/wordmark=${(titleSize / wordSize).toFixed(2)}`;
      if (markHeight < wordSize * 1.2) brandIssues.push(`mark ${markHeight}px is smaller than 1.2x wordmark ${wordSize}px`);
      if (markHeight > wordSize * 1.9) brandIssues.push(`mark ${markHeight}px exceeds 1.9x wordmark ${wordSize}px`);
      if (markHeight > titleSize * 1.15) brandIssues.push(`mark ${markHeight}px overshadows page title ${titleSize}px`);
      if (wordSize > titleSize * 0.8) brandIssues.push(`wordmark ${wordSize}px is too close to page title ${titleSize}px`);
    }
    record('brand-ratio', brandIssues.length === 0, brandIssues.length ? brandIssues.join('; ') : brandDetail);

    // D. A reading list and a comparison table have different geometry.
    if (compare) {
      report.comparison = await inspectComparison(page, contract);
      record('comparison-columns', !report.comparison.issues.length, report.comparison.issues.join('; ') || `${report.comparison.mounted} mounted rows`);
    } else {
      const stackIssues = [];
      let stackDetail = '';
      if (!itemName || !itemMeta) {
        stackIssues.push('missing first-row name/meta geometry');
      } else {
        const name = itemName.rect;
        const meta = itemMeta.rect;
        stackDetail = `name=[${name.left},${name.y},${name.width}x${name.height}], meta=[${meta.left},${meta.y},${meta.width}x${meta.height}]`;
        if (meta.y < name.bottom - 1.5) stackIssues.push(`metadata top ${meta.y} overlaps inline with name bottom ${name.bottom}`);
        if (Math.abs(meta.left - name.left) > 2) stackIssues.push(`metadata left ${meta.left} is not aligned with name left ${name.left}`);
      }
      record('row-stack', stackIssues.length === 0, stackIssues.length ? stackIssues.join('; ') : stackDetail);
    }

    record('page-errors', report.pageErrors.length === 0, report.pageErrors.join('; ') || 'none');
    record('console-errors', report.consoleErrors.length === 0, report.consoleErrors.join('; ') || 'none');
    record('external-requests', report.externalRequests.length === 0, report.externalRequests.join('; ') || 'none');

    const defaultFile = path.join(outDir, 'default-1280x800.png');
    await page.screenshot({ path: defaultFile, fullPage: false });
    report.screenshots.push(path.basename(defaultFile));
    await page.screenshot({ path: path.join(outDir, 'crop-brand-1x.png'), clip: { x: 0, y: 0, width: 520, height: 84 } });
    report.screenshots.push('crop-brand-1x.png');
    await page.screenshot({ path: path.join(outDir, 'crop-title-controls-1x.png'), clip: { x: 0, y: 56, width: 1280, height: 120 } });
    report.screenshots.push('crop-title-controls-1x.png');
    const listBox = await page.locator('[data-doc-list]').boundingBox();
    if (listBox) {
      await page.screenshot({ path: path.join(outDir, 'crop-list-1x.png'), clip: { x: Math.max(0, listBox.x), y: Math.max(0, listBox.y), width: Math.min(listBox.width, 1280), height: Math.min(listBox.height, 300) } });
      report.screenshots.push('crop-list-1x.png');
    }
    await client.detach();
    await context.close();
    report.ok = report.errors.length === 0;
  } finally {
    await browser.close();
    await stopServer(server);
  }

  fs.writeFileSync(path.join(outDir, 'typography-report.json'), JSON.stringify(report, null, 2) + '\n');
  return report;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const arg = name => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
  const options = { root: arg('--root'), page: arg('--page') || 'review.html', out: arg('--out') };
  if (args.includes('--help') || !options.root || !options.out) {
    console.log('node verification/evaluation/verify-typography.mjs --root <dir> --page <page.html> --out <new-dir>\nLaunches Edge, uses CDP CSS.getPlatformFontsForNode plus computed styles/rects to verify actual CJK fonts, type scale/weights, brand mark/wordmark/title proportions and stacked row metadata. Writes report.json and original-scale crops. Never edits sources.');
    process.exit(args.includes('--help') ? 0 : 2);
  }
  const report = await verifyTypography(options);
  console.log(JSON.stringify({ ok: report.ok, page: report.page, checks: report.checks.length, errors: report.errors, report: path.join(path.resolve(options.out), 'typography-report.json') }, null, 2));
  process.exitCode = report.ok ? 0 : 1;
}
