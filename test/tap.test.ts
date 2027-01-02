import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { HOME } from '../lib/home.ts';
import { digits, toMinor } from '../lib/plan.ts';
import { TAP, tapPrice, TAPS } from '../lib/tap.ts';

test('every language has the six keys, short enough for a phone', () => {
  assert.deepEqual(Object.keys(TAP).sort(), Object.keys(HOME).sort());
  for (const [lang, words] of Object.entries(TAP)) {
    for (const [key, text] of Object.entries(words)) assert.ok(text && text.trim() === text, `${lang} ${key}`);
    for (const { id } of TAPS) assert.ok([...words[id]].length <= 10, `${lang} ${id}`);
  }
});
test('every key has its picture, and a day in 2027', () => {
  for (const { id, due } of TAPS) { assert.ok(existsSync(new URL(`../public/wish/${id}.png`, import.meta.url)), id); assert.match(due, /^2027-\d\d-\d\d$/); }
});
test('the price is round in every currency, and no paper shows a part of a coin', () => {
  assert.equal(tapPrice(24_000, 'TRY'), 1_000_000);
  assert.equal(tapPrice(3_800, 'USD'), 3_800);
  assert.equal(tapPrice(900, 'JPY'), 140_000);
  assert.equal(tapPrice(900, 'XXX'), 900); // an unknown currency keeps the dollar number
  for (const c of ['IDR', 'VND', 'KRW', 'EUR', 'INR']) for (const { usd } of TAPS) assert.ok(Number.isSafeInteger(toMinor(tapPrice(usd, c), c)) && tapPrice(usd, c) % 10 === 0, `${c} ${usd} ${digits(c)}`);
});
