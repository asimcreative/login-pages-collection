// Split-screen login. Standard validation from auth-kit.js.
AuthKit.boot({
  form: {
    onSuccess: function (data) {
      return 'Demo only: welcome back, ' + data.email + '. Nothing was sent.';
    },
  },
});
