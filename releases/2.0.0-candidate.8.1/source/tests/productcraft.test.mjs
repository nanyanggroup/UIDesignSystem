import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { validate } from '../scripts/validate.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const run = (script, ...args) => spawnSync(process.execPath, [path.join(root, script), ...args], { encoding: 'utf8' });
const install = (...args) => run('scripts/install.mjs', ...args);
function temp(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'productcraft-中文-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test('default install exposes one entry and keeps six aliases as resources without external tools', t => {
  const target = temp(t);
  const other = path.join(target, '.agents/skills/open-artifacts');
  fs.mkdirSync(other, { recursive: true });
  fs.writeFileSync(path.join(other, 'SKILL.md'), '# External owner\n');
  const result = install('--target', target);
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(fs.readdirSync(path.join(target, '.agents/skills')).sort(), ['open-artifacts', 'using-productcraft']);
  assert.equal(fs.readdirSync(path.join(target, '.ai-design/skills')).length, 6);
  assert.ok(fs.existsSync(path.join(target, '.ai-design/engineering/workflow.md')));
  const atlas = path.join(target, '.ai-design/design/atlas');
  assert.ok(fs.existsSync(path.join(atlas, 'study.html')), 'Missing runnable study');
  const pick = (...args) => spawnSync(process.execPath, ['.ai-design/tools/look.mjs', ...args], {cwd: target, encoding:'utf8'});
  const resultById = pick('编号返查', '独立', '键盘');
  assert.equal(resultById.status, 0, resultById.stderr);
  const selection = JSON.parse(resultById.stdout);
  assert.equal(selection.proof.id, 'B');
  assert.ok(fs.existsSync(path.resolve(target, selection.proof.image)));
  assert.equal(JSON.parse(pick('实物轮廓','共用','触摸').stdout).proof.id, 'D');
  assert.equal(JSON.parse(pick('多入口共享一份结果，触摸选中').stdout).proof.id, 'A');
  const missing = pick('辨认线索','对象关系','输入方式');
  assert.equal(missing.status,2);
  assert.match(JSON.parse(missing.stdout).next,/实际/);
  const located=JSON.parse(pick('按区分别确认，键盘').stdout);
  assert.equal(located.proof.id,'C');
  assert.match(located.consequence,/旁项/);
  const mixed=JSON.parse(pick('逐件登记，同一对象多个入口共享结果').stdout);
  assert.match(mixed.consequence,/旁项/);
  assert.match(mixed.consequence,/入口/);
  assert.match(JSON.parse(pick('同一节目各厅独立放行').stdout).consequence,/旁项/);
  assert.doesNotMatch(JSON.parse(pick('同一节目各厅独立放行').stdout).consequence,/同时更新/);
  assert.ok(fs.existsSync(path.resolve(target,located.proof.other)));
  const offline = JSON.parse(pick('同名场次各自放行，手机撤销').stdout).component;
  assert.ok(offline, 'Missing executable action example');
  assert.ok(fs.existsSync(path.resolve(target,offline.run)));
  assert.ok(fs.existsSync(path.resolve(target,offline.check)));
  for(const request of ['个人记号，记错改回','逐件打勾，点错可以取消','给每条加星，随时取消收藏','勾选已读，允许还原','mark each item as read, undo independently','只给我的项目加星，能取消，无需审批。交付单文件网页']){
    const hit=pick(request);
    assert.equal(hit.status,0,request);
    const item=JSON.parse(hit.stdout).component;
    assert.equal(item.mode,'mark',request);
    assert.ok(fs.existsSync(path.resolve(target,item.run)));
  }
  for(const request of ['查询登记时间','只读查看签收记录','如何辨认个人记号的颜色','同名各自展示，不写入','预览已读状态','查询审批进度','撤销按钮的字体排版'])assert.equal(JSON.parse(pick(request).stdout).component,undefined,request);
  for(const request of ['同名包裹分别签收，可撤回','各自核销，不共用结果','逐笔确认实物交付，误记可改回']){
    const v=JSON.parse(pick(request).stdout);
    assert.equal(v.component.mode,'authorize');assert.match(v.consequence,/旁项/);assert.doesNotMatch(v.consequence,/同时更新/);
  }
  assert.equal(JSON.parse(pick('实物轮廓').stdout).component, undefined);
  assert.equal(pick('语音声纹','未知','语音').status, 2);
  fs.unlinkSync(path.join(atlas,'B.png'));
  assert.equal(pick('编号返查','独立','键盘').status, 2);
  fs.copyFileSync(path.join(root,'design/atlas/B.png'), path.join(atlas,'B.png'));
  const cli = spawnSync(process.execPath, [path.join(target, '.ai-design/tools/source-inventory.mjs'), '--help'], { encoding: 'utf8' });
  assert.equal(cli.status, 0, cli.stderr);
  assert.equal(fs.readFileSync(path.join(other, 'SKILL.md'), 'utf8'), '# External owner\n');
  assert.deepEqual(validate(target, { preservation: false, distribution: true }).errors, []);
  const entry = path.join(target, '.agents/skills/using-productcraft/SKILL.md');
  const entryText = fs.readFileSync(entry, 'utf8');
  fs.writeFileSync(entry, entryText.replace('engineering/workflow.md', 'engineering/missing.md'));
  assert.match(validate(target, { preservation: false, distribution: true }).errors.join('\n'), /Broken resource reference/);
  fs.writeFileSync(entry, entryText);
  assert.equal(install('--target', target).status, 0);
  fs.rmSync(entry);
  assert.match(validate(target, { preservation: false, distribution: true }).errors.join('\n'), /Missing ProductCraft entry/);
  fs.writeFileSync(entry, entryText);
  fs.cpSync(path.join(root, 'skills/shaping-products'), path.join(target, '.agents/skills/shaping-products'), { recursive: true });
  assert.match(validate(target, { preservation: false, distribution: true }).errors.join('\n'), /Duplicate automatic entry/);
});

test('default Claude install and unmanifested legacy upgrade keep project and external owners', t => {
  const independent = temp(t);
  assert.equal(install('--target', independent, '--host', 'claude').status, 0);
  assert.deepEqual(fs.readdirSync(path.join(independent, '.claude/skills')), ['using-productcraft']);
  assert.deepEqual(validate(independent, { preservation: false, distribution: true }).errors, []);
  const old = temp(t), target = temp(t);
  for (const name of ['skills', 'templates', 'integrations', 'cheatsheets', 'verification']) {
    fs.cpSync(path.join(root, name), path.join(old, name), { recursive: true, filter: file => !['node_modules', 'bin', 'obj', 'test-results', 'playwright-report'].includes(path.basename(file)) });
  }
  fs.cpSync(path.join(old, 'skills'), path.join(target, '.claude/skills'), { recursive: true });
  for (const name of ['templates', 'integrations', 'cheatsheets', 'verification']) fs.cpSync(path.join(old, name), path.join(target, '.ai-design', name), { recursive: true });
  fs.writeFileSync(path.join(target, 'AGENTS.md'), '# Keep product rules\n');
  const external = path.join(target, '.claude/skills/superpowers');
  fs.mkdirSync(external);
  fs.writeFileSync(path.join(external, 'SKILL.md'), '# External untouched\n');
  const args = ['--target', target, '--host', 'claude', '--upgrade-from', old];
  assert.equal(install(...args, '--dry-run').status, 0);
  assert.ok(!fs.existsSync(path.join(target, '.ai-design/install-manifest.json')));
  const result = install(...args);
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(fs.readdirSync(path.join(target, '.claude/skills')).sort(), ['superpowers', 'using-productcraft']);
  assert.equal(fs.readFileSync(path.join(target, 'AGENTS.md'), 'utf8'), '# Keep product rules\n');
  assert.equal(fs.readFileSync(path.join(external, 'SKILL.md'), 'utf8'), '# External untouched\n');
  assert.deepEqual(validate(target, { preservation: false, distribution: true }).errors, []);
});

test('explicit legacy install migrates to one entry with backup and refuses local edits before writes', t => {
  const target = temp(t);
  assert.equal(install('--target', target, '--profile', 'legacy').status, 0);
  const legacy = path.join(target, '.agents/skills/shaping-products/SKILL.md');
  const original = fs.readFileSync(legacy, 'utf8');
  fs.appendFileSync(legacy, '\nLocal decision\n');
  const manifest = fs.readFileSync(path.join(target, '.ai-design/install-manifest.json'));
  assert.equal(install('--target', target, '--upgrade').status, 1);
  assert.match(fs.readFileSync(legacy, 'utf8'), /Local decision/);
  assert.ok(!fs.existsSync(path.join(target, '.agents/skills/using-productcraft')));
  assert.deepEqual(fs.readFileSync(path.join(target, '.ai-design/install-manifest.json')), manifest);
  fs.writeFileSync(legacy, original);
  const result = install('--target', target, '--upgrade');
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(fs.readdirSync(path.join(target, '.agents/skills')), ['using-productcraft']);
  assert.match(result.stdout, /Backup/);
  const backups = path.join(target, '.productcraft-backups');
  const saved = path.join(backups, fs.readdirSync(backups)[0], '.agents/skills/shaping-products/SKILL.md');
  assert.equal(fs.readFileSync(saved, 'utf8'), original);
});

test('untracked legacy names are never deleted by a new installation', t => {
  const target = temp(t);
  const dir = path.join(target, '.agents/skills/shaping-products');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'SKILL.md'), '# Unknown old skill\n');
  const result = install('--target', target);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /legacy|Legacy/);
  assert.ok(!fs.existsSync(path.join(target, '.agents/skills/using-productcraft')));
});

test('mixed batch retries only failed or pending work and reconciles unknown outcomes', t => {
  const dir = temp(t), out = path.join(dir, 'outputs'), input = path.join(dir, 'items.json');
  fs.writeFileSync(input, JSON.stringify([{ id: '07' }, { id: 'A07', warning: true }, { id: '08' }, { id: '09' }]));
  const invoke = (...args) => run('verification/batch/retry.mjs', input, out, ...args);
  assert.equal(invoke('--fail', '08').status, 1);
  const ledger = () => JSON.parse(fs.readFileSync(path.join(out, 'ledger.json')));
  assert.deepEqual(ledger().counts, { processed: 3, success: 2, warnings: 1, failure: 1, pending: 1 });
  const success = ['07', 'A07'].map(id => ({ file: path.join(out, `${id}.json`), bytes: fs.readFileSync(path.join(out, `${id}.json`)), time: fs.statSync(path.join(out, `${id}.json`)).mtimeMs }));
  // Reconcile a durable write whose ledger was not yet updated; do not overwrite it.
  fs.writeFileSync(path.join(out, '08.json'), JSON.stringify({ id: '08', warning: false }));
  // If a successful ID reaches the service again, the injected failure exposes the replay.
  assert.equal(invoke('--fail', '07').status, 0);
  assert.deepEqual(ledger().counts, { processed: 4, success: 4, warnings: 1, failure: 0, pending: 0 });
  assert.equal(invoke().status, 0);
  for (const saved of success) {
    assert.deepEqual(fs.readFileSync(saved.file), saved.bytes);
    assert.equal(fs.statSync(saved.file).mtimeMs, saved.time);
  }
  const other = path.join(dir, 'conflict');
  fs.mkdirSync(other);
  fs.writeFileSync(path.join(other, '07.json'), 'unrelated output');
  assert.equal(run('verification/batch/retry.mjs', input, other).status, 2);
  assert.equal(fs.readFileSync(path.join(other, '07.json'), 'utf8'), 'unrelated output');
});

test('source inventory records provenance, removals and component changes without writing the source', t => {
  const source = temp(t), out = path.join(temp(t), 'inventory');
  const put = (name, data) => fs.writeFileSync(path.join(source, name), typeof data === 'string' ? data : JSON.stringify(data));
  put('input.json', { version: 1, owner: 'UI team', tokens: ['theme.json', 'theme.css'], components: ['components.json'] });
  put('theme.json', { color: { brand: { $value: '#123456' }, old: { $value: '#eeeeee' }, alias: { $value: '{color.brand}' } } });
  put('theme.css', ':root {\n  --space: 12px;\n}\n');
  put('Button.tsx', 'export const Button = () => null;');
  put('components.json', { components: [{ name: 'Button', path: 'Button.tsx', export: 'Button' }] });
  const invoke = (...args) => run('tools/source-inventory.mjs', '--source', source, '--config', 'input.json', '--out', out, ...args);
  const before = fs.readdirSync(source).map(name => [name, fs.readFileSync(path.join(source, name), 'utf8')]);
  const initial = invoke();
  assert.equal(initial.status, 0, initial.stderr);
  assert.deepEqual(fs.readdirSync(source).map(name => [name, fs.readFileSync(path.join(source, name), 'utf8')]), before);
  const snapshot = JSON.parse(fs.readFileSync(path.join(out, 'snapshot.json')));
  assert.equal(snapshot.owner, 'UI team');
  assert.equal(snapshot.tokens['theme.json#color.brand'].value, '#123456');
  assert.equal(snapshot.tokens['theme.json#color.alias'].resolved, false);
  assert.equal(snapshot.components.Button.path, 'Button.tsx');
  assert.equal(invoke('--check').status, 0);
  put('theme.json', { color: { brand: { $value: '#654321' } } });
  put('Button.tsx', 'export const Button = () => "changed";');
  const unchangedOutput = fs.readFileSync(path.join(out, 'snapshot.json'));
  assert.equal(invoke('--check').status, 1);
  assert.deepEqual(fs.readFileSync(path.join(out, 'snapshot.json')), unchangedOutput);
  assert.equal(invoke().status, 0);
  const delta = JSON.parse(fs.readFileSync(path.join(out, 'delta.json')));
  assert.deepEqual(delta.tokens.removed, ['theme.json#color.alias', 'theme.json#color.old']);
  assert.deepEqual(delta.tokens.changed, ['theme.json#color.brand']);
  assert.deepEqual(delta.components.changed, ['Button']);
  assert.equal(invoke('--check').status, 0);
  const state = fs.readFileSync(path.join(out, '.inventory-state.json'));
  const edited = JSON.parse(fs.readFileSync(path.join(out, 'snapshot.json')));
  edited.owner = 'Local edit';
  fs.writeFileSync(path.join(out, 'snapshot.json'), JSON.stringify(edited));
  assert.equal(invoke().status, 2);
  assert.equal(JSON.parse(fs.readFileSync(path.join(out, 'snapshot.json'))).owner, 'Local edit');
  assert.deepEqual(fs.readFileSync(path.join(out, '.inventory-state.json')), state);
});

test('inventory rejects escapes, linked sources/outputs, duplicates and unsupported declarations', t => {
  const source = temp(t), external = temp(t), parent = temp(t);
  const config = path.join(source, 'input.json');
  const invoke = (out, ...args) => run('tools/source-inventory.mjs', '--source', source, '--config', 'input.json', '--out', out, ...args);
  fs.writeFileSync(config, JSON.stringify({ version: 1, owner: 'UI', tokens: ['../escape.json'], components: [] }));
  assert.equal(invoke(path.join(parent, 'escape')).status, 2);
  fs.writeFileSync(config, JSON.stringify({ version: 1, owner: 'UI', tokens: ['theme.css'], components: [] }));
  fs.writeFileSync(path.join(source, 'theme.css'), ':root {\n--x: 1px;\n--x: 2px;\n}\n');
  assert.equal(invoke(path.join(parent, 'duplicate')).status, 2);
  fs.writeFileSync(path.join(source, 'theme.css'), ':root { --x: 1px; --y: 2px; }');
  assert.equal(invoke(path.join(parent, 'inline')).status, 2);
  fs.writeFileSync(path.join(source, 'theme.css'), ':root {\n--x: 1px;\n}\n');
  fs.symlinkSync(source, path.join(parent, 'linked-output'), process.platform === 'win32' ? 'junction' : 'dir');
  assert.equal(invoke(path.join(parent, 'linked-output', 'new')).status, 2);
  fs.symlinkSync(external, path.join(source, 'linked'), process.platform === 'win32' ? 'junction' : 'dir');
  fs.writeFileSync(path.join(external, 'theme.json'), '{"color":"red"}');
  fs.writeFileSync(config, JSON.stringify({ version: 1, owner: 'UI', tokens: ['linked/theme.json'], components: [] }));
  assert.equal(invoke(path.join(parent, 'linked-source')).status, 2);
  assert.deepEqual(fs.readdirSync(external), ['theme.json']);
  assert.ok(!fs.existsSync(path.join(source, 'new')));
});
