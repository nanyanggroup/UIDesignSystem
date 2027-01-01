#!/usr/bin/env node
// Machine-assertable checks for a product delivery page or an exploration set.
// It never scores visual quality or user understanding; see manualReview in the report.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isPrototypeControl } from './checks.mjs';
import { loadPlaywright, launchBrowser, startStaticServer, stopServer, visibleControls, measureRecordLayout } from './browser.mjs';

async function visibleDialog(page) {
  return page.evaluate(() => {
    const nodes = [...document.querySelectorAll('dialog[open], [role="dialog"]')];
    return nodes.some(node => {
      const rect = node.getBoundingClientRect();
      const style = getComputedStyle(node);
      return rect.width > 0 && rect.height > 0 && style.display !== 'none' && style.visibility !== 'hidden';
    });
  });
}

export async function verifyProduct({ root, page: pageName = 'index.html', out, mode = 'product', channel } = {}) {
  if (!root || !out || !['product', 'exploration'].includes(mode)) throw new Error('verifyProduct requires root, out and mode product|exploration');
  const rootDir = path.resolve(root);
  if (!fs.existsSync(rootDir) || !fs.statSync(rootDir).isDirectory()) throw new Error(`Missing root directory: ${rootDir}`);
  if (fs.existsSync(path.resolve(out))) throw new Error(`Evidence directory must be new: ${path.resolve(out)}`);
  const outDir = path.resolve(out);
  fs.mkdirSync(outDir, { recursive: true });

  const pw = loadPlaywright();
  const browser = await launchBrowser(pw, channel);
  const { server, base } = await startStaticServer(rootDir);
  const report = {
    verifier: 'verify-product',
    mode,
    page: mode === 'product' ? pageName : null,
    root: rootDir,
    checkedAt: new Date().toISOString(),
    ok: false,
    checks: [],
    errors: [],
    pageErrors: [],
    consoleErrors: [],
    externalRequests: [],
    screenshots: [],
    prototypeControls: [],
    manualReview: {
      notAutomatedByThisVerifier: [
        'task clarity and information hierarchy',
        'typography, density and brand fit',
        'originality and design expression',
        'real-user understanding and satisfaction',
        'normal-speed motion feel and physical performance'
      ],
      note: 'Machine checks cover only the observable contract below. Professional and user judgement stays with human review.'
    }
  };
  const record = (id, ok, detail) => {
    report.checks.push({ id, ok, detail });
    if (!ok) report.errors.push(`${id}: ${detail}`);
  };
  const attempt = async (id, fn) => {
    try {
      const result = await fn();
      record(id, Boolean(result.ok), result.detail);
    } catch (error) {
      record(id, false, error.message.split('\n')[0]);
    }
  };
  const track = (page, label) => {
    page.on('pageerror', error => report.pageErrors.push(`${label}: ${error.message}`));
    page.on('console', message => {
      if (message.type() === 'error') report.consoleErrors.push(`${label}: ${message.text()}`);
    });
    page.on('request', request => {
      const url = request.url();
      if (!url.startsWith(base + '/') && !url.startsWith('data:') && !url.startsWith('blob:') && !url.startsWith('about:')) {
        report.externalRequests.push({ stage: label, url });
      }
    });
  };

  try {
    if (mode === 'exploration') {
      for (const direction of ['a', 'b']) {
        const entry = path.join(rootDir, direction, 'index.html');
        if (!fs.existsSync(entry)) {
          record('two-directions', false, `Missing exploration direction: ${direction}/index.html`);
          continue;
        }
        const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
        const page = await context.newPage();
        track(page, direction);
        await page.goto(`${base}/${direction}/index.html`, { waitUntil: 'load' });
        await page.waitForTimeout(120);
        const controls = await visibleControls(page);
        const prototypeControls = controls.filter(isPrototypeControl);
        report.prototypeControls.push(...prototypeControls.map(text => ({ direction, text })));
        const file = path.join(outDir, `${direction}-1280x800.png`);
        await page.screenshot({ path: file, fullPage: false });
        report.screenshots.push(path.basename(file));
        record(`direction-${direction}`, true, `loaded ${direction}/index.html; exploration controls allowed and excluded from product check`);
        await context.close();
      }
      record('page-errors', report.pageErrors.length === 0, report.pageErrors.join('; ') || 'none');
      record('console-errors', report.consoleErrors.length === 0, report.consoleErrors.join('; ') || 'none');
      record('external-requests', report.externalRequests.length === 0, report.externalRequests.map(item => item.url).join('; ') || 'none');
      report.manualReview.explorationChecks = [
        'directions differ by a named layout/interaction axis, not only color',
        'each direction answers a real user/task/success statement',
        'review controls, if any, sit outside the product artboard or are clearly labelled as exploration-only'
      ];
    } else {
      const entryPath = path.join(rootDir, pageName);
      if (!fs.existsSync(entryPath) || !fs.statSync(entryPath).isFile()) throw new Error(`Missing entry page: ${entryPath}`);

      const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
      const page = await context.newPage();
      track(page, 'product');
      await page.goto(`${base}/${pageName.replaceAll('\\', '/')}`, { waitUntil: 'load' });
      await page.waitForTimeout(120);
      const layout1280 = await measureRecordLayout(page);

      await attempt('demo-controls', async () => {
        const controls = await visibleControls(page);
        const findings = controls.filter(isPrototypeControl);
        report.prototypeControls = findings;
        return { ok: findings.length === 0, detail: findings.length ? findings.join(' | ') : 'no visible prototype/demo/scenario controls' };
      });

      const defaultShot = path.join(outDir, 'default-1280x800.png');
      await page.screenshot({ path: defaultShot, fullPage: false });
      report.screenshots.push(path.basename(defaultShot));

      await attempt('text-scaling', async () => {
        const before = await page.evaluate(() => {
          const selectors = ['[data-doc-list] li .doc-row__name', '[data-doc-list] li', 'main p', 'main li', 'main button', 'button'];
          for (const selector of selectors) {
            for (const node of document.querySelectorAll(selector)) {
              const rect = node.getBoundingClientRect();
              const style = getComputedStyle(node);
              const text = (node.textContent || '').trim();
              if (rect.width > 0 && rect.height > 0 && style.display !== 'none' && style.visibility !== 'hidden' && text) {
                node.dataset.verifierText = '1';
                return { root: parseFloat(getComputedStyle(document.documentElement).fontSize), target: parseFloat(style.fontSize), text: text.slice(0, 24) };
              }
            }
          }
          return { root: parseFloat(getComputedStyle(document.documentElement).fontSize), target: 0, text: '' };
        });
        await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
        await page.waitForTimeout(100);
        const after = await page.evaluate(() => {
          const node = document.querySelector('[data-verifier-text]');
          const style = node ? getComputedStyle(node) : null;
          return {
            root: parseFloat(getComputedStyle(document.documentElement).fontSize),
            target: style ? parseFloat(style.fontSize) : 0,
            scrollWidth: document.documentElement.scrollWidth,
            innerWidth
          };
        });
        const file = path.join(outDir, 'text-200-1280x800.png');
        await page.screenshot({ path: file, fullPage: false });
        report.screenshots.push(path.basename(file));
        const rootScaled = before.root > 0 && after.root >= before.root * 1.9;
        const textScaled = before.target > 0 && after.target >= before.target * 1.5;
        const noOverflow = after.scrollWidth <= after.innerWidth + 1;
        const issues = [];
        if (!rootScaled) issues.push(`root ${before.root}px -> ${after.root}px`);
        if (!textScaled) issues.push(`text ${before.target}px -> ${after.target}px`);
        if (!noOverflow) issues.push(`overflow ${after.scrollWidth} > ${after.innerWidth}`);
        return {
          ok: issues.length === 0,
          detail: issues.length ? issues.join('; ') : `text ${before.target}px -> ${after.target}px; root ${before.root}px -> ${after.root}px; no overflow`
        };
      });

      await page.goto(`${base}/${pageName.replaceAll('\\', '/')}`, { waitUntil: 'load' });
      await page.setViewportSize({ width: 960, height: 640 });
      await page.waitForTimeout(100);
      const layout960 = await measureRecordLayout(page);
      report.recordLayout = {
        desktop: { completeVisible: layout1280.completeCount, total: layout1280.rows.length, dock: layout1280.dock, dockOverlapsRows: layout1280.dockOverlapsRows, dockOverlapsScroller: layout1280.dockOverlapsScroller },
        narrow: { completeVisible: layout960.completeCount, total: layout960.rows.length, dock: layout960.dock, dockOverlapsRows: layout960.dockOverlapsRows, dockOverlapsScroller: layout960.dockOverlapsScroller }
      };

      await attempt('narrow-clipping', async () => {
        const result = await page.evaluate(() => {
          const excluded = node => {
            if (node.closest('.skip-link, [data-scroll-region], .browse-shelf__viewport')) return true;
            for (let parent = node.parentElement; parent; parent = parent.parentElement) {
              const overflow = getComputedStyle(parent).overflowX;
              if (overflow === 'auto' || overflow === 'scroll') return true;
            }
            return false;
          };
          const clipped = [];
          for (const node of document.querySelectorAll('button, a[href], input, select, textarea')) {
            if (excluded(node)) continue;
            const rect = node.getBoundingClientRect();
            const style = getComputedStyle(node);
            if (rect.width <= 0 || rect.height <= 0 || style.display === 'none' || style.visibility === 'hidden') continue;
            if (rect.left < -1 || rect.right > innerWidth + 1) {
              clipped.push((node.getAttribute('aria-label') || node.innerText || node.value || node.tagName).trim().slice(0, 30));
            }
          }
          return { scrollWidth: document.documentElement.scrollWidth, innerWidth, clipped };
        });
        const file = path.join(outDir, 'narrow-960x640.png');
        await page.screenshot({ path: file, fullPage: false });
        report.screenshots.push(path.basename(file));
        const overflow = result.scrollWidth > result.innerWidth + 1;
        const issues = [];
        if (overflow) issues.push(`root scrollWidth ${result.scrollWidth} > ${result.innerWidth}`);
        if (result.clipped.length) issues.push(`fixed controls outside viewport: ${result.clipped.join(' | ')}`);
        if (layout960.listOverflow) issues.push('record list has horizontal overflow');
        return { ok: issues.length === 0, detail: issues.length ? issues.join('; ') : `no root overflow at 960x640 (${result.scrollWidth}/${result.innerWidth})` };
      });

      await attempt('dock-overlap', async () => {
        const issues = [];
        for (const [label, layout] of [['1280x800', layout1280], ['960x640', layout960]]) {
          if (layout.dockOverlapsRows) issues.push(`${label}: dock overlaps record rows`);
          if (layout.dockOverlapsScroller) issues.push(`${label}: dock overlaps scrollable record list`);
        }
        return {
          ok: issues.length === 0,
          detail: issues.length
            ? issues.join('; ')
            : `no dock overlap; 1280 dock=${JSON.stringify(layout1280.dock)}, 960 dock=${JSON.stringify(layout960.dock)}`
        };
      });

      await attempt('first-screen-records', async () => {
        if (!layout1280.hasList || !layout960.hasList) return { ok: false, detail: 'no [data-doc-list] record list found' };
        const issues = [];
        if (layout1280.rows.length === 0) issues.push('no records in list');
        const need1280 = Math.min(3, layout1280.rows.length);
        const need960 = Math.min(1, layout960.rows.length);
        if (layout1280.completeCount < need1280) issues.push(`1280x800 shows only ${layout1280.completeCount}/${layout1280.rows.length} complete records (need ${need1280})`);
        if (layout960.completeCount < need960) issues.push(`960x640 shows only ${layout960.completeCount}/${layout960.rows.length} complete records (need ${need960})`);
        return {
          ok: issues.length === 0,
          detail: issues.length ? issues.join('; ') : `complete records visible 1280x800=${layout1280.completeCount}/${layout1280.rows.length}, 960x640=${layout960.completeCount}/${layout960.rows.length}`
        };
      });

      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(`${base}/${pageName.replaceAll('\\', '/')}`, { waitUntil: 'load' });
      await page.waitForTimeout(80);

      let addedCount = 0;
      await attempt('add-cancel-and-complete', async () => {
        const items = page.locator('[data-doc-list] > li');
        const beforeCount = await items.count();
        const opener = page.getByRole('button', { name: /添加.*资料|添加资料|添加/i }).first();
        await opener.click();
        await page.waitForFunction(() => {
          const nodes = [...document.querySelectorAll('dialog[open], [role="dialog"]')];
          return nodes.some(node => {
            const rect = node.getBoundingClientRect();
            const style = getComputedStyle(node);
            return rect.width > 0 && rect.height > 0 && style.display !== 'none' && style.visibility !== 'hidden';
          });
        }, null, { timeout: 2000 });
        await page.keyboard.press('Escape');
        await page.waitForFunction(() => {
          const nodes = [...document.querySelectorAll('dialog[open], [role="dialog"]')];
          return !nodes.some(node => {
            const rect = node.getBoundingClientRect();
            const style = getComputedStyle(node);
            return rect.width > 0 && rect.height > 0 && style.display !== 'none' && style.visibility !== 'hidden';
          });
        }, null, { timeout: 2000 });
        await page.waitForTimeout(50);
        const focusReturned = await opener.evaluate(node => node === document.activeElement);
        const countAfterCancel = await items.count();
        if (countAfterCancel !== beforeCount) throw new Error(`Escape changed document count ${beforeCount} -> ${countAfterCancel}`);
        if (!focusReturned) throw new Error('Escape did not return focus to the add trigger');

        await opener.click();
        await page.waitForFunction(() => {
          const nodes = [...document.querySelectorAll('dialog[open], [role="dialog"]')];
          return nodes.some(node => {
            const rect = node.getBoundingClientRect();
            const style = getComputedStyle(node);
            return rect.width > 0 && rect.height > 0 && style.display !== 'none' && style.visibility !== 'hidden';
          });
        }, null, { timeout: 2000 });
        const dialog = page.getByRole('dialog').last();
        const idInput = dialog.getByLabel(/资料编号|编号/).first();
        const nameInput = dialog.getByLabel(/资料名称|名称|标题/).first();
        await idInput.fill('T-01');
        await nameInput.fill('验证资料');
        await dialog.getByRole('button', { name: /确认|添加|保存/ }).first().click();
        await page.waitForFunction(() => {
          const nodes = [...document.querySelectorAll('dialog[open], [role="dialog"]')];
          return !nodes.some(node => {
            const rect = node.getBoundingClientRect();
            const style = getComputedStyle(node);
            return rect.width > 0 && rect.height > 0 && style.display !== 'none' && style.visibility !== 'hidden';
          });
        }, null, { timeout: 2000 });
        await page.waitForTimeout(60);
        const afterCount = await items.count();
        addedCount = afterCount;
        const listText = await page.locator('[data-doc-list]').innerText();
        const file = path.join(outDir, 'added-1280x800.png');
        await page.screenshot({ path: file, fullPage: false });
        report.screenshots.push(path.basename(file));
        const ok = afterCount === beforeCount + 1 && listText.includes('T-01') && listText.includes('验证资料');
        return { ok, detail: ok ? `cancel preserved ${beforeCount}; submit added T-01/验证资料 (${beforeCount} -> ${afterCount})` : `expected one added item; count ${beforeCount} -> ${afterCount}; text ${listText.includes('T-01')}` };
      });

      await attempt('filter-recovery', async () => {
        if (!addedCount) addedCount = await page.locator('[data-doc-list] > li').count();
        const items = page.locator('[data-doc-list] > li');
        const filter = page.getByLabel(/筛选资料|筛选|搜索/).first();
        const query = '不存在的资料zzz';
        await filter.fill(query);
        await page.waitForTimeout(60);
        const emptyState = await page.evaluate(() => {
          const nodes = [...document.querySelectorAll('[data-filter-empty]')];
          const node = nodes.find(item => {
            const rect = item.getBoundingClientRect();
            const style = getComputedStyle(item);
            return rect.width > 0 && rect.height > 0 && style.display !== 'none' && style.visibility !== 'hidden';
          });
          return node ? node.innerText.trim() : null;
        });
        const queryKept = await filter.inputValue();
        const filteredCount = await items.count();
        const emptyListFrame = await page.evaluate(() => {
          let height = 0;
          for (const node of document.querySelectorAll('[data-doc-list]')) {
            if (node.querySelector('li')) continue;
            const rect = node.getBoundingClientRect();
            const style = getComputedStyle(node);
            if (style.display !== 'none' && style.visibility !== 'hidden') height = Math.max(height, rect.height);
          }
          return height;
        });
        const file = path.join(outDir, 'no-results-1280x800.png');
        await page.screenshot({ path: file, fullPage: false });
        report.screenshots.push(path.basename(file));
        const noResultsOk = emptyState !== null && /没有找到|无结果|无匹配|没有匹配/.test(emptyState);
        if (!noResultsOk) throw new Error(`no visible data-filter-empty no-results message (got ${JSON.stringify(emptyState)})`);
        if (queryKept !== query) throw new Error(`filter input did not keep the query (${queryKept})`);
        if (filteredCount !== 0) throw new Error(`filter left ${filteredCount} document rows visible`);
        if (emptyListFrame > 0.5) throw new Error(`empty [data-doc-list] still renders a ${emptyListFrame.toFixed(1)}px frame when no rows match`);
        const clearButton = page.getByRole('button', { name: /清除筛选|清除|重置/ }).first();
        await clearButton.click();
        await page.waitForTimeout(80);
        const clearedValue = await filter.inputValue();
        const restoredCount = await items.count();
        const emptyAfter = await page.evaluate(() => {
          const nodes = [...document.querySelectorAll('[data-filter-empty]')];
          return nodes.some(item => {
            const rect = item.getBoundingClientRect();
            const style = getComputedStyle(item);
            return rect.width > 0 && rect.height > 0 && style.display !== 'none' && style.visibility !== 'hidden';
          });
        });
        const restoredText = await page.locator('[data-doc-list]').innerText();
        const ok = clearedValue === '' && restoredCount === addedCount && !emptyAfter && restoredText.includes('07');
        return {
          ok,
          detail: ok
            ? `no-results kept query, empty list hidden; clear restored ${restoredCount} rows and emptied input`
            : `after clear: input ${JSON.stringify(clearedValue)}, rows ${restoredCount}/${addedCount}, emptyVisible ${emptyAfter}`
        };
      });

      await page.waitForTimeout(50);
      record('page-errors', report.pageErrors.length === 0, report.pageErrors.join('; ') || 'none');
      record('console-errors', report.consoleErrors.length === 0, report.consoleErrors.join('; ') || 'none');
      record('external-requests', report.externalRequests.length === 0, report.externalRequests.map(item => item.url).join('; ') || 'none');
      await context.close();
    }
  } finally {
    await browser.close();
    await stopServer(server);
  }

  report.ok = report.errors.length === 0;
  fs.writeFileSync(path.join(outDir, 'report.json'), JSON.stringify(report, null, 2) + '\n');
  return report;
}

function parseArgs(args) {
  const out = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i].startsWith('--')) {
      const key = args[i].slice(2);
      if (args[i + 1] && !args[i + 1].startsWith('--')) out[key] = args[++i];
      else out[key] = true;
    }
  }
  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    console.log('node verification/evaluation/verify-product.mjs --root <dir> --page <entry.html> --out <new-dir> [--mode product|exploration]\nChecks observable product-page behavior (demo controls, 200% text scaling, 960x640 clipping, add cancel/completion, filter recovery) and writes screenshots + report.json. Exploration mode checks a/ and b/ directions without banning review controls. Never edits sources.');
    process.exit(0);
  }
  try {
    if (!options.root || !options.out) throw new Error('verify-product requires --root and --out (see --help)');
    if (options.mode !== 'exploration' && !options.page) throw new Error('product mode requires --page <entry.html>');
    const report = await verifyProduct({
      root: options.root,
      page: options.page,
      out: options.out,
      mode: options.mode || 'product'
    });
    console.log(JSON.stringify({ ok: report.ok, mode: report.mode, checks: report.checks, errors: report.errors, report: path.join(path.resolve(options.out), 'report.json') }, null, 2));
    process.exitCode = report.ok ? 0 : 1;
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
