// Classic login. All validation comes from auth-kit.js; this file only
// decides what the demo says on success. Replace onSuccess with a real
// fetch() to your backend when you wire it up.
AuthKit.boot({
  form: {
    onSuccess: function (data) {
      var remembered = data.remember ? ' You chose to stay signed in.' : '';
      return 'Demo only: the details for ' + data.email + ' look valid, but nothing was sent.' + remembered;
    },
  },
});
