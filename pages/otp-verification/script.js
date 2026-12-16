// SMS code verification. One real <input autocomplete="one-time-code"> keeps
// SMS autofill, paste and screen readers working; the six boxes only mirror
// its value. The form submits on its own once all six digits are in.
(function () {
  var form = document.querySelector('[data-auth-form]');
  var input = document.getElementById('code');
  var cells = document.querySelectorAll('.cell');
  var status = form.querySelector('[data-status]');
  var resend = document.getElementById('resend');
  var lastAutoSubmitted = '';

  function render() {
    var digits = AuthKit.onlyDigits(input.value).slice(0, 6);
    if (digits !== input.value) input.value = digits;
    var focused = document.activeElement === input;
    Array.prototype.forEach.call(cells, function (cell, i) {
      cell.textContent = digits.charAt(i);
      cell.classList.toggle('is-filled', i < digits.length);
      cell.classList.toggle('is-active', focused && i === Math.min(digits.length, 5));
    });
    return digits;
  }

  input.addEventListener('input', function () {
    var digits = render();
    if (digits.length === 6 && digits !== lastAutoSubmitted) {
      lastAutoSubmitted = digits;
      if (form.requestSubmit) form.requestSubmit();
    }
  });
  input.addEventListener('focus', render);
  input.addEventListener('blur', render);
  // Keep the caret at the end so the "active" box is always the next one.
  input.addEventListener('keyup', function () {
    input.setSelectionRange(input.value.length, input.value.length);
  });

  AuthKit.boot({
    form: {
      validate: function (field) {
        return field.id === 'code' && field.value === '000000'
          ? 'That code is not right. Check the latest SMS and try again.'
          : '';
      },
      onSuccess: function () {
        return 'Demo only: phone number verified. Nothing was sent.';
      },
    },
  });

  AuthKit.startCountdown(resend, 45, { template: 'Resend in {time}' });

  resend.addEventListener('click', function () {
    if (resend.getAttribute('aria-disabled') === 'true') return;
    input.value = '';
    lastAutoSubmitted = '';
    render();
    input.focus();
    AuthKit.announce(status, 'Demo only: a new code would be sent by SMS.', 'info');
    AuthKit.startCountdown(resend, 45, { template: 'Resend in {time}' });
  });

  document.getElementById('change-number').addEventListener('click', function () {
    AuthKit.announce(status, 'Demo only: this would take you back to the phone number step.', 'info');
  });

  render();
})();
