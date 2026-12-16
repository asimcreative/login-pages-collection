// Glassmorphism login. Standard validation from auth-kit.js.
AuthKit.boot({
  form: {
    onSuccess: function (data) {
      return 'Demo only: signed in as ' + data.email + '. Nothing was sent.';
    },
  },
});
