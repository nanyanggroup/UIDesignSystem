#!/usr/bin/env node
// Versionable project design specification for ProductCraft.
// Reads a JSON spec, emits shared semantic CSS tokens, and checks pages/styles
// against that single source. It never rewrites project files except `emit`.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SKIP_DIRS = new Set(['node_modules', '.git', '.amp', 'test-results', 'playwright-report', 'bin', 'obj', '.productcraft-backups']);
const REQUIRED_GROUPS = ['color', 'font', 'type', 'space', 'density', 'radius', 'shadow', 'zIndex', 'motion', 'icon', 'action', 'interaction'];
const REQUIRED_COLORS = ['surface', 'surfaceRaised', 'text', 'textMuted', 'border', 'action', 'onAction', 'focus', 'success', 'warning', 'danger'];
const REQUIRED_TYPE_ROLES = ['display', 'heading', 'body', 'label', 'numeric'];
const REQUIRED_TYPE_PROPS = ['family', 'size', 'weight', 'lineHeight'];
const REQUIRED_MOTION = ['durationFast', 'durationBase', 'durationSlow', 'durationStage', 'easeStandard', 'easeEmphasis'];
const REQUIRED_ICON = ['sizeSm', 'sizeMd', 'strokeWidth'];
const REQUIRED_ACTION = ['height', 'paddingInline', 'iconGap'];
const REQUIRED_INTERACTION = ['focusRingWidth', 'focusRingOffset', 'hitAreaMin'];
const REQUIRED_DENSITY = ['pageGutter', 'sectionGap', 'cardPadding', 'rowGap'];
const REQUIRED_BUTTON_STATES = ['default', 'hover', 'active', 'focus-visible', 'disabled', 'busy'];
const DECISION_LAYERS = new Set(['universal', 'platform', 'product', 'experimental']);
const DECISION_STATUSES = new Set(['approved', 'trial']);
const DECISION_KINDS = new Set(['spec', 'preference', 'assumption']);

const kebab = value => String(value).replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/[_\s]+/g, '-').toLowerCase();
const cssValue = value => typeof value === 'number' ? String(value) : String(value).trim();
const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);

function flattenInto(target, prefix, node) {
  for (const [key, value] of Object.entries(node)) {
    const name = `${prefix}-${kebab(key)}`;
    if (isObject(value)) flattenInto(target, name, value);
    else target[name] = String(value).trim();
  }
}

export function flattenTokens(tokens) {
  const entries = {};
  for (const [group, value] of Object.entries(tokens)) {
    if (group === 'type') {
      for (const [role, style] of Object.entries(value)) {
        for (const [prop, raw] of Object.entries(style)) {
          if (prop === 'family') entries[`--type-${kebab(role)}-family`] = `var(--font-${kebab(raw)})`;
          else entries[`--type-${kebab(role)}-${kebab(prop)}`] = String(raw).trim();
        }
      }
    } else if (isObject(value)) {
      flattenInto(entries, `--${kebab(group)}`, value);
    } else {
      entries[`--${kebab(group)}`] = String(value).trim();
    }
  }
  return Object.fromEntries(Object.entries(entries).sort(([a], [b]) => a.localeCompare(b)));
}

export function generateCss(spec) {
  const tokens = flattenTokens(spec.tokens);
  const lines = [
    `/* Generated from design-spec.json (version ${spec.project.version}) by tools/design-spec.mjs. Do not edit by hand. */`,
    ':root {'
  ];
  for (const [name, value] of Object.entries(tokens)) lines.push(`  ${name}: ${value};`);
  lines.push('}', '');
  return lines.join('\n');
}

export function validateSchema(spec) {
  const errors = [];
  const req = (cond, message) => { if (!cond) errors.push(message); };
  req(spec && typeof spec === 'object' && !Array.isArray(spec), 'spec: expected object');
  if (!spec || typeof spec !== 'object') return errors;
  const legacy = spec.schemaVersion === 1;
  req(legacy || spec.schemaVersion === 2, 'schemaVersion: expected 1 or 2');
  req(Boolean(spec.project?.name?.trim()), 'project.name: required');
  req(Boolean(spec.project?.version?.trim()), 'project.version: required');
  req(Array.isArray(spec.project?.pages) && spec.project.pages.length > 0, 'project.pages: at least one page required');
  const pageNames = [];
  for (const page of spec.project?.pages || []) {
    req(typeof page === 'string' && !path.isAbsolute(page) && !page.split(/[\\/]/).includes('..'), `project.pages: unsafe page path ${page}`);
    const clean = String(page).replaceAll('\\', '/');
    req(!pageNames.includes(clean), `project.pages: duplicate page ${page}`);
    pageNames.push(clean);
  }
  req(Array.isArray(spec.decisions) && spec.decisions.length > 0, 'decisions: at least one decision required');
  const decisionIds = new Set();
  let hasProduct = false;
  for (const [i, d] of (spec.decisions || []).entries()) {
    const label = `decisions[${i}]`;
    req(Boolean(d?.id?.trim()) && !decisionIds.has(d.id), `${label}: unique id required`);
    if (d?.id) decisionIds.add(d.id);
    req(DECISION_LAYERS.has(d?.layer), `${label}.layer: universal|platform|product|experimental required`);
    if (d?.layer === 'product') hasProduct = true;
    if (!legacy) req(DECISION_KINDS.has(d?.kind), `${label}.kind: spec|preference|assumption required`);
    req(DECISION_STATUSES.has(d?.status), `${label}.status: approved|trial required`);
    if (d?.layer === 'experimental') req(d?.status === 'trial', `${label}: experimental decisions must have status trial`);
    if (d?.kind === 'assumption') req(d?.status === 'trial', `${label}: assumption decisions must have status trial`);
    req(Boolean(d?.decision?.trim()), `${label}.decision: required`);
    req(Boolean(d?.rationale?.trim()), `${label}.rationale: required`);
    if (!legacy) {
      req(Boolean(d?.tradeoff?.trim()), `${label}.tradeoff: required (what is sacrificed by this decision)`);
      req(Boolean(d?.counterexample?.trim()), `${label}.counterexample: required (rejected or plausible-failing case)`);
      req(Boolean(d?.reversal?.trim()), `${label}.reversal: required (evidence or condition that would overturn it)`);
    }
    req(Boolean(d?.appliesWhen?.trim()), `${label}.appliesWhen: required`);
    req(Boolean(d?.doesNotApplyWhen?.trim()), `${label}.doesNotApplyWhen: required`);
    req(Array.isArray(d?.evidence) && d.evidence.length > 0 && d.evidence.every(e => typeof e?.kind === 'string' && e.kind.trim() && typeof e?.ref === 'string' && e.ref.trim() && (legacy || (typeof e?.note === 'string' && e.note.trim()))), `${label}.evidence: ${legacy ? 'kind and ref' : 'kind, ref and note'} required`);
  }
  req(hasProduct, 'decisions: at least one product decision required');
  const comparison = spec.components?.comparison;
  if (!legacy && comparison !== undefined) {
    const fields = comparison?.columns;
    const keys = comparison?.distinguishBy;
    const gap = comparison?.minClearance;
    req(gap === undefined || (Number.isFinite(gap) && gap > 0), 'components.comparison.minClearance: expected positive CSS pixels');
    req(pageNames.includes(comparison?.page), 'components.comparison.page: declare the proof page in project.pages');
    req(decisionIds.has(comparison?.decision), 'components.comparison.decision: reference the scoped decision');
    req(Array.isArray(fields) && fields.length >= 2 && new Set(fields).size === fields.length && fields.every(f => typeof f === 'string' && /^[a-z][a-z0-9-]*$/.test(f)), 'components.comparison.columns: distinct field names required');
    req(Array.isArray(keys) && keys.length > 0 && new Set(keys).size === keys.length && keys.every(k => Array.isArray(fields) && fields.includes(k)), 'components.comparison.distinguishBy: name the distinguishing columns');
  }
  req(spec.components?.button?.placement?.trim(), 'components.button.placement: required');
  req(Array.isArray(spec.components?.button?.states) && REQUIRED_BUTTON_STATES.every(s => spec.components.button.states.includes(s)), `components.button.states: requires ${REQUIRED_BUTTON_STATES.join(', ')}`);
  const tokens = spec.tokens;
  req(tokens && typeof tokens === 'object', 'tokens: object required');
  if (tokens && typeof tokens === 'object') {
    for (const group of REQUIRED_GROUPS) req(tokens[group] && typeof tokens[group] === 'object' && !Array.isArray(tokens[group]), `tokens.${group}: required group`);
    for (const role of REQUIRED_COLORS) req(Boolean(tokens.color?.[role]), `tokens.color.${role}: semantic role required`);
    req(Boolean(tokens.font?.ui) && Boolean(tokens.font?.display), 'tokens.font: ui and display families required');
    for (const role of REQUIRED_TYPE_ROLES) {
      for (const prop of REQUIRED_TYPE_PROPS) req(Boolean(tokens.type?.[role]?.[prop]), `tokens.type.${role}.${prop}: required`);
      const family = tokens.type?.[role]?.family;
      if (family) req(Object.hasOwn(tokens.font || {}, family), `tokens.type.${role}.family: references unknown font ${family}`);
    }
    if (tokens.type?.numeric) req(Boolean(tokens.type.numeric.fontVariantNumeric), 'tokens.type.numeric.fontVariantNumeric: required');
    for (const key of REQUIRED_DENSITY) req(Boolean(tokens.density?.[key]), `tokens.density.${key}: required`);
    for (const key of REQUIRED_MOTION) req(Boolean(tokens.motion?.[key]), `tokens.motion.${key}: required`);
    for (const key of REQUIRED_ICON) req(Boolean(tokens.icon?.[key]), `tokens.icon.${key}: required`);
    for (const key of REQUIRED_ACTION) req(Boolean(tokens.action?.[key]), `tokens.action.${key}: required`);
    for (const key of REQUIRED_INTERACTION) req(Boolean(tokens.interaction?.[key]), `tokens.interaction.${key}: required`);
    for (const [group, value] of Object.entries(tokens)) {
      if (!value || typeof value !== 'object') continue;
      for (const [name, v] of Object.entries(flattenTokens({ [group]: value }))) {
        if (semicolonUnsafe(v)) errors.push(`tokens.${group}.${name}: unsafe CSS value`);
      }
    }
  }
  const exceptionIds = new Set();
  for (const [i, ex] of (spec.exceptions || []).entries()) {
    const label = `exceptions[${i}]`;
    req(Boolean(ex?.id?.trim()) && !exceptionIds.has(ex.id), `${label}: unique id required`);
    if (ex?.id) exceptionIds.add(ex.id);
    for (const field of ['file', 'selector', 'property', 'value', 'reason', 'scope', 'reviewAfter']) req(Boolean(ex?.[field]?.toString().trim()), `${label}.${field}: required`);
    req(typeof ex?.file === 'string' && !path.isAbsolute(ex.file) && !ex.file.split(/[\\/]/).includes('..'), `${label}.file: relative path required`);
  }
  return errors;
}

function semicolonUnsafe(value) {
  const text = String(value);
  return !text.trim() || /[\n\r;{}]/.test(text);
}

function normalize(value) {
  return String(value).replace(/\s+/g, ' ').trim();
}

function stripVars(value) {
  let out = normalize(value);
  let previous;
  do {
    previous = out;
    out = out.replace(/var\(\s*--[a-z0-9-]+\s*(?:,[^()]*)?\)/gi, '');
  } while (out !== previous && out.includes('var('));
  return out;
}

function parseDeclarations(body) {
  const out = [];
  let current = '', depth = 0, quote = null;
  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (quote) { current += ch; if (ch === quote && body[i - 1] !== '\\') quote = null; continue; }
    if (ch === '"' || ch === "'") { quote = ch; current += ch; continue; }
    if (ch === '(') depth++;
    else if (ch === ')') depth = Math.max(0, depth - 1);
    if (ch === ';' && depth === 0) { addDeclaration(out, current); current = ''; }
    else current += ch;
  }
  addDeclaration(out, current);
  return out;
}
function addDeclaration(out, raw) {
  const text = raw.trim();
  if (!text || text.startsWith('@')) return;
  const colon = text.indexOf(':');
  if (colon < 1) return;
  const property = text.slice(0, colon).trim().toLowerCase();
  const value = text.slice(colon + 1).trim();
  if (property && value) out.push({ property, value });
}

function findBlockEnd(text, open) {
  let depth = 0, quote = null;
  for (let i = open; i < text.length; i++) {
    const ch = text[i];
    if (quote) { if (ch === quote && text[i - 1] !== '\\') quote = null; continue; }
    if (ch === '"' || ch === "'") { quote = ch; continue; }
    if (ch === '{') depth++;
    else if (ch === '}') { depth--; if (depth === 0) return i; }
  }
  return -1;
}

function parseCssRules(css, context = []) {
  const rules = [];
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
  let i = 0;
  while (i < text.length) {
    while (i < text.length && /\s/.test(text[i])) i++;
    if (i >= text.length) break;
    if (text[i] === '@') {
      let j = i;
      while (j < text.length && text[j] !== '{' && text[j] !== ';') j++;
      const header = text.slice(i, j).trim();
      if (text[j] === ';') { i = j + 1; continue; }
      if (j >= text.length) break;
      const end = findBlockEnd(text, j);
      if (end < 0) break;
      const body = text.slice(j + 1, end);
      if (!/^@(?:media|supports|layer|container)\b/i.test(header) && !/^@keyframes\b/i.test(header)) {
        // @keyframes declarations are animation data, not layout contracts.
        if (!/keyframes/i.test(header)) rules.push(...parseCssRules(body, [...context, header]));
      } else if (/^@(?:media|supports|layer|container)\b/i.test(header)) {
        rules.push(...parseCssRules(body, [...context, header]));
      }
      i = end + 1;
      continue;
    }
    let j = i;
    while (j < text.length && text[j] !== '{') j++;
    if (j >= text.length) break;
    const header = text.slice(i, j).trim();
    const end = findBlockEnd(text, j);
    if (end < 0) break;
    const body = text.slice(j + 1, end);
    if (!body.includes('{')) {
      const selectors = header.split(',').map(s => s.trim()).filter(Boolean);
      const declarations = parseDeclarations(body);
      for (const selector of selectors) rules.push({ selector, declarations, at: context });
    }
    i = end + 1;
  }
  return rules;
}

const COLOR_PROPS = new Set(['color', 'background', 'background-color', 'background-image', 'border', 'border-top', 'border-right', 'border-bottom', 'border-left', 'border-color', 'border-top-color', 'border-right-color', 'border-bottom-color', 'border-left-color', 'border-block', 'border-inline', 'border-block-start', 'border-block-end', 'border-inline-start', 'border-inline-end', 'outline', 'outline-color', 'column-rule', 'column-rule-color', 'fill', 'stroke', 'text-decoration-color', 'caret-color', 'accent-color']);
const SPACING_PROPS = /^(?:margin|padding)(?:-(?:top|right|bottom|left|inline|block|inline-start|inline-end|block-start|block-end))*$|^(?:gap|row-gap|column-gap|scroll-margin(?:-.*)?|scroll-padding(?:-.*)?)$/i;
const MOTION_PROPS = /^(?:transition|transition-duration|transition-delay|transition-timing-function|animation|animation-duration|animation-delay|animation-timing-function)$/i;
const RAW_COLOR = /#[0-9a-f]{3,8}\b|(?:rgb|hsl|hwb|lab|lch|oklab|oklch|color-mix)\(|\b(?:white|black|red|green|blue|gray|grey|orange|yellow|purple|pink|brown|cyan|magenta)\b/i;
const RAW_TIME = /\b\d*\.?\d+(?:ms|s)\b|cubic-bezier\(|\b(?:ease|ease-in|ease-out|ease-in-out|linear|step-start|step-end)\b/i;
const RAW_LENGTH = /-?\d*\.?\d+(?:px|rem|em|%|vh|vw|vmin|vmax|ch|ex|pt|pc|in|cm|mm)\b|-?\b\d*\.?\d+\b/;

function violationFor(rule, prop, value, selector) {
  const name = prop.toLowerCase();
  const val = normalize(value);
  const stripped = stripVars(val);
  if (COLOR_PROPS.has(name) && RAW_COLOR.test(stripped)) return 'raw color literal outside a semantic token';
  if ((name === 'box-shadow' || name === 'text-shadow') && !/^(?:none|inherit|initial|unset)$/i.test(val) && stripped.replace(/[,\s]/g, '').length > 0) return 'shadow must use a shadow token';
  if (name === 'border-radius' && !/^(?:0|inherit|initial|unset)$/i.test(val) && RAW_LENGTH.test(stripped)) return 'radius must use a radius token';
  if (SPACING_PROPS.test(name)) {
    const cleaned = stripped.replace(/\b0(?:\.0+)?\b/g, '');
    if (RAW_LENGTH.test(cleaned)) return 'spacing/density must use space, density or action tokens';
  }
  if (name === 'font-family' && !/^(?:inherit|initial|unset)$/i.test(val) && stripped.length > 0) return 'font-family must use a font token';
  if (name === 'font' && !/^(?:inherit|initial|unset)$/i.test(val)) return 'font shorthand must use type tokens instead of raw size/line-height/family';
  if (['font-size', 'font-weight', 'line-height', 'letter-spacing', 'font-variant-numeric'].includes(name) && !/^(?:inherit|initial|unset|normal)$/i.test(val) && stripped.length > 0) return `${name} must use a type token`;
  if (name === 'z-index' && !/^(?:auto|inherit|initial|unset)$/i.test(val) && !/^var\(\s*--z-index-[a-z0-9-]+\s*\)$/i.test(val)) return 'z-index must use a z-index token';
  if (name === 'outline-offset' && !/^(?:0|inherit|initial|unset)$/i.test(val) && !/^var\(\s*--interaction-focus-ring-offset\s*\)$/i.test(val)) return 'focus outline offset must use the interaction token';
  if (MOTION_PROPS.test(name) && !/^(?:none|0s?|inherit|initial|unset)$/i.test(val)) {
    if (RAW_TIME.test(stripped) || !/var\(\s*--motion-/.test(val)) return 'motion timing/easing must use motion tokens';
  }
  if (name === 'stroke-width' && !/^(?:0|inherit|initial|unset)$/i.test(val) && !/^var\(\s*--icon-/.test(val)) return 'icon stroke width must use an icon token';
  if (/icon/i.test(selector) && ['width', 'height'].includes(name) && !/^var\(\s*--icon-/.test(val) && !/^(?:0|auto|100%|1em|inherit)$/i.test(val)) return 'icon size must use an icon token';
  return null;
}

function scanCssText(file, css, exceptions, errors, used) {
  for (const rule of parseCssRules(css)) {
    for (const decl of rule.declarations) {
      const problem = violationFor(rule, decl.property, decl.value, rule.selector);
      if (!problem) continue;
      const ex = exceptions.find(e => e.file.replaceAll('\\', '/') === file && normalize(e.selector) === normalize(rule.selector) && e.property.toLowerCase() === decl.property.toLowerCase() && normalize(e.value) === normalize(decl.value));
      if (ex) { used.add(ex.id); continue; }
      errors.push(`${file} [${rule.selector}] ${decl.property}: ${decl.value} (${problem})`);
    }
  }
}

function scanHtmlInline(file, html, exceptions, errors, used) {
  let index = 0;
  for (const match of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
    index++;
    // Exception scope can target the page file and selector; inline styles use the same rule.
    scanCssText(file, match[1], exceptions, errors, used);
  }
  for (const match of html.matchAll(/\bstyle\s*=\s*(["'])([\s\S]*?)\1/gi)) {
    for (const decl of parseDeclarations(match[2])) {
      const problem = violationFor({ selector: '[style]' }, decl.property, decl.value, '[style]');
      if (!problem) continue;
      const ex = exceptions.find(e => e.file.replaceAll('\\', '/') === file && normalize(e.selector) === '[style]' && e.property.toLowerCase() === decl.property.toLowerCase() && normalize(e.value) === normalize(decl.value));
      if (ex) { used.add(ex.id); continue; }
      errors.push(`${file} [inline style] ${decl.property}: ${decl.value} (${problem})`);
    }
  }
}

function walkFiles(root, skip) {
  const out = [];
  const walk = dir => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) { if (!skip.has(entry.name)) walk(path.join(dir, entry.name)); }
      else if (entry.isFile()) out.push(path.join(dir, entry.name));
    }
  };
  walk(root);
  return out;
}

export function checkDesignSpec({ specPath, root, cssRel = 'tokens.css' }) {
  const errors = [];
  let spec;
  try { spec = JSON.parse(fs.readFileSync(specPath, 'utf8')); } catch (error) { return { ok: false, errors: [`Cannot read spec JSON: ${error.message}`], files: 0, exceptionsUsed: [] }; }
  errors.push(...validateSchema(spec));
  if (errors.length) return { ok: false, errors, files: 0, exceptionsUsed: [] };
  const absRoot = path.resolve(root);
  const cssPath = path.resolve(absRoot, cssRel);
  const relCss = path.relative(absRoot, cssPath).replaceAll('\\', '/');
  if (!fs.existsSync(cssPath)) errors.push(`Missing generated stylesheet: ${relCss}`);
  else if (normalize(fs.readFileSync(cssPath, 'utf8').replace(/\r\n/g, '\n')) !== normalize(generateCss(spec))) errors.push(`Generated stylesheet is stale: ${relCss}; run tools/design-spec.mjs emit --spec ${path.relative(absRoot, specPath).replaceAll('\\', '/')} --css ${relCss}`);
  const pages = spec.project.pages.map(p => p.replaceAll('\\', '/'));
  for (const page of pages) {
    const file = path.resolve(absRoot, page);
    if (!file.startsWith(absRoot + path.sep) || !fs.existsSync(file)) { errors.push(`Missing project page: ${page}`); continue; }
    const html = fs.readFileSync(file, 'utf8');
    const links = html.replace(/<!--[\s\S]*?-->/g, '').match(/<link\b[^>]*>/gi) || [];
    if (!links.some(link => {
      const href = link.match(/\shref\s*=\s*["']([^"']+)["']/i)?.[1];
      if (!href || !/\srel\s*=\s*["']stylesheet["']/i.test(link)) return false;
      const url = URL.parse(href, `https://project.invalid/${page}`);
      return url?.origin === 'https://project.invalid' && url.pathname === `/${relCss}`;
    })) errors.push(`Page does not load ${relCss}: ${page}`);
  }
  const exceptions = spec.exceptions || [];
  const used = new Set();
  const files = walkFiles(absRoot, SKIP_DIRS);
  let scanned = 0;
  for (const file of files) {
    const rel = path.relative(absRoot, file).replaceAll('\\', '/');
    if (file.endsWith('.css') && rel !== relCss) {
      scanned++;
      scanCssText(rel, fs.readFileSync(file, 'utf8'), exceptions, errors, used);
    }
  }
  for (const page of pages) {
    const file = path.resolve(absRoot, page);
    if (!fs.existsSync(file)) continue;
    scanned++;
    scanHtmlInline(page, fs.readFileSync(file, 'utf8'), exceptions, errors, used);
  }
  for (const ex of exceptions) if (!used.has(ex.id)) errors.push(`Exception ${ex.id} did not match any scanned declaration; remove it or update its exact scope/value`);
  return { ok: errors.length === 0, errors, schemaVersion: spec.schemaVersion, migrationRequired: spec.schemaVersion === 1, files: scanned, pages, tokens: Object.keys(flattenTokens(spec.tokens)).length, exceptionsUsed: [...used] };
}

export function emitCss({ specPath, cssPath }) {
  const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
  const errors = validateSchema(spec);
  if (errors.length) throw new Error(`Invalid spec:\n${errors.join('\n')}`);
  fs.mkdirSync(path.dirname(cssPath), { recursive: true });
  fs.writeFileSync(cssPath, generateCss(spec), 'utf8');
  return { specPath, cssPath, bytes: Buffer.byteLength(generateCss(spec)) };
}

function parseArgs(args) {
  const out = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i].startsWith('--')) {
      const key = args[i].slice(2);
      if (args[i + 1] && !args[i + 1].startsWith('--')) out[key] = args[++i];
      else out[key] = true;
    }
  }
  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [command, ...rest] = process.argv.slice(2);
  const options = parseArgs(rest);
  try {
    if (command === '--help' || !command) {
      console.log('node tools/design-spec.mjs emit --spec <design-spec.json> --css <tokens.css>\nnode tools/design-spec.mjs check --spec <design-spec.json> --root <project-dir> [--css tokens.css]\nSchema 2 checks decision kind (spec/preference/assumption), tradeoff/counterexample/reversal, semantic tokens, generated CSS freshness, shared stylesheet links, raw values and exact scoped exceptions. Never edits sources except emit.');
      process.exit(0);
    }
    if (command === 'emit') {
      if (!options.spec || !options.css) throw new Error('emit requires --spec and --css');
      console.log(JSON.stringify(emitCss({ specPath: path.resolve(options.spec), cssPath: path.resolve(options.css) }), null, 2));
    } else if (command === 'check') {
      if (!options.spec || !options.root) throw new Error('check requires --spec and --root');
      const result = checkDesignSpec({ specPath: path.resolve(options.spec), root: path.resolve(options.root), cssRel: options.css || 'tokens.css' });
      console.log(JSON.stringify(result, null, 2));
      process.exitCode = result.ok ? 0 : 1;
    } else throw new Error(`Unknown command: ${command}`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
