import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

// Each entry represents one printed occurrence, including repeated headers.
export function checkForm(expected, observed) {
  if (!Array.isArray(expected) || !expected.length || !Array.isArray(observed)) throw Error('Expected two field arrays');
  const errors = [];
  const boxes = [];
  const ids = new Set();
  for (const field of expected) {
    const { id, binding, text, page, region, gap, after, singleLine } = field;
    if (![id, binding].every(v => typeof v === 'string' && v.trim()) || ids.has(id) ||
        typeof text !== 'string' || !Number.isInteger(page) || page < 1 || !rect(region)) throw Error(`Invalid contract: ${id}`);
    ids.add(id);
    const row = observed.find(r => r.id === id);
    if (!row) { errors.push(`missing: ${id}`); continue; }
    if (row.binding !== binding || row.page !== page || row.text !== text) errors.push(`mismatch: ${id}`);
    if (!rect(row.box)) { errors.push(`invalid box: ${id}`); continue; }
    const [x,y,r,b] = row.box;
    if (x < region[0] || y < region[1] || r > region[2] || b > region[3]) errors.push(`overflow: ${id}`);
    if (singleLine && (row.lines !== 1 || /[\r\n]/.test(row.text))) errors.push(`split: ${id}`);
    if (after || gap) {
      if (!after || !Array.isArray(gap) || gap.length !== 2 || !gap.every(Number.isFinite) || gap[0] < 0 || gap[0] > gap[1]) throw Error(`Invalid gap: ${id}`);
      const key = observed.find(r => r.id === after);
      if (!key || !rect(key.box) || key.page !== row.page || y >= key.box[3] || b <= key.box[1] ||
          x - key.box[2] < gap[0] || x - key.box[2] > gap[1]) errors.push(`gap: ${id}`);
    }
    for (const other of boxes) {
      const [left,top,right,bottom] = other.box;
      if (row.page === other.page && x < right && r > left && y < bottom && b > top) errors.push(`collision: ${other.id}/${id}`);
    }
    boxes.push(row);
  }
  for (const { id } of observed) if (!ids.delete(id)) errors.push(`unexpected or duplicate: ${id}`);
  return errors;
}

function rect(a) {
  return Array.isArray(a) && a.length === 4 && a.every(Number.isFinite) && a[0] < a[2] && a[1] < a[3];
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [expected, observed] = process.argv.slice(2).map(file => JSON.parse(readFileSync(file, 'utf8')));
  const errors = checkForm(expected, observed);
  console.log(JSON.stringify({ errors }));
  if (errors.length) process.exitCode = 1;
}
