import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { validate } from '../scripts/validate.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const install = (...args) => spawnSync(process.execPath, [path.join(root, 'scripts/install.mjs'), '--profile', 'legacy', ...args], { encoding: 'utf8' });
function project(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-design-中文 space-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test('copy is dry-run safe, self-contained, idempotent and preserves unrelated files', t => {
  const dir = project(t);
  fs.writeFileSync(path.join(dir, 'user.txt'), 'keep');
  assert.equal(install('--target', dir, '--dry-run', '--agents').status, 0);
  assert.deepEqual(fs.readdirSync(dir), ['user.txt']);
  const result = install('--target', dir, '--agents');
  assert.equal(result.status, 0, result.stderr);
  assert.equal(fs.readdirSync(path.join(dir, '.agents/skills')).length, 6);
  for (const resource of [
    ['cheatsheets/motion-patterns.md', '.ai-design/cheatsheets/motion-patterns.md'],
    ['skills/crafting-interface-motion/references/spatial-continuity.md', '.agents/skills/crafting-interface-motion/references/spatial-continuity.md'],
    ['skills/shaping-products/references/scenario-playbooks.md', '.agents/skills/shaping-products/references/scenario-playbooks.md'],
    ['skills/building-interface-systems/references/token-adherence.md', '.agents/skills/building-interface-systems/references/token-adherence.md']
  ]) {
    assert.deepEqual(fs.readFileSync(path.join(dir, resource[1])), fs.readFileSync(path.join(root, resource[0])));
  }
  assert.ok(fs.existsSync(path.join(dir, '.ai-design/verification/web/contracts.spec.mjs')));
  assert.ok(!fs.existsSync(path.join(dir, '.ai-design/verification/web/node_modules')));
  assert.ok(!fs.existsSync(path.join(dir, '.ai-design/verification/desktop/wpf/bin')));
  assert.deepEqual(validate(dir, { preservation: false, distribution: true }).errors, []);
  assert.equal(install('--target', dir, '--agents').status, 0);
  assert.equal(fs.readFileSync(path.join(dir, 'user.txt'), 'utf8'), 'keep');
});

test('a late collision refuses all installation and preserves the existing AGENTS file', t => {
  const dir = project(t);
  fs.writeFileSync(path.join(dir, 'AGENTS.md'), '# Existing rules\n');
  const result = install('--target', dir, '--agents');
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Collision/);
  assert.deepEqual(fs.readdirSync(dir), ['AGENTS.md']);
  assert.equal(fs.readFileSync(path.join(dir, 'AGENTS.md'), 'utf8'), '# Existing rules\n');
});

test('edited installed skill is never overwritten', t => {
  const dir = project(t);
  assert.equal(install('--target', dir).status, 0);
  const file = path.join(dir, '.agents/skills/shaping-products/SKILL.md');
  fs.appendFileSync(file, '\nUser rule.\n');
  assert.equal(install('--target', dir).status, 1);
  assert.match(fs.readFileSync(file, 'utf8'), /User rule/);
});

test('junction install and rerun work without copying, including Claude host', t => {
  const dir = project(t);
  const result = install('--target', dir, '--mode', 'link', '--host', 'claude');
  assert.equal(result.status, 0, result.stderr);
  const linked = path.join(dir, '.claude/skills/shaping-products');
  assert.ok(fs.lstatSync(linked).isSymbolicLink());
  assert.equal(fs.realpathSync(linked), fs.realpathSync(path.join(root, 'skills/shaping-products')));
  assert.equal(install('--target', dir, '--mode', 'link', '--host', 'claude').status, 0);
});

test('parent junction and dangling destination cannot redirect or destroy files', t => {
  const dir = project(t);
  const other = project(t);
  fs.symlinkSync(other, path.join(dir, '.agents'), process.platform === 'win32' ? 'junction' : 'dir');
  assert.equal(install('--target', dir).status, 1);
  assert.deepEqual(fs.readdirSync(other), []);
  fs.unlinkSync(path.join(dir, '.agents'));
  fs.mkdirSync(path.join(dir, '.agents/skills'), { recursive: true });
  const link = path.join(dir, '.agents/skills/shaping-products');
  fs.symlinkSync(path.join(other, 'missing'), link, process.platform === 'win32' ? 'junction' : 'dir');
  assert.equal(install('--target', dir, '--mode', 'link').status, 1);
  assert.ok(fs.lstatSync(link).isSymbolicLink());
});

test('invalid modes, missing target and installing into the system fail', () => {
  assert.equal(install('--mode', 'overwrite').status, 1);
  assert.equal(install('--target', root).status, 1);
  assert.equal(install('--wat').status, 1);
});

test('validator detects bad UTF-8, empty content, broken links and anchors', t => {
  const dir = project(t);
  fs.writeFileSync(path.join(dir, 'index.md'), '# Exists\n[missing](absent.md)\n[bad](#absent)\n[ref][lost]\n[html](page.html#missing)\n');
  fs.writeFileSync(path.join(dir, 'page.html'), '<p id="present">Fixture</p>\n');
  fs.writeFileSync(path.join(dir, 'invalid.txt'), Buffer.from([0xc3, 0x28]));
  fs.writeFileSync(path.join(dir, 'empty.txt'), '');
  fs.mkdirSync(path.join(dir, 'case-studies'));
  fs.writeFileSync(path.join(dir, 'case-studies', 'wrong.png'), 'download failed');
  const errors = validate(dir, { preservation: false }).errors.join('\n');
  assert.match(errors, /Invalid media signature: .*wrong.png/);
  assert.match(errors, /UTF-8/);
  assert.match(errors, /Empty/);
  assert.match(errors, /Broken link/);
  assert.match(errors, /Broken anchor/);
  assert.match(errors, /Missing link definition/);
  assert.match(errors, /page.html#missing/);
});

test('contrast CLI returns real threshold and argument outcomes', () => {
  const script = path.join(root, 'skills/building-interface-systems/scripts/contrast.mjs');
  const run = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });
  assert.equal(run('#000000', '#FFFFFF', '21').status, 0);
  assert.equal(run('#FFFFFF', '#FFFFFF', '4.5').status, 1);
  assert.equal(run('transparent', '#FFFFFF', '4.5').status, 2);
  assert.equal(run('--help').status, 0);
});

test('every original is preserved and distribution links and syntax resolve', () => {
  const result = validate(root);
  assert.deepEqual(result.errors, []);
});

test('both copy hosts install every pillar and platform recipe into a fresh Git project', t => {
  const excluded = new Set(['node_modules', 'bin', 'obj', 'test-results', 'playwright-report']);
  function compare(source, destination) {
    for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
      if (excluded.has(entry.name)) { assert.ok(!fs.existsSync(path.join(destination, entry.name))); continue; }
      const from = path.join(source, entry.name);
      const to = path.join(destination, entry.name);
      if (entry.isDirectory()) compare(from, to);
      else assert.deepEqual(fs.readFileSync(to), fs.readFileSync(from), to);
    }
  }
  for (const host of ['agents', 'claude']) {
    const dir = project(t);
    assert.equal(spawnSync('git', ['init', '--quiet', dir]).status, 0);
    const result = install('--target', dir, '--host', host, '--agents');
    assert.equal(result.status, 0, result.stderr);
    compare(path.join(root, 'skills'), path.join(dir, `.${host}/skills`));
    for (const folder of ['cheatsheets', 'integrations', 'templates', 'verification', 'engineering', 'tools', 'skills']) compare(path.join(root, folder), path.join(dir, '.ai-design', folder));
    assert.deepEqual(validate(dir, { preservation: false, distribution: true }).errors, []);
    // A removed entrypoint and a deleted but unlinked recipe must both fail.
    fs.rmSync(path.join(dir, '.ai-design/skills/refining-interface-copy'), { recursive: true });
    fs.rmSync(path.join(dir, '.ai-design/verification/mobile/smoke.yaml'));
    const errors = validate(dir, { preservation: false, distribution: true }).errors.join('\n');
    assert.match(errors, /exactly six/);
    assert.match(errors, /Missing distribution resource: .*smoke.yaml/);
  }
});

test('skill frontmatter, trigger and context budgets reject near-valid regressions', t => {
  const dir = project(t);
  const folder = path.join(dir, 'skills/testing-contracts');
  fs.mkdirSync(folder, { recursive: true });
  const file = path.join(folder, 'SKILL.md');
  const valid = '---\nname: testing-contracts\ndescription: "Tests contracts. Use when checking skills."\n---\n\n# Check contracts\n';
  for (const content of [valid, valid.replaceAll('\n', '\r\n'), valid.replace('Use when', 'Use after')]) {
    fs.writeFileSync(file, content);
    assert.deepEqual(validate(dir, { preservation: false }).errors, []);
  }
  for (const [content, expected] of [
    [valid.replace('name: testing-contracts\n', ''), /name\/frontmatter/],
    [valid.replace('testing-contracts', 'testing--contracts'), /name\/frontmatter/],
    [valid.replace('\n---\n\n#', '\n\n#'), /name\/frontmatter/],
    [valid.replace('Tests contracts. Use when checking skills.', 'Tests contracts.'), /description\/trigger/],
    [valid.replace('Tests contracts. Use when checking skills.', `Use when ${'x'.repeat(1024)}`), /description\/trigger/],
    [valid.replace('Tests contracts.', 'Tests "unescaped" contracts.'), /description\/trigger/],
    [valid.replace('\n---\n\n#', '\nmcpServers: {}\n---\n\n#'), /name\/frontmatter/],
    [valid + '\n'.repeat(161), /entrypoint budget/],
    [valid + 'x'.repeat(12000), /entrypoint budget/]
  ]) {
    fs.writeFileSync(file, content);
    assert.match(validate(dir, { preservation: false }).errors.join('\n'), expected);
  }
});

test('preservation cannot pass by dropping manifest entries or altering original bytes', t => {
  const dir = project(t);
  const source = fs.readFileSync(path.join(root, 'archive/originals.sha256.json'));
  assert.equal(createHash('sha256').update(source).digest('hex'), 'bec3caf6bd0f0aefda5a010765c7c57e1b1f40f58ba364e7a403335b93e7ecb7');
  const entries = JSON.parse(source);
  assert.equal(entries.length, 35);
  fs.mkdirSync(path.join(dir, 'archive'));
  const manifest = path.join(dir, 'archive/originals.sha256.json');
  fs.writeFileSync(manifest, '[]\n');
  assert.match(validate(dir, { distribution: false }).errors.join('\n'), /Preservation manifest changed/);
  fs.writeFileSync(manifest, source);
  for (const entry of entries) {
    const file = path.join(dir, entry.preservedAt);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.copyFileSync(path.join(root, entry.preservedAt), file);
  }
  // The preserved research doc links to the current policy, outside the preservation set.
  fs.mkdirSync(path.join(dir, 'templates'), { recursive: true });
  fs.copyFileSync(path.join(root, 'templates/AGENTS.md'), path.join(dir, 'templates/AGENTS.md'));
  assert.deepEqual(validate(dir, { distribution: false }).errors, []);
  fs.appendFileSync(path.join(dir, entries[0].preservedAt), '\nChanged\n');
  assert.match(validate(dir, { distribution: false }).errors.join('\n'), /Original changed\/lost/);
});

test('active shared code paths resolve in source and installed layouts without requiring provenance', t => {
  for (const layout of ['skills', '.agents/skills', '.claude/skills']) {
    const dir = project(t);
    const folder = path.join(dir, layout, 'testing-contracts');
    fs.mkdirSync(folder, { recursive: true });
    const resources = layout === 'skills' ? dir : path.join(dir, '.ai-design');
    fs.mkdirSync(path.join(resources, 'templates'), { recursive: true });
    fs.writeFileSync(path.join(resources, 'templates/real.md'), '# Real\n');
    const file = path.join(folder, 'SKILL.md');
    const header = '---\nname: testing-contracts\ndescription: "Tests routing. Use when validating references."\n---\n';
    const body = '\n## Required\nUse `templates/real.md` (installed: `.ai-design/templates/real.md`).\n## Conditional\nOnly for a matching problem.\n## Work\nCheck the task.\n## Provenance\nSource `docs/not-distributed.md` is optional research.\n';
    fs.writeFileSync(file, header + body);
    assert.deepEqual(validate(dir, { preservation: false }).errors, []);
    for (const broken of ['templates/typo.md', '.ai-design/templates/typo.md', 'templates/../../outside.md']) {
      fs.writeFileSync(file, header + body.replace('templates/real.md', broken));
      assert.match(validate(dir, { preservation: false }).errors.join('\n'), /Broken resource reference/);
    }
  }
});

test('distribution rejects lost reading tiers and overgrown canonical entrypoints', t => {
  const dir = project(t);
  fs.cpSync(path.join(root, 'skills'), path.join(dir, 'skills'), { recursive: true });
  for (const name of ['templates', 'integrations', 'cheatsheets', 'verification', 'engineering', 'tools', 'entry', 'design/atlas']) {
    fs.cpSync(path.join(root, name), path.join(dir, name), { recursive: true, filter: file => !['node_modules', 'bin', 'obj', 'test-results', 'playwright-report'].includes(path.basename(file)) });
  }
  assert.deepEqual(validate(dir, { preservation: false, distribution: true }).errors, []);
  const file = path.join(dir, 'skills/shaping-products/SKILL.md');
  const original = fs.readFileSync(file, 'utf8');
  fs.writeFileSync(file, original.replace('## Conditional', '## Miscellaneous'));
  assert.match(validate(dir, { preservation: false, distribution: true }).errors.join('\n'), /Reading tiers/);
  fs.writeFileSync(file, original + '\n'.repeat(49));
  assert.match(validate(dir, { preservation: false, distribution: true }).errors.join('\n'), /entrypoint budget/);
});

test('installer refuses a source with broken active references before touching the destination', t => {
  const source = project(t);
  fs.cpSync(root, source, { recursive: true, filter: file => !['.git', '.amp', 'node_modules', 'bin', 'obj', 'test-results', 'playwright-report'].includes(path.basename(file)) });
  const file = path.join(source, 'skills/shaping-products/SKILL.md');
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('integrations/skill-coexistence.md', 'integrations/missing.md'));
  const destination = project(t);
  fs.writeFileSync(path.join(destination, 'user.txt'), 'keep');
  const result = spawnSync(process.execPath, [path.join(source, 'scripts/install.mjs'), '--target', destination], { encoding: 'utf8' });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Invalid distribution source/);
  assert.deepEqual(fs.readdirSync(destination), ['user.txt']);
});
