#!/usr/bin/env node
// Offline acceptance fixture: real files, simulated service failure, no production endpoint.
import fs from 'node:fs';
import path from 'node:path';

try {
  const [input, directory, ...args] = process.argv.slice(2);
  if (input === '--help') {
    console.log('node retry.mjs <items.json> <isolated-output-directory> [--fail <id>]\nItems: [{id, warning?}]. A controlled failure stops the batch; retry uses the same output and skips successful IDs. Offline fixture, not a production operation store.');
    process.exit(0);
  }
  if (!input || !directory || (args.length && (args[0] !== '--fail' || args.length !== 2))) throw new Error('Use --help for the fixture contract.');
  const items = JSON.parse(fs.readFileSync(input, 'utf8'));
  if (!Array.isArray(items) || !items.length || items.some(item => !/^[a-zA-Z0-9_-]+$/.test(item.id)) || new Set(items.map(item => item.id)).size !== items.length) throw new Error('Expected unique safe IDs.');
  const out = path.resolve(directory);
  fs.mkdirSync(out, { recursive: true });
  const ledger = path.join(out, 'ledger.json');
  const previous = fs.existsSync(ledger) ? JSON.parse(fs.readFileSync(ledger, 'utf8')) : null;
  if (previous && JSON.stringify(previous.items.map(x => [x.id, !!x.warning])) !== JSON.stringify(items.map(x => [x.id, !!x.warning]))) throw new Error('Different batch; use a new output.');
  const state = previous?.items || items.map(item => ({ ...item, status: 'pending' }));
  for (const item of state) {
    if (item.status === 'success') continue;
    if (item.id === args[1]) { item.status = 'failure'; break; }
    const file = path.join(out, `${item.id}.json`);
    const content = JSON.stringify({ id: item.id, warning: !!item.warning });
    // A prior output with uncertain ledger state is reconciled, not written again.
    if (fs.existsSync(file)) {
      if (fs.readFileSync(file, 'utf8') !== content) throw new Error(`Unknown outcome conflict: ${item.id}`);
    } else fs.writeFileSync(file, content, { flag: 'wx' });
    item.status = 'success';
  }
  const counts = {
    processed: state.filter(x => x.status !== 'pending').length,
    success: state.filter(x => x.status === 'success').length,
    warnings: state.filter(x => x.status === 'success' && x.warning).length,
    failure: state.filter(x => x.status === 'failure').length,
    pending: state.filter(x => x.status === 'pending').length
  };
  fs.writeFileSync(ledger, JSON.stringify({ items: state, counts }, null, 2) + '\n');
  console.log(JSON.stringify(counts));
  process.exitCode = counts.failure ? 1 : 0;
} catch (error) { console.error(error.message); process.exitCode = 2; }
