#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const entry = 'using-productcraft';
const manifest = 'package-manifest.json';
const legacy = ['using-productcraft-pro', 'shaping-products', 'exploring-design-directions', 'building-interface-systems',
  'crafting-interface-motion', 'refining-interface-copy', 'verifying-product-interfaces'];
const usage = 'node manage.mjs install|check|upgrade|rollback|uninstall|restore <skills-directory>';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const stat = file => fs.lstatSync(file, { throwIfNoEntry: false });
const source = path.dirname(fileURLToPath(import.meta.url));

function guard(file) {
  const parent = path.dirname(file);
  if (parent !== file) guard(parent);
  const info = stat(file);
  if (info?.isSymbolicLink() || (info?.isFile() && info.nlink !== 1)) throw new Error(`Unexpected link: ${file}`);
  return info;
}

function inside(root, file) {
  const rel = path.relative(root, file);
  return !path.isAbsolute(rel) && rel !== '..' && !rel.startsWith(`..${path.sep}`);
}

// Never use a path supplied by a manifest to read the filesystem.
function readTree(root) {
  const tree = new Map();
  function visit(dir, prefix) {
    const names = fs.readdirSync(dir);
    if (!names.length) throw new Error(`Untracked empty directory: ${dir}`);
    for (const name of names) {
      const file = path.join(dir, name);
      const info = fs.lstatSync(file);
      if (info.isDirectory()) visit(file, `${prefix}${name}/`);
      else if (info.isFile() && info.nlink === 1) tree.set(prefix + name, fs.readFileSync(file));
      else throw new Error(`Unexpected link or special file: ${file}`);
    }
  }
  visit(root, '');
  return tree;
}

function verify(tree, expected) {
  const bytes = tree.get(manifest);
  if (!bytes || sha(bytes) !== expected) throw new Error('Missing or changed package manifest.');
  const { version, files } = JSON.parse(bytes);
  if (typeof version !== 'string' || !version.trim() || !files || typeof files !== 'object' || Array.isArray(files)
    || !tree.has('manage.mjs') || !tree.has('SKILL.md') || Object.keys(files).length !== tree.size - 1) {
    throw new Error('Invalid package manifest or unexpected files.');
  }
  for (const [name, data] of tree) {
    if (name === manifest) continue;
    if (name.split('/').some(part => !part || /[\\:<>"|?*\x00-\x1f]|[. ]$/.test(part)
      || /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/i.test(part)) || files[name] !== sha(data)) {
      throw new Error(`Unsafe path or changed file: ${name}`);
    }
  }
  return { tree, digest: expected, version };
}

// Keep one previous release and one uninstall snapshot as inert data, never a discoverable skill tree.
function pack(pkg) {
  return { digest: pkg.digest, data: [...pkg.tree].map(([name, bytes]) => [name, bytes.toString('base64')]) };
}

function unpack(snapshot) {
  if (!snapshot) throw new Error('No saved package for this operation.');
  return verify(new Map(snapshot.data.map(([name, data]) => [name, Buffer.from(data, 'base64')])), snapshot.digest);
}

function commit(target, stateFile, state, current, next) {
  const work = fs.mkdtempSync(`${target}.tmp-`);
  const old = path.join(work, 'old');
  const staged = path.join(work, 'new');
  const pending = path.join(work, 'state.json');
  let moved = false, published = false, keep = false;
  try {
    if (next) {
      for (const [name, data] of next.tree) {
        const file = path.join(staged, name);
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, data, { flag: 'wx' });
      }
      verify(readTree(staged), next.digest);
    }
    fs.writeFileSync(pending, JSON.stringify(state), { flag: 'wx' });
    if (current) {
      fs.renameSync(target, old);
      moved = true;
    }
    if (next) {
      fs.renameSync(staged, target);
      published = true;
    }
    fs.renameSync(pending, stateFile);
  } catch (error) {
    try {
      if (published) fs.renameSync(target, staged);
      if (moved) fs.renameSync(old, target);
    } catch (recovery) {
      keep = true;
      throw new Error(`${error.message}; recovery failed: ${recovery.message}. Retained ${work}`);
    }
    throw error;
  } finally {
    if (!keep) fs.rmSync(work, { recursive: true, force: true, maxRetries: 3 });
  }
}

function manage(action, parent, pkg) {
  const target = path.join(parent, entry);
  const stateFile = path.join(parent, `.${entry}.state.json`);
  if (['install', 'upgrade', 'restore'].includes(action) && path.basename(parent) === 'skills'
    && ['.agents', '.claude', '.cursor', '.gemini'].includes(path.basename(path.dirname(parent)))
    && stat(path.resolve(parent, '../../.ai-design'))) {
    throw new Error('Legacy .ai-design resources found. Check the previous installation first.');
  }
  for (const name of legacy) {
    if (stat(path.join(parent, name))) throw new Error(`Legacy entry collision: ${name}`);
  }
  const installed = guard(target);
  const tracked = guard(stateFile);
  if (tracked && !tracked.isFile()) throw new Error('Invalid state file.');
  const state = tracked ? JSON.parse(fs.readFileSync(stateFile, 'utf8')) : { current: null, rollback: null, removed: null };
  if (tracked && (installed ? !state.current || state.removed !== null : state.current !== null || !state.removed)) {
    throw new Error('Install state mismatch. Review manually.');
  }
  // A manual copy has no independent pin: only trust an exact match to the external source.
  const current = installed ? verify(readTree(target), tracked ? state.current : pkg.digest) : null;
  if (!current && !['install', 'restore'].includes(action)) throw new Error('Not installed.');
  let next = pkg;
  switch (action) {
    case 'check':
      if (current.digest !== pkg.digest) throw new Error(`Different package installed: ${current.version}`);
      console.log(`Verified ${entry} ${current.version}`);
      return;
    case 'install':
      if (state.removed) throw new Error('Uninstall backup exists. Use restore first.');
      if (current && current.digest !== pkg.digest) throw new Error('Already installed. Use upgrade.');
      break;
    case 'upgrade':
      if (current.digest !== pkg.digest) state.rollback = pack(current);
      break;
    case 'rollback':
      next = unpack(state.rollback);
      state.rollback = null;
      break;
    case 'uninstall':
      state.removed = pack(current);
      next = null;
      break;
    case 'restore':
      if (current) throw new Error('Already installed.');
      next = unpack(state.removed);
      state.removed = null;
      break;
  }
  state.current = next?.digest ?? null;
  if (current && current.digest === next?.digest) {
    if (!tracked) commit(target, stateFile, state, null, null);
  } else commit(target, stateFile, state, current, next);
  console.log(`${action}: ${entry} ${(next ?? current).version}`);
}

try {
  const [action, destination, ...extra] = process.argv.slice(2);
  if (!['install', 'check', 'upgrade', 'rollback', 'uninstall', 'restore'].includes(action)
    || !destination?.trim() || extra.length) throw new Error(usage);
  const parent = path.resolve(destination);
  guard(path.resolve(process.argv[1]));
  guard(parent);
  if (inside(source, parent) || inside(path.join(parent, entry), source)) throw new Error('Use a separate source package.');
  const tree = readTree(source);
  if (!tree.has(manifest)) throw new Error('Missing package manifest.');
  const pkg = verify(tree, sha(tree.get(manifest)));
  if (action === 'check') manage(action, parent, pkg);
  else {
    fs.mkdirSync(parent, { recursive: true });
    const lock = path.join(parent, `.${entry}.lock`);
    fs.mkdirSync(lock);
    try { manage(action, parent, pkg); } finally { fs.rmdirSync(lock); }
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
