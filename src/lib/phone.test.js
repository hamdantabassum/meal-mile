import test from 'node:test';
import assert from 'node:assert/strict';
import { waLink } from './phone.js';

test('local Pakistani numbers get the country code', () => {
  assert.ok(waLink('0300-1234567').startsWith('https://wa.me/923001234567?'));
  assert.ok(waLink('+92 300 1234567').startsWith('https://wa.me/923001234567?'));
  assert.ok(waLink('00923001234567').startsWith('https://wa.me/923001234567?'));
});

test('numbers that cannot work give no link', () => {
  assert.equal(waLink(''), null);
  assert.equal(waLink('12345'), null);
  assert.equal(waLink(undefined), null);
});

test('the message is encoded', () => {
  assert.ok(waLink('03001234567', 'a&b c').endsWith('?text=a%26b%20c'));
});
