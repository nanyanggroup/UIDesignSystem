import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { validate } from '../scripts/validate.mjs';

const installer = new URL('../scripts/standalone-install.mjs', import.meta.url);
const manifest = 'package-manifest.json';
const entry = 'using-productcraft';
const resource = '资料/说明 文档.bin';
const hash = file => createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const release = path.resolve(import.meta.dirname, '../release');
const unified = path.join(release, entry);

test('the movable release has one host entry and both modes', t => {
  assert.deepEqual(fs.readdirSync(release), [entry]);
  const { run, discovered, target } = fixture(t);
  run(unified, 'install');
  run(unified, 'check');
  assert.deepEqual(discovered(), [path.join(entry, 'SKILL.md')]);
  assert.deepEqual(validate(target, { portable: true }).errors, []);
  const body = fs.readFileSync(path.join(target, 'SKILL.md'), 'utf8');
  assert.equal(body.split('\n')[1], `name: ${entry}`);
  assert.equal(hash(path.join(target, 'manage.mjs')), hash(installer));
  for (const mode of ['core', 'pro']) {
    assert.ok(body.includes('`' + mode + '/guide.md`'));
    assert.ok(fs.existsSync(path.join(target, mode, 'guide.md')));
    const result = spawnSync(process.execPath, [path.join(target, mode, 'tools/route.mjs'), '--check'], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    assert.ok(JSON.parse(result.stdout).ok);
  }
});

test('portable checks reject settings links, private evidence and cross-mode dependencies', t => {
  const { target } = fixture(t);
  for (const mode of ['core', 'pro']) {
    fs.mkdirSync(path.join(target, mode), { recursive: true });
    fs.writeFileSync(path.join(target, mode, 'guide.md'), 'Local guide');
  }
  fs.copyFileSync(path.join(unified, 'SKILL.md'), path.join(target, 'SKILL.md'));
  const check = () => validate(target, { portable: true }).errors;
  assert.deepEqual(check(), []);
  fs.appendFileSync(path.join(target, 'SKILL.md'), '[guide](core/guide.md)');
  fs.writeFileSync(path.join(target, 'core/guide.md'), '[other](../pro/guide.md) `templates/missing.md`');
  fs.writeFileSync(path.join(target, 'pro/guide.md'), 'https://ampcode.com/settings/references/sample.md');
  fs.writeFileSync(path.join(target, 'core/design-spec.json'), JSON.stringify({ decisions: [{ evidence: [{ ref: '.amp/in/artifacts/old.png' }] }] }));
  const errors = check().join('\n');
  for (const pattern of [/clickable/, /Broken package link/, /missing\.md/, /Nonportable reference: pro/, /old\.png/]) assert.match(errors, pattern);
});

test('Pro distinguishes inspection, personal records and explicit authorization', () => {
  const lookup = text => JSON.parse(spawnSync(process.execPath, [path.join(unified, 'pro/tools/look.mjs'), text], { encoding: 'utf8' }).stdout);
  const read = lookup('按编号逐件查看，只读不写入');
  assert.equal(read.component, undefined);
  assert.doesNotMatch(read.consequence, /逐一写入|撤销/);
  assert.equal(lookup('按编号查找，只读预览后再逐件提交').component.mode, 'authorize');
  assert.equal(lookup('按编号查找，逐件收藏，不需要审批').component.mode, 'mark');
  assert.equal(lookup('按编号查找，逐件提交，禁止写入').component, undefined);
});

for (const channel of ['default', 'trial']) {
  test(`${channel} keeps risk, approval and evidence separate from the size of the change`, async () => {
    const mode = channel === 'trial' ? 'pro' : 'core';
    const { routeTask } = await import(new URL(`../release/${entry}/${mode}/tools/route.mjs`, import.meta.url));
    const task = { deliverable: 'industrial-vision', platform: 'web', risk: 'medium', stage: 'change', change: 'local-fix' };
    const local = routeTask(task);
    assert.equal(local.evidence.userTaskValidation.status, 'required');
    assert.equal(local.exploration.triggered, false);
    assert.equal(routeTask({ ...task, risk: 'low', deliverable: 'copy-fix' }).evidence.userTaskValidation.status, 'advisory');
    const proof = routeTask({ ...task, change: 'new-page', stage: 'proof', approvedSpec: true, flags: ['objectLookup'] });
    assert.equal(proof.references.required.find(r => r.path.endsWith('lookup-proof.md')).stage, 'proof');
    const explore = routeTask({ ...task, change: 'new-product', stage: 'explore', flags: ['objectLookup'] });
    assert.equal(explore.references.required.find(r => r.path.endsWith('lookup-proof.md')).stage, 'explore');
    assert.equal(explore.references.required.some(r => r.path === 'tools/look.mjs'), mode === 'pro');
    const poster = routeTask({ ...task, deliverable: 'poster', platform: 'print', stage: 'explore', change: 'new-product' });
    assert.ok(!poster.references.required.some(r => /atlas|tools\/look/.test(r.path)));
    const review = routeTask({ ...task, stage: 'verify', flags: ['objectLookup', 'affectsState'] });
    assert.ok(!review.references.conditional.some(r => r.path.endsWith('.html')));
    const write = routeTask({ ...task, flags: ['affectsState'] });
    assert.equal(write.references.conditional.some(r => r.path.endsWith('/mark.html')), mode === 'pro');
    const recipes = platform => routeTask({ ...task, deliverable: 'motion', platform }).references.conditional.map(r => r.path);
    assert.ok(recipes('macos-desktop').some(p => p.endsWith('/platform-craft.md')));
    assert.ok(!recipes('macos-desktop').includes('verification/desktop/README.md'));
    assert.ok(recipes('windows-desktop').includes('verification/desktop/README.md'));
  });
  test(`${channel} retains its resources and all six routed guides`, async () => {
    const mode = channel === 'trial' ? 'pro' : 'core';
    const dir = path.resolve(import.meta.dirname, '../release-history', channel);
    const audit = JSON.parse(fs.readFileSync(path.join(dir, 'mapping.json')));
    const original = JSON.parse(fs.readFileSync(path.join(dir, '..', audit.version, 'manifest.json')));
    assert.equal(hash(path.join(dir, `${entry}${mode === 'pro' ? '-pro' : ''}-${audit.version}.zip`)), audit.zip);
    assert.equal(audit.originalZip, original.sha256);
    assert.equal(audit.mapping.length, channel === 'trial' ? 125 : 96);
    const pkg = path.join(unified, mode);
    const paths = fs.readdirSync(pkg, { recursive: true }).filter(f => fs.statSync(path.join(pkg, f)).isFile());
    assert.deepEqual(paths.filter(f => path.basename(f).toLowerCase() === 'skill.md'), []);
    assert.equal(paths.length, audit.mapping.length);
    assert.equal(new Set(audit.mapping.map(row => row.target)).size, audit.mapping.length);
    assert.equal(new Set(audit.mapping.map(row => row.source)).size, audit.mapping.length);
    for (const row of audit.mapping) {
      assert.equal(original.files[row.source.replaceAll('/', '\\')], row.before);
      if (['SKILL.md', 'templates/project-setup.md'].includes(row.target)) {
        const text = fs.readFileSync(path.join(pkg, row.target === 'SKILL.md' ? 'guide.md' : row.target), 'utf8');
        assert.doesNotMatch(text, /using-productcraft-pro|^name: /m);
      } else if (['tools/route.mjs', 'engineering/routing.md'].includes(row.target)) {
        const source = fs.readFileSync(path.resolve(release, '..', row.target), 'utf8');
        assert.equal(fs.readFileSync(path.join(pkg, row.target), 'utf8'), row.target.endsWith('.md')
          ? source.replaceAll('.ai-design/', '') : source.replaceAll('/SKILL.md', '/guide.md'));
      } else if (['cheatsheets/performance.md', 'skills/building-interface-systems/references/platform-craft.md'].includes(row.target)) {
        assert.equal(hash(path.join(pkg, row.target)), hash(path.resolve(release, '..', row.target)));
      } else if (mode === 'pro' && row.target === 'tools/look.mjs') {
        assert.equal(hash(path.join(pkg, row.target)), hash(path.resolve(release, '../entry/pro/look.mjs')));
      } else if (mode === 'pro' && row.target === 'engineering/routing.json') {
        const { atlas, ...common } = JSON.parse(fs.readFileSync(path.join(pkg, row.target)));
        assert.deepEqual(common, JSON.parse(fs.readFileSync(path.join(unified, 'core', row.target))));
        for (const ref of Object.values(atlas)) assert.ok(fs.statSync(path.join(pkg, ref)).isFile());
      } else if (mode === 'pro' && row.target === 'skills/exploring-design-directions/guide.md') {
        assert.match(fs.readFileSync(path.join(pkg, row.target), 'utf8'), /Only at product UI exploration/);
      } else if (/^verification\/(design-system\/(README.md|design-spec.json)|(desktop|evaluation|mobile)\/README.md)$/.test(row.target)) {
        assert.doesNotMatch(fs.readFileSync(path.join(pkg, row.target), 'utf8'), /\.amp\/in\//);
      } else assert.equal(hash(path.join(pkg, row.target)), row.after, row.target);
      if (row.target.startsWith('design/atlas/')) assert.equal(row.after, row.before);
    }
    const { routeTask, loadRouting } = await import(new URL(`../release/${entry}/${mode}/tools/route.mjs`, import.meta.url));
    const skills = new Set();
    for (const deliverable of loadRouting(pkg).allowed.deliverable) {
      for (const stage of ['brief', 'explore', 'proof', 'spec', 'build', 'verify', 'change']) {
        const plan = routeTask({ deliverable, stage, platform: 'web', risk: 'medium', change: stage === 'change' ? 'local-fix' : 'new-page' }, { root: pkg });
        for (const skill of plan.skills) skills.add(skill);
        for (const ref of [...plan.references.required, ...plan.references.conditional]) {
          assert.ok(fs.statSync(path.join(pkg, ref.path)).isFile(), ref.path);
        }
        if (stage === 'change' && deliverable === 'copy-fix') assert.deepEqual(plan.skills, ['refining-interface-copy', 'verifying-product-interfaces']);
      }
    }
    assert.equal(skills.size, 6);
    for (const skill of skills) assert.ok(fs.existsSync(path.join(pkg, 'skills', skill, 'guide.md')));
  });
}

test('old Pro blocks migration without modifying either install; unified upgrade is reversible', t => {
  const { a, parent, run, target, discovered, state } = fixture(t);
  run(a, 'install');
  const pin = hash(state);
  const old = path.join(parent, entry + '-pro');
  fs.mkdirSync(old);
  fs.writeFileSync(path.join(old, 'SKILL.md'), 'custom');
  run(unified, 'upgrade', /collision/);
  assert.equal(hash(state), pin);
  assert.equal(fs.readFileSync(path.join(old, 'SKILL.md'), 'utf8'), 'custom');
  fs.rmSync(old, { recursive: true });
  run(unified, 'upgrade');
  run(unified, 'check');
  assert.deepEqual(discovered(), [path.join(entry, 'SKILL.md')]);
  assert.ok(fs.existsSync(path.join(target, 'pro/tools/look.mjs')));
  run(unified, 'rollback');
  run(a, 'check');
});

function seal(dir, version) {
  const files = Object.fromEntries(['manage.mjs', 'SKILL.md', resource].map(name => [name, hash(path.join(dir, name))]));
  fs.writeFileSync(path.join(dir, manifest), JSON.stringify({ version, files }));
}

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ProductCraft 中文 '));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const parent = path.join(root, '测试 项目', '.agents', 'skills');
  const target = path.join(parent, entry);
  const state = path.join(parent, `.${entry}.state.json`);
  function release(version) {
    const dir = path.join(root, `发布 ${version}`, entry);
    fs.mkdirSync(path.join(dir, '资料'), { recursive: true });
    fs.copyFileSync(installer, path.join(dir, 'manage.mjs'));
    fs.writeFileSync(path.join(dir, 'SKILL.md'), version);
    fs.writeFileSync(path.join(dir, resource), Buffer.from([0, 255, 17]));
    seal(dir, version);
    return dir;
  }
  function run(dir, action, error, destination = parent, flags = []) {
    const result = spawnSync(process.execPath, [...flags, path.join(dir, 'manage.mjs'), action, destination], {
      encoding: 'utf8', cwd: root, env: { ...process.env, HOME: root, USERPROFILE: root }
    });
    assert.equal(result.status, error ? 1 : 0, `${action}: ${result.stderr || result.stdout}`);
    if (error) assert.match(result.stderr, error);
  }
  const discovered = () => fs.readdirSync(parent, { recursive: true }).filter(file => path.basename(file) === 'SKILL.md');
  return { root, parent, target, state, a: release('1.0'), b: release('2.0'), run, discovered };
}

test('upgrade, uninstall, restore and rollback preserve exact packages without exposing backups', t => {
  const { a, b, run, target, discovered } = fixture(t);
  run(a, 'install');
  run(a, 'install');
  run(b, 'install', /upgrade/);
  run(b, 'upgrade');
  run(b, 'check');
  run(a, 'check', /Different package/);
  assert.deepEqual(discovered(), [path.join(entry, 'SKILL.md')]);
  run(b, 'uninstall');
  assert.deepEqual(discovered(), []);
  run(a, 'restore');
  assert.equal(hash(path.join(target, manifest)), hash(path.join(b, manifest)));
  run(b, 'rollback');
  run(a, 'check');
  assert.equal(hash(path.join(target, manifest)), hash(path.join(a, manifest)));
  assert.equal(hash(path.join(target, resource)), hash(path.join(a, resource)));
  run(a, 'rollback', /No saved/);
});

test('manual copies require a matching source; check is read-only and install can pin the copy', t => {
  const { a, b, run, target, state } = fixture(t);
  fs.cpSync(a, target, { recursive: true });
  run(a, 'check');
  assert.ok(!fs.existsSync(state));
  run(b, 'check', /manifest/);
  run(b, 'upgrade', /manifest/);
  run(a, 'install');
  assert.ok(fs.existsSync(state));
  run(b, 'upgrade');
});

test('local edits, extra paths and a rewritten manifest block destructive operations', t => {
  const { a, b, run, target } = fixture(t);
  run(a, 'install');
  const extra = path.join(target, 'extra');
  fs.writeFileSync(extra, 'retain');
  run(b, 'upgrade', /unexpected files/);
  fs.unlinkSync(extra);
  fs.writeFileSync(path.join(target, 'SKILL.md'), 'local');
  run(a, 'check', /changed file/);
  seal(target, '1.0');
  for (const action of ['check', 'upgrade', 'uninstall', 'rollback']) run(b, action, /manifest/);
  assert.equal(fs.readFileSync(path.join(target, 'SKILL.md'), 'utf8'), 'local');
});

test('refuses legacy collisions, overlapping sources and invalid packages', t => {
  const { a, b, parent, run, target } = fixture(t);
  const resources = path.resolve(parent, '../../.ai-design');
  fs.mkdirSync(resources, { recursive: true });
  run(a, 'install', /Legacy/);
  fs.rmdirSync(resources);
  const legacy = path.join(parent, 'shaping-products');
  fs.mkdirSync(legacy, { recursive: true });
  run(a, 'install', /collision/);
  fs.rmdirSync(legacy);
  run(a, 'install', /separate source/, path.dirname(a));
  fs.appendFileSync(path.join(b, 'manage.mjs'), '\n');
  run(b, 'install', /changed file/);
  assert.ok(!fs.existsSync(target));
});

test('rejects linked parent, source subtree, target and hard-linked state', t => {
  const { root, a, parent, run, target, state } = fixture(t);
  fs.mkdirSync(parent, { recursive: true });
  const alias = path.join(root, 'alias');
  fs.symlinkSync(parent, alias, 'junction');
  run(a, 'install', /link/, alias);
  const nested = path.join(a, 'linked');
  fs.symlinkSync(parent, nested, 'junction');
  run(a, 'install', /link/);
  fs.unlinkSync(nested);
  fs.symlinkSync(a, target, 'junction');
  run(a, 'uninstall', /link/);
  fs.unlinkSync(target);
  run(a, 'install');
  fs.linkSync(state, path.join(root, 'state-copy'));
  run(a, 'uninstall', /link/);
});

test('a state write failure after publishing the new tree restores the old tree and state', t => {
  const { a, b, run, target, state, parent, discovered } = fixture(t);
  run(a, 'install');
  const previous = hash(state);
  const fault = `import fs from 'node:fs';
    const rename = fs.renameSync;
    fs.renameSync = (from, to) => {
      if (to.endsWith('.state.json') && fs.readFileSync(${JSON.stringify(path.join(target, 'SKILL.md'))}, 'utf8') === '2.0') {
        throw new Error('injected state failure');
      }
      return rename(from, to);
    };`;
  run(b, 'upgrade', /injected state failure/, parent, ['--import', `data:text/javascript,${encodeURIComponent(fault)}`]);
  assert.equal(hash(state), previous);
  assert.equal(hash(path.join(target, manifest)), hash(path.join(a, manifest)));
  assert.deepEqual(discovered(), [path.join(entry, 'SKILL.md')]);
  run(a, 'check');
  run(b, 'upgrade');
});
