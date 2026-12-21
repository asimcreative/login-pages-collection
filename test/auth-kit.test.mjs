import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const kit = require('../shared/auth-kit.js');

test('isEmail accepts ordinary addresses', () => {
  for (const email of [
    'sana@example.com',
    'first.last@example.co.uk',
    'user+tag@sub.example.org',
    '  padded@example.com  ',
    'a1@example.pk',
    'user@example.xn--p1ai',
    'user@xn--e1afmkfd.xn--p1ai',
    'user@example.рф',
  ]) {
    assert.equal(kit.isEmail(email), true, email);
  }
});

test('isEmail rejects malformed addresses', () => {
  for (const email of [
    '',
    'plainaddress',
    'missing-at.example.com',
    'two@@example.com',
    'space in@example.com',
    'name@example',
    'name@example.',
    'name@.example.com',
    'name@example..com',
    '.name@example.com',
    'name.@example.com',
    'na..me@example.com',
    'name@-example.com',
    'name@example.c',
    'name@example.123',
    'name@example.xn--',
    'name@example.ab1',
    null,
    42,
  ]) {
    assert.equal(kit.isEmail(email), false, String(email));
  }
});

test('passwordStrength scores length and variety', () => {
  assert.deepEqual(
    { score: kit.passwordStrength('').score, label: kit.passwordStrength('').label },
    { score: 0, label: '' },
  );
  assert.equal(kit.passwordStrength('abc').score, 0);
  assert.equal(kit.passwordStrength('abcdefgh').score, 1);
  assert.equal(kit.passwordStrength('abcdefg1').score, 2);
  assert.equal(kit.passwordStrength('Abcdefg1').score, 3);
  assert.equal(kit.passwordStrength('Abcdef1!').score, 4);
  assert.equal(kit.passwordStrength('correct horse battery staple').score, 2);
  assert.equal(kit.passwordStrength('Correct horse battery 9').score, 4);
});

test('passwordStrength caps short passwords and zeroes common ones', () => {
  assert.equal(kit.passwordStrength('Ab1!').score, 1, 'short but varied stays weak');
  assert.equal(kit.passwordStrength('Password123').score, 0);
  assert.equal(kit.passwordStrength('PAKISTAN123').score, 0);
  assert.equal(kit.passwordStrength('aaaaaaaaaaaaaa').score, 0);
  assert.equal(kit.passwordStrength('Abcdef1!').label, 'Strong');
});

test('passwordStrength reports individual checks', () => {
  assert.deepEqual(kit.passwordStrength('abc1').checks, {
    length: false, lower: true, upper: false, number: true, symbol: false,
  });
  assert.deepEqual(kit.passwordStrength('Abcdefg#').checks, {
    length: true, lower: true, upper: true, number: false, symbol: true,
  });
});

test('validateValue returns the first failing rule', () => {
  assert.equal(kit.validateValue('', { required: true }), 'required');
  assert.equal(kit.validateValue('   ', { required: true }), 'required');
  assert.equal(kit.validateValue('', {}), '', 'optional and empty is valid');
  assert.equal(kit.validateValue('nope', { required: true, type: 'email' }), 'email');
  assert.equal(kit.validateValue('sana@example.com', { required: true, type: 'email' }), '');
  assert.equal(kit.validateValue('abc', { minLength: 8 }), 'minLength');
  assert.equal(kit.validateValue('abcd-1234', { pattern: '[a-z]{4}-?[0-9]{4}' }), '');
  assert.equal(kit.validateValue('abcd-12', { pattern: '[a-z]{4}-?[0-9]{4}' }), 'pattern');
  assert.equal(kit.validateValue('xabcd1234', { pattern: 'abcd1234' }), 'pattern', 'pattern is anchored');
  assert.equal(kit.validateValue('abcdefgh', { strengthMin: 3 }), 'weak');
  assert.equal(kit.validateValue('Abcdef1!', { strengthMin: 3 }), '');
  assert.equal(kit.validateValue('secret-1', { match: 'secret-2' }), 'mismatch');
  assert.equal(kit.validateValue('secret-1', { match: 'secret-1' }), '');
});

test('validateValue handles checkboxes', () => {
  assert.equal(kit.validateValue(false, { checkbox: true, required: true }), 'required');
  assert.equal(kit.validateValue(true, { checkbox: true, required: true }), '');
  assert.equal(kit.validateValue(false, { checkbox: true }), '');
});

test('formatMessage fills placeholders and leaves unknown ones', () => {
  assert.equal(kit.formatMessage('Use at least {min} characters.', { min: 8 }), 'Use at least 8 characters.');
  assert.equal(kit.formatMessage('Hello {name} {x}', { name: 'Ali' }), 'Hello Ali {x}');
});

test('onlyDigits strips other characters and converts Urdu digits', () => {
  assert.equal(kit.onlyDigits('12 34-56'), '123456');
  assert.equal(kit.onlyDigits('۱۲۳'), '123', 'Extended Arabic-Indic (Urdu) digits');
  assert.equal(kit.onlyDigits('٤٥'), '45', 'Arabic-Indic digits');
  assert.equal(kit.onlyDigits(null), '');
});

test('fillDigits auto-advances one digit at a time', () => {
  const empty = ['', '', '', '', '', ''];
  assert.deepEqual(kit.fillDigits(empty, 0, '4'), { values: ['4', '', '', '', '', ''], focusIndex: 1 });
  assert.deepEqual(kit.fillDigits(empty, 5, '9'), { values: ['', '', '', '', '', '9'], focusIndex: 5 });
  assert.deepEqual(kit.fillDigits(empty, 2, 'x'), { values: empty, focusIndex: 2 }, 'letters are ignored');
});

test('fillDigits spreads a pasted code and stops at the last box', () => {
  const empty = ['', '', '', '', '', ''];
  assert.deepEqual(kit.fillDigits(empty, 0, '123 456'), {
    values: ['1', '2', '3', '4', '5', '6'],
    focusIndex: 5,
  });
  assert.deepEqual(kit.fillDigits(empty, 3, '98765'), {
    values: ['', '', '', '9', '8', '7'],
    focusIndex: 5,
  });
  assert.deepEqual(kit.fillDigits(['1', '2', '', '', '', ''], 2, '34'), {
    values: ['1', '2', '3', '4', '', ''],
    focusIndex: 4,
  });
});

test('fillDigits fills every box when a whole code is pasted into a later box', () => {
  assert.deepEqual(kit.fillDigits(['4', '8', '', '', '', ''], 2, 'Your code is 123456'), {
    values: ['1', '2', '3', '4', '5', '6'],
    focusIndex: 5,
  });
  assert.deepEqual(kit.fillDigits(['', '', '', ''], 3, '۱۲۳۴'), { values: ['1', '2', '3', '4'], focusIndex: 3 });
});

test('backspaceDigits clears the current box, then steps back', () => {
  assert.deepEqual(kit.backspaceDigits(['1', '2', '3', '', '', ''], 2), {
    values: ['1', '2', '', '', '', ''],
    focusIndex: 2,
  });
  assert.deepEqual(kit.backspaceDigits(['1', '2', '', '', '', ''], 2), {
    values: ['1', '', '', '', '', ''],
    focusIndex: 1,
  });
  assert.deepEqual(kit.backspaceDigits(['', '', '', '', '', ''], 0), {
    values: ['', '', '', '', '', ''],
    focusIndex: 0,
  });
});

test('isCompleteCode needs a digit in every box', () => {
  assert.equal(kit.isCompleteCode(['1', '2', '3', '4', '5', '6']), true);
  assert.equal(kit.isCompleteCode(['1', '2', '', '4', '5', '6']), false);
  assert.equal(kit.isCompleteCode([]), false);
});

test('formatCountdown pads seconds', () => {
  assert.equal(kit.formatCountdown(30), '0:30');
  assert.equal(kit.formatCountdown(9), '0:09');
  assert.equal(kit.formatCountdown(75), '1:15');
  assert.equal(kit.formatCountdown(-4), '0:00');
  assert.equal(kit.formatCountdown('abc'), '0:00');
});

test('maskEmail hides most of the local part', () => {
  assert.equal(kit.maskEmail('sana@example.com'), 'sa***@example.com');
  assert.equal(kit.maskEmail('al@example.com'), 'a***@example.com');
  assert.equal(kit.maskEmail('not-an-email'), 'not-an-email');
});

test('startCountdown follows the clock, not the number of ticks', (t) => {
  let now = 1_000_000;
  let tick = null;
  t.mock.method(Date, 'now', () => now);
  globalThis.window = {
    setInterval: (callback) => { tick = callback; return 1; },
    clearInterval: () => { tick = null; },
  };
  t.after(() => { delete globalThis.window; });
  const tickAfter = (ms) => { now += ms; tick(); };

  const attributes = new Map();
  const button = {
    textContent: 'Resend code',
    hasAttribute: (name) => attributes.has(name),
    getAttribute: (name) => attributes.get(name) ?? null,
    setAttribute: (name, value) => attributes.set(name, value),
    removeAttribute: (name) => attributes.delete(name),
  };
  const countdown = kit.startCountdown(button, 45);
  assert.equal(button.textContent, 'Resend in 0:45');
  tickAfter(1000);
  assert.equal(button.textContent, 'Resend in 0:44');
  tickAfter(1004); // timers run a little late
  assert.equal(button.textContent, 'Resend in 0:43');

  // The visitor opens the SMS app and the page is frozen for 20 seconds.
  tickAfter(20_000);
  assert.equal(button.textContent, 'Resend in 0:23');

  tickAfter(60_000);
  assert.equal(countdown.isRunning(), false);
  assert.equal(button.textContent, 'Resend code');
  assert.equal(tick, null, 'the interval is cleared');
});
