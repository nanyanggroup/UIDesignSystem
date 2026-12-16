#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const root = fileURLToPath(new URL('../', import.meta.url));
const usage = 'node scripts/install.mjs --target <project> [--mode copy|link] [--host agents|claude] [--agents] [--dry-run]\nCopies by default; link uses Windows directory junctions. Existing different files are never overwritten.';
const excluded = new Set(['node_modules', 'bin', 'obj', 'test-results', 'playwright-report']);
function digest(file) {
  const stat = fs.lstatSync(file);
  if (stat.isSymbolicLink()) throw new Error(`Unexpected link in copy tree: ${file}`);
  if (stat.isDirectory()) return createHash('sha256').update(fs.readdirSync(file).filter(n => !excluded.has(n)).sort().map(n => `${n}:${digest(path.join(file, n))}`).join('\n')).digest('hex');
  return createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

try {
  const args = process.argv.slice(2);
  if (args.includes('--help')) { console.log(usage); process.exit(0); }
  const options = { mode: 'copy', host: 'agents' };
  for (let i = 0; i < args.length; i++) {
    const key = args[i];
    if (['--agents', '--dry-run'].includes(key)) options[key.slice(2)] = true;
    else if (['--target', '--mode', '--host'].includes(key) && args[i + 1] && !args[i + 1].startsWith('--')) options[key.slice(2)] = args[++i];
    else throw new Error(`Unknown or incomplete option: ${key}\n${usage}`);
  }
  if (!options.target || !['copy', 'link'].includes(options.mode) || !['agents', 'claude'].includes(options.host)) throw new Error(usage);
  const target = path.resolve(options.target);
  fs.accessSync(target);
  if (!fs.statSync(target).isDirectory()) throw new Error('Target must be an existing project directory.');
  // Resolve junctions before checking containment. Never install into this distribution.
  const realTarget = fs.realpathSync(target);
  const relative = path.relative(fs.realpathSync(root), realTarget);
  if (!relative || (!relative.startsWith(`..${path.sep}`) && relative !== '..' && !path.isAbsolute(relative))) throw new Error('Target must be outside the system source directory.');
  const host = options.host === 'claude' ? '.claude' : '.agents';
  const plan = fs.readdirSync(path.join(root, 'skills')).sort().map(name => ({ from: path.join(root, 'skills', name), to: path.join(target, host, 'skills', name), link: options.mode === 'link' }));
  for (const name of ['cheatsheets', 'integrations', 'templates', 'verification']) plan.push({ from: path.join(root, name), to: path.join(target, '.ai-design', name), link: options.mode === 'link' });
  if (options.agents) plan.push({ from: path.join(root, 'templates', 'AGENTS.md'), to: path.join(target, 'AGENTS.md'), link: false });
  for (const item of plan) {
    // A pre-existing parent link could redirect writes into an unrelated checkout.
    for (let p = path.dirname(item.to); p !== target; p = path.dirname(p)) {
      if (fs.existsSync(p) && fs.lstatSync(p).isSymbolicLink()) throw new Error(`Parent link requires manual review: ${p}`);
    }
    let stat;
    try { stat = fs.lstatSync(item.to); } catch (error) { if (error.code !== 'ENOENT') throw error; }
    if (!stat) continue;
    let sameLink = false;
    if (item.link && stat.isSymbolicLink()) {
      try { sameLink = fs.realpathSync(item.to) === fs.realpathSync(item.from); } catch { /* Dangling links are collisions too. */ }
    }
    if (sameLink || (!item.link && !stat.isSymbolicLink() && digest(item.from) === digest(item.to))) item.skip = true;
    else throw new Error(`Collision: ${item.to}\nKeep your edits; compare and merge manually or choose another target. Nothing was installed.`);
  }
  for (const item of plan) console.log(`${item.skip ? 'Unchanged' : options['dry-run'] ? 'Would install' : 'Install'} ${path.relative(target, item.to)}`);
  if (!options['dry-run']) {
    const created = [];
    try {
      for (const item of plan.filter(x => !x.skip)) {
        fs.mkdirSync(path.dirname(item.to), { recursive: true });
        if (item.link) {
          fs.symlinkSync(item.from, item.to, process.platform === 'win32' ? 'junction' : 'dir');
          created.push(item.to);
        } else if (fs.statSync(item.from).isDirectory()) {
          fs.mkdirSync(item.to); // Exclusively reserve it before rollback takes ownership.
          created.push(item.to);
          fs.cpSync(item.from, item.to, { recursive: true, errorOnExist: true, force: false, filter: file => !excluded.has(path.basename(file)) });
        } else {
          fs.copyFileSync(item.from, item.to, fs.constants.COPYFILE_EXCL);
          created.push(item.to);
        }
      }
    } catch (error) {
      for (const file of created.reverse()) {
        if (fs.existsSync(file) && fs.lstatSync(file).isSymbolicLink()) fs.unlinkSync(file);
        else fs.rmSync(file, { recursive: true, force: true });
      }
      throw error;
    }
    console.log('Installed. Read .ai-design/templates/project-setup.md and merge the AGENTS rules; reload your agent skills.');
  }
} catch (error) { console.error(error.message); process.exitCode = 1; }
