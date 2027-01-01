#!/usr/bin/env node
// End-to-end checks for the batch/review reference page and its copy/state contract.
// Adapt selectors/fixture IDs when applying this verifier to another product fixture.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkBatchSummary, checkRetryPrompt, checkCompletionCopy } from './checks.mjs';
import { loadPlaywright, launchBrowser, startStaticServer, stopServer, measureRecordLayout } from './browser.mjs';

async function snapshot(page) {
  return page.evaluate(() => {
    const visible = node => {
      const rect = node.getBoundingClientRect();
      const style = getComputedStyle(node);
      return rect.width > 0 && rect.height > 0 && style.display !== 'none' && style.visibility !== 'hidden';
    };
    const colorOf = variable => {
      const probe = document.createElement('span');
      probe.style.color = `var(${variable})`;
      document.body.append(probe);
      const value = getComputedStyle(probe).color;
      probe.remove();
      return value;
    };
    const rows = [...document.querySelectorAll('[data-doc-list] > li')].map(item => ({
      id: item.dataset.docId,
      status: item.dataset.status,
      warning: item.dataset.warning === 'true',
      attempts: Number(item.dataset.attempts || 0),
      checked: Boolean(item.querySelector('input[type="checkbox"]')?.checked),
      disabled: Boolean(item.querySelector('input[type="checkbox"]')?.disabled),
      text: item.innerText.replace(/\s+/g, ' ').trim()
    }));
    const controls = [...document.querySelectorAll('button, a[href], [role="button"], [role="tab"], select, summary')]
      .filter(visible)
      .map(node => (node.getAttribute('aria-label') || node.innerText || '').replace(/\s+/g, ' ').trim())
      .filter(Boolean);
    const control = document.querySelector('[data-primary-action]');
    const result = document.querySelector('[data-result]');
    const heading = document.querySelector('#result-heading');
    const progress = document.querySelector('#archive-progress');
    const line = document.querySelector('.progress__line');
    return {
      rows,
      controls,
      visibleText: document.body.innerText.replace(/\s+/g, ' ').trim(),
      summary: document.querySelector('[data-summary]')?.textContent.trim() || '',
      warningDetail: document.querySelector('[data-warning-detail]')?.textContent.trim() || '',
      heading: heading?.textContent.trim() || '',
      resultState: result?.dataset.state || '',
      resultBorderColor: result ? getComputedStyle(result).borderTopColor : '',
      resultTitleColor: heading ? getComputedStyle(heading).color : '',
      status: document.querySelector('#archive-status')?.textContent.trim() || '',
      liveStatus: document.querySelector('#archive-live')?.textContent.trim() || '',
      selection: document.querySelector('#selection-count')?.textContent.trim() || '',
      preview: document.querySelector('#archive-preview')?.textContent.trim() || '',
      reason: document.querySelector('#action-reason')?.textContent.trim() || '',
      buttonText: control ? control.innerText.replace(/\s+/g, ' ').trim() : '',
      buttonDisabled: control ? control.disabled : true,
      buttonBusy: control ? control.getAttribute('aria-busy') === 'true' : false,
      progressVisible: progress ? !progress.hidden : false,
      progressAnimation: line ? getComputedStyle(line).animationName : '',
      animations: document.getAnimations().length,
      actionColor: colorOf('--color-action'),
      dangerColor: colorOf('--color-danger')
    };
  });
}

async function selectDoc(page, id) {
  const box = page.locator(`[data-doc-list] > li[data-doc-id="${id}"] input[type="checkbox"]`);
  if (await box.count() !== 1) throw new Error(`missing checkbox for document ${id}`);
  await box.check();
}

async function waitPartial(page) {
  await page.waitForFunction(() => {
    const result = document.querySelector('[data-result]');
    const control = document.querySelector('[data-primary-action]');
    return result && !result.hidden && result.dataset.state === 'partial' && control && !control.hasAttribute('aria-busy');
  }, null, { timeout: 6000 });
}

async function waitComplete(page) {
  await page.waitForFunction(() => {
    const result = document.querySelector('[data-result]');
    const control = document.querySelector('[data-primary-action]');
    return result && !result.hidden && result.dataset.state === 'complete' && control && !control.hasAttribute('aria-busy');
  }, null, { timeout: 6000 });
}

function activeExpected(snapshot) {
  const active = snapshot.rows.filter(row => row.attempts > 0 || row.status !== 'idle');
  const success = active.filter(row => row.status === 'success');
  return {
    total: active.length,
    success: success.length,
    warnings: success.filter(row => row.warning).length,
    failure: active.filter(row => row.status === 'failure').length,
    pending: active.filter(row => row.status === 'pending').length
  };
}

export async function verifyBatch({ root, page: pageName = 'review.html', out } = {}) {
  if (!root || !out) throw new Error('verifyBatch requires root and out');
  const rootDir = path.resolve(root);
  if (!fs.existsSync(rootDir) || !fs.statSync(rootDir).isDirectory()) throw new Error(`Missing root directory: ${rootDir}`);
  if (fs.existsSync(path.resolve(out))) throw new Error(`Evidence directory must be new: ${path.resolve(out)}`);
  const outDir = path.resolve(out);
  fs.mkdirSync(outDir, { recursive: true });
  const entryPath = path.join(rootDir, pageName);
  if (!fs.existsSync(entryPath) || !fs.statSync(entryPath).isFile()) throw new Error(`Missing entry page: ${entryPath}`);

  const pw = loadPlaywright();
  const browser = await launchBrowser(pw);
  const { server, base } = await startStaticServer(rootDir);
  const report = {
    verifier: 'verify-batch',
    page: pageName,
    root: rootDir,
    checkedAt: new Date().toISOString(),
    ok: false,
    checks: [],
    errors: [],
    pageErrors: [],
    consoleErrors: [],
    externalRequests: [],
    screenshots: [],
    manualReview: {
      notAutomatedByThisVerifier: ['copy clarity for a real reader', 'visual hierarchy of the approved layout', 'brand fit', 'user understanding', 'normal-speed recorded feel'],
      note: 'These checks verify layout clearance, state/count/action/warning consistency and observable copy only; they do not decide aesthetics or real-user understanding.'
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
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    track(page, 'batch');
    await page.goto(`${base}/${pageName.replaceAll('\\', '/')}`, { waitUntil: 'load' });
    await page.waitForTimeout(120);
    const layout1280 = await measureRecordLayout(page);
    await page.setViewportSize({ width: 960, height: 640 });
    await page.waitForTimeout(100);
    const layout960 = await measureRecordLayout(page);
    await page.screenshot({ path: path.join(outDir, 'layout-960x640.png'), fullPage: false });
    report.screenshots.push('layout-960x640.png');
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.waitForTimeout(80);

    await attempt('dock-overlap', async () => {
      const issues = [];
      for (const [label, layout] of [['1280x800', layout1280], ['960x640', layout960]]) {
        if (layout.dockOverlapsRows) issues.push(`${label}: dock overlaps record rows`);
        if (layout.dockOverlapsScroller) issues.push(`${label}: dock overlaps scrollable list`);
      }
      return {
        ok: issues.length === 0,
        detail: issues.length ? issues.join('; ') : `no dock overlap; 1280 shows ${layout1280.completeCount}/${layout1280.rows.length} complete records, 960 shows ${layout960.completeCount}/${layout960.rows.length}`
      };
    });

    await attempt('first-screen-records', async () => {
      if (!layout1280.hasList || !layout960.hasList) return { ok: false, detail: 'no [data-doc-list] record list found' };
      const issues = [];
      if (layout1280.completeCount < Math.min(3, layout1280.rows.length)) issues.push(`1280x800 only ${layout1280.completeCount} complete records`);
      if (layout960.completeCount < 1) issues.push(`960x640 first record not fully visible (${layout960.completeCount})`);
      return { ok: issues.length === 0, detail: issues.length ? issues.join('; ') : `complete records: 1280x800=${layout1280.completeCount}/${layout1280.rows.length}, 960x640=${layout960.completeCount}/${layout960.rows.length}` };
    });

    await attempt('zero-selection-disabled', async () => {
      const state = await snapshot(page);
      const ok = state.selection === '已选 0 项' && state.buttonDisabled && state.buttonText === '归档所选' && /选择/.test(state.reason) && !/尚未选择/.test(state.preview);
      return { ok, detail: `${state.selection}; button "${state.buttonText}" disabled=${state.buttonDisabled}; preview="${state.preview}"` };
    });

    await attempt('selection-immediate-derived-state', async () => {
      await selectDoc(page, 'A07');
      const one = await snapshot(page);
      if (one.selection !== '已选 1 项' || !one.buttonText.includes('归档所选（1）') || !one.preview.includes('A07 差旅补充凭证')) {
        throw new Error(`after one selection got "${one.selection}" / "${one.buttonText}" / "${one.preview}"`);
      }
      await selectDoc(page, '08');
      const two = await snapshot(page);
      if (two.selection !== '已选 2 项' || !two.buttonText.includes('归档所选（2）') || !two.preview.includes('08 九月报销单')) {
        throw new Error(`after two selections got "${two.selection}" / "${two.buttonText}" / "${two.preview}"`);
      }
      return { ok: true, detail: `two selected: "${two.selection}"; dock="${two.preview}"; button="${two.buttonText}"` };
    });

    await page.locator('[data-primary-action]').click();
    const immediate = await snapshot(page);
    await attempt('immediate-archive-feedback', async () => {
      const ok = immediate.status.includes('正在归档 2 项 · 读取本地文件') && immediate.buttonBusy && immediate.buttonDisabled &&
        immediate.buttonText === '正在归档…' && immediate.progressVisible &&
        immediate.rows.some(row => row.id === 'A07' && row.status === 'pending' && row.text.includes('处理中')) &&
        immediate.rows.some(row => row.id === '08' && row.status === 'pending' && row.text.includes('处理中'));
      return { ok, detail: `status="${immediate.status}"; button="${immediate.buttonText}" busy=${immediate.buttonBusy}; pending rows shown` };
    });

    await attempt('unknown-progress-no-percentage', async () => {
      const ok = !/[%％]/.test(immediate.status) && !/[%％]/.test(immediate.visibleText) && immediate.progressAnimation !== 'none' && immediate.progressAnimation !== '';
      return { ok, detail: `stage="${immediate.status}"; progress animation "${immediate.progressAnimation}"; no percent=${!/[%％]/.test(immediate.visibleText)}` };
    });

    await attempt('staged-feedback', async () => {
      await page.waitForFunction(() => {
        const status = document.querySelector('#archive-status')?.textContent || '';
        const stage = status.includes('校验附件完整性') ? '校验附件完整性' : status.includes('写入归档包') ? '写入归档包' : '';
        const rows = [...document.querySelectorAll('[data-doc-list] > li[data-status="pending"]')];
        return Boolean(stage) && rows.length >= 2 && rows.every(row => row.querySelector('[data-row-status]')?.textContent.includes('处理中'));
      }, null, { timeout: 2500 });
      const state = await snapshot(page);
      return { ok: true, detail: `stage advanced to "${state.status}"; pending rows keep concise 处理中` };
    });

    await waitPartial(page);
    const partial = await snapshot(page);
    await attempt('partial-summary-and-warning', async () => {
      const expected = activeExpected(partial);
      const summary = checkBatchSummary(partial.summary, expected);
      if (!summary.ok) return { ok: false, detail: `${summary.errors.join(', ')}; summary="${partial.summary}"` };
      const ok = expected.total === 2 && expected.success === 1 && expected.warnings === 1 && expected.failure === 1 &&
        partial.heading === '部分完成' && partial.resultState === 'partial' &&
        /A07/.test(partial.warningDetail) && /缺少盖章页/.test(partial.warningDetail);
      return { ok, detail: ok ? `summary="${partial.summary}"; warning="${partial.warningDetail}"` : `expected total 2 / success 1 / warning 1 / failure 1; got ${JSON.stringify(expected)}; heading="${partial.heading}"; warning="${partial.warningDetail}"` };
    });

    await attempt('failure-visible-and-recoverable', async () => {
      const failed = partial.rows.find(row => row.id === '08');
      const warningRow = partial.rows.find(row => row.id === 'A07');
      if (!failed || failed.status !== 'failure' || failed.attempts !== 1) throw new Error(`failed row state wrong: ${JSON.stringify(failed)}`);
      if (!warningRow || warningRow.status !== 'success' || !warningRow.warning || warningRow.attempts !== 1) throw new Error(`warning row state wrong: ${JSON.stringify(warningRow)}`);
      for (const piece of ['08', '九月报销单', '失败', '文件被占用']) {
        if (!failed.text.includes(piece)) throw new Error(`failed row copy missing "${piece}": ${failed.text}`);
      }
      if (!partial.preview.includes('08 九月报销单')) throw new Error(`dock does not identify failed file: "${partial.preview}"`);
      if (partial.selection !== '待重试 1 项' || !partial.buttonText.includes('重试未完成项（1）') || partial.buttonDisabled) {
        throw new Error(`retry action wrong: "${partial.selection}" / "${partial.buttonText}"`);
      }
      if (partial.reason) throw new Error(`unexpected explanatory dock copy after failure: "${partial.reason}"`);
      const checked = partial.rows.filter(row => row.checked).map(row => row.id);
      if (checked.join(',') !== '08' || !warningRow.disabled) throw new Error(`selection continuity wrong: checked=${checked.join(',')}; warning disabled=${warningRow.disabled}`);
      return { ok: true, detail: `failed row "${failed.text}"; dock="${partial.preview}"; button="${partial.buttonText}"` };
    });

    await attempt('partial-layout-clearance', async () => {
      const desktop = await measureRecordLayout(page);
      const failedDesktop = desktop.rows.find(row => row.id === '08');
      if (!failedDesktop?.fullyVisible) throw new Error(`failed row not fully visible at 1280x800: ${JSON.stringify(failedDesktop)}`);
      if (desktop.dockOverlapsRows || desktop.dockOverlapsScroller) throw new Error('dock overlaps content at 1280x800');
      await page.setViewportSize({ width: 960, height: 640 });
      await page.waitForTimeout(100);
      const narrow = await measureRecordLayout(page);
      const failedNarrow = narrow.rows.find(row => row.id === '08');
      const failedFile = path.join(outDir, 'partial-960x640.png');
      await page.screenshot({ path: failedFile, fullPage: false });
      report.screenshots.push(path.basename(failedFile));
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.waitForTimeout(80);
      if (!failedNarrow?.fullyVisible) throw new Error(`failed row not fully visible at 960x640: ${JSON.stringify(failedNarrow)}`);
      if (narrow.dockOverlapsRows || narrow.dockOverlapsScroller) throw new Error('dock overlaps content at 960x640');
      return { ok: true, detail: `failed row 08 fully visible and unobscured at 1280x800 and 960x640; desktop shows ${desktop.completeCount}/${desktop.rows.length} rows, narrow shows ${narrow.completeCount}/${narrow.rows.length}` };
    });

    const partialShot = path.join(outDir, 'partial-1280x800.png');
    await page.screenshot({ path: partialShot, fullPage: false });
    report.screenshots.push(path.basename(partialShot));

    await page.locator('[data-primary-action]').click();
    const retryImmediate = await snapshot(page);
    await attempt('retry-only-failed-starts', async () => {
      const ok = retryImmediate.status.includes('正在重试 1 项 · 读取本地文件') && retryImmediate.buttonBusy &&
        retryImmediate.buttonText === '正在重试…' &&
        retryImmediate.rows.find(row => row.id === 'A07')?.status === 'success' &&
        retryImmediate.rows.find(row => row.id === '08')?.status === 'pending';
      return { ok, detail: `status="${retryImmediate.status}"; button="${retryImmediate.buttonText}"; A07 stayed success` };
    });

    await waitComplete(page);
    const complete = await snapshot(page);
    await attempt('retry-skips-successes-and-completes', async () => {
      const warningRow = complete.rows.find(row => row.id === 'A07');
      const failedBefore = complete.rows.find(row => row.id === '08');
      const untouched = complete.rows.filter(row => !['A07', '08'].includes(row.id));
      const ok = complete.heading === '全部完成' && complete.resultState === 'complete' &&
        warningRow?.status === 'success' && warningRow.warning && warningRow.attempts === 1 &&
        failedBefore?.status === 'success' && !failedBefore.warning && failedBefore.attempts === 2 &&
        untouched.every(row => row.status === 'idle' && row.attempts === 0);
      return { ok, detail: ok ? 'A07 attempts stayed 1; 08 attempts 1 -> 2; unselected rows untouched' : `rows=${JSON.stringify(complete.rows.filter(row => row.attempts > 0 || row.status !== 'idle'))}` };
    });

    await attempt('summary-counts-complete', async () => {
      const expected = activeExpected(complete);
      const summary = checkBatchSummary(complete.summary, expected);
      const ok = summary.ok && expected.total === 2 && expected.success === 2 && expected.warnings === 1 && expected.failure === 0;
      return { ok, detail: summary.ok ? `summary="${complete.summary}"` : `${summary.errors.join(', ')}; summary="${complete.summary}"` };
    });

    await attempt('retry-prompt-after-success', async () => {
      const retry = checkRetryPrompt({ visibleText: `${complete.visibleText} ${complete.liveStatus}`, controls: complete.controls, allSucceeded: true });
      return { ok: retry.ok, detail: retry.ok ? 'no retry control or retry prompt after all succeeded' : `${retry.errors.join(', ')}; controls=${retry.retryControls.join('|')}` };
    });

    await attempt('completion-copy-and-warning', async () => {
      const copy = checkCompletionCopy({
        visibleText: `${complete.visibleText} ${complete.preview} ${complete.selection}`,
        expectedWarnings: ['A07', '缺少盖章页']
      });
      const issues = [...copy.errors];
      if (complete.selection !== '已归档 2 项') issues.push(`selection="${complete.selection}"`);
      if (complete.preview !== '含 1 项警告') issues.push(`dock warning summary="${complete.preview}"`);
      if (!complete.warningDetail.includes('未消除警告') || !complete.warningDetail.includes('A07 差旅补充凭证') || !complete.warningDetail.includes('缺少盖章页')) issues.push(`warning detail="${complete.warningDetail}"`);
      if (!complete.buttonDisabled || complete.buttonText !== '全部完成') issues.push(`button="${complete.buttonText}" disabled=${complete.buttonDisabled}`);
      if (complete.status) issues.push(`visible busy status left after completion="${complete.status}"`);
      if (!complete.liveStatus.includes('归档完成')) issues.push(`live status="${complete.liveStatus}"`);
      return { ok: issues.length === 0, detail: issues.length ? issues.join('; ') : `"${complete.selection}"; "${complete.preview}"; "${complete.warningDetail}"; button="${complete.buttonText}"` };
    });

    await attempt('completion-style', async () => {
      const usesAction = complete.resultBorderColor === complete.actionColor;
      const usesDanger = complete.resultBorderColor === complete.dangerColor;
      const titleUsesDanger = complete.resultTitleColor === complete.dangerColor;
      const ok = complete.resultState === 'complete' && !usesAction && !usesDanger && !titleUsesDanger;
      return { ok, detail: ok ? `complete banner border=${complete.resultBorderColor}; action=${complete.actionColor}` : `resultState="${complete.resultState}" border=${complete.resultBorderColor} action=${complete.actionColor} danger=${complete.dangerColor} title=${complete.resultTitleColor}` };
    });

    const completeShot = path.join(outDir, 'complete-1280x800.png');
    await page.screenshot({ path: completeShot, fullPage: false });
    report.screenshots.push(path.basename(completeShot));
    await page.setViewportSize({ width: 960, height: 640 });
    await page.waitForTimeout(100);
    await attempt('complete-layout-clearance', async () => {
      const layout = await measureRecordLayout(page);
      const ok = !layout.dockOverlapsRows && !layout.dockOverlapsScroller && layout.completeCount >= 1;
      const file = path.join(outDir, 'complete-960x640.png');
      await page.screenshot({ path: file, fullPage: false });
      report.screenshots.push(path.basename(file));
      return { ok, detail: `960x640 complete records=${layout.completeCount}/${layout.rows.length}; dock overlap=${layout.dockOverlapsRows || layout.dockOverlapsScroller}` };
    });
    await page.setViewportSize({ width: 1280, height: 800 });
    await context.close();

    const reducedContext = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    const reducedPage = await reducedContext.newPage();
    track(reducedPage, 'reduced');
    await reducedPage.goto(`${base}/${pageName.replaceAll('\\', '/')}`, { waitUntil: 'load' });
    await reducedPage.waitForTimeout(80);
    await selectDoc(reducedPage, '07');
    await selectDoc(reducedPage, 'A07');
    await reducedPage.locator('[data-primary-action]').click();
    const reducedImmediate = await snapshot(reducedPage);
    await attempt('reduced-motion-immediate', async () => {
      const ok = reducedImmediate.status.includes('正在归档 2 项 · 读取本地文件') && reducedImmediate.buttonBusy &&
        reducedImmediate.animations === 0 && reducedImmediate.progressAnimation === 'none';
      return { ok, detail: `status="${reducedImmediate.status}"; animations=${reducedImmediate.animations}; progress animation="${reducedImmediate.progressAnimation}"` };
    });
    await waitComplete(reducedPage);
    const reducedComplete = await snapshot(reducedPage);
    await attempt('reduced-motion-completes-with-warning', async () => {
      const expected = activeExpected(reducedComplete);
      const summary = checkBatchSummary(reducedComplete.summary, expected);
      const copy = checkCompletionCopy({ visibleText: `${reducedComplete.visibleText} ${reducedComplete.preview}`, expectedWarnings: ['A07', '缺少盖章页'] });
      const retry = checkRetryPrompt({ visibleText: reducedComplete.visibleText, controls: reducedComplete.controls, allSucceeded: true });
      const file = path.join(outDir, 'reduced-warning-complete-1280x800.png');
      await reducedPage.screenshot({ path: file, fullPage: false });
      report.screenshots.push(path.basename(file));
      const ok = summary.ok && expected.total === 2 && expected.success === 2 && expected.warnings === 1 && expected.failure === 0 &&
        reducedComplete.heading === '全部完成' && /A07/.test(reducedComplete.warningDetail) && /缺少盖章页/.test(reducedComplete.warningDetail) &&
        copy.ok && retry.ok;
      return { ok, detail: ok ? `summary="${reducedComplete.summary}"; warning="${reducedComplete.warningDetail}"` : `${summary.errors.join(', ')} ${copy.errors.join(', ')} ${retry.errors.join(', ')}; summary="${reducedComplete.summary}"` };
    });
    await reducedContext.close();

    record('page-errors', report.pageErrors.length === 0, report.pageErrors.join('; ') || 'none');
    record('console-errors', report.consoleErrors.length === 0, report.consoleErrors.join('; ') || 'none');
    record('external-requests', report.externalRequests.length === 0, report.externalRequests.map(item => item.url).join('; ') || 'none');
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
    console.log('node verification/evaluation/verify-batch.mjs --root <dir> --page <review.html> --out <new-dir>\nDrives the reference review/archive page with two selected files: layout clearance/first-screen records, immediate selection/state, staged unknown progress, partial failure with visible name/reason/retry, safe retry only for failed work, completion result and warning detail with no retry prompt, reduced motion, and no empty-selection placeholder. Writes screenshots + report.json. Never edits sources.');
    process.exit(0);
  }
  try {
    if (!options.root || !options.out) throw new Error('verify-batch requires --root and --out (see --help)');
    const report = await verifyBatch({ root: options.root, page: options.page || 'review.html', out: options.out });
    console.log(JSON.stringify({ ok: report.ok, checks: report.checks, errors: report.errors, report: path.join(path.resolve(options.out), 'report.json') }, null, 2));
    process.exitCode = report.ok ? 0 : 1;
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
