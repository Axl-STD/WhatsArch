'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { isWhatsApp, isExternalSafe } = require('../src/urls');

test('isWhatsApp solo acepta el origen exacto', () => {
  assert.ok(isWhatsApp('https://web.whatsapp.com/'));
  assert.ok(isWhatsApp('https://web.whatsapp.com/send?phone=1'));
  for (const u of [
    'http://web.whatsapp.com/',
    'https://web.whatsapp.com.evil.io/',
    'https://evil.io/?https://web.whatsapp.com',
    'https://web.whatsapp.com@evil.io/',
    'file:///etc/passwd',
    'no es url',
  ]) assert.ok(!isWhatsApp(u), u);
});

test('isExternalSafe solo deja http(s)', () => {
  assert.ok(isExternalSafe('https://example.com'));
  assert.ok(!isExternalSafe('file:///etc/passwd'));
  assert.ok(!isExternalSafe('javascript:alert(1)'));
  assert.ok(!isExternalSafe('smb://host/share'));
});
