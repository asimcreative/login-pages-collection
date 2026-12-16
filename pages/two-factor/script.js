// Two-step verification. The six boxes are driven by AuthKit.initOtpGroup
// (auto-advance, paste, Backspace, arrow keys). The kit skips them during
// field validation (data-skip-validation), so validateForm checks the group.
(function () {
  var form = document.querySelector('[data-auth-form]');
  var codeMode = document.getElementById('code-mode');
  var recoveryMode = document.getElementById('recovery-mode');
  var toggle = document.getElementById('mode-toggle');
  var lead = document.getElementById('mode-lead');
  var leadCode = lead.innerHTML;
  var attempted = false;

  var otp = AuthKit.initOtpGroup(document.getElementById('otp'), {
    onChange: function () {
      if (attempted) checkCode();
    },
    onComplete: function () {
      if (form.requestSubmit) form.requestSubmit();
    },
  });

  function clearCodeErrors() {
    otp.inputs.forEach(function (input) { AuthKit.clearFieldError(input); });
  }

  // Returns the box to focus when the code is invalid, or null.
  function checkCode() {
    var values = otp.values();
    var message = '';
    var target = null;
    if (!AuthKit.isCompleteCode(values)) {
      var firstEmpty = values.findIndex(function (v) { return !v; });
      message = values.join('') ? 'Enter all 6 digits of the code.' : 'Enter the 6-digit code from your authenticator app.';
      target = otp.inputs[firstEmpty === -1 ? 0 : firstEmpty];
    } else if (otp.code() === '000000') {
      message = 'That code did not work. Wait for a new code in your app and try again.';
      target = otp.inputs[0];
    }
    clearCodeErrors();
    if (message) otp.inputs.forEach(function (input) { AuthKit.setFieldError(input, message); });
    return target;
  }

  AuthKit.boot({
    form: {
      validateForm: function () {
        if (!recoveryMode.hidden) return [];
        attempted = true;
        var target = checkCode();
        return target ? [target] : [];
      },
      onSuccess: function (data) {
        var trusted = data.trust ? ' This device would be trusted for 30 days.' : '';
        return 'Demo only: verified. Nothing was sent.' + trusted;
      },
    },
  });

  toggle.addEventListener('click', function () {
    var toRecovery = recoveryMode.hidden;
    recoveryMode.hidden = !toRecovery;
    codeMode.hidden = toRecovery;
    toggle.textContent = toRecovery ? 'Use your authenticator app instead' : 'Use a recovery code instead';
    if (toRecovery) {
      lead.textContent = 'Enter one of the recovery codes you saved when you turned on two-step verification.';
      document.getElementById('recovery').focus();
    } else {
      lead.innerHTML = leadCode;
      otp.focus(0);
    }
  });
})();
