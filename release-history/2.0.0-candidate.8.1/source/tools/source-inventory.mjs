#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

const usage = 'node source-inventory.mjs --source <root> --config <relative-json> --out <outside-source-directory> [--check]\nRead-only JSON/CSS tokens and explicit component manifests. No imports/build/network. Exit 0 clean, 1 drift (--check), 2 invalid/conflict. See engineering/source-inventory.md.';
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const json = value => JSON.stringify(value, null, 2) + '\n';
const exists = file => { try { return fs.lstatSync(file); } catch (e) { if (e.code !== 'ENOENT') throw e; return null; } };
function guard(file) {
  for (let p = path.resolve(file); ; p = path.dirname(p)) {
    if (exists(p)?.isSymbolicLink()) throw new Error(`Link requires review: ${p}`);
    if (path.dirname(p) === p) break;
  }
}
const inside = (root, file) => { const rel = path.relative(root, file); return !rel || (!path.isAbsolute(rel) && rel !== '..' && !rel.startsWith(`..${path.sep}`)); };
try {
  const args = process.argv.slice(2), options = {};
  if (args.includes('--help')) { console.log(usage); process.exit(0); }
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--check') options.check = true;
    else if (['--source', '--config', '--out'].includes(args[i]) && args[i + 1] && !args[i + 1].startsWith('--')) options[args[i].slice(2)] = args[++i];
    else throw new Error(usage);
  }
  if (!options.source || !options.config || !options.out) throw new Error(usage);
  const source = path.resolve(options.source), out = path.resolve(options.out);
  guard(source); guard(out);
  if (!fs.statSync(source).isDirectory()) throw new Error('Source must be a directory.');
  if (inside(source, out) || inside(out, source)) throw new Error('Source and output must be separate trees.');
  const files = Object.create(null), tokens = Object.create(null), components = Object.create(null);
  function read(relative) {
    if (typeof relative !== 'string' || !relative || path.isAbsolute(relative) || relative.includes('\\') || relative.includes(':')) throw new Error(`Expected relative slash path: ${relative}`);
    const file = path.resolve(source, relative);
    if (!inside(source, file) || file === source) throw new Error(`Source escape: ${relative}`);
    guard(file);
    if (!fs.statSync(file).isFile()) throw new Error(`Not a file: ${relative}`);
    const bytes = fs.readFileSync(file);
    const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    files[relative] = hash(bytes);
    return text;
  }
  const config = JSON.parse(read(options.config));
  if (config.version !== 1 || typeof config.owner !== 'string' || !config.owner.trim() || !Array.isArray(config.tokens) || !Array.isArray(config.components)) throw new Error('Config requires version 1, owner, tokens[] and components[].');
  if (!config.tokens.length && !config.components.length) throw new Error('Select at least one input.');
  function token(file, name, value) {
    if (!name) throw new Error(`Unnamed token in ${file}`);
    const key = `${file}#${name}`;
    if (Object.hasOwn(tokens, key)) throw new Error(`Duplicate token: ${key}`);
    const serialized = JSON.stringify(value);
    tokens[key] = { value, resolved: !/"\{[^{}"]+\}"|var\(|\$\{|\b(?:calc|env)\(/.test(serialized), source: file, pointer: name };
  }
  for (const file of config.tokens) {
    const text = read(file);
    if (/\.json$/i.test(file)) {
      const input = JSON.parse(text);
      if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error(`Token JSON must be an object: ${file}`);
      function visit(node, parts) {
        if (node && typeof node === 'object' && !Array.isArray(node)) {
          if (Object.hasOwn(node, '$value') || Object.hasOwn(node, 'value')) { token(file, parts.join('.'), Object.hasOwn(node, '$value') ? node.$value : node.value); return; }
          for (const [key, value] of Object.entries(node)) {
            if (key.startsWith('$')) continue;
            if (key.includes('.') || !key) throw new Error(`Ambiguous token key: ${key}`);
            visit(value, [...parts, key]);
          }
        } else token(file, parts.join('.'), node);
      }
      visit(input, []);
    } else if (/\.css$/i.test(file)) {
      const clean = text.replace(/\/\*[\s\S]*?\*\//g, '');
      for (const line of clean.split(/\r?\n/)) {
        if (!line.includes('--')) continue;
        const match = line.match(/^\s*(--[a-zA-Z0-9_-]+)\s*:\s*([^;{}]+);\s*$/);
        if (!match) throw new Error(`Unsupported CSS declaration in ${file}: ${line.trim()}`);
        token(file, match[1], match[2].trim());
      }
      if (!Object.keys(tokens).some(key => key.startsWith(`${file}#`))) throw new Error(`No supported tokens: ${file}`);
    } else throw new Error(`Supported token extensions: .json, .css; got ${file}`);
  }
  for (const manifest of config.components) {
    const input = JSON.parse(read(manifest));
    if (!Array.isArray(input.components)) throw new Error(`Expected components[]: ${manifest}`);
    for (const item of input.components) {
      if (!item || typeof item.name !== 'string' || !item.name.trim() || typeof item.export !== 'string' || !item.export.trim()) throw new Error(`Component needs name/path/export: ${manifest}`);
      if (Object.hasOwn(components, item.name)) throw new Error(`Duplicate component: ${item.name}`);
      read(item.path);
      components[item.name] = { path: item.path, export: item.export, sha256: files[item.path], manifest, verified: 'source-only' };
    }
  }
  const snapshot = { version: 1, source, owner: config.owner, config: options.config, files, tokens, components };
  const names = ['snapshot.json', 'delta.json'];
  const stateFile = path.join(out, '.inventory-state.json');
  guard(stateFile);
  let previous;
  if (exists(out)) {
    if (!fs.statSync(out).isDirectory()) throw new Error('Output must be a directory.');
    if (fs.readdirSync(out).length && !exists(stateFile)) throw new Error('Output is not an owned inventory. Choose an empty directory.');
    if (exists(stateFile)) {
      const state = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
      if (state.version !== 1 || JSON.stringify(Object.keys(state.hashes || {}).sort()) !== JSON.stringify([...names].sort())) throw new Error('Invalid inventory state.');
      for (const name of names) {
        const file = path.join(out, name); guard(file);
        if (!exists(file)?.isFile() || hash(fs.readFileSync(file)) !== state.hashes[name]) throw new Error(`Local output conflict: ${name}. Preserve edits; choose a new output or reconcile with source.`);
      }
      previous = JSON.parse(fs.readFileSync(path.join(out, 'snapshot.json'), 'utf8'));
      if (previous.source !== source || previous.config !== options.config) throw new Error('Different source/config. Choose a new inventory directory.');
    }
  }
  function diff(before = {}, after = {}) {
    return {
      added: Object.keys(after).filter(k => !Object.hasOwn(before, k)).sort(),
      changed: Object.keys(after).filter(k => Object.hasOwn(before, k) && JSON.stringify(before[k]) !== JSON.stringify(after[k])).sort(),
      removed: Object.keys(before).filter(k => !Object.hasOwn(after, k)).sort()
    };
  }
  const delta = { tokens: diff(previous?.tokens, tokens), components: diff(previous?.components, components), files: diff(previous?.files, files) };
  const drift = !previous || JSON.stringify(previous) !== JSON.stringify(snapshot);
  console.log(json({ source, owner: config.owner, tokens: Object.keys(tokens).length, components: Object.keys(components).length, unresolved: Object.keys(tokens).filter(k => !tokens[k].resolved), drift, delta }));
  if (options.check) { process.exitCode = drift ? 1 : 0; }
  else if (drift) {
    const outputs = { 'snapshot.json': json(snapshot), 'delta.json': json(delta) };
    const state = json({ version: 1, hashes: Object.fromEntries(names.map(n => [n, hash(outputs[n])])) });
    fs.mkdirSync(out, { recursive: true });
    const old = Object.fromEntries([...names, '.inventory-state.json'].map(n => [n, exists(path.join(out, n)) ? fs.readFileSync(path.join(out, n)) : null]));
    try {
      for (const [name, bytes] of Object.entries({ ...outputs, '.inventory-state.json': state })) fs.writeFileSync(path.join(out, name), bytes);
    } catch (error) {
      for (const [name, bytes] of Object.entries(old)) {
        if (bytes) fs.writeFileSync(path.join(out, name), bytes); else fs.rmSync(path.join(out, name), { force: true });
      }
      throw error;
    }
  }
} catch (error) { console.error(error.message); process.exitCode = 2; }
