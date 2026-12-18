import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { validate } from '../scripts/validate.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const install = (...args) => spawnSync(process.execPath, [path.join(root, 'scripts/install.mjs'), ...args], { encoding: 'utf8' });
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
  assert.deepEqual(validate(dir, { preservation: false }).errors, []);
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
  const errors = validate(dir, { preservation: false }).errors.join('\n');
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
