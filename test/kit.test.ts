import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync, statSync } from 'node:fs';
import { KIT, kitFile, kitPages, lockFile, LOCKS, PRINTS, prints, type KitLang } from '../lib/kit.ts';
import { KIT_NAME } from '../lib/kitname.ts';
import { MORE, wallPages } from '../lib/more.ts';

const langs = Object.keys(KIT) as KitLang[];
test('the kit is complete in every language', () => {
  for (const l of langs) {
    for (const [key, s] of Object.entries(KIT[l])) assert.ok(s, `${l} ${key}`);
    const all = prints(l);
    assert.equal(all.length, PRINTS.length, l);
    for (const p of all) assert.ok(p.name && [...p.name].length <= 60, `${l} ${p.id}`);
    assert.equal(new Set(all.map((p) => p.name)).size, all.length, l);
    assert.ok(KIT[l].title.startsWith(KIT_NAME[l] ?? '?'), `${l} title`);
  }
  assert.deepEqual(Object.keys(KIT_NAME).sort(), [...langs].sort());
  assert.equal(Object.keys(kitPages).length, langs.length);
});
test('every receipt of the kit is paid in 2027', () => { for (const [id, due] of PRINTS) assert.match(due, /^2027-(0[1-9]|1[0-2])-([0-2]\d|3[01])$/, id); });
test('every kit has its PDF and its pictures', () => {
  for (const l of langs) for (const f of [kitFile(l), `/kit/${l}.jpg`, `/kit/${l}-wide.jpg`, `/kit/${l}-page.jpg`, `/kit/${l}-wall.jpg`, `/kit/${l}-wall-wide.jpg`, ...Object.keys(LOCKS).map((id) => lockFile(l, id))]) assert.ok(existsSync(`public${f}`) && statSync(`public${f}`).size > 50_000, f);
});
test('the questions and the wallpaper page are there in every language', () => {
  assert.deepEqual(Object.keys(MORE).sort(), [...langs].sort());
  assert.equal(Object.keys(wallPages).length, langs.length);
  for (const l of langs) {
    const { head, ask, wall } = MORE[l];
    assert.equal(ask.length, 3, l); assert.equal(wall.length, 4, l);
    for (const s of [head, ...ask.flat(), ...wall]) assert.ok(s.trim(), l);
    assert.ok([head, wall[0]].every((s) => s.includes('2027') && [...s].length <= 66), `${l} titles`); // a longer title is cut in a list of results
    assert.match(wall[0], /[:：]/, l); // the poster puts the second half on a line of its own
  }
});
