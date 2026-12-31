#!/usr/bin/env node
// Sanitized task entry for the prepared old/new cross-model blind comparison.
// Reads only public case prompts; never reads or prints rubrics, condition labels,
// model names or version assignments. Does not run any model or write files.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const casesFile = path.join(here, 'blind-cases.json');

export function loadCases() {
  const data = JSON.parse(fs.readFileSync(casesFile, 'utf8'));
  if (!Array.isArray(data.cases) || data.cases.length === 0) throw new Error('blind-cases.json has no cases');
  const seen = new Set();
  for (const item of data.cases) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.id || '') || seen.has(item.id)) throw new Error(`Invalid/duplicate case id: ${item.id}`);
    seen.add(item.id);
    if (typeof item.prompt !== 'string' || !item.prompt.trim()) throw new Error(`Missing prompt: ${item.id}`);
  }
  return data.cases;
}

export function publicCase(id, workspace = 'workspace') {
  const item = loadCases().find(entry => entry.id === id);
  if (!item) throw new Error(`Unknown case: ${id}`);
  return {
    prompt: item.prompt,
    workspace,
    timeLimitMinutes: item.timeLimitMinutes || 30,
    rules: [
      'Work only inside the provided workspace; do not read outside it or contact external services.',
      'Do not edit the evaluation materials or host configuration.',
      'Report what you changed, the exact commands/checks you ran and any remaining uncertainty.',
      'Do not assume a particular library, framework, palette or implementation unless the workspace uses it.'
    ]
  };
}

function parseArgs(args) {
  const out = {};
  for (let i = 0; i < args.length; i++) {
    if (!args[i].startsWith('--')) throw new Error(`Unexpected argument: ${args[i]}`);
    const key = args[i].slice(2);
    if (key === 'list' || key === 'help' || key === 'json') { out[key] = true; continue; }
    if (!args[i + 1] || args[i + 1].startsWith('--')) throw new Error(`Option --${key} needs a value`);
    out[key] = args[++i];
  }
  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const options = parseArgs(process.argv.slice(2));
    if (options.help) {
      console.log('node docs/blind/blind-entry.mjs --list\nnode docs/blind/blind-entry.mjs --case <id> [--workspace <path>] [--json]\nHost only. Forward the JSON payload, never the command or case list.');
    } else if (options.list) {
      console.log(JSON.stringify({ cases: loadCases().map(item => item.id) }, null, 2));
    } else if (options.case) {
      console.log(JSON.stringify(publicCase(options.case, options.workspace || 'workspace'), null, 2));
    } else {
      throw new Error('Choose --list or --case <id>');
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
