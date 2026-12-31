import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LANGS, NAME, seal, tidy, unseal, WISH } from '../lib/gift.ts';
import { SAY, SLIP } from '../lib/words.ts';

test('a receipt for a friend survives the trip through the link', () => {
  const g = { lang: 'tr' as const, to: 'Ayşe', from: 'Işıl', wishes: ['Hak ettiğin iş', 'Deniz kenarında iki hafta', '🎉 çok güzel'] };
  const code = seal(g);
  assert.match(code, /^[A-Za-z0-9_-]+$/);
  assert.deepEqual(unseal(code), g);
});
test('a broken or empty link opens nothing', () => {
  for (const bad of ['', '%%%', 'abc', 'x'.repeat(2000), btoa('{"a":1}'), btoa('["en","",""]'), btoa('["en","Ann","Bob"]'), btoa('null')]) assert.equal(unseal(bad), null);
});
test('names and wishes are cut and cleaned, whatever the link says', () => {
  const g = tidy({ lang: 'xx', to: `  A\u0000n\u202en  ${'z'.repeat(99)}`, from: 7, wishes: ['', 'one', 'two', 'three', 'four'] })!;
  assert.equal(g.lang, 'en'); assert.equal(g.from, ''); assert.equal([...g.to].length, 20); assert.ok(!/[\u0000\u202e]/.test(g.to)); assert.deepEqual(g.wishes, ['one', 'two', 'three']);
});
test('every language is complete and fits the paper', () => {
  for (const l of Object.keys(LANGS) as (keyof typeof LANGS)[]) {
    const s = SLIP[l];
    assert.ok(Object.values(s).every(Boolean) && SAY[l].ideas.length === 14 && SAY[l].ideas.every((w) => w.length <= WISH) && SAY[l].opened('').length > 5, l);
    assert.ok(s.small.length <= 35 && s.under.length <= 35 && s.bye.length <= 35 && s.scan.length <= 20 && s.scan2.length <= 20, `${l}: small lines`);
    assert.ok(s.to.length + NAME <= 26 && s.from.length + NAME <= 31 && s.total.length + s.paid.length <= 18, `${l}: rows`);
    assert.equal(unseal(seal({ lang: l, to: 'A', from: '', wishes: ['b'] }))!.lang, l);
  }
});
