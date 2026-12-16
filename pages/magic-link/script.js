// Magic link: validate the email, open the envelope, show a resend timer.
(function () {
  var card = document.querySelector('.card');
  var requestView = document.getElementById('request-view');
  var sentView = document.getElementById('sent-view');
  var sentStatus = document.getElementById('sent-status');
  var resend = document.getElementById('resend');
  var lastEmail = '';
  var countdown = null;
  var timerText = { template: 'Resend link in {time}' };

  AuthKit.boot({
    form: {
      onSuccess: function (data) {
        lastEmail = data.email.trim();
        document.getElementById('sent-to').textContent = AuthKit.maskEmail(lastEmail);
        requestView.hidden = true;
        sentView.hidden = false;
        card.setAttribute('data-state', 'sent');
        document.getElementById('sent-title').focus();
        countdown = AuthKit.startCountdown(resend, 30, timerText);
        return false;
      },
    },
  });

  resend.addEventListener('click', function () {
    if (resend.getAttribute('aria-disabled') === 'true') return;
    AuthKit.announce(sentStatus, 'Demo only: a fresh link would be sent to ' + AuthKit.maskEmail(lastEmail) + '.', 'success');
    countdown = AuthKit.startCountdown(resend, 30, timerText);
  });

  document.getElementById('change-email').addEventListener('click', function () {
    if (countdown) countdown.stop();
    sentStatus.textContent = '';
    sentView.hidden = true;
    requestView.hidden = false;
    card.setAttribute('data-state', 'request');
    document.getElementById('email').focus();
  });
})();
