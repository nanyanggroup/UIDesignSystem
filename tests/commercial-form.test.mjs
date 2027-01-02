import test from 'node:test';
import assert from 'node:assert/strict';
import { checkForm } from '../entry/pro/check-form.mjs';

test('payment: short payee stays with its label; the exact amount and binding survive', () => {
  const expected = [
    { id:'key', binding:'caption', text:'收款人：', page:1, region:[0,0,50,20] },
    { id:'name', binding:'payee', text:'青禾', page:1, region:[50,0,150,20], after:'key', gap:[2,6] },
    { id:'due', binding:'amount', text:'CNY 1,208.50', page:1, region:[150,0,250,20] }
  ];
  const rows = [
    { id:'key', binding:'caption', text:'收款人：', page:1, box:[5,2,48,16] },
    { id:'name', binding:'payee', text:'青禾', page:1, box:[54,2,78,16] },
    { id:'due', binding:'amount', text:'CNY 1,208.50', page:1, box:[160,2,244,16] }
  ];
  assert.deepEqual(checkForm(expected, rows), []);
  for (const x of [55, 124]) {
    rows[1].box = [x,2,x+24,16];
    assert.deepEqual(checkForm(expected, rows), ['gap: name']);
  }
  rows[1].box = [50,2,74,16];
  rows[1].binding = 'bank';
  rows[2].text = 'CNY 1,280.50';
  assert.deepEqual(checkForm(expected, rows), ['mismatch: name','mismatch: due']);
});

test('shipping: detect collision, split reference, missing or duplicated lines and page drift', () => {
  const expected = [
    { id:'address', binding:'destination', text:'北港三路二号东库', page:1, region:[0,0,100,36] },
    { id:'no', binding:'shipment', text:'SH-007', page:1, region:[100,0,160,36], singleLine:true },
    { id:'one', binding:'items.1', text:'A-01 2 箱', page:1, region:[0,40,160,60] },
    { id:'two', binding:'items.2', text:'A-10 12 件', page:2, region:[0,40,160,60] }
  ];
  const rows = [
    { id:'address', binding:'destination', text:'北港三路二号东库', page:1, box:[5,2,96,34] },
    { id:'no', binding:'shipment', text:'SH-007', page:1, box:[103,2,158,18], lines:1 },
    { id:'one', binding:'items.1', text:'A-01 2 箱', page:1, box:[5,42,80,58] },
    { id:'two', binding:'items.2', text:'A-10 12 件', page:2, box:[5,42,90,58] }
  ];
  assert.deepEqual(checkForm(expected, rows), []);
  assert.deepEqual(checkForm(expected, rows.slice(0,3)), ['missing: two']);
  assert.deepEqual(checkForm(expected, [...rows,rows[2]]), ['unexpected or duplicate: one']);
  rows[0].box[2] = 107;
  rows[1].lines = 2;
  rows[3].page = 1;
  assert.deepEqual(checkForm(expected, rows), ['overflow: address','split: no','collision: address/no','mismatch: two','collision: one/two']);
});
