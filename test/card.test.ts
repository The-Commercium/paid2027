import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cardLink, cardPrice, isApple, PACK, ticket } from '../lib/card.ts';
import { HOME } from '../lib/home.ts';

test('every language of the page can sell the pack', () => {
  assert.deepEqual(Object.keys(PACK).sort(), Object.keys(HOME).sort());
  for (const [lang, words] of Object.entries(PACK)) {
    for (const [key, text] of Object.entries(words)) assert.ok(text && text.trim() === text, `${lang} ${key}`);
    assert.equal(words.count.split('{n}').length, 2, `${lang} count`);
    assert.ok(!/iPhone/.test(words.open + words.once), `${lang} speaks of the iPhone`);
  }
});

test('only a live checkout session is a ticket', () => {
  assert.equal(ticket('?paid=cs_live_a1B2c3D4e5F6'), 'cs_live_a1B2c3D4e5F6');
  for (const bad of ['', '?paid=', '?paid=cs_test_a1B2c3D4e5F6', '?paid=cs_live_', '?paid={CHECKOUT_SESSION_ID}', '?paid=cs_live_a1B2c3D4e5F6"><script>']) assert.equal(ticket(bad), null, bad);
});

test('the payment page opens in the language of the visitor', () => {
  assert.equal(cardLink('tr', 'https://buy.stripe.com/x'), 'https://buy.stripe.com/x?locale=tr&client_reference_id=web-tr');
  assert.equal(cardLink('zh', 'https://buy.stripe.com/x'), 'https://buy.stripe.com/x?locale=zh-TW&client_reference_id=web-zh');
  assert.equal(cardLink('ar', 'https://buy.stripe.com/x'), 'https://buy.stripe.com/x?locale=auto&client_reference_id=web-ar');
});

test('iPhones and iPads get the App Store, never the card', () => {
  assert.ok(isApple('Mozilla/5.0 (iPhone; CPU iPhone OS 26_3 like Mac OS X) AppleWebKit/605.1.15 Instagram 410.0', 5));
  assert.ok(isApple('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/26.0 Safari/605.1.15', 5)); // iPad
  assert.ok(!isApple('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/143.0 Safari/537.36', 0));
  assert.ok(!isApple('Mozilla/5.0 (Linux; Android 16; SM-A556B) AppleWebKit/537.36 Chrome/143.0 Mobile Safari/537.36', 5));
});

test('the button names the price of the visitor, and dollars where the link has no price of its own', () => {
  assert.equal(cardPrice('TRY'), '₺99,99');
  assert.equal(cardPrice('GBP'), '£2.49');
  assert.equal(cardPrice('INR'), '$2.99');
});
