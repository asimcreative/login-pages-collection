// Register: live strength meter plus the standard validation from auth-kit.js.
// The password must score at least "Fair" (data-strength-min="2") and the
// confirm field must match it (data-match="password").
AuthKit.initStrengthMeter(document.getElementById('password'));

AuthKit.boot({
  form: {
    onSuccess: function (data) {
      return 'Demo only: an account for ' + data['first-name'] + ' (' + data.email + ') would be created now. Nothing was sent.';
    },
  },
});
