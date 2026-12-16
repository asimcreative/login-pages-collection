// Forgot password: validate the email, then swap to a "check your inbox"
// view with a 30 second resend countdown. Nothing is sent anywhere.
(function () {
  var requestView = document.getElementById('request-view');
  var sentView = document.getElementById('sent-view');
  var sentTo = document.getElementById('sent-to');
  var sentStatus = document.getElementById('sent-status');
  var resend = document.getElementById('resend');
  var lastEmail = '';
  var countdown = null;

  AuthKit.boot({
    form: {
      onSuccess: function (data) {
        lastEmail = data.email.trim();
        sentTo.textContent = AuthKit.maskEmail(lastEmail);
        requestView.hidden = true;
        sentView.hidden = false;
        document.getElementById('sent-title').focus();
        countdown = AuthKit.startCountdown(resend, 30, { template: 'Resend link in {time}' });
        return false;
      },
    },
  });

  resend.addEventListener('click', function () {
    if (resend.getAttribute('aria-disabled') === 'true') return;
    AuthKit.announce(sentStatus, 'Demo only: a new link would be sent to ' + AuthKit.maskEmail(lastEmail) + '.', 'success');
    countdown = AuthKit.startCountdown(resend, 30, { template: 'Resend link in {time}' });
  });

  document.getElementById('change-email').addEventListener('click', function () {
    if (countdown) countdown.stop();
    sentStatus.textContent = '';
    sentView.hidden = true;
    requestView.hidden = false;
    document.getElementById('email').focus();
  });
})();
