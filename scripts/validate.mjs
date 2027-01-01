#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { checkDesignSpec } from '../tools/design-spec.mjs';
import { validateRoutingConfig } from '../tools/route.mjs';

export function validate(root, { portable = false, preservation = !portable, distribution = preservation } = {}) {
  const errors = [];
  const files = [];
  const installed = fs.existsSync(path.join(root, '.ai-design/skills'));
  const ownedNames = new Set(['using-productcraft', 'shaping-products', 'exploring-design-directions', 'building-interface-systems', 'crafting-interface-motion', 'refining-interface-copy', 'verifying-product-interfaces']);
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (!portable && ['.git', '.amp', '.productcraft-backups', 'node_modules', 'test-results', 'playwright-report', 'bin', 'obj'].includes(entry.name)) continue;
      // Local release archives have their own byte manifests and clean-install checks.
      if (!portable && dir === root && ['release', 'release-history'].includes(entry.name) && entry.isDirectory()) continue;
      const file = path.join(dir, entry.name);
      // An installed-distribution check owns no rules or syntax in another tool's skill.
      if (installed && /^\.(agents|claude)[\\/]skills$/.test(path.relative(root, dir)) && !ownedNames.has(entry.name)) continue;
      if (entry.isSymbolicLink()) { errors.push(`Unexpected symlink: ${file}`); continue; }
      if (entry.isDirectory()) walk(file); else files.push(file);
    }
  }
  walk(root);
  const packaged = new Set(files);
  if (portable && !packaged.has(path.join(root, 'SKILL.md'))) errors.push('Missing SKILL.md');
  const texts = new Map();
  for (const file of files) {
    const rel = path.relative(root, file);
    const bytes = fs.readFileSync(file);
    if (!bytes.length) { errors.push(`Empty: ${rel}`); continue; }
    const normalizedRel = rel.replaceAll('\\', '/');
    if ((portable && rel.endsWith('.png')) || /^case-studies\/.*\.(png|mp4)$/.test(normalizedRel)) {
      const valid = rel.endsWith('.png')
        ? bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a'
        : bytes.subarray(4, 8).toString('latin1') === 'ftyp';
      if (!valid) errors.push(`Invalid media signature: ${rel}`);
      continue;
    }
    try {
      const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
      if (portable) {
        if (path.basename(file).toLowerCase() === 'skill.md' && rel !== 'SKILL.md') errors.push(`Nested entry: ${rel}`);
        if (/(?:ampcode\.com|onamp\.dev)\b|\.amp[\\/]in[\\/]|file:\/\/|\b[a-z]:[\\/]|\/(?:Users|home)\/[^/\s]+\//i.test(text)) errors.push(`Nonportable reference: ${rel}`);
        if (rel === 'SKILL.md' && /\]\(|^ {0,3}\[[^\]]+\]:/m.test(text)) errors.push('Use local file instructions, not clickable links in SKILL.md');
      }
      if (!text.trim()) errors.push(`Whitespace-only: ${rel}`);
      if (text.includes('\u0000') || text.includes('\uFFFD')) errors.push(`NUL or replacement character: ${rel}`);
      if (!/^(?:docs|archive|design|case-studies)\//.test(normalizedRel) && /https?:\/\/(?:ampcode\.com\/(?:artifacts|threads)|[^\s)]*static\.ampcode\.com)|user-content\/temporary-files/i.test(text)) errors.push(`Private runtime link: ${normalizedRel}`);
      texts.set(file, text);
      if (/\.json$/.test(file)) JSON.parse(text);
      if (/\.mjs$/.test(file)) {
        const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
        if (result.status !== 0) errors.push(`JS syntax: ${rel}: ${result.stderr}`);
      }
      // Historical source bytes are immutable; formatting applies to current files.
      if (!/^(design|archive)[\\/]/.test(rel) && /[\t ]+\r?$/m.test(text)) errors.push(`Trailing whitespace: ${rel}`);
      if ((portable && rel === 'SKILL.md') || (/(?:skills|entry)[\\/][^\\/]+[\\/]SKILL\.md$/.test(file) && !/^(design|archive)[\\/]/.test(rel))) {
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
  let resourceReferences = 0;
  for (const [file, original] of texts) {
    const rel = path.relative(root, file).replaceAll('\\', '/');
    const modeRoot = /^(core|pro)\//.test(rel) ? path.join(root, rel.split('/')[0]) : root;
    if (portable) {
      const refs = [];
      if (rel.endsWith('.md')) {
        for (const m of original.matchAll(/`(?:node )?((?:core|pro|references|tools|verification|design|engineering|skills|cheatsheets|templates|integrations)\/[^`\s<>]+\.(?:md|mjs|js|html|json|png|yaml|ps1))(?=`| )/g)) refs.push(m[1]);
      } else if (rel.endsWith('/design-spec.json')) {
        try {
          for (const d of JSON.parse(original).decisions) for (const e of d.evidence) if (!/^https?:\/\//i.test(e.ref)) refs.push(e.ref);
        } catch { errors.push(`Invalid design evidence: ${rel}`); }
      }
      for (const ref of refs) {
        resourceReferences++;
        const target = path.resolve(modeRoot, ref);
        if (!target.startsWith(modeRoot + path.sep) || !packaged.has(target)) errors.push(`Broken package resource: ${rel} -> ${ref}`);
      }
    }
    if (!/\.(md|html)$/.test(file)) continue;
    const text = original.replace(/^(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1[^\n]*$/gm, '');
    const targets = [];
    if (/(?:skills|entry)[\\/][^\\/]+[\\/]SKILL\.md$/.test(file) && !/^(design|archive)[\\/]/.test(path.relative(root, file))) {
      // Shared resources have different source/install roots. Code spans are intentional routes too.
      // Provenance is source-only research, never a runtime dependency of an installed skill.
      const active = text.split(/^## Provenance\s*$/m)[0];
      const resources = fs.existsSync(path.join(root, 'skills')) ? root : path.join(root, '.ai-design');
      for (const match of active.matchAll(/`((?:\.ai-design\/)?(?:templates|integrations|cheatsheets|verification|engineering|skills|tools)\/[^`\s<>]+\.(?:md|mjs))`/g)) {
        const target = path.resolve(resources, match[1].replace(/^\.ai-design\//, ''));
        const relative = path.relative(resources, target);
        resourceReferences++;
        if (relative.startsWith('..') || path.isAbsolute(relative) || !fs.existsSync(target) || !fs.statSync(target).isFile()) errors.push(`Broken resource reference: ${path.relative(root, file)} -> ${match[1]}`);
      }
    }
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
      if (portable && /^(?:[a-z]:[\\/]|[\\/]|file:)/i.test(raw)) { errors.push(`Absolute link: ${rel} -> ${raw}`); continue; }
      if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(raw) || raw.includes('${')) continue;
      let decoded;
      try { decoded = decodeURIComponent(raw); } catch { errors.push(`Bad URL: ${file}: ${raw}`); continue; }
      const [pathname, anchor] = decoded.split('#');
      const target = path.resolve(path.dirname(file), pathname.split('?')[0] || path.basename(file));
      links++;
      if (portable && (!target.startsWith(modeRoot + path.sep) || !packaged.has(target))) errors.push(`Broken package link: ${rel} -> ${raw}`);
      else if (!fs.existsSync(target)) errors.push(`Broken link: ${path.relative(root, file)} -> ${raw}`);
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
    const skillRoot = ['skills', '.ai-design/skills', '.agents/skills', '.claude/skills'].map(p => path.join(root, p)).find(p => fs.existsSync(p));
    const resources = fs.existsSync(path.join(root, 'skills')) ? root : path.join(root, '.ai-design');
    const actual = skillRoot ? fs.readdirSync(skillRoot).sort() : [];
    if (JSON.stringify(actual) !== JSON.stringify([...skills].sort())) errors.push('Distribution requires exactly six canonical skills');
    const router = fs.existsSync(path.join(root, 'entry/using-productcraft/SKILL.md'))
      ? path.join(root, 'entry/using-productcraft/SKILL.md')
      : ['.agents', '.claude'].map(host => path.join(root, host, 'skills/using-productcraft/SKILL.md')).find(file => fs.existsSync(file));
    let singleInstall = false;
    const manifest = path.join(root, '.ai-design/install-manifest.json');
    if (fs.existsSync(manifest)) {
      try { singleInstall = JSON.parse(fs.readFileSync(manifest, 'utf8')).profile === 'single'; } catch { /* JSON errors already reported. */ }
    }
    if ((fs.existsSync(path.join(root, 'skills')) || singleInstall) && !router) errors.push('Missing ProductCraft entry');
    if (router) {
      const body = texts.get(router) || '';
      for (const name of skills) if (!body.includes(`skills/${name}/SKILL.md`)) errors.push(`Missing capability route: ${name}`);
      if (!body.includes('templates/design-spec.md') || !body.includes('tools/design-spec.mjs')) errors.push('Missing design spec route in ProductCraft entry');
      if (body.split('\n').length > 48) errors.push('ProductCraft entrypoint budget');
      if (!fs.existsSync(path.join(root, 'skills'))) for (const name of skills) {
        for (const host of ['.agents', '.claude']) if (fs.existsSync(path.join(root, host, 'skills', name))) errors.push(`Duplicate automatic entry: ${name}`);
      }
    }
    for (const name of skills) {
      const file = path.join(skillRoot || root, name, 'SKILL.md');
      const body = texts.get(file)?.replace(/\r\n/g, '\n');
      if (!body) continue; // Missing files are reported with the resource contract below.
      const headings = [...body.matchAll(/^## (.+)$/gm)].map(match => match[1]);
      if (JSON.stringify(headings) !== JSON.stringify(['Required', 'Conditional', 'Work', 'Provenance'])) errors.push(`Reading tiers: ${name}`);
      if (body.split('\n').length > 48 || body.length > 6500) errors.push(`Skill entrypoint budget: ${name}`);
    }
    const required = [
      ...skills.map(name => path.join(skillRoot || root, name, 'SKILL.md')),
      ...[
        'shaping-products/references/product-definition.md', 'shaping-products/references/state-contracts.md', 'shaping-products/references/scenario-playbooks.md',
        'shaping-products/references/consumer-multi-surface.md', 'shaping-products/references/industrial-and-training.md',
        'exploring-design-directions/references/taste-extraction.md', 'exploring-design-directions/references/direction-exploration.md',
        'exploring-design-directions/references/design-exercises.md', 'exploring-design-directions/references/web-and-visual-communication.md',
        'building-interface-systems/references/typography-and-brand.md', 'building-interface-systems/references/project-spec.md', 'building-interface-systems/references/visual-craft.md', 'building-interface-systems/references/token-adherence.md',
        'crafting-interface-motion/references/action-feedback.md', 'crafting-interface-motion/references/interruption-performance.md', 'crafting-interface-motion/references/spatial-continuity.md', 'crafting-interface-motion/references/motion-choreography.md',
        'refining-interface-copy/references/chinese-microcopy.md', 'verifying-product-interfaces/references/evidence.md', 'verifying-product-interfaces/references/review-and-validation.md'
      ].map(p => path.join(skillRoot || root, p)),
      ...[
        'templates/acceptance.md', 'templates/reference-study.md', 'templates/design-handoff.md', 'templates/design-spec.md', 'templates/typography-specimen.md', 'templates/knowledge-change.md',
        'templates/execution-record.md', 'engineering/workflow.md', 'engineering/source-inventory.md', 'engineering/routing.json', 'engineering/routing.md', 'tools/source-inventory.mjs', 'tools/design-spec.mjs', 'tools/route.mjs',
        'integrations/skill-coexistence.md', 'integrations/animate-ui.md', 'cheatsheets/motion-patterns.md', 'cheatsheets/motion-index-40.md',
        'verification/evaluation/README.md', 'verification/evaluation/scorecard.md', 'verification/evaluation/conditions.json', 'verification/evaluation/checks.mjs',
        'verification/evaluation/browser.mjs', 'verification/evaluation/verify-product.mjs', 'verification/evaluation/verify-batch.mjs', 'verification/evaluation/verify-typography.mjs', 'verification/evaluation/verify-input.mjs',
        'verification/design-system/README.md', 'verification/design-system/design-spec.json', 'verification/design-system/tokens.css', 'verification/design-system/app.css',
        'verification/design-system/data.js', 'verification/design-system/common.js', 'verification/design-system/browse.js', 'verification/design-system/review.js',
        'verification/design-system/browse.html', 'verification/design-system/review.html', 'verification/design-system/record-demo.mjs',
        'verification/design-system/typography-specimen.html', 'verification/design-system/specimen.css',
        'verification/batch/retry.mjs',
        'verification/web/contracts.spec.mjs', 'verification/web/design-system.spec.mjs', 'verification/web/package-lock.json', 'verification/web/playwright.config.mjs',
        'verification/desktop/README.md', 'verification/desktop/wpf/Harness.csproj', 'verification/desktop/wpf/Program.cs', 'verification/desktop/wpf/approved-handoff.json',
        'verification/desktop/make-evidence.ps1', 'verification/mobile/README.md', 'verification/mobile/smoke.yaml'
      ].map(p => path.join(resources, p))
    ];
    for (const file of required) if (!fs.existsSync(file) || !fs.statSync(file).isFile()) errors.push(`Missing distribution resource: ${path.relative(root, file)}`);
    const routingFile = path.join(resources, 'engineering/routing.json');
    if (fs.existsSync(routingFile)) {
      try {
        const routing = JSON.parse(fs.readFileSync(routingFile, 'utf8'));
        for (const error of validateRoutingConfig(routing, resources)) errors.push(`Routing: ${error}`);
      } catch (error) {
        errors.push(`Routing: ${error.message}`);
      }
    }
    const designRoot = path.join(resources, 'verification/design-system');
    const designSpec = path.join(designRoot, 'design-spec.json');
    if (fs.existsSync(designSpec)) {
      const designCheck = checkDesignSpec({ specPath: designSpec, root: designRoot });
      for (const error of designCheck.errors) errors.push(`Design spec: ${error}`);
    }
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
  return { files: files.length, links, resourceReferences, errors };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--help')) console.log('node scripts/validate.mjs [repository]\nChecks strict UTF-8, nonempty files, JSON, JS syntax, skill contracts, local links and preserved originals. Exit 1 on any error.');
  else {
    const result = validate(path.resolve(process.argv[2] || fileURLToPath(new URL('../', import.meta.url))), { portable: process.argv.includes('--portable') });
    console.log(JSON.stringify(result, null, 2));
    process.exitCode = result.errors.length ? 1 : 0;
  }
}
