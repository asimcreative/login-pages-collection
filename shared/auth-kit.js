/*!
 * Auth Kit - tiny helpers shared by every page in Login Pages Collection.
 * https://github.com/asimcreative/login-pages-collection
 * MIT License. Copyright (c) 2026 Muhammad Asim Saleem.
 *
 * This file is copied into every pages/<design>/ folder so each design works
 * on its own. Edit shared/auth-kit.js, then run `npm run sync`.
 *
 * Works as a classic <script> (exposes window.AuthKit) and as a CommonJS
 * module (used by the unit tests). No dependencies.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.AuthKit = api;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* Pure logic (no DOM). Covered by test/auth-kit.test.mjs.             */
  /* ------------------------------------------------------------------ */

  /**
   * Pragmatic email check: one "@", no spaces, a dotted domain with no
   * empty labels, and no leading, trailing or double dots in the local part.
   * The server must still verify the address by sending mail to it.
   */
  function isEmail(value) {
    if (typeof value !== 'string') return false;
    var email = value.trim();
    if (email.length < 6 || email.length > 254) return false;
    var match = /^([^\s@]+)@([^\s@]+)$/.exec(email);
    if (!match) return false;
    var local = match[1];
    var domain = match[2];
    if (local.length > 64) return false;
    if (local.charAt(0) === '.' || local.charAt(local.length - 1) === '.' || local.indexOf('..') !== -1) {
      return false;
    }
    var labels = domain.split('.');
    if (labels.length < 2) return false;
    for (var i = 0; i < labels.length; i++) {
      if (!/^[A-Za-z0-9¡-￿](?:[A-Za-z0-9¡-￿-]{0,61}[A-Za-z0-9¡-￿])?$/.test(labels[i])) {
        return false;
      }
    }
    return /^[A-Za-z¡-￿]{2,}$/.test(labels[labels.length - 1]);
  }

  var COMMON_PASSWORDS = [
    'password', 'password1', 'password123', '12345678', '123456789', '1234567890',
    'qwerty123', 'qwertyuiop', 'iloveyou', 'letmein123', 'welcome123', 'admin123',
    'abc12345', '11111111', '00000000', 'pakistan123', 'football1', 'monkey123',
  ];

  var STRENGTH_LABELS = ['Very weak', 'Weak', 'Fair', 'Good', 'Strong'];

  /**
   * Scores a password from 0 (very weak) to 4 (strong).
   * Length counts most; character variety adds points; very common
   * passwords and single repeated characters always score 0.
   */
  function passwordStrength(password) {
    var pw = typeof password === 'string' ? password : '';
    var checks = {
      length: pw.length >= 8,
      lower: /[a-z]/.test(pw),
      upper: /[A-Z]/.test(pw),
      number: /[0-9]/.test(pw),
      symbol: /[^A-Za-z0-9\s]/.test(pw),
    };
    if (!pw) return { score: 0, label: '', checks: checks };

    var variety = (checks.lower ? 1 : 0) + (checks.upper ? 1 : 0) + (checks.number ? 1 : 0) + (checks.symbol ? 1 : 0);
    var points = 0;
    if (pw.length >= 8) points++;
    if (pw.length >= 12) points++;
    if (variety >= 2) points++;
    if (variety >= 3) points++;
    if (variety === 4) points++;

    var score = Math.min(4, points);
    if (pw.length < 8) score = Math.min(score, 1);
    if (COMMON_PASSWORDS.indexOf(pw.toLowerCase()) !== -1 || /^(.)\1+$/.test(pw)) score = 0;

    return { score: score, label: STRENGTH_LABELS[score], checks: checks };
  }

  /**
   * Validates one value against a small rule set and returns an error code
   * ('' when valid). Codes: required, email, minLength, pattern, weak, mismatch.
   *
   * rules: { required, checkbox, type: 'email', minLength, pattern,
   *          strengthMin, match }   (match = the value it must equal)
   */
  function validateValue(value, rules) {
    rules = rules || {};
    if (rules.checkbox) return rules.required && value !== true ? 'required' : '';

    var raw = typeof value === 'string' ? value : value == null ? '' : String(value);
    var trimmed = raw.trim();
    if (!trimmed) return rules.required ? 'required' : '';
    if (rules.type === 'email' && !isEmail(trimmed)) return 'email';
    if (rules.minLength && raw.length < rules.minLength) return 'minLength';
    if (rules.pattern && !new RegExp('^(?:' + rules.pattern + ')$').test(trimmed)) return 'pattern';
    if (rules.strengthMin && passwordStrength(raw).score < rules.strengthMin) return 'weak';
    if (rules.match !== undefined && rules.match !== null && raw !== rules.match) return 'mismatch';
    return '';
  }

  /** Replaces {name} placeholders: formatMessage('Hi {who}', { who: 'Sana' }). */
  function formatMessage(template, vars) {
    return String(template).replace(/\{(\w+)\}/g, function (whole, key) {
      return vars && vars[key] !== undefined ? String(vars[key]) : whole;
    });
  }

  /** Keeps ASCII digits only. Arabic-Indic and Urdu digits are converted first. */
  function onlyDigits(value) {
    return String(value == null ? '' : value)
      .replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 0x06f0); })
      .replace(/\D/g, '');
  }

  /**
   * Spreads typed or pasted digits across one-character boxes, starting at
   * `index`. Returns the new values and the box that should get focus next.
   */
  function fillDigits(values, index, input) {
    var next = values.slice();
    var digits = onlyDigits(input);
    var length = next.length;
    var start = Math.max(0, Math.min(index, length - 1));
    if (!digits) return { values: next, focusIndex: start };

    var i = start;
    for (var d = 0; d < digits.length && i < length; d++, i++) {
      next[i] = digits.charAt(d);
    }
    return { values: next, focusIndex: Math.min(i, length - 1) };
  }

  /**
   * Backspace behaviour for digit boxes: clear the current box, or, when it
   * is already empty, clear the previous box and move focus back to it.
   */
  function backspaceDigits(values, index) {
    var next = values.slice();
    if (next[index]) {
      next[index] = '';
      return { values: next, focusIndex: index };
    }
    var previous = Math.max(0, index - 1);
    next[previous] = '';
    return { values: next, focusIndex: previous };
  }

  function isCompleteCode(values) {
    return values.length > 0 && values.every(function (v) { return /^\d$/.test(v); });
  }

  /** 75 -> "1:15", 9 -> "0:09". Negative or invalid input shows "0:00". */
  function formatCountdown(seconds) {
    var s = Math.max(0, Math.floor(Number(seconds) || 0));
    var minutes = Math.floor(s / 60);
    var rest = s % 60;
    return minutes + ':' + (rest < 10 ? '0' : '') + rest;
  }

  /** "sana@example.com" -> "s***@example.com" for "we sent a link to ..." text. */
  function maskEmail(value) {
    var email = String(value || '').trim();
    var at = email.indexOf('@');
    if (at < 1) return email;
    var local = email.slice(0, at);
    var keep = local.length > 2 ? 2 : 1;
    return local.slice(0, keep) + '***' + email.slice(at);
  }

  return {
    isEmail: isEmail,
    passwordStrength: passwordStrength,
    validateValue: validateValue,
    formatMessage: formatMessage,
    onlyDigits: onlyDigits,
    fillDigits: fillDigits,
    backspaceDigits: backspaceDigits,
    isCompleteCode: isCompleteCode,
    formatCountdown: formatCountdown,
    maskEmail: maskEmail,
    STRENGTH_LABELS: STRENGTH_LABELS,
  };
});
