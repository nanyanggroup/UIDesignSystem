#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { validate } from './validate.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const usage = 'node scripts/install.mjs --target <existing-project> [--host agents|claude] [--profile single|legacy] [--mode copy|link] [--agents] [--upgrade | --upgrade-from <old-source>] [--dry-run]\nDefault: one using-productcraft entry; six capabilities in .ai-design/skills. No external install or global configuration. Upgrades require unchanged owned copies and retain a backup. Link mode does not support upgrades.';
const excluded = new Set(['node_modules', 'bin', 'obj', 'test-results', 'playwright-report']);
const resources = ['cheatsheets', 'integrations', 'templates', 'verification', 'engineering', 'tools', 'skills', 'design/atlas'];
const exists = file => { try { return fs.lstatSync(file); } catch (e) { if (e.code !== 'ENOENT') throw e; return null; } };
function digest(file) {
  const stat = fs.lstatSync(file);
  if (stat.isSymbolicLink()) throw new Error(`Unexpected link: ${file}`);
  const bytes = stat.isDirectory()
    ? fs.readdirSync(file).filter(n => !excluded.has(n)).sort().map(n => `${n}:${digest(path.join(file, n))}`).join('\n')
    : fs.readFileSync(file);
  return createHash('sha256').update(bytes).digest('hex');
}
function guard(file) {
  for (let p = path.resolve(file); ; p = path.dirname(p)) {
    if (exists(p)?.isSymbolicLink()) throw new Error(`Parent link requires manual review: ${p}`);
    if (path.dirname(p) === p) break;
  }
}

try {
  const args = process.argv.slice(2);
  if (args.includes('--help')) { console.log(usage); process.exit(0); }
  const options = { mode: 'copy', host: 'agents', profile: 'single' };
  for (let i = 0; i < args.length; i++) {
    const key = args[i];
    if (['--agents', '--dry-run', '--upgrade'].includes(key)) options[key.slice(2)] = true;
    else if (['--target', '--mode', '--host', '--profile', '--upgrade-from'].includes(key) && args[i + 1] && !args[i + 1].startsWith('--')) options[key.slice(2)] = args[++i];
    else throw new Error(`Unknown or incomplete option: ${key}\n${usage}`);
  }
  if (!options.target || !['copy', 'link'].includes(options.mode) || !['agents', 'claude'].includes(options.host) || !['single', 'legacy'].includes(options.profile)) throw new Error(usage);
  if (options.upgrade && options['upgrade-from']) throw new Error('Choose --upgrade or --upgrade-from, not both.');
  const upgrading = options.upgrade || options['upgrade-from'];
  if (upgrading && options.mode === 'link') throw new Error('Upgrade copied installs only; review junctions manually.');
  const target = path.resolve(options.target);
  guard(target);
  if (!fs.statSync(target).isDirectory()) throw new Error('Target must be an existing project directory.');
  const relative = path.relative(fs.realpathSync(root), fs.realpathSync(target));
  if (!relative || (!relative.startsWith(`..${path.sep}`) && relative !== '..' && !path.isAbsolute(relative))) throw new Error('Target must be outside the system source directory.');
  const source = validate(root);
  if (source.errors.length) throw new Error(`Invalid distribution source:\n${source.errors.join('\n')}\nNothing was installed.`);
  const host = `.${options.host}/skills`;
  const skills = fs.readdirSync(path.join(root, 'skills')).sort();
  const plan = (options.profile === 'legacy' ? skills : ['using-productcraft']).map(name => ({
    from: path.join(root, name === 'using-productcraft' ? 'entry' : 'skills', name), key: `${host}/${name}`
  }));
  for (const name of resources) plan.push({ from: path.join(root, name), key: `.ai-design/${name}` });
  if (options.agents) plan.push({ from: path.join(root, 'templates/AGENTS.md'), key: 'AGENTS.md', file: true });
  const manifestFile = path.join(target, '.ai-design/install-manifest.json');
  guard(manifestFile);
  let previous = {};
  if (exists(manifestFile)) {
    const manifest = JSON.parse(fs.readFileSync(manifestFile, 'utf8'));
    if (manifest.version !== 1 || manifest.host !== options.host || !manifest.items || typeof manifest.items !== 'object') throw new Error('Invalid install manifest or different host. Review manually.');
    previous = manifest.items;
  } else if (options.upgrade) throw new Error('No install manifest. Use --upgrade-from with the retained old distribution.');
  if (options['upgrade-from']) {
    if (Object.keys(previous).length) throw new Error('Manifest already exists; use --upgrade.');
    const old = path.resolve(options['upgrade-from']);
    for (const name of skills) {
      const file = path.join(old, 'skills', name);
      if (!exists(file)?.isDirectory()) throw new Error(`Old source missing: ${file}`);
      previous[`${host}/${name}`] = digest(file);
    }
    for (const name of ['cheatsheets', 'integrations', 'templates', 'verification']) previous[`.ai-design/${name}`] = digest(path.join(old, name));
    if (options.agents) previous['AGENTS.md'] = digest(path.join(old, 'templates/AGENTS.md'));
  }
  const allowed = new Set([...skills.map(n => `${host}/${n}`), `${host}/using-productcraft`, ...resources.map(n => `.ai-design/${n}`), 'AGENTS.md']);
  for (const [key, hash] of Object.entries(previous)) {
    if (!allowed.has(key) || !/^[a-f0-9]{64}$/.test(hash)) throw new Error('Invalid manifest ownership path/hash.');
  }
  if (options.profile === 'single') {
    for (const name of skills) {
      const key = `${host}/${name}`;
      if (exists(path.join(target, key)) && !(upgrading && previous[key])) throw new Error(`Legacy entry collision: ${key}. Use a verified upgrade; nothing was installed.`);
    }
  }
  if (options.profile === 'legacy' && exists(path.join(target, `${host}/using-productcraft`)) && !upgrading) throw new Error('Single entry already installed. Use --upgrade to change profile.');
  // AGENTS is optional and never removed merely because a rerun omits --agents.
  const desired = new Set(plan.map(item => item.key));
  if (previous['AGENTS.md'] && !options.agents) desired.add('AGENTS.md');
  const actions = [];
  const items = {};
  for (const item of plan) {
    item.to = path.join(target, item.key);
    guard(path.dirname(item.to));
    item.hash = digest(item.from);
    items[item.key] = item.hash;
    const stat = exists(item.to);
    let same = false;
    if (stat?.isSymbolicLink() && options.mode === 'link') {
      try { same = fs.realpathSync(item.to) === fs.realpathSync(item.from); } catch { /* Refuse dangling link below. */ }
    } else if (stat && !stat.isSymbolicLink()) same = digest(item.to) === item.hash;
    if (same) { console.log(`Unchanged ${item.key}`); continue; }
    if (stat && !(upgrading && !stat.isSymbolicLink() && previous[item.key] === digest(item.to))) throw new Error(`Collision: ${item.key}. Keep local edits; nothing was installed.`);
    actions.push(item);
  }
  if (previous['AGENTS.md'] && !options.agents) items['AGENTS.md'] = previous['AGENTS.md'];
  if (upgrading) for (const key of Object.keys(previous).filter(k => !desired.has(k))) {
    const to = path.join(target, key);
    guard(to);
    if (!exists(to) || digest(to) !== previous[key]) throw new Error(`Local edit or missing owned path: ${key}. Nothing was installed.`);
    actions.push({ key, to, remove: true });
  }
  // Even unchanged new files must not conceal local edits in another old owned path.
  if (upgrading) for (const [key, hash] of Object.entries(previous)) {
    const to = path.join(target, key);
    guard(to);
    if (!exists(to) || digest(to) !== hash) throw new Error(`Local edit or missing owned path: ${key}. Nothing was installed.`);
  }
  for (const item of actions) console.log(`${options['dry-run'] ? 'Would' : 'Will'} ${item.remove ? 'remove legacy' : 'install'} ${item.key}`);
  if (!options['dry-run']) {
    // Retain old owned trees on upgrade. On any write failure restore the same trees.
    const backupParent = upgrading ? path.join(target, '.productcraft-backups') : os.tmpdir();
    guard(backupParent);
    fs.mkdirSync(backupParent, { recursive: true });
    const backup = fs.mkdtempSync(path.join(backupParent, 'install-'));
    const changed = [];
    const oldManifest = exists(manifestFile) ? fs.readFileSync(manifestFile) : null;
    try {
      for (const item of actions) {
        const saved = path.join(backup, item.key);
        const hadOld = !!exists(item.to);
        if (hadOld) { fs.mkdirSync(path.dirname(saved), { recursive: true }); fs.renameSync(item.to, saved); }
        changed.push({ ...item, saved, hadOld });
        if (item.remove) continue;
        fs.mkdirSync(path.dirname(item.to), { recursive: true });
        if (options.mode === 'link' && !item.file) fs.symlinkSync(item.from, item.to, process.platform === 'win32' ? 'junction' : 'dir');
        else fs.cpSync(item.from, item.to, { recursive: true, errorOnExist: true, force: false, filter: file => !excluded.has(path.basename(file)) });
      }
      if (oldManifest) fs.writeFileSync(path.join(backup, 'install-manifest.json'), oldManifest);
      fs.mkdirSync(path.dirname(manifestFile), { recursive: true });
      fs.writeFileSync(manifestFile, JSON.stringify({ version: 1, product: 'ProductCraft', sourceVersion: JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).version, host: options.host, profile: options.profile, items }, null, 2) + '\n');
    } catch (error) {
      for (const item of changed.reverse()) {
        if (exists(item.to)?.isSymbolicLink()) fs.unlinkSync(item.to);
        else fs.rmSync(item.to, { recursive: true, force: true });
        if (item.hadOld) fs.renameSync(item.saved, item.to);
      }
      if (oldManifest) fs.writeFileSync(manifestFile, oldManifest); else fs.rmSync(manifestFile, { force: true });
      fs.rmSync(backup, { recursive: true, force: true });
      throw error;
    }
    if (upgrading) console.log(`Backup retained: ${backup}`); else fs.rmSync(backup, { recursive: true, force: true });
    console.log('Installed ProductCraft. Reload skills; invoke using-productcraft (legacy profile: explicit capability). Read .ai-design/templates/project-setup.md.');
  }
} catch (error) { console.error(error.message); process.exitCode = 1; }
