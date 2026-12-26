#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';

export function validate(root, { preservation = true, distribution = preservation } = {}) {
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
        // Canonical entrypoints deliberately use this small YAML subset, with no executable MCP config.
        const normalized = text.replace(/\r\n/g, '\n');
        const header = normalized.match(/^---\nname: ([a-z0-9]+(?:-[a-z0-9]+)*)\ndescription: ("[^\n]+")\n---\n/);
        if (!header || header[1] !== path.basename(path.dirname(file)) || header[1].length > 64) {
          errors.push(`Skill name/frontmatter: ${rel}`);
        } else {
          let description;
          try { description = JSON.parse(header[2]); } catch { /* Invalid quoting is rejected below. */ }
          if (!description?.trim() || description.length > 1024 || !/\bUse (?:for|when|after)\b/.test(description)) errors.push(`Skill description/trigger: ${rel}`);
        }
        if (normalized.split('\n').length > 160 || normalized.length > 12000) errors.push(`Skill entrypoint budget: ${rel}`);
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
  if (distribution) {
    const skills = ['shaping-products', 'exploring-design-directions', 'building-interface-systems', 'crafting-interface-motion', 'refining-interface-copy', 'verifying-product-interfaces'];
    const skillRoot = ['skills', '.agents/skills', '.claude/skills'].map(p => path.join(root, p)).find(p => fs.existsSync(p));
    const resources = fs.existsSync(path.join(root, 'skills')) ? root : path.join(root, '.ai-design');
    const actual = skillRoot ? fs.readdirSync(skillRoot).sort() : [];
    if (JSON.stringify(actual) !== JSON.stringify([...skills].sort())) errors.push('Distribution requires exactly six canonical skills');
    const required = [
      ...skills.map(name => path.join(skillRoot || root, name, 'SKILL.md')),
      ...[
        'shaping-products/references/state-contracts.md', 'shaping-products/references/scenario-playbooks.md',
        'exploring-design-directions/references/taste-extraction.md',
        'building-interface-systems/references/visual-craft.md', 'building-interface-systems/references/token-adherence.md',
        'crafting-interface-motion/references/interruption-performance.md', 'crafting-interface-motion/references/spatial-continuity.md',
        'refining-interface-copy/references/chinese-microcopy.md', 'verifying-product-interfaces/references/evidence.md'
      ].map(p => path.join(skillRoot || root, p)),
      ...[
        'templates/acceptance.md', 'templates/reference-study.md', 'integrations/animate-ui.md', 'cheatsheets/motion-patterns.md',
        'verification/web/contracts.spec.mjs', 'verification/web/package-lock.json', 'verification/web/playwright.config.mjs',
        'verification/desktop/README.md', 'verification/desktop/wpf/Harness.csproj', 'verification/desktop/wpf/Program.cs',
        'verification/desktop/make-evidence.ps1', 'verification/mobile/README.md', 'verification/mobile/smoke.yaml'
      ].map(p => path.join(resources, p))
    ];
    for (const file of required) if (!fs.existsSync(file) || !fs.statSync(file).isFile()) errors.push(`Missing distribution resource: ${path.relative(root, file)}`);
  }
  if (preservation) {
    const manifest = path.join(root, 'archive', 'originals.sha256.json');
    if (!fs.existsSync(manifest)) errors.push('Missing preservation manifest');
    else {
      const bytes = fs.readFileSync(manifest);
      if (createHash('sha256').update(bytes).digest('hex') !== 'bec3caf6bd0f0aefda5a010765c7c57e1b1f40f58ba364e7a403335b93e7ecb7') errors.push('Preservation manifest changed');
      try {
        const entries = JSON.parse(bytes);
        if (!Array.isArray(entries) || entries.length !== 35 || new Set(entries.map(item => item.preservedAt)).size !== 35) throw new Error('Expected 35 unique originals');
        for (const item of entries) {
          const file = path.resolve(root, item.preservedAt);
          const relative = path.relative(root, file);
          if (relative.startsWith('..') || path.isAbsolute(relative) || !fs.existsSync(file) || createHash('sha256').update(fs.readFileSync(file)).digest('hex') !== item.sha256) errors.push(`Original changed/lost: ${item.original}`);
        }
      } catch (error) { errors.push(`Invalid preservation manifest: ${error.message}`); }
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
