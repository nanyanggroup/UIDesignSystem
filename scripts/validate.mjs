#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';

export function validate(root, { preservation = true } = {}) {
  const errors = [];
  const files = [];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (['.git', '.amp', 'node_modules', 'test-results', 'playwright-report', 'bin', 'obj'].includes(entry.name)) continue;
      const file = path.join(dir, entry.name);
      if (entry.isSymbolicLink()) { errors.push(`Unexpected symlink: ${file}`); continue; }
      if (entry.isDirectory()) walk(file); else files.push(file);
    }
  }
  walk(root);
  const texts = new Map();
  for (const file of files) {
    const rel = path.relative(root, file);
    const bytes = fs.readFileSync(file);
    if (!bytes.length) { errors.push(`Empty: ${rel}`); continue; }
    try {
      const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
      if (!text.trim()) errors.push(`Whitespace-only: ${rel}`);
      if (text.includes('\u0000') || text.includes('\uFFFD')) errors.push(`NUL or replacement character: ${rel}`);
      texts.set(file, text);
      if (/\.json$/.test(file)) JSON.parse(text);
      if (/\.mjs$/.test(file)) {
        const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
        if (result.status !== 0) errors.push(`JS syntax: ${rel}: ${result.stderr}`);
      }
      // Historical source bytes are immutable; formatting applies to current files.
      if (!/^(design|archive)[\\/]/.test(rel) && /[\t ]+\r?$/m.test(text)) errors.push(`Trailing whitespace: ${rel}`);
      if (/skills[\\/][^\\/]+[\\/]SKILL\.md$/.test(file) && !/^(design|archive)[\\/]/.test(rel)) {
        const name = text.match(/^name: ([a-z0-9]+(?:-[a-z0-9]+)*)$/m)?.[1];
        if (!text.startsWith('---\n') || name !== path.basename(path.dirname(file)) || name.length > 64) errors.push(`Skill name/frontmatter: ${rel}`);
        if (!/^description: "[^\n]+"$/m.test(text) || text.split('\n').length > 160) errors.push(`Skill description/size: ${rel}`);
      }
    } catch (error) { errors.push(`UTF-8/JSON: ${rel}: ${error.message}`); }
  }
  let links = 0;
  for (const [file, original] of texts) {
    if (!/\.(md|html)$/.test(file)) continue;
    const text = original.replace(/^(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1[^\n]*$/gm, '');
    const targets = [];
    if (/\.md$/.test(file)) {
      for (const match of text.matchAll(/\]\(<?([^\s)>]+)>?(?:\s+"[^"]*")?\)/g)) targets.push(match[1]);
      const definitions = new Map([...text.matchAll(/^ {0,3}\[([^\]]+)\]:\s*<?([^\s>]+)>?/gm)].map(m => [m[1].trim().toLowerCase(), m[2]]));
      for (const match of text.matchAll(/\[([^\]\n]+)\]\[([^\]\n]*)\]/g)) {
        const label = (match[2] || match[1]).trim().toLowerCase();
        if (!definitions.has(label)) errors.push(`Missing link definition: ${path.relative(root, file)} -> ${label}`);
      }
      for (const value of definitions.values()) targets.push(value);
    }
    for (const match of text.matchAll(/(?:href|src)=["']([^"']+)["']/g)) targets.push(match[1]);
    for (const raw of targets) {
      if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(raw) || raw.includes('${')) continue;
      let decoded;
      try { decoded = decodeURIComponent(raw); } catch { errors.push(`Bad URL: ${file}: ${raw}`); continue; }
      const [pathname, anchor] = decoded.split('#');
      const target = path.resolve(path.dirname(file), pathname.split('?')[0] || path.basename(file));
      links++;
      if (!fs.existsSync(target)) errors.push(`Broken link: ${path.relative(root, file)} -> ${raw}`);
      else if (anchor && /\.(md|html)$/.test(target)) {
        const body = texts.get(target) || fs.readFileSync(target, 'utf8');
        const ids = new Set([...body.matchAll(/^#{1,6}\s+(.+)$/gm)].map(m => m[1].toLowerCase().replace(/<[^>]+>/g, '').replace(/[^\p{L}\p{N}\s_-]/gu, '').trim().replace(/\s/g, '-')));
        for (const m of body.matchAll(/(?:id|name)=["']([^"']+)["']/g)) ids.add(m[1]);
        if (!ids.has(anchor)) errors.push(`Broken anchor: ${path.relative(root, file)} -> ${raw}`);
      }
    }
  }
  if (preservation) {
    const manifest = path.join(root, 'archive', 'originals.sha256.json');
    if (!fs.existsSync(manifest)) errors.push('Missing preservation manifest');
    else for (const item of JSON.parse(fs.readFileSync(manifest, 'utf8'))) {
      const file = path.join(root, item.preservedAt);
      if (!fs.existsSync(file) || createHash('sha256').update(fs.readFileSync(file)).digest('hex') !== item.sha256) errors.push(`Original changed/lost: ${item.original}`);
    }
  }
  return { files: files.length, links, errors };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--help')) console.log('node scripts/validate.mjs [repository]\nChecks strict UTF-8, nonempty files, JSON, JS syntax, skill contracts, local links and preserved originals. Exit 1 on any error.');
  else {
    const result = validate(path.resolve(process.argv[2] || fileURLToPath(new URL('../', import.meta.url))));
    console.log(JSON.stringify(result, null, 2));
    process.exitCode = result.errors.length ? 1 : 0;
  }
}
