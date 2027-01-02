import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync, statSync } from 'node:fs';
import { HOME } from '../lib/home.ts';
import { HEAD, LINE, LINES, MUM, mumPages, mumShort, times, TIMES } from '../lib/mum.ts';

test('a mother’s receipt is complete in every language of the home page', () => {
  assert.deepEqual(Object.keys(MUM).sort(), Object.keys(HOME).sort());
  assert.equal(Object.keys(mumPages).length, Object.keys(MUM).length);
  for (const [l, m] of Object.entries(MUM)) {
    for (const [key, s] of Object.entries(m)) assert.ok(s && (typeof s !== 'string' || s.trim() || key === 'mark'), `${l} ${key}`);
    assert.equal(m.lines.length, LINES, l); assert.ok(m.lines.every((s) => [...s].length <= LINE), `${l} lines`); assert.ok([...m.title].length <= HEAD, `${l} title`);
    assert.ok([...m.head].length <= 62 && [...m.about].length <= 175, `${l} search result`);
    const f = `public/mom/${l}.jpg`; assert.ok(existsSync(f) && statSync(f).size > 25_000, f);
  }
});
test('how often is written in the way of the language', () => {
  assert.deepEqual(TIMES.map((n) => times(n, MUM.tr.mark)), ['1', '2.190', '9.125', '3.650', '∞']);
  assert.equal(times(12500, ','), '12,500'); assert.equal(mumShort('tr'), 'paid2027.com/anne'); assert.equal(mumShort('ja'), 'paid2027.com/mama');
});
