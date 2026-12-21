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
    // A letters-only top-level domain, or an internationalised one in its
    // ASCII (punycode) form such as "xn--p1ai" for ".рф".
    return /^(?:[A-Za-z¡-￿]{2,}|xn--[A-Za-z0-9-]*[A-Za-z0-9])$/i.test(labels[labels.length - 1]);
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
   * `index`, or at the first box when there are enough digits for all of
   * them (a whole code pasted into any box). Returns the new values and the
   * box that should get focus next.
   */
  function fillDigits(values, index, input) {
    var next = values.slice();
    var digits = onlyDigits(input);
    var length = next.length;
    var start = digits.length >= length ? 0 : Math.max(0, Math.min(index, length - 1));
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

  /* ------------------------------------------------------------------ */
  /* Browser helpers. Every function below needs a DOM.                  */
  /* ------------------------------------------------------------------ */

  var DEFAULT_MESSAGES = {
    required: 'Please enter your {label}.',
    requiredCheckbox: 'Please tick this box to continue.',
    email: 'Enter an email address like name@example.com.',
    minLength: 'Use at least {min} characters.',
    pattern: 'Please use the format shown.',
    weak: 'Choose a stronger password: add length, capitals, numbers or symbols.',
    mismatch: 'The passwords do not match.',
    summaryOne: 'Please fix the highlighted field.',
    summaryMany: 'Please fix the {count} highlighted fields.',
    success: 'Demo only: everything looks good, but nothing was sent anywhere.',
  };

  var THEME_KEY = 'lpc-theme';

  function each(list, fn) {
    Array.prototype.forEach.call(list, fn);
  }

  function extend(target) {
    for (var i = 1; i < arguments.length; i++) {
      var source = arguments[i] || {};
      for (var key in source) {
        if (Object.prototype.hasOwnProperty.call(source, key)) target[key] = source[key];
      }
    }
    return target;
  }

  /** Light/dark switch. Saves the choice so every page in the gallery shares it. */
  function currentTheme() {
    var html = document.documentElement;
    var chosen = html.getAttribute('data-theme');
    if (chosen === 'light' || chosen === 'dark') return chosen;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function initThemeToggles() {
    var buttons = document.querySelectorAll('[data-theme-toggle]');
    function sync() {
      var dark = currentTheme() === 'dark';
      each(buttons, function (button) { button.setAttribute('aria-pressed', String(dark)); });
    }
    each(buttons, function (button) {
      button.addEventListener('click', function () {
        var next = currentTheme() === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* private mode */ }
        sync();
      });
    });
    if (window.matchMedia) {
      var query = window.matchMedia('(prefers-color-scheme: dark)');
      if (query.addEventListener) query.addEventListener('change', sync);
    }
    sync();
  }

  /** Show/hide buttons: <button data-password-toggle aria-controls="password">. */
  function initPasswordToggles(scope, label) {
    each((scope || document).querySelectorAll('[data-password-toggle]'), function (button) {
      var input = document.getElementById(button.getAttribute('aria-controls'));
      if (!input) return;
      button.setAttribute('aria-pressed', 'false');
      if (label) button.setAttribute('aria-label', label);
      button.addEventListener('click', function () {
        var reveal = input.type === 'password';
        input.type = reveal ? 'text' : 'password';
        button.setAttribute('aria-pressed', String(reveal));
      });
    });
  }

  function errorElementFor(field) {
    var id = field.getAttribute('data-error') || field.id + '-error';
    return document.getElementById(id);
  }

  function setFieldError(field, message) {
    field.setAttribute('aria-invalid', 'true');
    var target = errorElementFor(field);
    if (target) target.textContent = message;
  }

  function clearFieldError(field) {
    field.removeAttribute('aria-invalid');
    var target = errorElementFor(field);
    if (target) target.textContent = '';
  }

  /** Writes to a role="status" region. Clears first so repeats are re-read. */
  function announce(region, message, kind) {
    if (!region) return;
    region.textContent = '';
    region.removeAttribute('data-kind');
    window.setTimeout(function () {
      region.setAttribute('data-kind', kind || 'info');
      region.textContent = message;
    }, 40);
  }

  function labelFor(field) {
    if (field.getAttribute('data-label')) return field.getAttribute('data-label');
    var label = field.id ? document.querySelector('label[for="' + field.id + '"]') : null;
    var text = field.name;
    if (label) {
      // Ignore decorative parts such as step numbers marked aria-hidden.
      var copy = label.cloneNode(true);
      each(copy.querySelectorAll('[aria-hidden="true"]'), function (node) { node.parentNode.removeChild(node); });
      text = copy.textContent.replace(/\s+/g, ' ').trim();
    }
    return text.charAt(0).toLowerCase() + text.slice(1);
  }

  function rulesFor(field, form) {
    var rules = {};
    if (field.required) rules.required = true;
    if (field.type === 'checkbox') rules.checkbox = true;
    if (field.type === 'email') rules.type = 'email';
    if (field.minLength > 0) rules.minLength = field.minLength;
    if (field.getAttribute('pattern')) rules.pattern = field.getAttribute('pattern');
    if (field.getAttribute('data-strength-min')) rules.strengthMin = Number(field.getAttribute('data-strength-min'));
    if (field.getAttribute('data-match')) {
      var other = form.querySelector('#' + field.getAttribute('data-match'));
      rules.match = other ? other.value : '';
    }
    return rules;
  }

  function messageFor(field, code, rules, messages) {
    var key = code === 'required' && rules.checkbox ? 'requiredCheckbox' : code;
    var override = field.getAttribute('data-msg-' + code.toLowerCase());
    var template = override || messages[key] || messages.required;
    return formatMessage(template, { label: labelFor(field), min: rules.minLength || '' });
  }

  /**
   * Accessible client-side validation for a <form novalidate>.
   * Errors go into #<field id>-error (referenced by aria-describedby), the
   * field gets aria-invalid, the first invalid field is focused and a short
   * summary is written to the form's [data-status] live region.
   *
   * options: messages, status, delay, validate(field) -> message|'',
   *          validateForm(form) -> [invalid elements] (for grouped inputs
   *          such as code boxes marked data-skip-validation),
   *          onSuccess(data, form) -> string | false
   */
  function attachValidation(form, options) {
    var opts = options || {};
    var messages = extend({}, DEFAULT_MESSAGES, opts.messages);
    var status = opts.status || form.querySelector('[data-status]');
    var attempted = false;
    var busy = false;

    form.setAttribute('novalidate', '');

    function isField(el) {
      return !!el && !!el.name && /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) &&
        el.type !== 'hidden' && !el.disabled && !el.closest('[hidden]') &&
        !el.hasAttribute('data-skip-validation');
    }

    function fields() {
      return Array.prototype.filter.call(form.elements, isField);
    }

    function check(field) {
      var rules = rulesFor(field, form);
      var code = validateValue(field.type === 'checkbox' ? field.checked : field.value, rules);
      var message = code ? messageFor(field, code, rules, messages) : '';
      if (!message && opts.validate) message = opts.validate(field) || '';
      if (message) {
        setFieldError(field, message);
        return false;
      }
      clearFieldError(field);
      return true;
    }

    form.addEventListener('focusout', function (event) {
      var field = event.target;
      if (isField(field) && field.type !== 'checkbox' && (attempted || field.value)) check(field);
    });

    form.addEventListener('input', function (event) {
      var field = event.target;
      if (!isField(field)) return;
      if (field.getAttribute('aria-invalid') === 'true') check(field);
      if (field.id) {
        each(form.querySelectorAll('[data-match="' + field.id + '"]'), function (dependent) {
          if (dependent.value && (attempted || dependent.getAttribute('aria-invalid') === 'true')) check(dependent);
        });
      }
    });

    form.addEventListener('change', function (event) {
      if (event.target.type === 'checkbox' && isField(event.target) && attempted) check(event.target);
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (busy) return;
      attempted = true;

      var invalid = fields().filter(function (field) { return !check(field); });
      if (opts.validateForm) {
        invalid = invalid.concat(opts.validateForm(form) || []);
        invalid.sort(function (a, b) {
          return a.compareDocumentPosition(b) & 4 ? -1 : 1; // DOCUMENT_POSITION_FOLLOWING
        });
      }
      if (invalid.length) {
        invalid[0].focus();
        announce(status, invalid.length === 1
          ? messages.summaryOne
          : formatMessage(messages.summaryMany, { count: invalid.length }), 'error');
        return;
      }

      var button = event.submitter || form.querySelector('[type="submit"]');
      busy = true;
      form.setAttribute('aria-busy', 'true');
      if (button) button.classList.add('is-loading');

      window.setTimeout(function () {
        busy = false;
        form.removeAttribute('aria-busy');
        if (button) button.classList.remove('is-loading');
        var data = {};
        fields().forEach(function (field) {
          data[field.name] = field.type === 'checkbox' ? field.checked : field.value;
        });
        var result = opts.onSuccess ? opts.onSuccess(data, form) : undefined;
        if (result !== false) announce(status, typeof result === 'string' ? result : messages.success, 'success');
      }, opts.delay == null ? 650 : opts.delay);
    });

    return {
      setMessages: function (next) {
        messages = extend({}, DEFAULT_MESSAGES, next);
        if (attempted) fields().forEach(check);
      },
      reset: function () {
        attempted = false;
        fields().forEach(clearFieldError);
        if (status) { status.textContent = ''; status.removeAttribute('data-kind'); }
      },
      check: check,
    };
  }

  /**
   * Live strength meter. Markup: an element with data-strength-for="<input id>"
   * containing [data-strength-text] and optional <li data-check="length|lower|upper|number|symbol">.
   */
  function initStrengthMeter(input, options) {
    var opts = options || {};
    var root = opts.root || document.querySelector('[data-strength-for="' + input.id + '"]');
    if (!root) return null;
    var text = root.querySelector('[data-strength-text]');
    var checks = root.querySelectorAll('[data-check]');
    function update() {
      var labels = opts.labels || STRENGTH_LABELS;
      var result = passwordStrength(input.value);
      root.setAttribute('data-score', input.value ? String(result.score) : '');
      if (text) {
        text.textContent = input.value
          ? formatMessage(opts.template || 'Password strength: {label}', { label: labels[result.score] })
          : (opts.emptyText || '');
      }
      each(checks, function (item) {
        var met = !!result.checks[item.getAttribute('data-check')];
        item.classList.toggle('is-met', met);
        var state = item.querySelector('[data-check-state]');
        if (state) state.textContent = met ? (opts.metText || 'Done: ') : '';
      });
    }
    input.addEventListener('input', update);
    update();
    return { update: update };
  }

  /**
   * One-digit-per-box code input: auto-advance, paste a whole code into any
   * box, Backspace steps back, arrow keys / Home / End move between boxes.
   */
  function initOtpGroup(container, options) {
    var opts = options || {};
    var inputs = Array.prototype.slice.call(container.querySelectorAll('input'));

    function values() { return inputs.map(function (input) { return input.value; }); }

    function render(next) {
      inputs.forEach(function (input, i) {
        input.value = next[i] || '';
        input.setAttribute('data-prev', input.value);
        input.classList.toggle('is-filled', !!input.value);
      });
    }

    function focusAt(index) {
      var target = inputs[Math.max(0, Math.min(index, inputs.length - 1))];
      if (target) {
        target.focus();
        if (target.select) target.select();
      }
    }

    function changed() {
      var current = values();
      if (opts.onChange) opts.onChange(current);
      if (opts.onComplete && isCompleteCode(current)) opts.onComplete(current.join(''));
    }

    function apply(result) {
      render(result.values);
      focusAt(result.focusIndex);
      changed();
    }

    inputs.forEach(function (input, index) {
      input.addEventListener('input', function () {
        var typed = input.value;
        var previous = input.getAttribute('data-prev') || '';
        if (previous && typed.length === 2 && typed.indexOf(previous) !== -1) typed = typed.replace(previous, '');
        var current = values();
        current[index] = '';
        var result = fillDigits(current, index, typed);
        if (!onlyDigits(typed)) result.values[index] = '';
        apply(result);
      });

      input.addEventListener('keydown', function (event) {
        var key = event.key;
        if (key === 'Backspace') {
          event.preventDefault();
          apply(backspaceDigits(values(), index));
        } else if (key === 'Delete') {
          event.preventDefault();
          var cleared = values();
          cleared[index] = '';
          apply({ values: cleared, focusIndex: index });
        } else if (key === 'ArrowLeft' || key === 'ArrowRight') {
          event.preventDefault();
          focusAt(index + (key === 'ArrowLeft' ? -1 : 1));
        } else if (key === 'Home' || key === 'End') {
          event.preventDefault();
          focusAt(key === 'Home' ? 0 : inputs.length - 1);
        }
      });

      input.addEventListener('paste', function (event) {
        var clip = event.clipboardData || window.clipboardData;
        if (!clip) return;
        event.preventDefault();
        apply(fillDigits(values(), index, clip.getData('text')));
      });

      input.addEventListener('focus', function () {
        if (input.select) input.select();
      });
    });

    return {
      inputs: inputs,
      values: values,
      code: function () { return values().join(''); },
      focus: focusAt,
      clear: function () { render(inputs.map(function () { return ''; })); focusAt(0); },
    };
  }

  /**
   * Turns a "Resend code" button into a countdown. Uses aria-disabled
   * (not disabled) so keyboard focus is never lost. The time left comes from
   * the clock: phones pause timers while the visitor reads the SMS in another app.
   */
  function startCountdown(button, seconds, options) {
    var opts = options || {};
    if (!button.hasAttribute('data-idle-text')) button.setAttribute('data-idle-text', button.textContent.trim());
    var endsAt = Date.now() + seconds * 1000;
    var timer = null;
    function finish() {
      window.clearInterval(timer);
      button.removeAttribute('aria-disabled');
      button.textContent = opts.idleText || button.getAttribute('data-idle-text');
      if (opts.onDone) opts.onDone();
    }
    function tick() {
      var left = Math.round((endsAt - Date.now()) / 1000);
      if (left <= 0) { finish(); return; }
      button.textContent = formatMessage(opts.template || 'Resend in {time}', { time: formatCountdown(left) });
    }
    button.setAttribute('aria-disabled', 'true');
    tick();
    timer = window.setInterval(tick, 1000);
    return { stop: finish, isRunning: function () { return button.getAttribute('aria-disabled') === 'true'; } };
  }

  /** Theme switch + password toggles + validation for every form[data-auth-form]. */
  function boot(options) {
    var opts = options || {};
    initThemeToggles();
    initPasswordToggles(document, opts.passwordLabel);
    return Array.prototype.map.call(document.querySelectorAll('form[data-auth-form]'), function (form) {
      return attachValidation(form, opts.form);
    });
  }

  return {
    boot: boot,
    attachValidation: attachValidation,
    initThemeToggles: initThemeToggles,
    initPasswordToggles: initPasswordToggles,
    initStrengthMeter: initStrengthMeter,
    initOtpGroup: initOtpGroup,
    startCountdown: startCountdown,
    setFieldError: setFieldError,
    clearFieldError: clearFieldError,
    announce: announce,
    DEFAULT_MESSAGES: DEFAULT_MESSAGES,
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
