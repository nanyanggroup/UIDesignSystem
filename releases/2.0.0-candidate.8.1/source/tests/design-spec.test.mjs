import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { checkDesignSpec, emitCss, generateCss, flattenTokens } from '../tools/design-spec.mjs';
import { validate } from '../scripts/validate.mjs';
import { checkBatchSummary, checkRetryPrompt, checkCompletionCopy, isPrototypeControl, parseBatchSummary } from '../verification/evaluation/checks.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const exampleRoot = path.join(root, 'verification/design-system');
const specSource = path.join(exampleRoot, 'design-spec.json');
const cli = (...args) => spawnSync(process.execPath, [path.join(root, 'tools/design-spec.mjs'), ...args], { encoding: 'utf8' });
function temp(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'productcraft-spec-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}
function copyExample(t) {
  const dir = temp(t);
  fs.cpSync(exampleRoot, dir, { recursive: true });
  return dir;
}
const readSpec = dir => JSON.parse(fs.readFileSync(path.join(dir, 'design-spec.json'), 'utf8'));
const writeSpec = (dir, spec) => fs.writeFileSync(path.join(dir, 'design-spec.json'), JSON.stringify(spec, null, 2) + '\n');

test('a comparison binds its distinguishing fields to an actual page and decision', t => {
  const dir = copyExample(t);
  const spec = readSpec(dir);
  const comparison = { page: spec.project.pages[0], decision: spec.decisions[0].id, columns: ['name', 'unit'], distinguishBy: ['unit'] };
  for (const change of [{}, { page: 'missing.html' }, { decision: 'missing-id' }, { distinguishBy: ['quantity'] }, { minClearance: 0 }, { minClearance: '8' }]) {
    spec.components.comparison = { ...comparison, ...change };
    writeSpec(dir, spec);
    const result = checkDesignSpec({ root: dir, specPath: path.join(dir, 'design-spec.json') });
    assert.equal(result.ok, !Object.keys(change).length, JSON.stringify(result.errors));
  }
});

test('legacy checks preserve sources and reject a different stylesheet with the same suffix', t => {
  const root = copyExample(t);
  const specPath = path.join(root, 'design-spec.json');
  const spec = readSpec(root);
  spec.schemaVersion = 1;
  for (const decision of spec.decisions) {
    for (const key of ['kind', 'tradeoff', 'counterexample', 'reversal']) delete decision[key];
    for (const e of decision.evidence) delete e.note;
  }
  writeSpec(root, spec);
  const result = checkDesignSpec({ root, specPath });
  assert.ok(result.ok && result.migrationRequired);
  assert.deepEqual(readSpec(root), spec);
  const file = path.join(root, spec.project.pages[0]);
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('href="tokens.css"', 'href="old-tokens.css"'));
  assert.match(checkDesignSpec({ root, specPath }).errors.join(' '), /does not load/);
});

test('example design spec emits stable semantic tokens and passes its own check', () => {
  const spec = readSpec(exampleRoot);
  const tokens = flattenTokens(spec.tokens);
  assert.equal(tokens['--color-action'], '#1F5A4E');
  assert.equal(tokens['--color-brand'], '#1D5B4E');
  assert.equal(tokens['--layout-max-width'], '72rem');
  assert.equal(tokens['--layout-filter-width'], '14rem');
  assert.equal(tokens['--type-display-size'], '1.75rem');
  assert.equal(tokens['--type-item-weight'], '500');
  assert.ok(!/Noto Serif/.test(tokens['--font-ui']));
  assert.equal(spec.schemaVersion, 2);
  assert.deepEqual([...new Set(spec.decisions.map(d => d.kind))].sort(), ['assumption', 'preference', 'spec']);
  assert.ok(spec.decisions.every(d => d.tradeoff.trim() && d.counterexample.trim() && d.reversal.trim()));
  assert.ok(!Object.values(spec.tokens.type).some(style => String(style.weight) === '600'), 'use real 400/500/700 faces, not a 600 fallback');
  assert.equal(tokens['--motion-ease-linear'], 'linear');
  assert.equal(tokens['--type-numeric-font-variant-numeric'], 'tabular-nums');
  assert.ok(Object.values(tokens).every(value => !value.includes('[object Object]')));
  const css = generateCss(spec);
  assert.ok(css.includes('--density-card-padding: var(--space-5);'));
  assert.equal(fs.readFileSync(path.join(exampleRoot, 'tokens.css'), 'utf8'), css);
  const result = checkDesignSpec({ specPath: specSource, root: exampleRoot });
  assert.equal(result.ok, true, result.errors.join('\n'));
  assert.equal(result.tokens, Object.keys(tokens).length);
  assert.deepEqual(result.exceptionsUsed, []);
  const cliResult = cli('check', '--spec', specSource, '--root', exampleRoot);
  assert.equal(cliResult.status, 0, cliResult.stdout + cliResult.stderr);
});

test('spec changes propagate through emit and a stale stylesheet is rejected', t => {
  const dir = copyExample(t);
  const spec = readSpec(dir);
  spec.tokens.color.action = '#123456';
  spec.project.version = '1.0.1';
  writeSpec(dir, spec);
  const stale = checkDesignSpec({ specPath: path.join(dir, 'design-spec.json'), root: dir });
  assert.equal(stale.ok, false);
  assert.match(stale.errors.join('\n'), /Generated stylesheet is stale/);
  const emit = cli('emit', '--spec', path.join(dir, 'design-spec.json'), '--css', path.join(dir, 'tokens.css'));
  assert.equal(emit.status, 0, emit.stderr);
  const css = fs.readFileSync(path.join(dir, 'tokens.css'), 'utf8');
  assert.match(css, /--color-action: #123456;/);
  assert.match(css, /version 1\.0\.1/);
  // Both declared pages load the one generated stylesheet and consume the semantic role.
  for (const page of spec.project.pages) {
    const html = fs.readFileSync(path.join(dir, page), 'utf8');
    assert.match(html, /<link rel="stylesheet" href="tokens\.css">/);
  }
  assert.match(fs.readFileSync(path.join(dir, 'app.css'), 'utf8'), /background: var\(--color-action\)/);
  const fresh = checkDesignSpec({ specPath: path.join(dir, 'design-spec.json'), root: dir });
  assert.equal(fresh.ok, true, fresh.errors.join('\n'));
  // Emit refuses an invalid spec and leaves the existing stylesheet untouched.
  spec.tokens.color = undefined;
  writeSpec(dir, spec);
  const badEmit = cli('emit', '--spec', path.join(dir, 'design-spec.json'), '--css', path.join(dir, 'tokens.css'));
  assert.equal(badEmit.status, 1);
  assert.match(badEmit.stderr, /tokens\.color: required group/);
  assert.match(fs.readFileSync(path.join(dir, 'tokens.css'), 'utf8'), /--color-action: #123456;/);
});

test('raw values in shared CSS and inline styles fail until an exact scoped exception is declared', t => {
  const dir = copyExample(t);
  const cssFile = path.join(dir, 'app.css');
  const originalCss = fs.readFileSync(cssFile, 'utf8');
  fs.appendFileSync(cssFile, '\n.bad-example {\n  color: #ff0000;\n  padding: 13px;\n  font-size: 14px;\n  transition: opacity 90ms linear;\n}\n');
  const first = checkDesignSpec({ specPath: path.join(dir, 'design-spec.json'), root: dir });
  assert.equal(first.ok, false);
  const joined = first.errors.join('\n');
  assert.match(joined, /\.bad-example.*color: #ff0000 \(raw color literal/);
  assert.match(joined, /\.bad-example.*padding: 13px \(spacing\/density/);
  assert.match(joined, /\.bad-example.*font-size: 14px \(font-size must use a type token\)/);
  assert.match(joined, /\.bad-example.*transition: opacity 90ms linear \(motion timing\/easing/);

  const spec = readSpec(dir);
  const makeException = (id, property, value) => ({
    id, file: 'app.css', selector: '.bad-example', property, value,
    reason: 'scoped test exception', scope: 'one test selector only', reviewAfter: 'remove after test'
  });
  spec.exceptions.push(
    makeException('X-02', 'color', '#ff0000'),
    makeException('X-03', 'padding', '13px'),
    makeException('X-04', 'font-size', '14px'),
    makeException('X-05', 'transition', 'opacity 90ms linear')
  );
  writeSpec(dir, spec);
  const covered = checkDesignSpec({ specPath: path.join(dir, 'design-spec.json'), root: dir });
  assert.equal(covered.ok, true, covered.errors.join('\n'));
  assert.deepEqual(covered.exceptionsUsed.sort(), ['X-02', 'X-03', 'X-04', 'X-05']);

  // A value/selector mismatch does not silently waive another declaration.
  spec.exceptions.find(ex => ex.id === 'X-02').value = '#00ff00';
  writeSpec(dir, spec);
  const mismatch = checkDesignSpec({ specPath: path.join(dir, 'design-spec.json'), root: dir });
  assert.equal(mismatch.ok, false);
  assert.match(mismatch.errors.join('\n'), /\.bad-example.*color: #ff0000/);
  assert.match(mismatch.errors.join('\n'), /Exception X-02 did not match/);

  // Inline styles on a declared page are scanned too.
  fs.writeFileSync(cssFile, originalCss);
  spec.exceptions = [];
  writeSpec(dir, spec);
  const htmlFile = path.join(dir, 'browse.html');
  const originalHtml = fs.readFileSync(htmlFile, 'utf8');
  fs.writeFileSync(htmlFile, originalHtml.replace('</main>', '<p style="color: #abcdef; padding: 11px">inline</p></main>'));
  const inline = checkDesignSpec({ specPath: path.join(dir, 'design-spec.json'), root: dir });
  assert.equal(inline.ok, false);
  assert.match(inline.errors.join('\n'), /browse\.html \[inline style\] color: #abcdef/);
  assert.match(inline.errors.join('\n'), /browse\.html \[inline style\] padding: 11px/);
  fs.writeFileSync(htmlFile, originalHtml);
});

test('spec check rejects missing page links, duplicate pages and unused exceptions', t => {
  const dir = copyExample(t);
  const spec = readSpec(dir);
  spec.project.pages.push('browse.html');
  writeSpec(dir, spec);
  assert.match(checkDesignSpec({ specPath: path.join(dir, 'design-spec.json'), root: dir }).errors.join('\n'), /duplicate page/);
  spec.project.pages = ['browse.html', 'missing.html'];
  writeSpec(dir, spec);
  const missing = checkDesignSpec({ specPath: path.join(dir, 'design-spec.json'), root: dir }).errors.join('\n');
  assert.match(missing, /Missing project page: missing\.html/);
  spec.project.pages = ['browse.html', 'review.html'];
  spec.exceptions.push({
    id: 'X-99', file: 'app.css', selector: '.never', property: 'color', value: '#111111',
    reason: 'unused', scope: 'none', reviewAfter: 'now'
  });
  writeSpec(dir, spec);
  assert.match(checkDesignSpec({ specPath: path.join(dir, 'design-spec.json'), root: dir }).errors.join('\n'), /Exception X-99 did not match/);
  const htmlFile = path.join(dir, 'review.html');
  fs.writeFileSync(htmlFile, fs.readFileSync(htmlFile, 'utf8').replace('<link rel="stylesheet" href="tokens.css">', ''));
  spec.exceptions = [];
  writeSpec(dir, spec);
  assert.match(checkDesignSpec({ specPath: path.join(dir, 'design-spec.json'), root: dir }).errors.join('\n'), /Page does not load tokens\.css: review\.html/);
});

test('spec schema requires layered evidence, non-applicability and complete component/token contracts', () => {
  const base = readSpec(exampleRoot);
  const errorsFor = mutate => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'productcraft-schema-'));
    try {
      const spec = structuredClone(base);
      mutate(spec);
      fs.writeFileSync(path.join(dir, 'design-spec.json'), JSON.stringify(spec));
      return checkDesignSpec({ specPath: path.join(dir, 'design-spec.json'), root: exampleRoot }).errors.join('\n');
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  };
  assert.match(errorsFor(s => { s.schemaVersion = 3; }), /schemaVersion: expected 1 or 2/);
  assert.match(errorsFor(s => { s.decisions[0].layer = 'mood'; }), /decisions\[0\]\.layer/);
  assert.match(errorsFor(s => { delete s.decisions[0].kind; }), /decisions\[0\]\.kind/);
  assert.match(errorsFor(s => { s.decisions[0].kind = 'guess'; }), /decisions\[0\]\.kind/);
  assert.match(errorsFor(s => { s.decisions[0].appliesWhen = ''; }), /appliesWhen: required/);
  assert.match(errorsFor(s => { s.decisions[0].doesNotApplyWhen = ''; }), /doesNotApplyWhen: required/);
  assert.match(errorsFor(s => { s.decisions[0].tradeoff = ''; }), /tradeoff: required/);
  assert.match(errorsFor(s => { s.decisions[0].counterexample = ''; }), /counterexample: required/);
  assert.match(errorsFor(s => { s.decisions[0].reversal = ''; }), /reversal: required/);
  assert.match(errorsFor(s => { s.decisions[0].evidence = []; }), /evidence: kind, ref and note required/);
  assert.match(errorsFor(s => { delete s.decisions[0].evidence[0].note; }), /evidence: kind, ref and note required/);
  assert.match(errorsFor(s => { s.decisions.find(d => d.kind === 'assumption').status = 'approved'; }), /assumption decisions must have status trial/);
  assert.match(errorsFor(s => { s.decisions.find(d => d.layer === 'experimental').status = 'approved'; }), /experimental decisions must have status trial/);
  assert.match(errorsFor(s => { s.components.button.placement = ''; }), /components\.button\.placement/);
  assert.match(errorsFor(s => { s.components.button.states = ['default']; }), /components\.button\.states/);
  assert.match(errorsFor(s => { delete s.tokens.motion.durationStage; }), /tokens\.motion\.durationStage/);
  assert.match(errorsFor(s => { s.tokens.type.body.family = 'missing'; }), /references unknown font missing/);
  assert.match(errorsFor(s => { s.tokens.color.action = '#fff; } body{display:none}'; }), /unsafe CSS value/);
  assert.match(errorsFor(s => { s.project.pages = ['../escape.html']; }), /unsafe page path/);
  assert.match(errorsFor(s => { s.decisions = s.decisions.filter(d => d.layer !== 'product'); }), /at least one product decision/);
});

test('batch summary checker distinguishes nested warning subsets from duplicate counts and retry prompts', () => {
  const partial = checkBatchSummary('本次归档 4 项：成功 3 项（含 1 项有警告），失败 1 项。', { total: 4, success: 3, warnings: 1, failure: 1, pending: 0 });
  assert.equal(partial.ok, true, partial.errors.join(', '));
  assert.deepEqual(partial.parsed.nestedWarnings, 1);
  assert.equal(partial.parsed.standaloneWarnings, 0);

  const complete = checkBatchSummary('本次归档 4 项：成功 4 项（含 1 项有警告）。', { total: 4, success: 4, warnings: 1, failure: 0, pending: 0 });
  assert.equal(complete.ok, true, complete.errors.join(', '));

  const duplicate = checkBatchSummary('本次归档 4 项：成功 3 项 · 有警告 1 项 · 失败 1 项。', { total: 4, success: 3, warnings: 1, failure: 1, pending: 0 });
  assert.equal(duplicate.ok, false);
  assert.ok(duplicate.errors.includes('duplicate-warning-count'));
  assert.ok(duplicate.errors.includes('warning-must-be-subset-of-success'));
  assert.ok(duplicate.errors.includes('summary-counts-do-not-add-up'));

  const auditC4 = checkBatchSummary('批次 4 份资料 · 已处理 3 份 · 成功 2 · 有警告 1 · 失败 1 · 未开始 1', { total: 4, success: 2, warnings: 1, failure: 1, pending: 1 });
  assert.equal(auditC4.ok, false);
  assert.ok(auditC4.errors.includes('duplicate-warning-count'));
  assert.ok(auditC4.errors.includes('summary-warning-mismatch'));

  const missingTotal = checkBatchSummary('成功 2 项（其中 1 项有警告），失败 1 项', { total: 3, success: 2, warnings: 1, failure: 1 });
  assert.ok(missingTotal.errors.includes('summary-total-missing'));

  const standaloneWhenExpectedZero = checkBatchSummary('本次归档 2 项：成功 2 项 · 有警告 0 项', { total: 2, success: 2, warnings: 0, failure: 0 });
  assert.equal(standaloneWhenExpectedZero.ok, true, standaloneWhenExpectedZero.errors.join(', '));
  assert.equal(parseBatchSummary('本次归档 2 项：成功 2 项 · 有警告 0 项').standaloneWarnings, 0);

  const okRetry = checkRetryPrompt({ visibleText: '已停止：1 项未完成，重试只处理未完成项', controls: ['重试未完成项（1）'], allSucceeded: false });
  assert.equal(okRetry.ok, true);
  const staleControl = checkRetryPrompt({ visibleText: '全部完成', controls: ['重试未完成项（1）'], allSucceeded: true });
  assert.ok(staleControl.errors.includes('retry-control-still-visible-after-success'));
  const staleCopy = checkRetryPrompt({ visibleText: '全部完成，可以从上次结果继续处理。', controls: [], allSucceeded: true });
  assert.ok(staleCopy.errors.includes('retry-prompt-still-visible-after-success'));
  assert.equal(checkRetryPrompt({ visibleText: '全部完成，可以从上次结果继续处理。', controls: [], allSucceeded: false }).ok, true);

  const goodCompletion = checkCompletionCopy({
    visibleText: '全部完成 本次归档 2 项：成功 2 项（含 1 项有警告）。未消除警告：A07 差旅补充凭证（缺少盖章页）。已归档 2 项',
    expectedWarnings: ['A07', '缺少盖章页']
  });
  assert.equal(goodCompletion.ok, true, goodCompletion.errors.join(', '));
  const placeholderCompletion = checkCompletionCopy({
    visibleText: '全部完成 已选 0 项 归档包：尚未选择资料',
    expectedWarnings: ['缺少盖章页']
  });
  assert.equal(placeholderCompletion.ok, false);
  assert.ok(placeholderCompletion.errors.includes('empty-selection-placeholder-after-completion'));
  assert.ok(placeholderCompletion.errors.includes('missing-warning-detail:缺少盖章页'));
});

test('prototype control patterns catch demo controls without rejecting legitimate safety disclosure', () => {
  for (const label of ['演示场景', '方向 A', '重置演示', '场景预览', '首次打开', '切换到回来继续', 'Reset demo', 'Prototype controls']) {
    assert.equal(isPrototypeControl(label), true, label);
  }
  for (const label of ['本地示例 · 未连接真实云盘', '添加资料', '归档所选', '去核对', '清除筛选', '推荐', '逐项核对']) {
    assert.equal(isPrototypeControl(label), false, label);
  }
});

test('installed distribution validates the design spec route and generated example tokens', t => {
  const target = temp(t);
  const install = spawnSync(process.execPath, [path.join(root, 'scripts/install.mjs'), '--target', target], { encoding: 'utf8' });
  assert.equal(install.status, 0, install.stderr);
  assert.deepEqual(validate(target, { preservation: false, distribution: true }).errors, []);
  const entry = path.join(target, '.agents/skills/using-productcraft/SKILL.md');
  const entryText = fs.readFileSync(entry, 'utf8');
  fs.writeFileSync(entry, entryText.replaceAll('templates/design-spec.md', 'templates/missing.md'));
  const entryErrors = validate(target, { preservation: false, distribution: true }).errors.join('\n');
  assert.match(entryErrors, /Broken resource reference/);
  assert.match(entryErrors, /Missing design spec route/);
  fs.writeFileSync(entry, entryText);
  const tokens = path.join(target, '.ai-design/verification/design-system/tokens.css');
  fs.appendFileSync(tokens, '\n:root { --color-action: #000000; }\n');
  assert.match(validate(target, { preservation: false, distribution: true }).errors.join('\n'), /Design spec: Generated stylesheet is stale/);
});
