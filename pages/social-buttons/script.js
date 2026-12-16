// Provider buttons + email fallback. Provider buttons only announce what
// would happen; hook them up to your OAuth / OpenID Connect / WebAuthn flow.
(function () {
  var status = document.getElementById('provider-status');

  Array.prototype.forEach.call(document.querySelectorAll('[data-provider]'), function (button) {
    button.addEventListener('click', function () {
      if (button.getAttribute('aria-busy') === 'true') return;
      var provider = button.getAttribute('data-provider');
      button.setAttribute('aria-busy', 'true');
      AuthKit.announce(status, 'Opening ' + provider + '…', 'info');
      window.setTimeout(function () {
        button.removeAttribute('aria-busy');
        AuthKit.announce(status, 'Demo only: this button would start the ' + provider + ' sign-in flow.', 'info');
      }, 900);
    });
  });

  AuthKit.boot({
    form: {
      onSuccess: function (data) {
        return 'Demo only: signed in as ' + data.email + '. Nothing was sent.';
      },
    },
  });
})();
