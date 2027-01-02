import test from 'node:test';
import assert from 'node:assert/strict';
import { digits, money, plan, readAmount, toMinor, totals, weeksUntil } from '../lib/plan.ts';
import { readPage } from '../lib/page.ts';
import { mayRead, privateAddress, sign, signed, webAddress } from '../lib/guard.ts';
import { HOME } from '../lib/home.ts';
import { PAPER } from '../lib/paper.ts';
import { columns, dither, random, seed, wrap } from '../lib/print.ts';

test('payments always add up to the price, never a penny more', () => {
  for (const minor of [1, 99, 700, 12_345, 129_900, 24_000_001]) for (const weeks of [1, 2, 7, 52, 53]) {
    const p = plan(minor, weeks);
    assert.equal(p.weekly * (p.count - 1) + p.last, minor);
    assert.ok(p.count <= weeks && p.last > 0 && p.last <= p.weekly, `${minor}/${weeks}`);
  }
});
test('weeks are counted from today and never fall below one', () => {
  const today = new Date(2026, 11, 28);
  assert.equal(weeksUntil('2027-12-31', today), 52);
  assert.equal(weeksUntil('2027-01-04', today), 1);
  assert.equal(weeksUntil('2026-01-01', today), 1);
});
test('money follows the currency', () => {
  assert.equal(money(129_900, 'GBP'), '£1,299.00');
  assert.equal(money(toMinor(120_000, 'TWD'), 'TWD', 'zh'), '$120,000');
  assert.equal(digits('JPY'), 0);
  assert.equal(toMinor(19.99, 'USD'), 1999);
  assert.equal(toMinor(48_000, 'JPY'), 48_000);
});
test('amounts are read in the ways people type them', () => {
  for (const [s, n] of [['1,299.00', 1299], ['1.299,00', 1299], ['£1,299', 1299], ['1.299', 1299], ['19,9', 19.9], ['12.5', 12.5], ['1 250 000', 1250000], ['0', null], ['free', null]] as const) assert.equal(readAmount(s), n, s);
});
test('totals never mix currencies', () => {
  const w = (minor: number, currency: string) => ({ id: 'a', name: 'x', store: '', minor, currency, due: '2027-12-31' });
  assert.deepEqual(totals([w(5200, 'GBP'), w(5200, 'GBP'), w(520, 'USD')], new Date(2026, 11, 28)), [{ currency: 'GBP', minor: 10400, weekly: 200 }, { currency: 'USD', minor: 520, weekly: 10 }]);
});
test('product data is preferred, sharing tags fill the gaps', () => {
  assert.equal(readPage(`<meta property="og:title" content="K&#x131;rm&#305;z&#x131; &#199;anta &uuml; &amp; &#0;x &bogus;">`, 'https://t.com').name, 'Kırmızı Çanta ü &  x &bogus;');
  const ld = `<title>Shop</title><meta property="og:image" content="/a.jpg"><script type="application/ld+json">{"@graph":[{"@type":"WebPage","name":"no"},{"@type":"Product","name":"Tea &amp; pot","offers":[{"price":"1,049.50","priceCurrency":"gbp"}]}]}</script>`;
  assert.deepEqual(readPage(ld, 'https://shop.com/p/1'), { name: 'Tea & pot', price: 1049.5, currency: 'GBP', image: 'https://shop.com/a.jpg' });
  const og = `<meta content='Bike' property='og:title'><meta property="product:price:amount" content="899"><meta property="product:price:currency" content="EUR">`;
  assert.deepEqual(readPage(og, 'https://b.com'), { name: 'Bike', price: 899, currency: 'EUR', image: null });
  const group = `<script type=application/ld+json>{"@type":"ProductGroup","name":"Shoe","hasVariant":[{"@type":"Product","name":"Shoe 42","offers":{"@type":"Offer","priceSpecification":{"price":120,"priceCurrency":"USD"}}}]}</script>`;
  assert.equal(readPage(group, 'https://s.com').price, 120);
  assert.equal(readPage('<title>Blog</title><script type="application/ld+json">{bad</script>', 'https://s.com').price, null);
});
test('a shelf of products is not mistaken for one product', () => {
  const item = (name: string, price: number) => ({ '@type': 'Product', name, offers: { price, priceCurrency: 'GBP' } });
  const page = (title: string, data: unknown) => `<title>${title}</title><script type="application/ld+json">${JSON.stringify(data)}</script>`;
  const shelf = [item('Baby sledge', 14.99), item('Snow boots', 39.99)];
  assert.equal(readPage(page('Winter shop', shelf), 'https://s.com').price, null);
  assert.equal(readPage(page('Snow boots | Shop', shelf), 'https://s.com').price, 39.99);
  assert.equal(readPage(page('Anything', [shelf[0]]), 'https://s.com').price, 14.99);
});
test('a price range is not a price', () => {
  const page = (offers: unknown) => `<title>Baby sledges</title><script type="application/ld+json">${JSON.stringify({ '@type': 'Product', name: 'Baby sledges', offers })}</script>`;
  const range = readPage(page({ '@type': 'AggregateOffer', lowPrice: 14.99, highPrice: 250.57, priceCurrency: 'GBP' }), 'https://s.com');
  assert.deepEqual([range.name, range.price], ['Baby sledges', null]);
  assert.equal(readPage(page({ '@type': 'AggregateOffer', lowPrice: 20, highPrice: 20 }), 'https://s.com').price, 20);
});
test('only public web addresses are read', () => {
  for (const ok of ['https://www.apple.com/shop', 'ikea.com/gb/en/p/1', ' http://a.co ']) assert.ok(webAddress(ok), ok);
  for (const no of ['', 'hello', 'ftp://a.com', 'javascript:alert(1)', 'http://127.0.0.1', 'http://[::1]/', 'https://a:b@c.com', 'http://localhost', 'https://a.com:8443', 'http://x.internal']) assert.equal(webAddress(no), null, no);
  for (const ip of ['127.0.0.1', '10.1.2.3', '169.254.169.254', '172.20.0.1', '192.168.1.1', '100.64.0.1', '::1', 'fd00::1', 'fe80::1', '::ffff:10.0.0.1', '0.0.0.0']) assert.ok(privateAddress(ip), ip);
  for (const ip of ['8.8.8.8', '2606:4700::1111', '172.32.0.1']) assert.ok(!privateAddress(ip), ip);
});
test('signatures cannot be swapped or changed', () => {
  const m = sign('image', 'https://a.com/1.jpg');
  assert.ok(signed('image', 'https://a.com/1.jpg', m));
  assert.ok(!signed('image', 'https://a.com/2.jpg', m) && !signed('pack', 'https://a.com/1.jpg', m) && !signed('image', 'https://a.com/1.jpg', ''));
});
test('reads are limited per visitor and per day', () => {
  const t = Date.UTC(2027, 0, 1);
  assert.deepEqual([0, 1, 2].map((i) => mayRead('a', t + i, 2, 3)), [true, true, false]);
  assert.deepEqual([mayRead('b', t, 2, 3), mayRead('c', t, 2, 3)], [true, false]);
  assert.ok(mayRead('a', t + 86_400_000, 2, 3));
});
test('a print has only ink and paper, and keeps light and dark apart', () => {
  const w = 64, h = 32, px = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) px.set([...Array(3).fill(i % w < 32 ? 120 : 210), 255], i * 4);
  const out = dither(px, w, h);
  let dark = 0, light = 0;
  for (let i = 0; i < w * h; i++) { const a = out[i * 4 + 3]!; assert.ok(a === 0 || a === 255); if (a) i % w < 32 ? dark++ : light++; }
  assert.ok(dark > light * 5, `${dark} ${light}`);
});
test('names wrap to the paper and wishes keep their serial', () => {
  assert.deepEqual(wrap('A house by the sea', 10, 3), ['A house by', 'the sea']);
  assert.ok(wrap('x'.repeat(200), 20, 3).every((l) => l.length <= 20));
  assert.ok(wrap('one two three four five six', 8, 2)[1]!.endsWith('...'));
  assert.deepEqual(wrap('日本一周の旅、窓側の席', 10, 4), ['日本一周の', '旅、窓側の', '席']);
  assert.equal(seed('a'), seed('a'));
  assert.equal(random(5)(), random(5)());
});
test('the receipt speaks every language of the home page and fits the paper', () => {
  assert.deepEqual(Object.keys(PAPER).sort(), Object.keys(HOME).sort());
  for (const [l, p] of Object.entries(PAPER)) {
    assert.ok(Object.values(p).every(Boolean) && p.seen.includes('{}') && p.week.includes('{}'), l);
    assert.ok([p.under, p.plan, p.how, p.bye, p.earlier].every((t) => columns(t) <= 40) && [p.paid, p.owed, p.last].every((t) => columns(t) <= 21), `${l}: ${[p.under, p.plan, p.bye, p.paid].map(columns)}`);
  }
  assert.equal(money(13_800_000, 'TRY', 'tr'), '₺138.000,00');
  assert.equal(money(380_000, 'USD'), '$3,800.00');
});
