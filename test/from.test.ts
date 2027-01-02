import assert from 'node:assert/strict';
import { test } from 'node:test';
import { from } from '../lib/from.ts';

const own = 'paid2027.com';
test('a visit says which kind of site it came from, and nothing more', () => {
  for (const [referrer, site] of [['https://www.google.com.tr/', 'google'], ['https://www.pinterest.co.uk/', 'pinterest'], ['https://l.instagram.com/', 'instagram'], ['https://youtu.be/x', 'youtube'], ['https://mail.google.com/mail', 'mail'], ['https://news.ycombinator.com/item?id=1', 'ycombinator'], ['https://blog.example.org/post?name=someone', 'other'], ['', 'none'], ['not an address', 'none']] as const) assert.equal(from(referrer, own), site, referrer);
  assert.equal(from('https://paid2027.com/tr', own), null);
  assert.equal(from('https://buy.stripe.com/abc', own), null);
  assert.equal(from('', own, 'Mozilla/5.0 (iPhone) Instagram 400.0'), 'instagram');
});
