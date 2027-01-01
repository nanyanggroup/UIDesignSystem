import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { verifyProduct } from '../evaluation/verify-product.mjs';
import { verifyBatch } from '../evaluation/verify-batch.mjs';
import { checkTransition } from '../evaluation/checks.mjs';
import { checkHeldEnter } from '../evaluation/verify-input.mjs';
import { inspectComparison, verifyTypography } from '../evaluation/verify-typography.mjs';
import { emitCss, checkDesignSpec } from '../../tools/design-spec.mjs';
import { startStaticServer, stopServer, measureRecordLayout } from '../evaluation/browser.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const example = path.join(root, 'verification/design-system');

test('held lookup must not authorize writing; a fresh confirmation writes the intended ID once', async ({ page }) => {
  const scenario = { input: 'input', query: 'A07', review: 'button', records: 'li', expected: 'A07', confirm: ['Enter'] };
  expect((await checkHeldEnter(page, {})).status).toBe('unverified');
  for (const [guard, write, status] of [
    [false, '<li>A07</li>', 'failed'], [true, '<li>A07</li>', 'passed'],
    [true, '<li>07</li>', 'failed'], [true, '<li>A07</li><li>A07</li>', 'failed'], [true, '', 'failed']
  ]) {
    await page.setContent(`<input onkeydown="if(event.key==='Enter'){event.preventDefault();next.hidden=false;next.focus()}">
      <button hidden id="next" onkeydown="if(event.key==='ArrowDown') this.textContent+='.'; if(${guard} && event.key==='Enter' && event.repeat)event.preventDefault()"
      onclick="document.querySelector('ul').insertAdjacentHTML('beforeend','${write}')">OK</button><ul></ul>`);
    const result = await checkHeldEnter(page, scenario);
    expect(result.status, JSON.stringify(result)).toBe(status);
    if (!guard) expect(result.steps.find(s => s.ids.length)?.phase).toBe('repeat-1');
    if (status === 'passed') {
      await page.keyboard.down('ArrowDown'); await page.keyboard.down('ArrowDown'); await page.keyboard.up('ArrowDown');
      await expect(page.locator('button')).toHaveText('OK..');
    }
  }
});

test('transition focus is checked only against the requested destination', async ({ page }) => {
  await page.setContent(`<h2 tabindex="-1">Result</h2><input>
    <button onclick="document.querySelector('h2').focus(); this.remove()">Save</button>`);
  const check = () => page.evaluate(checkTransition, { focus: 'h2' });
  expect((await page.evaluate(checkTransition)).ok).toBe(true);
  await page.locator('button').dblclick();
  expect(await check()).toMatchObject({ ok: false, active: { tag: 'BODY' }, errors: ['focus-target-mismatch'] });
  await page.locator('input').focus();
  expect((await check()).ok).toBe(false);
  await page.locator('h2').focus();
  expect((await check()).ok).toBe(true);
});

test('transition rejects expired DOM messages only in the specified region', async ({ page }) => {
  await page.setContent(`<button onclick="document.querySelector('h2').textContent='Found'">Find</button>
    <h2>No results</h2><div role="status" style="position:absolute;left:-9999px">No <b>results</b></div>
    <aside role="log">No results</aside><div role="alert">Keep the receipt</div>`);
  const expired = [{ selector: '[role=status]', text: 'No results' }];
  const check = () => page.evaluate(checkTransition, { expired });
  await page.locator('button').press('Enter');
  await expect(page.locator('h2')).toHaveText('Found');
  expect(await check()).toMatchObject({ ok: false, errors: ['expired-message'], stale: expired });
  await page.locator('[role=status]').evaluate(el => { el.textContent = 'Found'; });
  expect((await check()).ok).toBe(true);
});

test('comparison allows wrapped names but rejects missing and displaced keys beyond the first row', async ({ page }) => {
  const contract = { columns: ['name', 'unit'], distinguishBy: ['unit'] };
  await page.setContent(`<style>div{display:grid;grid-template-columns:70px 80px;padding:8px}</style>
    <div data-compare-head><span data-column="name">名称</span><span data-column="unit">单位</span></div>
    <div data-compare-row><span data-column="name">流量</span><span data-column="unit">L/s</span></div>
    <div data-compare-row><span data-column="name">出口额定流量</span><span data-column="unit">L/min</span></div>`);
  expect((await inspectComparison(page, contract)).issues).toEqual([]);
  const key = page.locator('[data-column=unit]').last();
  await key.evaluate(el => { el.style.transform = 'translateX(-8px)'; });
  expect((await inspectComparison(page, contract)).issues).toContain('row 2 unit: header alignment');
  await key.evaluate(el => { el.style.transform = ''; el.textContent = ''; });
  expect((await inspectComparison(page, contract)).issues).toContain('row 2 unit: empty');
});

test('a named confusion set must remain distinguishable in visible text at delivery width', async ({ page }) => {
  const contract = { columns: ['item','batch'], distinguishBy: ['batch'] };
  await page.setContent(`<style>div{display:grid;grid-template-columns:100px 100px;padding:10px;width:200px}</style>
    <div data-compare-head><span data-column="item">品名</span><span data-column="batch">批号</span></div>
    ${['001','002'].map(id=>`<div data-compare-row data-compare-set="twins" data-row="${id}"><span data-column="item">样片</span><span data-column="batch" title="${id}">12月<span hidden>${id}</span></span></div>`).join('')}`);
  expect((await inspectComparison(page, contract)).issues).toContain('rows 1/2: indistinguishable in twins');
  await page.locator('[hidden]').evaluateAll(els => els.forEach(el => el.hidden = false));
  const suffixes = page.locator('[data-compare-row] [data-column="batch"] span');
  await suffixes.evaluateAll(els => els.forEach(el => el.style.opacity = '0'));
  expect((await inspectComparison(page, contract)).issues).toContain('rows 1/2: indistinguishable in twins');
  await suffixes.evaluateAll(els => els.forEach(el => el.style.opacity = '1'));
  expect((await inspectComparison(page, contract)).issues).toEqual([]);
  await page.locator('[data-compare-row]').last().evaluate(el=>el.remove());
  expect((await inspectComparison(page, contract)).issues).toContain('twins: incomplete comparison set');
});

test('full bleed selection still reserves space for text, focus and its marker across states', async ({ page }) => {
  const contract = { columns: ['id', 'unit'], distinguishBy: ['unit'], minClearance: 4 };
  await page.setContent(`<style>section{width:240px;overflow:hidden}div{display:grid;grid-template-columns:1fr 1fr;padding:10px;position:relative}
    span:last-child{text-align:right}div:focus{outline:2px solid blue;outline-offset:-3px;background:#def}i{position:absolute;inset:0 auto 0 0;width:6px;background:black}</style>
    <section>${['head','row'].map(k=>`<div data-compare-${k} tabindex="0"><span data-column="id">${k==='head'?'编号':'08'}</span><span data-column="unit">单位</span></div>`).join('')}</section>`);
  const row = page.locator('[data-compare-row]');
  const base = await inspectComparison(page, contract);
  expect(base.issues).toEqual([]);
  await row.focus();
  await row.evaluate(el=>el.insertAdjacentHTML('afterbegin','<i data-compare-marker></i>'));
  expect((await inspectComparison(page, contract, base)).issues).toEqual([]);
  await page.locator('i').evaluate(el=>el.style.width='9px');
  expect((await inspectComparison(page, contract)).issues).toContain('row 1 id: start clearance');
  await page.locator('i').evaluate(el=>el.remove());
  await row.evaluate(el=>el.style.outlineOffset='0px');
  expect((await inspectComparison(page, contract)).issues).toContain('row 1: clipped focus');
  await row.evaluate(el=>el.style.outlineOffset='-9px');
  expect((await inspectComparison(page, contract)).issues).toContain('row 1 unit: end clearance');
  await row.evaluate(el=>el.blur());
  const id = row.locator('[data-column=id]');
  await id.evaluate(el=>el.style.textIndent='5px');
  expect((await inspectComparison(page, contract, base)).issues).toContain('row 1 id: text moved between states');
  await id.evaluate(el=>el.style.textIndent='');
  await page.addStyleTag({content:'div{padding-inline:16px}'});
  expect((await inspectComparison(page, contract, base)).issues).toContain('column id: moved between states');
  await page.addStyleTag({content:'div{padding-inline:0}'});
  const flush = await inspectComparison(page, contract);
  expect(flush.issues).toEqual(['row 0 id: start clearance','row 0 unit: end clearance','row 1 id: start clearance','row 1 unit: end clearance']);
});

function tempDir(prefix = 'productcraft-eval-') {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function copyExample() {
  const work = tempDir('productcraft-defect-');
  const copy = path.join(work, 'site');
  fs.cpSync(example, copy, { recursive: true });
  return { work, copy };
}

async function expectRejected(run, expectedCheck, expectedMessage) {
  const report = await run();
  expect(report.ok, JSON.stringify(report.errors)).toBe(false);
  const check = report.checks.find(item => item.id === expectedCheck);
  expect(check, `missing check ${expectedCheck}: ${JSON.stringify(report.checks)}`).toBeTruthy();
  expect(check.ok, JSON.stringify(check)).toBe(false);
  if (expectedMessage) expect(report.errors.join('\n')).toContain(expectedMessage);
  return report;
}

async function expectTypographyRejected(run, expectedCheck, expectedMessage) {
  const report = await run();
  expect(report.ok, JSON.stringify(report.errors)).toBe(false);
  const check = report.checks.find(item => item.id === expectedCheck);
  expect(check, `missing typography check ${expectedCheck}: ${JSON.stringify(report.checks)}`).toBeTruthy();
  expect(check.ok, JSON.stringify(check)).toBe(false);
  if (expectedMessage) expect(report.errors.join('\n')).toContain(expectedMessage);
  return report;
}

test('clean product pages pass machine checks and expose no demo controls', async ({}, testInfo) => {
  for (const pageName of ['browse.html', 'review.html']) {
    const report = await verifyProduct({
      root: example,
      page: pageName,
      out: testInfo.outputPath(`clean-${pageName.replace('.html', '')}`)
    });
    expect(report.ok, JSON.stringify(report.errors)).toBe(true);
    expect(report.errors).toEqual([]);
    for (const id of ['demo-controls', 'text-scaling', 'narrow-clipping', 'add-cancel-and-complete', 'filter-recovery', 'dock-overlap', 'first-screen-records']) {
      const check = report.checks.find(item => item.id === id);
      expect(check?.ok, `${pageName} ${id}: ${JSON.stringify(check)}`).toBe(true);
    }
    expect(report.manualReview.notAutomatedByThisVerifier.join(' ')).toContain('task clarity');
  }
});

test('clean review/archive task passes batch state, summary and reduced-motion checks', async ({}, testInfo) => {
  const report = await verifyBatch({ root: example, page: 'review.html', out: testInfo.outputPath('clean-batch') });
  expect(report.ok, JSON.stringify(report.errors)).toBe(true);
  const ids = report.checks.map(item => item.id);
  for (const id of ['dock-overlap', 'first-screen-records', 'selection-immediate-derived-state', 'immediate-archive-feedback', 'unknown-progress-no-percentage', 'staged-feedback', 'partial-summary-and-warning', 'failure-visible-and-recoverable', 'partial-layout-clearance', 'retry-only-failed-starts', 'retry-skips-successes-and-completes', 'summary-counts-complete', 'retry-prompt-after-success', 'completion-copy-and-warning', 'completion-style', 'complete-layout-clearance', 'reduced-motion-immediate', 'reduced-motion-completes-with-warning']) {
    expect(ids, id).toContain(id);
  }
});

test('defect copy: narrow-window clipping is intercepted', async () => {
  const { work, copy } = copyExample();
  try {
    fs.appendFileSync(path.join(copy, 'app.css'), '\nbody { min-width: 1000px; }\n');
    await expectRejected(
      () => verifyProduct({ root: copy, page: 'browse.html', out: path.join(work, 'out') }),
      'narrow-clipping',
      'root scrollWidth'
    );
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
  }
});

test('defect copy: ineffective 200% text scaling is intercepted', async () => {
  const { work, copy } = copyExample();
  try {
    const file = path.join(copy, 'browse.html');
    fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('</head>', '<style>body, p, li, span, button, input, a { font-size: 14px !important; }</style></head>'));
    const result = await expectRejected(
      () => verifyProduct({ root: copy, page: 'browse.html', out: path.join(work, 'out') }),
      'text-scaling',
      'text 14px -> 14px'
    );
    expect(result.ok).toBe(false);
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
  }
});

test('defect copy: demo controls inside a product page are intercepted', async () => {
  const { work, copy } = copyExample();
  try {
    const file = path.join(copy, 'browse.html');
    fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('</main>', '<div class="demo-bar"><button type="button">演示场景</button><button type="button">方向 A</button></div></main>'));
    const report = await expectRejected(
      () => verifyProduct({ root: copy, page: 'browse.html', out: path.join(work, 'out') }),
      'demo-controls'
    );
    expect(report.prototypeControls.join(' ')).toContain('演示场景');
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
  }
});

test('defect copy: add dialog that closes without adding is intercepted', async () => {
  const { work, copy } = copyExample();
  try {
    const file = path.join(copy, 'common.js');
    const original = fs.readFileSync(file, 'utf8');
    expect(original).toContain('docs.push(doc);');
    fs.writeFileSync(file, original.replace('docs.push(doc);', 'void doc;'));
    await expectRejected(
      () => verifyProduct({ root: copy, page: 'browse.html', out: path.join(work, 'out') }),
      'add-cancel-and-complete',
      'expected one added item'
    );
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
  }
});

test('defect copy: clearing a filter without restoring the list is intercepted', async () => {
  const { work, copy } = copyExample();
  try {
    const file = path.join(copy, 'browse.js');
    const original = fs.readFileSync(file, 'utf8');
    const broken = original.replace(
      "  clearFilter.addEventListener('click', () => {\n    filterInput.value = '';\n    query = '';\n    renderDocs();\n    filterInput.focus();\n  });",
      "  clearFilter.addEventListener('click', () => {\n    filterInput.value = '';\n  });"
    );
    expect(broken).not.toBe(original);
    fs.writeFileSync(file, broken);
    await expectRejected(
      () => verifyProduct({ root: copy, page: 'browse.html', out: path.join(work, 'out') }),
      'filter-recovery',
      'after clear'
    );
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
  }
});

test('defect copy: empty list frame left below no-results message is intercepted', async () => {
  const { work, copy } = copyExample();
  try {
    fs.appendFileSync(path.join(copy, 'app.css'), '\n.doc-list:empty { display: block; }\n');
    await expectRejected(
      () => verifyProduct({ root: copy, page: 'review.html', out: path.join(work, 'out') }),
      'filter-recovery',
      'empty [data-doc-list] still renders a'
    );
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
  }
});

test('defect copy: duplicate warning count is intercepted', async () => {
  const { work, copy } = copyExample();
  try {
    const file = path.join(copy, 'review.js');
    const original = fs.readFileSync(file, 'utf8');
    const broken = original.replace(
      "const parts = ['成功 ' + success.length + ' 项' + (warnDocs.length ? '（含 ' + warnDocs.length + ' 项有警告）' : '')];",
      "const parts = ['成功 ' + success.length + ' 项' + (warnDocs.length ? ' · 有警告 ' + warnDocs.length + ' 项' : '')];"
    );
    expect(broken).not.toBe(original);
    fs.writeFileSync(file, broken);
    const report = await expectRejected(
      () => verifyBatch({ root: copy, page: 'review.html', out: path.join(work, 'out') }),
      'partial-summary-and-warning',
      'duplicate-warning-count'
    );
    expect(report.errors.join('\n')).toContain('warning-must-be-subset-of-success');
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
  }
});

test('defect copy: retry prompt kept after complete success is intercepted', async () => {
  const { work, copy } = copyExample();
  try {
    const file = path.join(copy, 'review.js');
    const original = fs.readFileSync(file, 'utf8');
    const broken = original.replace(
      ": '归档完成：' + run.targetIds.length + ' 项已处理';",
      ": '归档完成，可以从上次结果继续处理。';"
    );
    expect(broken).not.toBe(original);
    fs.writeFileSync(file, broken);
    await expectRejected(
      () => verifyBatch({ root: copy, page: 'review.html', out: path.join(work, 'out') }),
      'retry-prompt-after-success',
      'retry-prompt-still-visible-after-success'
    );
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
  }
});

test('defect copy: fixed bottom dock covering records is intercepted', async () => {
  const { work, copy } = copyExample();
  try {
    fs.appendFileSync(path.join(copy, 'app.css'), '\n.action-dock { position: fixed; bottom: 0; left: 0; right: 0; z-index: var(--z-index-sticky); }\n');
    await expectRejected(
      () => verifyProduct({ root: copy, page: 'review.html', out: path.join(work, 'out') }),
      'dock-overlap',
      'dock overlaps'
    );
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
  }
});

test('defect copy: completion placeholder and empty selection text are intercepted', async () => {
  const { work, copy } = copyExample();
  try {
    const file = path.join(copy, 'review.js');
    const original = fs.readFileSync(file, 'utf8');
    const target = "        selectionCount.textContent = '已归档 ' + successIds.length + ' 项';\n        archivePreview.textContent = warnDocs.length ? '含 ' + warnDocs.length + ' 项警告' : '';\n        actionReason.textContent = '';\n        archiveButtonLabel.textContent = '全部完成';";
    const replacement = "        selectionCount.textContent = '已选 0 项';\n        archivePreview.textContent = '未选择资料';\n        actionReason.textContent = '';\n        archiveButtonLabel.textContent = '全部完成';";
    const broken = original.replace(target, replacement);
    expect(broken).not.toBe(original);
    fs.writeFileSync(file, broken);
    await expectRejected(
      () => verifyBatch({ root: copy, page: 'review.html', out: path.join(work, 'out') }),
      'completion-copy-and-warning',
      'empty-selection-placeholder-after-completion'
    );
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
  }
});

test('defect copy: completion banner reusing the action/danger accent is intercepted', async () => {
  const { work, copy } = copyExample();
  try {
    fs.appendFileSync(path.join(copy, 'app.css'), '\n.result-banner[data-state="complete"] { border-color: var(--color-action); }\n');
    await expectRejected(
      () => verifyBatch({ root: copy, page: 'review.html', out: path.join(work, 'out') }),
      'completion-style',
      'border=rgb(31, 90, 78)'
    );
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
  }
});

test('one semantic spec change propagates to both pages through regenerated tokens', async ({ page }) => {
  const { work, copy } = copyExample();
  const { server, base } = await startStaticServer(copy);
  try {
    const specPath = path.join(copy, 'design-spec.json');
    const cssPath = path.join(copy, 'tokens.css');
    const brandColor = async () => page.locator('.brand__mark').evaluate(node => getComputedStyle(node).backgroundColor);
    const actionColor = async () => page.locator('#archive-button').evaluate(node => getComputedStyle(node).backgroundColor);

    await page.goto(`${base}/browse.html`);
    const beforeBrowseBrand = await brandColor();
    await page.goto(`${base}/review.html`);
    const beforeReviewBrand = await brandColor();
    expect(beforeBrowseBrand).toBe('rgb(29, 91, 78)');
    expect(beforeReviewBrand).toBe('rgb(29, 91, 78)');
    await page.getByLabel('选择资料 A07 差旅补充凭证').check();
    await page.waitForTimeout(180);
    expect(await actionColor()).toBe('rgb(31, 90, 78)');

    const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
    spec.tokens.color.brand = '#123456';
    spec.tokens.color.action = '#345678';
    spec.project.version = '1.0.1';
    fs.writeFileSync(specPath, JSON.stringify(spec, null, 2) + '\n');
    expect(checkDesignSpec({ specPath, root: copy }).ok).toBe(false);
    emitCss({ specPath, cssPath });
    expect(checkDesignSpec({ specPath, root: copy }).ok).toBe(true);

    await page.goto(`${base}/browse.html`);
    const afterBrowseBrand = await brandColor();
    await page.goto(`${base}/review.html`);
    const afterReviewBrand = await brandColor();
    await page.getByLabel('选择资料 A07 差旅补充凭证').check();
    await page.waitForTimeout(180);
    const afterAction = await actionColor();
    expect(afterBrowseBrand).toBe('rgb(18, 52, 86)');
    expect(afterReviewBrand).toBe('rgb(18, 52, 86)');
    expect(afterAction).toBe('rgb(52, 86, 120)');
  } finally {
    await stopServer(server);
    fs.rmSync(work, { recursive: true, force: true });
  }
});

test('library topic links carry the corresponding scope to review, without a recommendation shelf', async ({ page }) => {
  const { server, base } = await startStaticServer(example);
  try {
    await page.goto(`${base}/browse.html`);
    await expect(page.locator('#shelf')).toHaveCount(0);
    await expect(page.locator('#topic-list .topic-link')).toHaveCount(5);
    await expect(page.locator('[data-doc-list] > li')).toHaveCount(10);

    await page.getByRole('link', { name: /去核对：差旅票据/ }).click();
    await expect(page).toHaveURL(/review\.html\?topic=travel/);
    await expect(page.locator('#scope-label')).toHaveText('主题：差旅票据 · 2 项');
    await expect(page.locator('#selection-count')).toHaveText('已选 0 项');
    const travelIds = await page.locator('[data-doc-list] > li').evaluateAll(nodes => nodes.map(node => node.dataset.docId));
    expect(travelIds).toEqual(['07', 'A07']);

    await page.goto(`${base}/browse.html`);
    await page.getByRole('link', { name: /去核对：报销单据/ }).click();
    await expect(page.locator('#scope-label')).toHaveText('主题：报销单据 · 2 项');
    const reimbursementIds = await page.locator('[data-doc-list] > li').evaluateAll(nodes => nodes.map(node => node.dataset.docId));
    expect(reimbursementIds).toEqual(['08', '09']);
    expect(reimbursementIds).not.toEqual(travelIds);

    await page.getByRole('link', { name: '查看全部' }).click();
    await expect(page.locator('#scope-label')).toHaveText('全部资料 · 10 项');
    const allCount = await page.locator('[data-doc-list] > li').count();
    expect(allCount).toBe(10);
  } finally {
    await stopServer(server);
  }
});

test('rapid selection retargets synchronously and reduced motion disables progress travel', async ({ page }) => {
  const { server, base } = await startStaticServer(example);
  try {
    await page.goto(`${base}/review.html`);
    const box = page.getByLabel('选择资料 A07 差旅补充凭证');
    for (const expected of ['已选 1 项', '已选 0 项', '已选 1 项', '已选 0 项', '已选 1 项']) {
      await box.click();
      await expect(page.locator('#selection-count')).toHaveText(expected);
    }
    await expect(page.locator('#archive-button-label')).toHaveText('归档所选（1）');
    await expect(page.locator('#archive-preview')).toHaveText('A07 差旅补充凭证');

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.locator('#archive-button').click();
    const immediate = await page.evaluate(() => ({
      status: document.querySelector('#archive-status').textContent,
      busy: document.querySelector('#archive-button').getAttribute('aria-busy'),
      progressHidden: document.querySelector('#archive-progress').hidden,
      animations: document.getAnimations().length,
      lineAnimation: getComputedStyle(document.querySelector('.progress__line')).animationName
    }));
    expect(immediate.status).toContain('读取本地文件');
    expect(immediate.busy).toBe('true');
    expect(immediate.progressHidden).toBe(false);
    expect(immediate.animations).toBe(0);
    expect(immediate.lineAnimation).toBe('none');
    await page.waitForFunction(() => {
      const panel = document.querySelector('#result-panel');
      return panel && !panel.hidden && panel.dataset.state === 'complete';
    }, null, { timeout: 5000 });
  } finally {
    await stopServer(server);
  }
});

test('review layout keeps records visible at narrow width and 200% text, including long names', async ({ page }) => {
  const { server, base } = await startStaticServer(example);
  try {
    await page.goto(`${base}/review.html`);
    const desktop = await measureRecordLayout(page);
    expect(desktop.completeCount).toBeGreaterThanOrEqual(3);
    expect(desktop.dockOverlapsRows).toBe(false);
    expect(desktop.dockOverlapsScroller).toBe(false);

    await page.setViewportSize({ width: 960, height: 640 });
    const narrow = await measureRecordLayout(page);
    expect(narrow.completeCount).toBeGreaterThanOrEqual(1);
    expect(narrow.rows.find(row => row.id === '07').fullyVisible).toBe(true);
    expect(narrow.dockOverlapsRows).toBe(false);
    expect(narrow.dockOverlapsScroller).toBe(false);
    const longRow = page.locator('[data-doc-list] > li[data-doc-id="10"]');
    await expect(longRow).toContainText('房屋租赁合同（含补充协议与交接清单）');
    const longRowRect = await longRow.evaluate(node => ({ scrollWidth: node.scrollWidth, clientWidth: node.clientWidth }));
    expect(longRowRect.scrollWidth).toBeLessThanOrEqual(longRowRect.clientWidth + 1);

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    await page.waitForTimeout(100);
    const zoomed = await measureRecordLayout(page);
    expect(zoomed.completeCount).toBeGreaterThanOrEqual(1);
    expect(zoomed.dockOverlapsRows).toBe(false);
    expect(zoomed.dockOverlapsScroller).toBe(false);
    expect(zoomed.listOverflow).toBe(false);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  } finally {
    await stopServer(server);
  }
});

test('clean review and library pages pass rendered typography checks through Edge CDP', async ({}, testInfo) => {
  for (const pageName of ['review.html', 'browse.html']) {
    const report = await verifyTypography({ root: example, page: pageName, out: testInfo.outputPath(`clean-typography-${pageName.replace('.html', '')}`) });
    expect(report.ok, JSON.stringify(report.errors)).toBe(true);
    for (const id of ['actual-cjk-fonts', 'type-scale', 'weight-tiers', 'brand-ratio', 'row-stack']) {
      const check = report.checks.find(item => item.id === id);
      expect(check?.ok, `${pageName} ${id}: ${JSON.stringify(check)}`).toBe(true);
    }
    expect(report.items.title.platformFonts.length).toBeGreaterThan(0);
    expect(report.items.title.platformFonts.some(font => /Serif|Song|SimSun/i.test(font.familyName))).toBe(false);
  }
});

test('defect copy: serif font fallback in rendered Chinese text is intercepted', async () => {
  const { work, copy } = copyExample();
  try {
    const specPath = path.join(copy, 'design-spec.json');
    const cssPath = path.join(copy, 'tokens.css');
    const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
    spec.tokens.font.ui = '"Noto Serif SC", serif';
    spec.tokens.font.display = '"Noto Serif SC", serif';
    spec.tokens.font.numeric = '"Noto Serif SC", serif';
    fs.writeFileSync(specPath, JSON.stringify(spec, null, 2) + '\n');
    emitCss({ specPath, cssPath });
    const report = await expectTypographyRejected(
      () => verifyTypography({ root: copy, page: 'review.html', out: path.join(work, 'out') }),
      'actual-cjk-fonts',
      'serif/legacy fallback'
    );
    expect(report.errors.join('\n')).toContain('Noto Serif SC');
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
  }
});

test('defect copy: collapsed type scale and weights are intercepted', async () => {
  const { work, copy } = copyExample();
  try {
    fs.appendFileSync(path.join(copy, 'app.css'), '\n.brand__name, h1, .doc-row__name, .doc-row__note { font-size: 14px !important; font-weight: 400 !important; }\n');
    const report = await expectTypographyRejected(
      () => verifyTypography({ root: copy, page: 'review.html', out: path.join(work, 'out') }),
      'type-scale',
      'title 14px'
    );
    expect(report.errors.join('\n')).toContain('title weight 400 is not stronger than meta 400');
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
  }
});

test('defect copy: oversized brand mark and wordmark overshadowing the title are intercepted', async () => {
  const { work, copy } = copyExample();
  try {
    fs.appendFileSync(path.join(copy, 'app.css'), '\n.brand__mark { width: 64px !important; height: 64px !important; } .brand__name { font-size: 32px !important; }\n');
    await expectTypographyRejected(
      () => verifyTypography({ root: copy, page: 'review.html', out: path.join(work, 'out') }),
      'brand-ratio',
      'overshadows page title'
    );
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
  }
});

test('defect copy: file name and metadata forced onto one inline line are intercepted', async () => {
  const { work, copy } = copyExample();
  try {
    fs.appendFileSync(path.join(copy, 'app.css'), '\n.doc-row__body { flex-direction: row !important; align-items: baseline; gap: var(--space-2); }\n');
    const report = await expectTypographyRejected(
      () => verifyTypography({ root: copy, page: 'review.html', out: path.join(work, 'out') }),
      'row-stack',
      'overlaps inline'
    );
    expect(report.errors.join('\n')).toContain('not aligned with name left');
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
  }
});
