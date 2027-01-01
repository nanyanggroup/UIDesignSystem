import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';

const mode = process.argv[2];
if (!['core', 'pro'].includes(mode)) throw new Error('Usage: node prepare.mjs core|pro');
const hashes = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, 'checksums.json'), 'utf8'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), `productcraft-${mode}-`));

function write(name, data) {
  const file = path.resolve(root, name);
  if (!file.startsWith(root + path.sep)) throw new Error(`Invalid path: ${name}`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, data, { flag: 'wx' });
}

try {
  for (const [key, digest] of Object.entries(hashes)) {
    if (!key.startsWith(mode + '/')) continue;
    const file = path.resolve(import.meta.dirname, key);
    if (!file.startsWith(path.join(import.meta.dirname, mode) + path.sep)) throw new Error(key);
    const data = fs.readFileSync(file);
    if (createHash('sha256').update(data).digest('hex') !== digest) throw new Error(`Checksum mismatch: ${key}`);
    const name = key.slice(mode.length + 1);
    if (name === 'fixtures.json') {
      for (const [item, text] of Object.entries(JSON.parse(data))) write(item, text);
    } else if (name.endsWith('.png.txt')) {
      write(name.slice(0, -4), Buffer.from(data.toString('ascii'), 'base64'));
    } else write(name, data);
  }
  console.log(root);
} catch (error) {
  fs.rmSync(root, { recursive: true, force: true });
  throw error;
}
